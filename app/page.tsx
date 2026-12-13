"use client";
import { useState, useEffect } from "react";
import { subscribeShopsRealtime } from "@/lib/realtimeSync";
import { INITIAL_SHOPS, INITIAL_MENU_ITEMS } from "@/lib/mockStore";
import { Shop } from "@/types";
import Link from "next/link";
import { MapPin, Clock, Home, Utensils, IceCream, ShoppingBasket, Fish, Wrench, Grid } from "lucide-react";
import BottomNavigation from "@/components/BottomNavigation";

const CATEGORIES = [
  { id: "Foods", label: "Foods", icon: Utensils },
  { id: "Sweets", label: "Sweets", icon: IceCream },
  { id: "Groceries", label: "Groceries", icon: ShoppingBasket },
  { id: "Meat & Fish", label: "Meat & Fish", icon: Fish },
  { id: "Home Services", label: "Home Services", icon: Wrench },
  { id: "All", label: "All", icon: Grid },
];

function getDemoShopPhoto(shop: any): string {
  const custom = shop?.image || shop?.photo || shop?.photoUrl || shop?.banner || shop?.img;
  if (custom && typeof custom === "string" && custom.trim().length > 5) return custom.trim();
  const name = String(shop?.name || "").toLowerCase();
  const cat = String(shop?.category || "").toLowerCase();
  if (name.includes("gupta") || cat.includes("sweet")) {
    return "https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=800&q=80&auto=format&fit=crop";
  }
  if (name.includes("crown") || name.includes("aakashdeep") || name.includes("amardeep") || name.includes("sunil") || name.includes("saurabh") || name.includes("g-raphy") || cat.includes("hotel") || cat.includes("food") || cat.includes("foods")) {
    return "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("vegetable") || cat.includes("fruit") || name.includes("sabzi") || name.includes("fruit")) {
    return "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("kirana") || cat.includes("ration") || cat.includes("grocer")) {
    return "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("medical")) {
    return "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("hardware") || cat.includes("electric") || name.includes("hardware") || name.includes("electrical")) {
    return "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80&auto=format&fit=crop";
  }
  if (cat.includes("meat") || cat.includes("fish")) {
    return "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80&auto=format&fit=crop";
  }
  return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80&auto=format&fit=crop";
}

function normalizeCategory(raw: any): string {
  const c = String(raw || "").trim().toLowerCase();
  if (!c) return "Foods";
  if (c.includes("kirana") || c.includes("ration")) return "Groceries";
  if (c.includes("grocer") || c.includes("dairy")) return "Groceries";
  if (c.includes("hotel") || c.includes("food")) return "Foods";
  if (c.includes("sweet")) return "Sweets";
  if (c.includes("snack") || c.includes("cold")) return "Foods";
  if (c.includes("meat") || c.includes("fish")) return "Meat & Fish";
  if (c.includes("medic")) return "Groceries";
  if (c.includes("fruit") || c.includes("veget")) return "Groceries";
  if (c.includes("baby") || c.includes("otc")) return "Groceries";
  if (c.includes("puja")) return "Groceries";
  if (c.includes("hardware") || c.includes("electric")) return "Groceries";
  return String(raw).trim();
}

function isApprovedShop(shop: any): boolean {
  const st = String(shop?.status || "").toLowerCase().trim();
  if (st) {
    if (["blacklisted", "denied", "pending_approval"].includes(st)) return false;
    if (!["approved", "active", "live"].includes(st)) return false;
  }
  if (shop?.blacklisted === true) return false;
  if (shop?.deleted === true) return false;
  return true;
}

function getMatchingItemsForShop(shop: any, query: string): any[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const shopMenu = Array.isArray(shop?.menu)
    ? shop.menu
    : Array.isArray(shop?.items)
    ? shop.items
    : Array.isArray(INITIAL_MENU_ITEMS)
    ? INITIAL_MENU_ITEMS.filter((m: any) => String(m.shop_id) === String(shop?.id))
    : [];
  return shopMenu.filter(
    (item: any) =>
      String(item?.name || "").toLowerCase().includes(q) ||
      String(item?.category || "").toLowerCase().includes(q)
  );
}

function filterShopsByCategory(shops: any[], category: string): any[] {
  if (category === "All") return shops;
  if (category === "Home Services") return shops.filter((s) => s.category === "Home Services");
  return shops.filter((s) => s.category === category);
}

export default function HomePage() {
  const [nightClosed, setNightClosed] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Foods");
  const [globalSearch, setGlobalSearch] = useState("");
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [dynamicShops, setDynamicShops] = useState<any[]>([]);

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

  useEffect(() => {
    try {
      const saved = localStorage.getItem("crave_veg_only");
      if (saved === "true") setPureVegOnly(true);
    } catch {}
    const handler = (e: any) => setPureVegOnly(Boolean(e?.detail));
    window.addEventListener("crave-veg-filter", handler);
    return () => window.removeEventListener("crave-veg-filter", handler);
  }, []);

  useEffect(() => {
    const unsub = subscribeShopsRealtime((shops) => {
      setDynamicShops(shops);
    });
    return () => unsub();
  }, []);

  const normalizedDynamic = dynamicShops
    .filter((s) => isApprovedShop(s))
    .map((s: any) => {
      let pinnedRank = s?.pinned_rank;
      let pinExpiresAt = s?.pin_expires_at;
      if (pinExpiresAt && new Date(pinExpiresAt) <= new Date()) {
        pinnedRank = null;
        pinExpiresAt = null;
      }
      return {
        ...s,
        pinned_rank: pinnedRank,
        pin_expires_at: pinExpiresAt,
        isDemo: false,
        is_open: s?.isOpen !== false && s?.is_open !== false,
        landmark: s?.address || s?.landmark || s?.location || "Japla, Hussainabad",
        category: normalizeCategory(s?.category || "Foods"),
        menu: Array.isArray(s?.menu) ? s.menu : Array.isArray(s?.items) ? s.items : [],
        items: Array.isArray(s?.items) ? s.items : Array.isArray(s?.menu) ? s.menu : [],
      };
    });

  const nonVegCategories = ["Meat & Fish"];
  const allShopsRaw = pureVegOnly
    ? [...INITIAL_SHOPS, ...normalizedDynamic].filter((s: any) => !nonVegCategories.includes(s.category))
    : [...INITIAL_SHOPS, ...normalizedDynamic];

  const allShops = allShopsRaw.map((s: any) => ({ ...s, isDemo: false }));

  const sortedShops = [...allShops].sort((a: any, b: any) => {
    const rankA = (a.pinned_rank && (!a.pin_expires_at || new Date(a.pin_expires_at) > new Date())) ? a.pinned_rank : 999;
    const rankB = (b.pinned_rank && (!b.pin_expires_at || new Date(b.pin_expires_at) > new Date())) ? b.pinned_rank : 999;
    if (rankA !== rankB) return rankA - rankB;
    return 0;
  });

  const baseShops = sortedShops;
  const categoryFilteredShops = filterShopsByCategory(baseShops, selectedCategory);

  const filteredShops = globalSearch.trim()
    ? categoryFilteredShops.filter((shop: any) => {
        const q = globalSearch.trim().toLowerCase();
        const matchShop =
          String(shop?.name || "").toLowerCase().includes(q) ||
          String(shop?.category || "").toLowerCase().includes(q) ||
          String(shop?.address || shop?.location || "").toLowerCase().includes(q);
        const matchItems = getMatchingItemsForShop(shop, q).length > 0;
        return matchShop || matchItems;
      })
    : categoryFilteredShops;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Search Bar */}
      <div className="sticky top-16 z-30 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="max-w-6xl mx-auto">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search dishes, sweets, stores or home services..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 shadow-sm"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="sticky top-[68px] z-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 py-2">
        <div className="max-w-6xl mx-auto">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-cyan-600 text-white shadow-lg"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <Icon size={16} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {nightClosed && (
          <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-center text-sm font-medium text-amber-800 dark:text-amber-200">
            Delivery is closed after 11:00 PM. Orders resume at 7:00 AM.
          </div>
        )}

        {filteredShops.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
              <Home size={32} className="text-slate-400" />
            </div>
            <p className="text-lg font-medium text-slate-900 dark:text-white">No listings found matching your filter.</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Try adjusting your search or category selection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredShops.map((shop) => {
              const isClosed = nightClosed || !shop.is_open;
              const Icon = shop.category === "Home Services" ? Wrench : Utensils;
              return (
                <Link
                  key={shop.id}
                  href={shop.category === "Home Services" ? "/home-service" : `/shop/${shop.id}`}
                  className={`group block rounded-2xl border bg-white dark:bg-slate-900 overflow-hidden shadow-sm transition-all hover:shadow-lg ${
                    isClosed ? "opacity-60 grayscale" : ""
                  }`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={getDemoShopPhoto(shop)}
                      alt={String(shop.name || "")}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    {isClosed && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <span className="rounded-full bg-slate-950/90 border border-slate-300 px-4 py-1.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg">
                          Closed
                        </span>
                      </div>
                    )}
                    <div className="absolute top-2 left-2 flex gap-1.5">
                      <span className="rounded-full bg-cyan-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                        {shop.category}
                      </span>
                      {shop.pinned_rank && (!shop.pin_expires_at || new Date(shop.pin_expires_at) > new Date()) && (
                        <span className="rounded-full bg-amber-500 text-slate-950 px-2 py-0.5 text-[10px] font-bold shadow-lg">
                          ⭐ Pinned #{shop.pinned_rank}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-1">
                      {shop.name}
                    </h3>
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} />
                        {shop.landmark}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        ~25 mins
                      </span>
                    </div>
                    {globalSearch.trim() && (
                      (() => {
                        const matchedDishes = getMatchingItemsForShop(shop, globalSearch);
                        if (matchedDishes.length === 0) return null;
                        return (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {matchedDishes.slice(0, 3).map((d: any, idx: number) => (
                              <span
                                key={idx}
                                className="rounded-lg border border-cyan-500/40 bg-cyan-50 dark:bg-cyan-950/30 px-2 py-0.5 text-[11px] font-medium text-cyan-700 dark:text-cyan-300"
                              >
                                {d.name} • ₹{d.price}
                              </span>
                            ))}
                          </div>
                        );
                      })()
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}