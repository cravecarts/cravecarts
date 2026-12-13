"use client";
import BillSummaryCard from "@/components/BillSummaryCard";
import ShopReviews from "@/components/ShopReviews";
import GpsLocationPin from "@/components/GpsLocationPin";
import { fetchSheetApprovedShops } from "@/lib/liveShops";
import { useState, useEffect, Suspense } from "react";
import { INITIAL_SHOPS, INITIAL_MENU_ITEMS, INITIAL_ADMIN_SETTINGS } from "@/lib/mockStore";
import { CartItem } from "@/types";
import { compressImage, isRestrictedContent, validatePinCode, validateIndianMobile } from "@/lib/utils";
import { MapPin, Upload, ShoppingBag, Truck, Store, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { useRouter, useParams } from "next/navigation";
import { fetchShopFromSupabase, subscribeShopsRealtime } from "@/lib/realtimeSync";
const safeN = (val: any) => { const n = Number(val); return Number.isFinite(n) ? n : 0; };
export default function ShopPage() { return <Suspense fallback={<div>Loading...</div>}><ShopContent /></Suspense>; }
function ShopContent() {
  const params = useParams();
  const id = (params?.id as string) || '';

  const router = useRouter();
  const [shop, setShop] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let unsub: (() => void) | null = null;
    const resolve = async () => {
      setLoading(true);
      // Try to fetch from Supabase first
      try {
        const fromSupabase = await fetchShopFromSupabase(id);
        if (fromSupabase && !cancelled) {
          const normalized = {
            ...fromSupabase,
            id: String(fromSupabase.id),
            name: fromSupabase.name || "Partner Shop",
            category: fromSupabase.category || "Hotels & Food",
            landmark: fromSupabase.landmark || (fromSupabase as any).address || (fromSupabase as any).location || "Japla, Hussainabad",
            is_open: fromSupabase.is_open !== false && (fromSupabase as any).isOpen !== false,
            order_mode: fromSupabase.order_mode || "Menu",
            phone: fromSupabase.phone || "",
            menu: Array.isArray(fromSupabase.menu_json) ? fromSupabase.menu_json : Array.isArray((fromSupabase as any).items) ? (fromSupabase as any).items : [],
            items: Array.isArray((fromSupabase as any).items) ? (fromSupabase as any).items : Array.isArray(fromSupabase.menu_json) ? fromSupabase.menu_json : [],
          };
          setShop(normalized);
          let it: any[] = [];
          if (Array.isArray(normalized.items) && normalized.items.length) it = normalized.items;
          else if (Array.isArray(normalized.menu) && normalized.menu.length) it = normalized.menu;
          else it = INITIAL_MENU_ITEMS.filter((m: any) => String(m.shop_id) === String(id));
          setItems(it.map((x: any, idx: number) => ({
            id: String(x.id || `${id}-item-${idx + 1}`),
            name: String(x.name || "Special Item"),
            price: safeN(x.price),
            in_stock: x.in_stock !== false,
            category: x.category || "",
          })));
          setLoading(false);
          if (cancelled) return;
        }
      } catch (e) {
        console.warn("Failed to fetch from Supabase, falling back to localStorage:", e);
      }

      // Fallback to localStorage if Supabase fetch failed
      if (!shop) {
        let found: any = INITIAL_SHOPS.find((s: any) => String(s.id) === String(id)) || null;
        try {
          const saved = JSON.parse(localStorage.getItem("crave_custom_shops") || "[]");
          if (Array.isArray(saved)) {
            const local = saved.find((s: any) => String(s.id) === String(id));
            if (local) found = local;
          }
        } catch {}
        // remote approved shops
        try {
          const remote = await fetchSheetApprovedShops();
          const live = (remote || []).map((s: any) => ({ ...s, id: String(s.id) }));
          const r = live.find((s: any) => String(s.id) === String(id));
          if (r) found = r;
        } catch {}
        if (cancelled) return;
        if (found) {
          const normalized = {
            ...found,
            id: String(found.id),
            name: found.name || "Partner Shop",
            category: found.category || "Hotels & Food",
            landmark: found.landmark || found.address || found.location || "Japla, Hussainabad",
            is_open: found.is_open !== false && found.isOpen !== false,
            order_mode: found.order_mode || "Menu",
            phone: found.phone || "",
            menu: Array.isArray(found.menu) ? found.menu : Array.isArray(found.items) ? found.items : [],
            items: Array.isArray(found.items) ? found.items : Array.isArray(found.menu) ? found.menu : [],
          };
          setShop(normalized);
          let it: any[] = [];
          if (Array.isArray(normalized.items) && normalized.items.length) it = normalized.items;
          else if (Array.isArray(normalized.menu) && normalized.menu.length) it = normalized.menu;
          else it = INITIAL_MENU_ITEMS.filter((m: any) => String(m.shop_id) === String(id));
          setItems(it.map((x: any, idx: number) => ({
            id: String(x.id || `${id}-item-${idx + 1}`),
            name: String(x.name || "Special Item"),
            price: safeN(x.price),
            in_stock: x.in_stock !== false,
            category: x.category || "",
          })));
        } else {
          setShop(null);
          setItems([]);
        }
        setLoading(false);
      }
    };
    resolve();

    // Also subscribe to real-time updates from Supabase
    if (id) {
      unsub = subscribeShopsRealtime((shops) => {
        if (cancelled) return;
        const found = shops.find((s: any) => String(s.id) === String(id));
        if (found) {
          const normalized = {
            ...found,
            id: String(found.id),
            name: found.name || "Partner Shop",
            category: found.category || "Hotels & Food",
            landmark: found.landmark || (found as any).address || (found as any).location || "Japla, Hussainabad",
            is_open: found.is_open !== false && (found as any).isOpen !== false,
            order_mode: found.order_mode || "Menu",
            phone: found.phone || "",
            menu: Array.isArray(found.menu_json) ? found.menu_json : Array.isArray((found as any).items) ? (found as any).items : [],
            items: Array.isArray((found as any).items) ? (found as any).items : Array.isArray(found.menu_json) ? found.menu_json : [],
          };
          setShop(normalized);
          let it: any[] = [];
          if (Array.isArray(normalized.items) && normalized.items.length) it = normalized.items;
          else if (Array.isArray(normalized.menu) && normalized.menu.length) it = normalized.menu;
          else it = INITIAL_MENU_ITEMS.filter((m: any) => String(m.shop_id) === String(id));
          setItems(it.map((x: any, idx: number) => ({
            id: String(x.id || `${id}-item-${idx + 1}`),
            name: String(x.name || "Special Item"),
            price: safeN(x.price),
            in_stock: x.in_stock !== false,
            category: x.category || "",
          })));
        }
      });
    }

    return () => {
      cancelled = true;
      if (unsub) unsub();
    };
  }, [id]);

  // Cart & Checkout state
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!shop?.id) return;
    try {
      const existing = JSON.parse(localStorage.getItem("cravecarts_global_cart") || "[]");
      if (Array.isArray(existing) && cart.length === 0) {
        const forThisShop = existing
          .filter((x: any) => String(x.shop_id) === String(shop.id))
          .map((x: any) => ({ ...x, price: safeN(x.price), quantity: Math.max(1, safeN(x.quantity) || 1), qty: Math.max(1, safeN(x.qty) || 1) }));
        if (forThisShop.length > 0) {
          setCart(forThisShop);
        }
      }
    } catch {}
  }, [shop?.id]);

  useEffect(() => {
    if (!shop?.id) return;
    try {
      const existing = JSON.parse(localStorage.getItem("cravecarts_global_cart") || "[]");
      const otherShops = Array.isArray(existing)
        ? existing.filter((x: any) => String(x.shop_id) !== String(shop.id))
        : [];
      const currentMapped = cart.map((c: any) => ({
        id: String(c.id),
        name: String(c.name),
        price: safeN(c.price),
        quantity: Math.max(1, safeN(c.quantity || c.qty || 1)),
        shop_id: String(shop.id),
        shop_name: String(shop.name || "Shop"),
      }));
      localStorage.setItem("cravecarts_global_cart", JSON.stringify([...otherShops, ...currentMapped]));
      window.dispatchEvent(new Event("cravecarts-cart-updated"));
    } catch {}
  }, [cart, shop?.id, shop?.name]);
  const [pastOrdersCount, setPastOrdersCount] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cravecarts_customer_profile") || "null");
      if (saved && typeof saved === "object") {
        if (saved.customerName) setCustomerName(saved.customerName);
        if (saved.customerPhone) setCustomerPhone(saved.customerPhone);
        if (saved.address) setAddress(saved.address);
        if (saved.landmark) setLandmark(saved.landmark);
        if (saved.pinCode) setPinCode(saved.pinCode);
        if (saved.customerName || saved.customerPhone) setAutoFilledProfile(true);
      }
    } catch {}
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [autoFilledProfile, setAutoFilledProfile] = useState(false);
  const [fulfillment, setFulfillment] = useState<'Delivery' | 'Pickup'>('Delivery');
  const [pickupSlot, setPickupSlot] = useState('15 min');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Prepaid'>('COD');

  // Address & Checkout details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pinCode, setPinCode] = useState('822116');
  const [utr, setUtr] = useState('');

  // Kirana List Photo Mode state
  const [listPhoto, setListPhoto] = useState<string | null>(null);
  const [listNote, setListNote] = useState('');

const [tipAmount, setTipAmount] = useState(0);
  const cartTotal = cart.reduce((sum, item) => sum + safeN(item.price) * Math.max(1, safeN(item.quantity || (item as { qty?: number }).qty || 1)), 0);
  const isFirstFiveOrders = pastOrdersCount < 5;
  const isFreeDelivery = isFirstFiveOrders || cartTotal > 199;
  const deliveryFee = fulfillment === 'Delivery' ? (isFreeDelivery ? 0 : 20) : 0;
  const platformFee = safeN(cartTotal) > 0 ? (isFirstFiveOrders ? 0 : 5) : 0;
  const grandTotal = Math.max(0, safeN(cartTotal) + safeN(deliveryFee) + safeN(platformFee) + safeN(tipAmount));

  useEffect(() => {
    const cleanPhone = (customerPhone || "").replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      setPastOrdersCount(0);
      return;
    }
    let localCount = 0;
    try {
      const prev = JSON.parse(localStorage.getItem("cravecarts_my_orders") || "[]");
      localCount = prev.filter((o: any) => String(o.phone || "").replace(/\D/g, "").slice(-10) === cleanPhone).length;
    } catch {}
    setPastOrdersCount(localCount);

    fetch("https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs6IaFhKCGKE5T96o7zuLhLj3d4saVbmShySRKXd4dNaPnZg5VsGXKw/exec")
      .then((r) => r.json())
      .then((res) => {
        if (res && Array.isArray(res.orders)) {
          const sheetCount = res.orders.filter(
            (o: any) => String(o.phone || "").replace(/\D/g, "").slice(-10) === cleanPhone
          ).length;
          setPastOrdersCount(Math.max(localCount, sheetCount));
        }
      })
      .catch(() => {});
  }, [customerPhone]);

  const handleAddToCart = (item: any) => {
    if (isRestrictedContent(item.name)) {
      toast.error('This item contains prohibited terms and cannot be added.');
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(1, safeN(i.quantity) + 1), price: safeN(i.price || item.price) } : i);
      }
      return [...prev, { id: String(item.id), shop_id: String(shop.id), shop_name: String(shop.name || "Shop"), name: String(item.name || "Item"), price: safeN(item.price), quantity: 1 }];
    });
    toast.dismiss(); toast.success(`${item.name} added to cart`, { duration: 1000 });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const compressed = await compressImage(e.target.files[0], 80);
      setListPhoto(compressed);
      toast.success('List photo compressed & uploaded successfully!');
    }
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();

    const istHour = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        hour12: false,
      }).format(new Date())
    );
    if (istHour >= 23 || istHour < 7) {
      toast.error("Delivery is closed after 11:00 PM. Orders resume at 7:00 AM.");
      return;
    }

    if (!validatePinCode(pinCode)) {
      toast.error('Orders strictly limited to Pin Code 822116 (Japla/Hussainabad)!');
      return;
    }

    if (!validateIndianMobile(customerPhone)) {
      toast.error('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (shop.order_mode === 'Menu' && cart.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }

    if (shop.order_mode === 'KiranaList' && !listPhoto && !listNote) {
      toast.error('Please upload a photo or write your list notes.');
      return;
    }

    if (fulfillment === 'Pickup' && grandTotal >= 500 && paymentMethod === 'COD') {
      toast.error('Prepaid UPI is mandatory for pickup orders above ₹500.');
      return;
    }

    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const itemsSummary = shop.order_mode === "Menu"
      ? cart.map((i: any) => i.name + " x" + i.quantity).join(", ")
      : ("Kirana List: " + (listNote || "Photo Attached"));
    const params = new URLSearchParams({
      action: "add",
      id: orderId,
      shop: shop.name,
      pickup: (shop as Record<string, any>).location || "Japla",
      customer: customerName || "Customer (" + customerPhone + ")",
      address: fulfillment === "Delivery" ? (address + ", " + landmark + " (" + pinCode + ")") : "Shop Pickup",
      total: String(grandTotal),
      payment: paymentMethod,
      status: "ReadyForDispatch",
      phone: customerPhone,
      items: itemsSummary
    });
    fetch("https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec?" + params.toString(), { mode: "no-cors", keepalive: true }).catch(() => {});
    try {
      localStorage.setItem(
        "cravecarts_customer_profile",
        JSON.stringify({ customerName, customerPhone, address, landmark, pinCode })
      );
    } catch {}
    toast.success('Order placed successfully!');
    try {
      const prev = JSON.parse(localStorage.getItem("cravecarts_my_orders") || "[]");
      prev.unshift({ id: orderId, shop: shop.name, items: itemsSummary, phone: customerPhone, date: new Date().toISOString() });
      localStorage.setItem("cravecarts_my_orders", JSON.stringify(prev.slice(0, 20)));
    } catch {}

    const lines = shop.order_mode === "Menu" ? cart.map((i: any) => `${i.name} x${i.quantity} = Rs.${safeN(i.price) * safeN(i.quantity)}`).join("\n") : `List: ${listNote || "Photo attached"}`;

    // Clear cart immediately before redirect
    setCart([]);
    try {
      const existing = JSON.parse(localStorage.getItem("cravecarts_global_cart") || "[]");
      const other = Array.isArray(existing) ? existing.filter((x: any) => String(x.shop_id) !== String(shop.id)) : [];
      localStorage.setItem("cravecarts_global_cart", JSON.stringify(other));
      window.dispatchEvent(new Event("cravecarts-cart-updated"));
    } catch {}

    // WhatsApp number
    let raw = String(shop?.whatsapp || shop?.phone || "").replace(/\D/g, "");
    if (raw.length < 10) {
      try {
        const saved = JSON.parse(localStorage.getItem("crave_custom_shops") || "[]");
        const local = Array.isArray(saved) ? saved.find((s: any) => String(s.id) === String(shop.id)) : null;
        const num = String(local?.whatsapp || local?.phone || "");
        const d = num.replace(/\D/g, "");
        if (d.length >= raw.length) raw = d;
      } catch {}
    }
    const last10 = raw.length >= 10 ? raw.slice(-10) : raw;
    const formattedPhone = last10.length === 10 ? "91" + last10 : (raw || "917209000000");
    const trackUrl = "https://cravecarts.vercel.app/track/" + orderId;
    const waText = encodeURIComponent(
      `Order ID: ${orderId}\nShop: ${shop.name}\nItems:\n${lines}\nSubtotal: Rs.${cartTotal}\nTotal: Rs.${grandTotal}\nCustomer: ${customerName}\nPhone: ${customerPhone}\nAddress: ${address}, ${landmark}\nPin: 822116 (Japla)\nOrder For: ${fulfillment}\nPayment: ${paymentMethod}\nTrack: ${trackUrl}`
    );
    const waUrl = `https://wa.me/${formattedPhone}?text=${waText}`;
    try { window.location.assign(waUrl); } catch { window.location.href = waUrl; }
    setTimeout(() => { window.location.href = `/track/${orderId}`; }, 800);
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-6 max-w-4xl text-white">Loading shop...</div>;
  }
  if (!shop) {
    return <div className="container mx-auto px-4 py-6 max-w-4xl text-white">Shop not found.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6">
        <ArrowLeft size={16} /> Back to Shops
      </Link>

      {/* Shop Info Header */}
      <div className="card p-6 mb-8 bg-slate-900 border-slate-800">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl font-bold text-white mb-1">{shop.name}</h1>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Order from ${shop.name} on CraveCarts (Japla 822116): ${typeof window !== "undefined" ? window.location.href : "https://cravecarts.vercel.app"}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-950/70 px-3 py-1.5 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-colors"
              >
                <span>📲</span>
                <span>Share on WhatsApp</span>
              </a>
            </div>
            <p className="text-slate-400 text-sm mb-2">{shop.category}</p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <MapPin size={14} className="text-cyan-500" />
              {shop.landmark}
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${shop.is_open ? 'bg-emerald-900/50 text-emerald-400' : 'bg-red-900/50 text-red-400'}`}>
            {shop.is_open ? 'OPEN' : 'CLOSED'}
          </span>
        </div>
      </div>

      {/* Mode A: Standard Menu Mode */}
      {shop.order_mode === 'Menu' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-lg font-bold text-white mb-4">Menu Items</h2>
            {items.length === 0 ? (
              <p className="text-slate-400 text-sm py-6">No items added yet</p>
            ) : items.map(item => (
              <div key={item.id} className="card p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-200">{item.name}</h3>
                  <p className="text-cyan-400 font-semibold text-sm">₹{item.price}</p>
                </div>
                <button
                  onClick={() => handleAddToCart(item)}
                  className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-bold"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>

          {/* Cart Sidebar */}
          <div className="card p-5 h-fit bg-slate-900 border-slate-800">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <ShoppingBag size={18} /> Your Cart
            </h2>

            {cart.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">Your cart is empty</p>
            ) : (
              <div className="space-y-3 mb-6">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-sm gap-2">
                    <span className="text-slate-300 flex-1">{item.name}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(0, safeN(i.quantity) - 1) } : i).filter(i => safeN(i.quantity) >= 1))} className="w-6 h-6 rounded bg-slate-800 text-white text-xs">-</button>
                      <span className="text-white w-6 text-center">{item.quantity}</span>
                      <button type="button" onClick={() => setCart(prev => prev.map(i => i.id === item.id ? { ...i, quantity: safeN(i.quantity) + 1 } : i))} className="w-6 h-6 rounded bg-slate-800 text-white text-xs">+</button>
                      <button type="button" onClick={() => setCart(prev => prev.filter(i => i.id !== item.id))} className="ml-1 text-red-400 text-xs">✕</button>
                    </div>
                    <span className="font-bold text-white">₹{item.price * item.quantity}</span>
                  </div>
                ))}
                <div className="border-t border-slate-800 pt-3 flex justify-between text-base font-bold text-white">
                  <span>Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Mode B: Bulk List Photo Mode */
        <div className="card p-6 mb-8 bg-slate-900 border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-white">Upload Handwritten Grocery/Medicine List</h2>
          <p className="text-xs text-slate-400">Upload a clear photo of your handwritten grocery or medicine list (Minimum order: ₹300+).</p>

          <div className="border-2 border-dashed border-slate-700 p-6 rounded-xl text-center">
            <Upload className="mx-auto text-slate-500 mb-2" size={32} />
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" id="photo-upload" />
            <label htmlFor="photo-upload" className="cursor-pointer text-cyan-400 font-bold hover:underline">
              Choose Photo
            </label>
            {listPhoto && <p className="text-xs text-emerald-400 mt-2">✓ List photo attached</p>}
          </div>

          <textarea
            placeholder="Or type your items list here..."
            value={listNote}
            onChange={(e) => setListNote(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
            rows={4}
          />
        </div>
      )}

      {/* Checkout Section */}
      <form onSubmit={handleCheckout} className="card p-6 mt-8 bg-slate-900 border-slate-800 space-y-6">
        <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-white">Checkout Details</h2>
                {autoFilledProfile && (
                  <span className="rounded-full bg-cyan-950 border border-cyan-700/60 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                    ✓ Saved details auto-filled
                  </span>
                )}
              </div>
              {isFirstFiveOrders && (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                  🎁 Welcome Offer Active: Order #{pastOrdersCount + 1} of 5 — Free Delivery + ₹0 Platform Fee ({Math.max(0, 4 - pastOrdersCount)} Free Orders Left)
                </div>
              )}
            </div>

        {/* Fulfillment Mode Toggle */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setFulfillment('Delivery')}
            className={`p-4 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
              fulfillment === 'Delivery'
                ? 'border-cyan-500 bg-cyan-950/30 text-cyan-400'
                : 'border-slate-800 bg-slate-950 text-slate-400'
            }`}
          >
            <Truck size={18} /> Home Delivery ({isFreeDelivery ? 'FREE' : '₹20'})
          </button>
          <button
            type="button"
            onClick={() => setFulfillment('Pickup')}
            className={`p-4 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
              fulfillment === 'Pickup'
                ? 'border-cyan-500 bg-cyan-950/30 text-cyan-400'
                : 'border-slate-800 bg-slate-950 text-slate-400'
            }`}
          >
            <Store size={18} /> Shop Pickup (₹0)
          </button>
        </div>

        {fulfillment === 'Delivery' && (
          <p className="text-xs text-cyan-400 font-medium italic">
            🛵 Hum aapka samay, paisa aur petrol teeno bachate hain!
          </p>
        )}

        {/* Form Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Your Name"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
          />
          <input
            type="tel"
            placeholder="10-digit Mobile Number"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
          />
          {fulfillment === 'Delivery' && (
            <>
              <input
                type="text"
                placeholder="Full Address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
<GpsLocationPin onPinLocation={(url) => setAddress((prev: string) => prev.includes("maps.google.com") ? prev.replace(/https:\/\/maps\.google\.com\/\?q=[^\s]+/, url) : (prev.trim() ? prev.trim() + " | GPS: " + url : "GPS: " + url))} />
              <input
                type="text"
                placeholder="Landmark (e.g. Near JP Chowk)"
                required
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </>
          )}
        </div>

        {/* Payment Options */}
        <div className="space-y-4">
          <h3 className="text-md font-bold text-white">Payment Method</h3>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'COD'}
                onChange={() => setPaymentMethod('COD')}
                className="accent-cyan-500"
              />
              Cash on Delivery (COD)
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'Prepaid'}
                onChange={() => setPaymentMethod('Prepaid')}
                className="accent-cyan-500"
              />
              Prepaid UPI
            </label>
          </div>

          {paymentMethod === 'Prepaid' && (
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <p className="text-xs text-slate-400">Pay using UPI ID: <span className="font-bold text-cyan-400">{INITIAL_ADMIN_SETTINGS.upi_id}</span></p>
              <input
                type="text"
                placeholder="Enter 12-digit UTR/Transaction ID"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-sm text-white"
              />
            </div>
          )}
        </div>
          {/* Detailed Order & Charges Summary */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">
              Order Summary &amp; Bill Details
            </h3>
            <BillSummaryCard
              itemTotal={cartTotal}
              deliveryFee={deliveryFee}
              isFirstFiveOrders={isFirstFiveOrders}
              platformFee={platformFee}
              onTotalChange={(_total, tip) => setTipAmount(tip)}
            />
            {Number(0) > 0 && (
              <div className="flex items-center justify-between rounded-xl bg-emerald-950/60 border border-emerald-700/50 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                <span>🪙 Coin Discount Applied</span>
                <span>- ₹{0}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
          className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl text-lg transition-colors"
        >
          Confirm Order (₹{grandTotal})
        </button>
      </form>
    
      <ShopReviews shopId={String(shop.id)} shopName={shop.name} />
    </div>
  );
}
