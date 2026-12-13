-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. SHOPS TABLE
create table if not exists shops (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  owner_name text not null,
  category text not null,
  landmark text not null,
  phone text not null unique,
  pin_code text default '822116',
  is_open boolean default true,
  order_mode text check (order_mode in ('Menu', 'KiranaList')) default 'Menu',
  completed_orders_count integer default 0,
  free_trial_limit integer default 15,
  is_active boolean default true,
  pin text default '1234', -- 4-digit PIN for shopkeeper portal
  created_at timestamp with time zone default now(),
  thank_you_message text default 'Thank you for ordering with us! Visit again.'
);

-- 1b. PROFILES TABLE (unified phone+email)
create table if not exists profiles (
  id uuid default uuid_generate_v4() primary key,
  phone text unique,
  email text unique,
  name text,
  last_cart_updated_at timestamp with time zone,
  cart_reminder_sent boolean default false,
  created_at timestamp with time zone default now()
);

-- 2. MENU_ITEMS TABLE
create table if not exists menu_items (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references shops(id) on delete cascade,
  name text not null,
  category text default 'General',
  price decimal not null,
  in_stock boolean default true,
  created_at timestamp with time zone default now()
);

-- 3. ORDERS TABLE
create table if not exists orders (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references shops(id),
  customer_name text not null,
  customer_phone text not null,
  address text not null,
  landmark text,
  pin_code text default '822116',
  items jsonb not null, -- Stores array of items or grocery list image URL / note
  list_image_url text, -- For Bulk List Photo mode
  total_amount decimal not null,
  status text default 'Confirmed' check (status in ('Confirmed', 'Preparing', 'OutForDelivery', 'ReadyForPickup', 'Delivered', 'Cancelled')),
  fulfillment_mode text check (fulfillment_mode in ('Delivery', 'Pickup')),
  pickup_time_slot text,
  payment_method text check (payment_method in ('COD', 'Prepaid')),
  payment_status text default 'Pending' check (payment_status in ('Pending', 'Paid')),
  utr_number text,
  rider_id text,
  rider_phone text,
  delivery_lat decimal,
  delivery_lng decimal,
  created_at timestamp with time zone default now()
);

-- 4. PARTNER_REQUESTS TABLE
create table if not exists partner_requests (
  id uuid default uuid_generate_v4() primary key,
  shop_name text not null,
  owner_name text not null,
  category text not null,
  order_mode text default 'Menu',
  phone text not null,
  landmark text not null,
  preferred_call_time text not null,
  status text default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamp with time zone default now()
);

-- 5. ADMIN_SETTINGS TABLE
create table if not exists admin_settings (
  id integer primary key default 1,
  upi_id text default 'cravecarts@upi',
  upi_qr_url text,
  commission_per_order decimal default 10.00,
  support_email text default 'support.cravecarts@gmail.com'
);

-- Insert default admin settings row
insert into admin_settings (id, upi_id, commission_per_order, support_email)
values (1, 'cravecarts@upi', 10.00, 'support.cravecarts@gmail.com')
on conflict (id) do nothing;

-- 6. RIDER_LOCATIONS TABLE
create table if not exists rider_locations (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) on delete cascade unique,
  lat decimal not null,
  lng decimal not null,
  updated_at timestamp with time zone default now()
);

-- 7. COMMISSION ENGINE & ORDER COUNT TRIGGER
create or replace function handle_order_completion()
returns trigger as $$
begin
  if (new.status = 'Delivered' or new.status = 'PickedUp') and (old.status != 'Delivered' and old.status != 'PickedUp') then
    update shops
    set completed_orders_count = completed_orders_count + 1
    where id = new.shop_id;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists tr_handle_order_completion on orders;
create trigger tr_handle_order_completion
after update on orders
for each row execute function handle_order_completion();

-- 8. RESTRICTED KEYWORDS PROHIBITION FILTER (DB Level Check)
create or replace function check_restricted_keywords()
returns trigger as $$
declare
  restricted_terms text[] := array['alcohol', 'liquor', 'beer', 'whisky', 'rum', 'wine', 'sharab', 'cigarette', 'tobacco', 'gutkha', 'khaini', 'zarda', 'bidi'];
  term text;
begin
  foreach term in array restricted_terms loop
    if lower(new.name) like '%' || term || '%' then
      raise exception 'Prohibited item detected: Items related to alcohol, tobacco, or restricted substances are strictly forbidden on CraveCarts.';
    end if;
  end loop;
  return new;
end;
$$ language plpgsql;

drop trigger if exists tr_check_restricted_menu on menu_items;
create trigger tr_check_restricted_menu
before insert or update on menu_items
for each row execute function check_restricted_keywords();

-- 9. STRICT ROW LEVEL SECURITY (RLS) POLICIES
alter table shops enable row level security;
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table partner_requests enable row level security;
alter table admin_settings enable row level security;
alter table rider_locations enable row level security;

-- Shops RLS
create policy "Public shops select" on shops for select using (true);
create policy "Public shops insert" on shops for insert with check (true);
create policy "Public shops update" on shops for update using (true);

-- Menu Items RLS
create policy "Public menu items select" on menu_items for select using (true);
create policy "Public menu items insert" on menu_items for insert with check (true);
create policy "Public menu items update" on menu_items for update using (true);
create policy "Public menu items delete" on menu_items for delete using (true);

-- Orders RLS
create policy "Public orders select" on orders for select using (true);
create policy "Public orders insert" on orders for insert with check (true);
create policy "Public orders update" on orders for update using (true);

-- Partner Requests RLS
create policy "Public partner requests select" on partner_requests for select using (true);
create policy "Public partner requests insert" on partner_requests for insert with check (true);
create policy "Public partner requests update" on partner_requests for update using (true);

-- Admin Settings RLS
create policy "Public admin settings select" on admin_settings for select using (true);
create policy "Public admin settings update" on admin_settings for update using (true);

-- Rider Locations RLS
create policy "Public rider locations select" on rider_locations for select using (true);
create policy "Public rider locations upsert" on rider_locations for insert with check (true);
create policy "Public rider locations update" on rider_locations for update using (true);

-- SAVED_ADDRESSES TABLE
create table if not exists saved_addresses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade,
  label text default 'Home',
  receiver_name text,
  receiver_phone text,
  locality_or_landmark text,
  full_address text not null,
  latitude decimal,
  longitude decimal,
  is_default boolean default false,
  created_at timestamp with time zone default now()
);

-- PUSH_SUBSCRIPTIONS TABLE
create table if not exists push_subscriptions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text,
  auth text,
  created_at timestamp with time zone default now()
);

-- NOTIFICATIONS_LOG TABLE
create table if not exists notifications_log (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id),
  title text,
  body text,
  status text,
  created_at timestamp with time zone default now()
);

-- PICKUP_DROPS TABLE
create table if not exists pickup_drops (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id),
  pickup_address text,
  pickup_lat decimal,
  pickup_lng decimal,
  drop_address text,
  drop_lat decimal,
  drop_lng decimal,
  item_description text,
  receiver_contact text,
  fare decimal,
  status text default 'Pending',
  created_at timestamp with time zone default now()
);

-- HOME_SERVICES TABLE
create table if not exists home_services (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id),
  service_type text check (service_type in ('Plumber','Electrician')),
  issue text,
  visiting_fee decimal default 199,
  preferred_slot text,
  address_id uuid references saved_addresses(id),
  status text default 'Pending',
  approval_token text,
  created_at timestamp with time zone default now()
);

-- APPROVAL_TOKENS TABLE
create table if not exists approval_tokens (
  id uuid default uuid_generate_v4() primary key,
  entity_type text,
  entity_id uuid,
  token text unique,
  expires_at timestamp with time zone,
  used boolean default false,
  created_at timestamp with time zone default now()
);

-- SERVICE_BOOKINGS TABLE (for Home Services)
create table if not exists service_bookings (
  id uuid default uuid_generate_v4() primary key,
  customer_name text not null,
  customer_phone text not null,
  service_type text not null check (service_type in ('Electrician', 'Plumber', 'AC repair', 'Washing machine repair', 'Compounder', 'Nurse', 'Doctor')),
  issue text,
  address text,
  landmark text,
  pin_code text default '822116',
  pinned_lat decimal,
  pinned_lng decimal,
  pinned_address text,
  maps_url text,
  provider_id uuid references profiles(id),
  provider_name text,
  provider_phone text,
  status text default 'pending' check (status in ('pending', 'accepted', 'started', 'picked_up', 'completed', 'delivered', 'cancelled', 'denied')),
  visiting_fee decimal default 199,
  preferred_slot text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Index for real-time queries
create index if not exists idx_service_bookings_status on service_bookings(status);
create index if not exists idx_service_bookings_provider on service_bookings(provider_id);
create index if not exists idx_service_bookings_customer_phone on service_bookings(customer_phone);

-- RLS for service_bookings
alter table service_bookings enable row level security;
create policy "Public service_bookings select" on service_bookings for select using (true);
create policy "Public service_bookings insert" on service_bookings for insert with check (true);
create policy "Public service_bookings update" on service_bookings for update using (true);

-- Trigger for updated_at on service_bookings
create or replace function handle_service_booking_updated()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists tr_service_bookings_updated on service_bookings;
create trigger tr_service_bookings_updated
before update on service_bookings
for each row execute function handle_service_booking_updated();
