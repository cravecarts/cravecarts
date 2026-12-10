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
