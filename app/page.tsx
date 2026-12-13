"use client";
import HeaderLocationBar from "@/components/HeaderLocationBar";
import AllServicesTabBar from "@/components/AllServicesTabBar";
import FoodDiscoveryBar from "@/components/FoodDiscoveryBar";
import SmartInstallBanner from "@/components/SmartInstallBanner";
import { fetchSheetApprovedShops } from "@/lib/liveShops";

import { useState, useEffect  } from 'react';
import { INITIAL_SHOPS, INITIAL_MENU_ITEMS } from '@/lib/mockStore';
import { Shop } from '@/types';
import Link from 'next/link';
import { Store, Clock, MapPin } from 'lucide-react';

const CATEGORIES = ['All', 'Hotels & Food', 'Sweets', 'Kirana & Ration', 'Snacks & Cold Drinks', 'Fresh Meat', 'Medical', 'Groceries & Dairy', 'Fruits & Vegetables', 'OTC Medicines & Baby Care', 'Puja Essentials', 'Hardware & Electric Shops'];


function getDemoShopPhoto(shop: any): string {
  const custom = shop?.image || shop?.photo || shop?.photoUrl || shop?.banner || shop?.img;
  if (custom && typeof custom === "string" && custom.trim().length > 5) return custom.trim();
  const name = String(shop?.name || "").toLowerCase();
  const cat = String(shop?.category || "").toLowerCase();
  if (name.includes("gupta") || cat.includes("sweet")) {
    return "https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=800&q=80&auto=format&fit=crop";
  }
  if (name.includes("crown") || name.includes("aakashdeep") || name.includes("amardeep") || name.includes("sunil") || name.includes("saurabh") || name.includes("g-raphy") || cat.includes("hotel") || cat.includes("food")) {
    return "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("vegetable") || cat.includes("fruit") || name.includes("sabzi") || name.includes("fruit")) {
    return "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("kirana") || cat.includes("ration")) {
    return "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("medical")) {
    return "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("hardware") || cat.includes("electric") || name.includes("hardware") || name.includes("electrical")) {
    return "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80&auto=format&fit=crop";
  }
  return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80&auto=format&fit=crop";
}


function normalizeCategory(raw: any): string {
  const c = String(raw || "").trim().toLowerCase();
  if (!c) return "Hotels & Food";
  if (c.includes("kirana") || c.includes("ration")) return "Kirana & Ration";
  if (c.includes("grocer") || c.includes("dairy")) return "Groceries & Dairy";
  if (c.includes("hotel") || c.includes("food")) return "Hotels & Food";
  if (c.includes("sweet")) return "Sweets";
  if (c.includes("snack") || c.includes("cold")) return "Snacks & Cold Drinks";
  if (c.includes("meat") || c.includes("fish")) return "Fresh Meat";
  if (c.includes("medic")) return "Medical";
  if (c.includes("fruit") || c.includes("veget")) return "Fruits & Vegetables";
  if (c.includes("baby") || c.includes("otc")) return "OTC Medicines & Baby Care";
  if (c.includes("puja")) return "Puja Essentials";
  if (c.includes("hardware") || c.includes("electric")) return "Hardware & Electric Shops";
  return String(raw).trim();
}

function isRealAddedShop(shop: any): boolean {
  const id = String(shop?.id || "");
  return (
    shop?.isDemo === false ||
    id.startsWith("custom-") ||
    id.startsWith("partner-") ||
    id.startsWith("real-") ||
    Boolean(shop?.photo && String(shop.photo).startsWith("data:image"))
  );
}

function getMatchingItemsForShop(shop: any, query: string): any[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const shopMenu = Array.isArray(shop?.menu)
    ? shop.menu
    : Array.isArray(shop?.items)
    ? shop.items
    : typeof INITIAL_MENU_ITEMS !== "undefined" && Array.isArray(INITIAL_MENU_ITEMS)
    ? INITIAL_MENU_ITEMS.filter((m: any) => String(m.shop_id) === String(shop?.id))
    : [];
  return shopMenu.filter(
    (item: any) =>
      String(item?.name || "").toLowerCase().includes(q) ||
      String(item?.category || "").toLowerCase().includes(q)
  );
}

export default function Home() {
  const [nightClosed, setNightClosed] = useState(false);

  useEffect(() => {
    const checkNight = () => {
      const istHour = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          hour12: false,
        }).format(new Date())
      );
      setNightClosed(istHour >= 23 || istHour < 7);
    };
    checkNight();
    const timer = setInterval(checkNight, 60000);
    return () => clearInterval(timer);
  }, []);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [globalSearch, setGlobalSearch] = useState("");
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [dynamicShops, setDynamicShops] = useState<any[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("crave_veg_only");
      if (saved === "true") setPureVegOnly(true);
    } catch {}
    const handler = (e: any) => setPureVegOnly(Boolean(e?.detail));
    window.addEventListener("crave-veg-filter", handler);
    return () => window.removeEventListener("crave-veg-filter", handler);
  }, []);

  // Load published/approved shops from admin (localStorage) + Google Sheet sync
  useEffect(() => {
    let cancelled = false;
    const loadLocal = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("crave_custom_shops") || "[]");
        if (Array.isArray(saved)) return saved;
      } catch {}
      return [];
    };
    const normalizeName = (s: any) => String(s?.name || "").trim().toLowerCase().replace(/\s+/g, " ");
    const merge = (local: any[], remote: any[]) => {
      const byKey = new Map<string, any>();
      // remote first so remote wins
      [...remote, ...local].forEach((s) => {
        if (!s) return;
        const key = String(s?.id || "").trim() || ("name:" + normalizeName(s));
        const nameKey = "name:" + normalizeName(s);
        if (byKey.has(key) || byKey.has(nameKey)) return;
        byKey.set(key, s);
        byKey.set(nameKey, s);
      });
      const seen = new Set<string>();
      const out: any[] = [];
      byKey.forEach((s, k) => {
        if (seen.has(k)) return;
        // only emit primary entries (id or name key first occurrence)
        out.push(s);
      });
      // dedupe out by reference
      const uniq = Array.from(new Set(out));
      return uniq;
    };
    setDynamicShops(loadLocal());
    fetchSheetApprovedShops()
      .then((remote) => {
        if (cancelled) return;
        const live = (remote || []).map((s: any) => ({
          ...s,
          isDemo: false,
          is_open: s?.isOpen !== false,
          landmark: s?.address || s?.landmark || "Japla, Hussainabad",
          phone: s?.phone || "",
          pin_code: "822116",
          owner_name: s?.name || "",
          order_mode: "Menu",
          completed_orders_count: 0,
          free_trial_limit: 0,
          is_active: true,
          menu: Array.isArray(s?.items) ? s.items : [],
          items: Array.isArray(s?.items) ? s.items : [],
        }));
        setDynamicShops((prev) => merge(prev, live));
      })
      .catch(() => {});
    const onStorage = (e: StorageEvent) => {
      if (e.key === "crave_custom_shops") setDynamicShops(loadLocal());
    };
    const onCustom = () => setDynamicShops(loadLocal());
    window.addEventListener("storage", onStorage);
    window.addEventListener("crave-shops-updated", onCustom);
    const refreshRemote = () => {
      fetchSheetApprovedShops()
        .then((remote) => {
          if (cancelled) return;
          const live = (remote || []).map((s: any) => ({
            ...s,
            isDemo: false,
            is_open: s?.isOpen !== false,
            landmark: s?.address || s?.landmark || "Japla, Hussainabad",
            phone: s?.phone || "",
            pin_code: "822116",
            owner_name: "",
            order_mode: "Menu",
            completed_orders_count: 0,
            free_trial_limit: 0,
            is_active: true,
            menu: Array.isArray(s?.items) ? s.items : [],
            items: Array.isArray(s?.items) ? s.items : [],
          }));
          setDynamicShops((prev) => merge(prev, live));
        })
        .catch(() => {});
    };
    const onFocus = () => refreshRemote();
    const onVisibility = () => { if (document.visibilityState === "visible") refreshRemote(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("crave-shops-updated", onCustom);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const isApprovedShop = (shop: any) => {
    const st = String(shop?.status || "").toLowerCase().trim();
    if (st) {
      if (["blacklisted","denied","pending_approval"].includes(st)) return false;
      if (!["approved","active","live"].includes(st)) return false;
    }
    if (shop?.blacklisted === true) return false;
    if (shop?.deleted === true) return false;
    return true;
  };

  const normalizedDynamic = dynamicShops
    .filter((s) => isApprovedShop(s))
    .map((s: any) => ({
      ...s,
      isDemo: false,
      is_open: s?.isOpen !== false && s?.is_open !== false,
      landmark: s?.address || s?.landmark || s?.location || "Japla, Hussainabad",
      category: normalizeCategory(s?.category || "Hotels & Food"),
      menu: Array.isArray(s?.menu) ? s.menu : Array.isArray(s?.items) ? s.items : [],
      items: Array.isArray(s?.items) ? s.items : Array.isArray(s?.menu) ? s.menu : [],
    }));

  const nonVegCategories = ["Meat", "Fish", "Eggs", "Fresh Meat", "Mutton"];
  const allShopsRaw = (pureVegOnly
    ? [...INITIAL_SHOPS, ...normalizedDynamic].filter((s: any) => !nonVegCategories.includes(s.category))
    : [...INITIAL_SHOPS, ...normalizedDynamic]);

  const allShops = allShopsRaw.map((s: any) => ({ ...s, isDemo: false }));

  const orderedShops = [...allShops].reverse();

  const baseShops = orderedShops;
  const filteredShops = selectedCategory === 'All'
    ? baseShops
    : baseShops.filter((s: any) => s.category === selectedCategory).filter((shop: any) => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return true;
    const matchShop =
      String(shop?.name || "").toLowerCase().includes(q) ||
      String(shop?.category || "").toLowerCase().includes(q) ||
      String(shop?.address || shop?.location || "").toLowerCase().includes(q);
    const matchItems = getMatchingItemsForShop(shop, q).length > 0;
    return matchShop || matchItems;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <AllServicesTabBar />
      <div className="max-w-6xl mx-auto px-4 pt-4">
        <HeaderLocationBar />
        <FoodDiscoveryBar />
      </div>
      {/* PWA Install Prompt Banner */}
      <SmartInstallBanner />

      {/* Category Pills */}
      <div className="mb-4 px-1">
        <div className="relative mx-auto max-w-2xl">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            🔍
          </span>
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search shops, hotels, sweets, or dishes (e.g. Paneer, Biryani, Rasgulla)..."
            className="w-full rounded-2xl border border-slate-700/80 bg-slate-900/90 pl-11 pr-20 py-3 text-sm text-white placeholder-slate-400 shadow-lg focus:border-cyan-400 focus:outline-none"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
        {CATEGORIES.filter((cat) => {
          if (!pureVegOnly) return true;
          const hidden = ["Fresh Meat", "Mutton", "Fish", "Eggs", "Chicken", "Egg Curry"];
          return !hidden.includes(cat);
        }).map(cat => {
          let href = null;
          if (cat === 'Fresh Meat') href = '/meat';
          else if (cat === 'Puja Essentials') href = '/puja';
          else if (cat === 'OTC Medicines & Baby Care' || cat === 'Medical') href = '/medicine';
          else if (cat === 'Groceries & Dairy') href = '/dairy';
          else if (cat === 'Puja Essentials') href = '/puja';
          else if (cat === 'OTC Medicines & Baby Care' || cat === 'Medical') href = '/medicine';
          else if (cat === 'Groceries & Dairy') href = '/dairy';

          if (href) {
            return (
              <Link key={cat} href={href} className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors bg-slate-800 text-slate-300 hover:bg-slate-700">
                {cat}
              </Link>
            );
          }
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Shops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

      {nightClosed && (
        <div className="col-span-full mb-2 rounded-2xl border border-amber-500/40 bg-slate-900/90 px-4 py-3 text-center text-sm font-semibold text-amber-300 shadow-md">
          Delivery is closed after 11:00 PM. Orders resume at 7:00 AM.
        </div>
      )}
      {filteredShops.map((shop) => (
          <Link href={`/shop/${shop.id}`} key={shop.id} className="card p-5 group ${((nightClosed && isRealAddedShop(shop)) || !shop.is_open) ? 'grayscale opacity-75' : ''}" style={((nightClosed && isRealAddedShop(shop)) || !shop.is_open) ? { filter: "grayscale(100%)", opacity: 0.78 } : undefined}>
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-bold group-hover:text-cyan-400 transition-colors">{/* Zomato-style Demo/Original Shop Photo Banner */}
                  <div className="relative -mx-4 -mt-4 mb-3 h-40 sm:h-44 overflow-hidden rounded-t-2xl bg-slate-800">
                    <img
                      src={getDemoShopPhoto(shop)}
                      alt={String(shop.name || '')}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105 z-0"
                      loading="lazy"
                     style={((nightClosed && isRealAddedShop(shop)) || !shop.is_open) ? { filter: "grayscale(100%) contrast(0.92)" } : undefined} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent ${((nightClosed && isRealAddedShop(shop)) || !shop.is_open) ? 'grayscale contrast-90' : ''}" />
          {((nightClosed && isRealAddedShop(shop)) || !shop.is_open) && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/45">
              <span className="rounded-full bg-slate-950/90 border-2 border-slate-400 px-5 py-2 text-base sm:text-lg font-extrabold uppercase tracking-widest text-white shadow-xl">
                Closed
              </span>
            </div>
          )}
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-blue-600/95 px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
                      {shop.category || "Featured"}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white shadow">
                      <span>★</span>
                      <span>4.3</span>
                    </span>
                  </div>
                  {shop.name}</h3>
            </div>
            <p className="text-sm text-slate-400 mb-4">{shop.category}</p>
          {(() => {
            const matchedDishes = getMatchingItemsForShop(shop, globalSearch);
            if (!globalSearch.trim() || matchedDishes.length === 0) return null;
            return (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {matchedDishes.slice(0, 3).map((d: any, idx: number) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-cyan-500/40 bg-cyan-950/70 px-2 py-0.5 text-[11px] font-semibold text-cyan-300"
                  >
                    🍽️ {d.name} • ₹{d.price}
                  </span>
                ))}
              </div>
            );
          })()}
          <div className="flex items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <MapPin size={14} />
                {shop.landmark}
              </div>
              <div className="flex items-center gap-1">
                <Clock size={14} />
                ~25 mins
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
