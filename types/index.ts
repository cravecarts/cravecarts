export interface Shop {
  id: string;
  name: string;
  owner_name: string;
  category: string;
  landmark: string;
  phone: string;
  pin_code: string;
  is_open: boolean;
  order_mode: 'Menu' | 'KiranaList';
  completed_orders_count: number;
  free_trial_limit: number;
  is_active: boolean;
  pin?: string;
  created_at?: string;
  isDemo?: boolean;
}

export interface MenuItem {
  id: string;
  shop_id: string;
  name: string;
  category?: string;
  price: number;
  in_stock: boolean;
  created_at?: string;
}

export interface CartItem {
  id: string;
  shop_id: string;
  shop_name: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  shop_id: string;
  shop_name?: string;
  customer_name: string;
  customer_phone: string;
  address: string;
  landmark?: string;
  pin_code: string;
  items: CartItem[] | { note?: string; list_image_url?: string };
  list_image_url?: string;
  total_amount: number;
  status: 'Confirmed' | 'Preparing' | 'OutForDelivery' | 'ReadyForPickup' | 'Delivered' | 'Cancelled';
  fulfillment_mode: 'Delivery' | 'Pickup';
  pickup_time_slot?: string;
  payment_method: 'COD' | 'Prepaid';
  payment_status: 'Pending' | 'Paid';
  utr_number?: string;
  rider_id?: string;
  rider_phone?: string;
  delivery_lat?: number;
  delivery_lng?: number;
  pinned_address?: string;
  created_at: string;
}

export interface PartnerRequest {
  id: string;
  shop_name: string;
  owner_name: string;
  category: string;
  order_mode: 'Menu' | 'KiranaList';
  phone: string;
  landmark: string;
  preferred_call_time: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
}

export interface AdminSettings {
  id: number;
  upi_id: string;
  upi_qr_url?: string;
  commission_per_order: number;
  support_email: string;
}

export interface Profile {
  id: string;
  phone?: string;
  email?: string;
  name?: string;
  last_cart_updated_at?: string;
  cart_reminder_sent?: boolean;
}

export interface SavedAddress {
  id: string;
  user_id: string;
  label: string;
  receiver_name?: string;
  receiver_phone?: string;
  locality_or_landmark?: string;
  full_address: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
  created_at?: string;
}

export interface ShopExt extends Shop {
  thank_you_message?: string;
}

export interface ServiceBooking {
  id: string;
  customer_name: string;
  customer_phone: string;
  service_type: 'Electrician' | 'Plumber' | 'AC repair' | 'Washing machine repair' | 'Compounder' | 'Nurse' | 'Doctor';
  issue: string;
  address?: string;
  landmark?: string;
  pin_code: string;
  pinned_lat?: number;
  pinned_lng?: number;
  pinned_address?: string;
  maps_url?: string;
  provider_id?: string;
  provider_name?: string;
  provider_phone?: string;
  status: 'pending' | 'accepted' | 'started' | 'picked_up' | 'completed' | 'delivered' | 'cancelled' | 'denied';
  visiting_fee: number;
  preferred_slot?: string;
  created_at: string;
  updated_at: string;
}
