import { Shop, MenuItem, Order, PartnerRequest, AdminSettings } from '@/types';

export const INITIAL_SHOPS: Shop[] = [
  {
    id: 'shop-1',
    name: 'Gupta Sweets & Bakers',
    owner_name: 'Rajesh Gupta',
    category: 'Sweets',
    landmark: 'JP Chowk, Station Road',
    phone: '9876543210',
    pin_code: '822116',
    is_open: true,
    order_mode: 'Menu',
    completed_orders_count: 12,
    free_trial_limit: 15,
    is_active: true,
    pin: '1234'
  },
  {
    id: 'shop-2',
    name: 'Hotel Crown Palace',
    owner_name: 'Vikram Singh',
    category: 'Hotels & Food',
    landmark: 'Main Road Japla',
    phone: '9876543211',
    pin_code: '822116',
    is_open: false,
    order_mode: 'Menu',
    completed_orders_count: 18,
    free_trial_limit: 15,
    is_active: true,
    pin: '1234'
  },
  {
    id: 'shop-3',
    name: 'Japla Kirana & Ration Store',
    owner_name: 'Sanjay Sahu',
    category: 'Kirana & Ration',
    landmark: 'Purani Bazaar',
    phone: '9876543212',
    pin_code: '822116',
    is_open: false,
    order_mode: 'KiranaList',
    completed_orders_count: 5,
    free_trial_limit: 15,
    is_active: true,
    pin: '1234'
  },
  {
    id: 'shop-4',
    name: 'Japla Medical Hall',
    owner_name: 'Dr. A. K. Verma',
    category: 'Medical',
    landmark: 'Hospital Road',
    phone: '9876543213',
    pin_code: '822116',
    is_open: true,
    order_mode: 'KiranaList',
    completed_orders_count: 8,
    free_trial_limit: 15,
    is_active: true,
    pin: '1234'
  },
  {
    id: 'shop-5',
    name: 'Chaurasia Snacks & Cold Drinks',
    owner_name: 'Ravi Chaurasia',
    category: 'Snacks & Cold Drinks',
    landmark: 'Bus Stand Junction',
    phone: '9876543214',
    pin_code: '822116',
    is_open: true,
    order_mode: 'Menu',
    completed_orders_count: 22,
    free_trial_limit: 15,
    is_active: true,
    pin: '1234'
  },
  {
    id: "shop-6",
    name: "Bhola Colddrinks",
    owner_name: "Bhola",
    category: "Snacks & Cold Drinks",
    landmark: "Station road near JP Chowk, japla",
    phone: "7667383443",
    pin_code: "822116",
    is_open: true,
    order_mode: "Menu",
    completed_orders_count: 0,
    free_trial_limit: 15,
    is_active: true,
    pin: "1234"
  },
  {
    id: "shop-7",
    name: "G-raphy",
    owner_name: "",
    category: "Hotels & Food",
    landmark: "Station road Japla, near brahm sthan",
    phone: "7209008225",
    pin_code: "822116",
    is_open: true,
    order_mode: "Menu",
    completed_orders_count: 0,
    free_trial_limit: 15,
    is_active: true,
    pin: "1234"
  }
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  { id: 'm-1', shop_id: 'shop-1', name: 'Special Gulab Jamun (4 Pcs)', price: 60, in_stock: true, category: 'Sweets' },
  { id: 'm-2', shop_id: 'shop-1', name: 'Kaju Katli (250g)', price: 220, in_stock: true, category: 'Sweets' },
  { id: 'm-3', shop_id: 'shop-1', name: 'Paneer Samosa (2 Pcs)', price: 30, in_stock: true, category: 'Snacks' },
  { id: 'm-4', shop_id: 'shop-2', name: 'Chicken Biryani Full', price: 180, in_stock: true, category: 'Main Course' },
  { id: 'm-5', shop_id: 'shop-2', name: 'Paneer Butter Masala', price: 150, in_stock: true, category: 'Main Course' },
  { id: 'm-6', shop_id: 'shop-2', name: 'Butter Tandoori Roti (2 Pcs)', price: 20, in_stock: true, category: 'Breads' },
  { id: 'm-7', shop_id: 'shop-5', name: 'Meetha Paan (Special)', price: 25, in_stock: true, category: 'Paan' },
  { id: 'm-8', shop_id: 'shop-5', name: 'Cold Drink 750ml (Sprite/Coke)', price: 45, in_stock: true, category: 'Beverages' },
  { id: "m-9", shop_id: "shop-6", name: "Sting energy drink", price: 25, in_stock: true },
  { id: "m-10", shop_id: "shop-6", name: "Lahori jeera", price: 10, in_stock: true },
  { id: "m-11", shop_id: "shop-6", name: "Pramod jhal mix", price: 5, in_stock: true },
  { id: "m-12", shop_id: "shop-7", name: "Dairy milk", price: 20, in_stock: true },
  { id: "m-13", shop_id: "shop-7", name: "Perk", price: 5, in_stock: true },
  { id: "m-14", shop_id: "shop-7", name: "Munch", price: 5, in_stock: true },
  { id: "m-15", shop_id: "shop-7", name: "Cadbury dairy milk silk", price: 80, in_stock: true }
];

export const INITIAL_ADMIN_SETTINGS: AdminSettings = {
  id: 1,
  upi_id: 'g-raphy.cravecarts@upi',
  upi_qr_url: '',
  commission_per_order: 10,
  support_email: 'support.cravecarts@gmail.com'
};
