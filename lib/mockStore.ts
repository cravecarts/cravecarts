import { Shop, MenuItem, Order, PartnerRequest, AdminSettings } from '@/types';

export const INITIAL_SHOPS: Shop[] = [
  {
    id: "shop-real-bhola",
    name: "Bhola colddrink",
    owner_name: "",
    category: "Snacks & Cold Drinks",
    landmark: "Japla",
    phone: "9876543210",
    pin_code: "822116",
    is_open: true,
    order_mode: "Menu",
    completed_orders_count: 0,
    free_trial_limit: 15,
    is_active: true,
    pin: "1234"
  },
  {
    id: "shop-real-ardhsainik",
    name: "Ardh-sainik canteen",
    owner_name: "",
    category: "Hotels & Food",
    landmark: "Japla",
    phone: "9876543222",
    pin_code: "822116",
    is_open: true,
    order_mode: "Menu",
    completed_orders_count: 0,
    free_trial_limit: 15,
    is_active: true,
    pin: "1234"
  },
  {
    id: "shop-real-graphy",
    name: "G-raphy",
    owner_name: "",
    category: "Foods",
    landmark: "Station road Japla, near brahm sthan",
    phone: "7209008225",
    pin_code: "822116",
    is_open: true,
    order_mode: "Menu",
    completed_orders_count: 0,
    free_trial_limit: 15,
    is_active: true,
    pin: "1234"
  },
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
  { id: "m-16", shop_id: "shop-8", name: "LED Bulb 9W", price: 0, in_stock: true, category: "Lighting" },
  { id: "m-17", shop_id: "shop-8", name: "Extension Board 3-Socket", price: 0, in_stock: true, category: "Electrical" },
  { id: "m-18", shop_id: "shop-8", name: "Switch & Socket (2-Pin)", price: 0, in_stock: true, category: "Electrical" },
  { id: "m-19", shop_id: "shop-8", name: "PVC Pipe & Fittings", price: 0, in_stock: true, category: "Plumbing" },
  { id: "m-20", shop_id: "shop-8", name: "Ceiling Fan Capacitor", price: 0, in_stock: true, category: "Electrical" },
  { id: "m-21", shop_id: "shop-9", name: "Wire Roll 10m", price: 0, in_stock: true, category: "Electrical" },
  { id: "m-22", shop_id: "shop-9", name: "Drill/Screwdriver Tool Kit", price: 0, in_stock: true, category: "Tools" },
  { id: "m-23", shop_id: "shop-9", name: "MCB Breaker 16A", price: 0, in_stock: true, category: "Electrical" }
];

export const INITIAL_ADMIN_SETTINGS: AdminSettings = {
  id: 1,
  upi_id: 'g-raphy.cravecarts@upi',
  upi_qr_url: '',
  commission_per_order: 10,
  support_email: 'support.cravecarts@gmail.com'
};
