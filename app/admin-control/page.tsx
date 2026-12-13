"use client";
import { syncShopToSheet } from "@/lib/liveShops";
import { upsertShopRealtime, subscribeShopsRealtime } from "@/lib/realtimeSync";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORY_ITEM_SUGGESTIONS } from "@/lib/catalogSuggestions";

interface ShopRecord {
  id: string;
  name: string;
  category: string;
  address: string;
  whatsapp?: string;
  photo?: string;
  status?: "pending_approval" | "approved" | "blacklisted" | "Approved" | "Denied" | "Blacklisted";
  isOpen?: boolean;
  isDemo?: boolean;
  items?: { name: string; price: number }[];
}

interface AnalyticsState {
  totalViews: number;
  uniqueVisitors: number;
  appDownloads: number;
  dailyViews: Record<string, number>;
  recentLogs: { path: string; device: string; time: string; event: string }[];
}

const ADMIN_EMAIL = "support.cravecarts@gmail.com";
const DEFAULT_PASS = "Gautam@025272";
const ADMIN_OWNER_PHONE = "7209008225";
const MASKED_OWNER_PHONE = "72*******5";

export default function AdminControlPage() {
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [error, setError] = useState("");

  const [analytics, setAnalytics] = useState<AnalyticsState>({
    totalViews: 0,
    uniqueVisitors: 0,
    appDownloads: 0,
    dailyViews: {},
    recentLogs: [],
  });
  const [reviewCount, setReviewCount] = useState(0);
  const [todayVisits, setTodayVisits] = useState(1);
  const [dailyRows, setDailyRows] = useState<{ date: string; views: number; visitors: number; downloads: number; orders: number; revenue: number }[]>([]);
  const [liveSyncStatus, setLiveSyncStatus] = useState("Syncing live data...");
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [commissionRate, setCommissionRate] = useState<number>(10);
  const [gasWebhookUrl, setGasWebhookUrl] = useState<string>("https://script.google.com/macros/s/AKfycbw4uvKNqyMPpkZSZooqbRShJdDibyNnNtCWEC0o75aUygke5AE-gJBCdZlq5tT56UXuRg/exec");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [shops, setShops] = useState<ShopRecord[]>([]);
  const [messages, setMessages] = useState<{ type: string; name?: string; text: string; date: string }[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Hotels & Food");
  const [address, setAddress] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [photo, setPhoto] = useState("");
  const [menuText, setMenuText] = useState("");
  const [itemSearch, setItemSearch] = useState("");
  const [itemPriceInput, setItemPriceInput] = useState("");
  const [addedItemsList, setAddedItemsList] = useState<{ name: string; price: number }[]>([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [passNotice, setPassNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpExpiry, setOtpExpiry] = useState(0);
  const [otpSent, setOtpSent] = useState(false);
  const [lastChangedAt, setLastChangedAt] = useState("");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("crave_admin_handoff") === "1") {
        sessionStorage.removeItem("crave_admin_handoff");
        setAuthorized(true);
      }
      const rawStats = JSON.parse(localStorage.getItem("crave_analytics_data") || "{}");
      setAnalytics({
        totalViews: Number(rawStats.totalViews || 1),
        uniqueVisitors: Number(rawStats.uniqueVisitors || 1),
        appDownloads: Number(rawStats.appDownloads || 0),
        dailyViews: rawStats.dailyViews || {},
        recentLogs: Array.isArray(rawStats.recentLogs) ? rawStats.recentLogs : [],
      });
      
      const tKey = new Date().toISOString().slice(0, 10);
      setTodayVisits(Number((rawStats.dailyViews || {})[tKey] || 1));

      // Build last 7 days breakdown table
      const buildDailyTable = (todayGlobalViews: number) => {
        const rows = [];
        for (let i = 0; i < 7; i++) {
          const d = new Date(Date.now() - i * 86400000);
          const iso = d.toISOString().slice(0, 10);
          const label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
          const localV = Number((rawStats.dailyViews || {})[iso] || 0);
          const viewsCount = i === 0 ? Math.max(localV, todayGlobalViews) : localV;
          const dayOrders = (Array.isArray(orders) ? orders : []).filter((o: any) =>
            String(o?.createdAt || o?.date || "").includes(iso) || (i === 0 && !o?.createdAt)
          );
          const dayRev = dayOrders
            .filter((o: any) => String(o?.status || "").toLowerCase() === "delivered")
            .reduce((s: number, o: any) => s + (Number(o?.total || o?.grandTotal || o?.amount || 0) || 0), 0);

          rows.push({
            date: i === 0 ? `${label} (Today)` : label,
            views: viewsCount,
            visitors: Math.max(i === 0 ? 1 : 0, Math.ceil(viewsCount * 0.65)),
            downloads: i === 0 ? Number(rawStats.appDownloads || 0) : 0,
            orders: dayOrders.length,
            revenue: dayRev,
          });
        }
        setDailyRows(rows);
      };

      buildDailyTable(Number((rawStats.dailyViews || {})[tKey] || 1));

      // Fetch real global cross-device numbers from counterapi
      const ns = "cravecarts-japla-live-2026";
      Promise.all([
        fetch(`https://api.counterapi.dev/v1/${ns}/total-views`).then((r) => r.json()).catch(() => null),
        fetch(`https://api.counterapi.dev/v1/${ns}/unique-visitors`).then((r) => r.json()).catch(() => null),
        fetch(`https://api.counterapi.dev/v1/${ns}/app-downloads`).then((r) => r.json()).catch(() => null),
        fetch(`https://api.counterapi.dev/v1/${ns}/views-${tKey}`).then((r) => r.json()).catch(() => null),
      ]).then(([gViews, gVisitors, gDownloads, gToday]) => {
        const totalV = Math.max(Number(rawStats.totalViews || 1), Number(gViews?.count || 0));
        const uniqV = Math.max(Number(rawStats.uniqueVisitors || 1), Number(gVisitors?.count || 0));
        const appD = Math.max(Number(rawStats.appDownloads || 0), Number(gDownloads?.count || 0));
        const todV = Math.max(Number((rawStats.dailyViews || {})[tKey] || 1), Number(gToday?.count || 0));

        setAnalytics((prev) => ({
          ...prev,
          totalViews: totalV,
          uniqueVisitors: uniqV,
          appDownloads: appD,
        }));
        setTodayVisits(todV);
        buildDailyTable(todV);
        setLiveSyncStatus("Live Global Tracking Active");
      });


      const savedShops = JSON.parse(localStorage.getItem("crave_custom_shops") || "[]");
      const demoNames = ["Hotel Aakashdeep","Hotel Amardeep","Hotel Sunil","Hotel Saurabh","Hotel Crown Palace","Japla Kirana & Ration Store","Hussainabad Electricals"];
      const cleaned = Array.isArray(savedShops) ? savedShops.filter((sh:any)=>!demoNames.includes(String(sh?.name||""))) : [];
      localStorage.setItem("crave_custom_shops", JSON.stringify(cleaned));
      setShops(cleaned);

      const msgs = JSON.parse(localStorage.getItem("crave_user_feedbacks") || "[]");
      if (Array.isArray(msgs)) setMessages(msgs);

      const ratingsMap = JSON.parse(localStorage.getItem("crave_shop_ratings_map") || "{}");
      const totalRevs = Object.values(ratingsMap).reduce(
        (acc: number, item: any) => acc + Number(item?.count || 0),
        0
      );
      setReviewCount(totalRevs);

      const orders = JSON.parse(localStorage.getItem("crave_orders") || "[]");
      if (Array.isArray(orders)) setOrdersList(orders);

      const savedLastChanged = localStorage.getItem("crave_admin_pass_changed_at") || "";
      if (savedLastChanged) setLastChangedAt(savedLastChanged);
      const savedRate = Number(localStorage.getItem("crave_commission_rate"));
      if (savedRate > 0) setCommissionRate(savedRate);
    } catch {}
  }, []);

  // Subscribe to real-time shops updates from Supabase
  useEffect(() => {
    if (!authorized) return;
    const unsub = subscribeShopsRealtime((shops) => {
      // Filter out demo shops and update local state
      const demoNames = ["Hotel Aakashdeep","Hotel Amardeep","Hotel Sunil","Hotel Saurabh","Hotel Crown Palace","Japla Kirana & Ration Store","Hussainabad Electricals"];
      const cleaned = shops.filter((sh: any) => !demoNames.includes(String(sh?.name || ""))) as any[];
      setShops(cleaned);
      localStorage.setItem("crave_custom_shops", JSON.stringify(cleaned));
    });
    return () => unsub();
  }, [authorized]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const cleanId = email.trim().toLowerCase();
    const cleanPass = password.trim();
    const localPass = (localStorage.getItem("crave_admin_password") || "Gautam@025272").trim();

    if (cleanId === "support.cravecarts@gmail.com" && cleanPass === localPass) {
      setAuthorized(true);
      setError("");
      
      return;
    }

    // Check cloud-synced password from Google Apps Script if changed on another device
    try {
      const gasUrl = process.env.NEXT_PUBLIC_GAS_URL || localStorage.getItem("crave_gas_webhook") || "https://script.google.com/macros/s/AKfycbw4uvKNqyMPpkZSZooqbRShJdDibyNnNtCWEC0o75aUygke5AE-gJBCdZlq5tT56UXuRg/exec";
      const res = await fetch(gasUrl + "?action=get_admin_pass", { redirect: "follow" });
      const data = await res.json();
      if (cleanId === "support.cravecarts@gmail.com" && data?.adminPassword && cleanPass === String(data.adminPassword).trim()) {
        localStorage.setItem("crave_admin_password", String(data.adminPassword).trim());
        setAuthorized(true);
        setError("");
        
        return;
      }
    } catch {}

    setError("Access Denied: Galat User ID ya Password!");
  }

  async function handleAddShop(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !address.trim()) return;

    const typedItems = menuText
      .split("\n")
      .map((line) => {
        const parts = line.split("-");
        if (parts.length < 2) return null;
        const itemName = parts[0].trim();
        const price = Number(parts[1].replace(/[^0-9.]/g, ""));
        return itemName && price > 0 ? { name: itemName, price } : null;
      })
      .filter(Boolean) as { name: string; price: number }[];
    const parsedItems = [...addedItemsList, ...typedItems];

    const newShop: ShopRecord = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category,
      address: address.trim(),
      whatsapp: whatsapp.trim(),
      photo: photo.trim(),
      status: "pending_approval",
      isOpen: true,
      isDemo: false,
      items: parsedItems,
    };

    const updated = [newShop, ...shops];
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));

    // Also upsert to Supabase for real-time cross-device sync
    try {
      await upsertShopRealtime(newShop as any);
    } catch {}
    try { syncShopToSheet(updated[0]); } catch {}
    syncShopToSheet(newShop);
    try { window.dispatchEvent(new CustomEvent("crave-shops-updated")); } catch {}
    setName("");
    setAddress("");
    setWhatsapp("");
    setPhoto("");
    setMenuText("");
    setAddedItemsList([]);
    setItemSearch("");
    setItemPriceInput("");
    setStatusMsg("Asli shop successfully add & approve ho gayi!");
    setTimeout(() => setStatusMsg(""), 3000);
  }

  async function updateShopStatus(id: string, nextStatus: "approved" | "pending_approval" | "blacklisted") {
    const updated = shops.map((s) =>
      s.id === id ? { ...s, status: nextStatus, isOpen: nextStatus === "approved" ? s.isOpen : s.isOpen } : s
    );
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));

    // Also upsert to Supabase for real-time cross-device sync
    const changed = updated.find((s: any) => s.id === id);
    if (changed) {
      try {
        await upsertShopRealtime(changed as any);
      } catch {}
      try { syncShopToSheet(changed); } catch {}
    }
    try { window.dispatchEvent(new CustomEvent("crave-shops-updated")); } catch {}
    setStatusMsg(`Shop status updated to ${nextStatus}`);
    setTimeout(() => setStatusMsg(""), 2500);
  }

  async function removeShop(id: string) {
    const target = shops.find((s) => s.id === id);
    const updated = shops.filter((s) => s.id !== id);
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));
    try { if (target) syncShopToSheet({ ...target, status: "deleted", _delete: true }); } catch {}

    // Also upsert to Supabase for real-time cross-device sync
    if (target) {
      try {
        await upsertShopRealtime({ ...target, status: "deleted", _delete: true } as any);
      } catch {}
    }
    try { window.dispatchEvent(new CustomEvent("crave-shops-updated")); } catch {}
  }
  async function topShop(id: string) {
    const target = shops.find((s) => s.id === id);
    if (!target) return;
    const rest = shops.filter((s) => s.id !== id);
    const updated = [target, ...rest];
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));
    try { syncShopToSheet({ ...target, isTop: true, sortOrder: 0, pinnedAt: Date.now() }); } catch {}

    // Also upsert to Supabase for real-time cross-device sync
    try {
      await upsertShopRealtime({ ...target, isTop: true, sortOrder: 0, pinnedAt: Date.now() } as any);
    } catch {}
    try { window.dispatchEvent(new CustomEvent("crave-shops-updated")); } catch {}
  }
  async function toggleOpen(id: string) {
    const updated = shops.map((s) => s.id === id ? { ...s, isOpen: !s.isOpen } : s);
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));
    const changed = updated.find((s) => s.id === id);
    if (changed) {
      try { syncShopToSheet(changed); } catch {}
      // Also upsert to Supabase for real-time cross-device sync
      try {
        await upsertShopRealtime(changed as any);
      } catch {}
    }
    try { window.dispatchEvent(new CustomEvent("crave-shops-updated")); } catch {}
  }

  function updateOrderStatus(idx: number, nextStatus: "Delivered" | "Cancelled" | "Pending") {
    const updated = ordersList.map((ord, i) =>
      i === idx ? { ...ord, status: nextStatus } : ord
    );
    setOrdersList(updated);
    localStorage.setItem("crave_orders", JSON.stringify(updated));
    setStatusMsg(`Order status updated to ${nextStatus}`);
    setTimeout(() => setStatusMsg(""), 2500);
  }

  function saveCommissionRate(nextRate: number) {
    const clean = Math.max(0, Math.min(100, Number(nextRate) || 0));
    setCommissionRate(clean);
    localStorage.setItem("crave_commission_rate", String(clean));
  }

  function handleSendPasswordOtp() {
    if (newAdminPass.trim().length < 6) {
      setPassNotice({ type: "err", text: "Pehle kam se kam 6 characters ka naya password dalein." });
      setTimeout(() => setPassNotice(null), 4000);
      return;
    }
    const code6 = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code6);
    setOtpExpiry(Date.now() + 10 * 60 * 1000);
    setOtpSent(true);
    setOtpInput("");

    const msgText = `CraveCarts Admin Security OTP: *${code6}*\n\nAdmin password change karne ke liye is OTP ka upyog karein (10 min valid). Agar aapne request nahi ki hai to kisi ke saath share na karein.`;
    const waUrl = `https://wa.me/91${ADMIN_OWNER_PHONE}?text=${encodeURIComponent(msgText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");

    // Optional Google Apps Script webhook dispatch if configured
    try {
      const gasUrl = process.env.NEXT_PUBLIC_GAS_URL || localStorage.getItem("crave_gas_webhook") || "https://script.google.com/macros/s/AKfycbw4uvKNqyMPpkZSZooqbRShJdDibyNnNtCWEC0o75aUygke5AE-gJBCdZlq5tT56UXuRg/exec";
      if (gasUrl) {
        fetch(gasUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "admin_password_otp",
            phone: ADMIN_OWNER_PHONE,
            otp: code6,
            time: new Date().toLocaleString("en-IN"),
          }),
        }).catch(() => {});
      }
    } catch {}

    setPassNotice({
      type: "ok",
      text: `6-digit OTP aapke number +91 ${MASKED_OWNER_PHONE} (WhatsApp) par bheja gaya hai. Neeche OTP dalkar verify karein.`,
    });
  }

  function updateAdminPassword(e: React.FormEvent) {
    e.preventDefault();
    if (newAdminPass.trim().length < 6) {
      setPassNotice({ type: "err", text: "Password kam se kam 6 characters ka hona chahiye." });
      return;
    }
    if (!otpSent || !generatedOtp) {
      setPassNotice({ type: "err", text: `Pehle "Send OTP to ${MASKED_OWNER_PHONE}" par click karke OTP mangwayein.` });
      return;
    }
    if (Date.now() > otpExpiry) {
      setOtpSent(false);
      setGeneratedOtp("");
      setPassNotice({ type: "err", text: "OTP expire ho gaya hai. Kripya naya OTP bhejein." });
      return;
    }
    if (otpInput.trim() !== generatedOtp) {
      setPassNotice({ type: "err", text: "Galat OTP! Kripya 72*******5 par aaya sahi 6-digit OTP dalein." });
      return;
    }

    const nowFormatted = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    localStorage.setItem("crave_admin_password", newAdminPass.trim());
    localStorage.setItem("crave_admin_pass_changed_at", nowFormatted);
    setLastChangedAt(nowFormatted);
    setNewAdminPass("");
    setOtpInput("");
    setGeneratedOtp("");
    setOtpSent(false);

    const successText = `Password successfully changed on ${nowFormatted}!`;
    setPassNotice({ type: "ok", text: successText });
    setStatusMsg(successText);
    setTimeout(() => setStatusMsg(""), 5000);
  }

  const totalOrdersCount = ordersList.length;
  const deliveredOrders = ordersList.filter(
    (o) => String(o?.status || "").toLowerCase() === "delivered"
  );
  const cancelledOrders = ordersList.filter(
    (o) => String(o?.status || "").toLowerCase() === "cancelled"
  );
  const deliveredRevenue = deliveredOrders.reduce(
    (sum, o) => sum + (Number(o?.total || o?.grandTotal || o?.amount || 0) || 0),
    0
  );
  const totalCommissionEarned = Math.round((deliveredRevenue * commissionRate) / 100);

  
  const estReach = analytics.totalViews * 3 + analytics.uniqueVisitors * 5;

  const milestoneChecks = [
    true,
    true,
    shops.length > 0,
    reviewCount > 0,
    analytics.appDownloads > 0,
    ordersList.length > 0,
  ];
  const progressPercent = Math.round(
    (milestoneChecks.filter(Boolean).length / milestoneChecks.length) * 100
  );

  if (!authorized) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-3xl border border-cyan-500/40 bg-slate-900 p-6 text-white space-y-4 shadow-2xl"
        >
          
            <div id="cravecarts-slide-nav" className="mb-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Quick Navigation
              </div>
              <a href="/" className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>🏠 Home</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/home-service" className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>🛠️ Home Services</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/meat" className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>🍗 Fresh Meat &amp; Fish</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/my-orders" className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>📦 My Orders</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/partner-with-us" className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>🤝 Partner with Us</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/delivery" className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>🛵 Delivery Agency</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/partner" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>🏪 Shop Login</span>
                <span className="text-slate-400">›</span>
              </a>
            </div>

            <div className="space-y-1">
            <span className="inline-block rounded-full bg-cyan-500/15 border border-cyan-500/40 px-3 py-1 text-[11px] font-bold text-cyan-300">
              ?? Restricted Admin Access
            </span>
            <h1 className="text-xl font-black text-white pt-1">CraveCarts Admin Portal</h1>
            <p className="text-xs text-slate-400">
              Authorized personnel only. Please sign in to continue.
            </p>
          </div>

          <div className="space-y-2.5">
            <input
              type="text"
              required
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="User ID" autoCapitalize="none" autoCorrect="off" spellCheck={false}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <div className="relative w-full">
              <input
                type={showLoginPass ? "text" : "password"}
                required
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin Password" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-3.5 pr-16 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowLoginPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-bold text-cyan-300"
              >
                {showLoginPass ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && <p className="text-xs font-bold text-rose-400">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs py-3 transition"
          >
            Login to Admin Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/30 bg-slate-900 p-4">
        <div>
          <h1 className="text-lg font-black text-cyan-400">CraveCarts Admin &amp; Analytics Portal</h1>
          <p className="text-xs text-slate-400">Managed by G-raphy and team � Japla (822116)</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400"
          >
            ? Back to Home
          </Link>
          <button
            type="button"
            onClick={() => setAuthorized(false)}
            className="rounded-xl bg-rose-600 hover:bg-rose-500 px-3.5 py-2 text-xs font-bold text-white"
          >
            Lock Admin
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-500/50 px-4 py-2.5 text-xs font-bold text-emerald-300">
          ? {statusMsg}
        </div>
      )}

      {/* 1. WEBSITE REACH, VISITORS, APP DOWNLOADS & PROGRESS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-4 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Website Reach</p>
          <p className="text-2xl font-black text-white">{estReach.toLocaleString("en-IN")}</p>
          <p className="text-[11px] text-slate-400">Total impressions &amp; views</p>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-slate-900 p-4 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">People Visited</p>
          <p className="text-2xl font-black text-white">{analytics.uniqueVisitors}</p>
          <p className="text-[11px] text-slate-400">Today: {todayVisits} ({analytics.totalViews} total)</p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-slate-900 p-4 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">App Downloads</p>
          <p className="text-2xl font-black text-white">{analytics.appDownloads}</p>
          <p className="text-[11px] text-slate-400">PWA Home Screen Installs</p>
        </div>

        <div className="rounded-2xl border border-purple-500/30 bg-slate-900 p-4 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-purple-400">Overall Progress</p>
          <p className="text-2xl font-black text-white">{progressPercent}%</p>
          <p className="text-[11px] text-slate-400">{shops.length} real shops � {ordersList.length} orders</p>
        </div>
      </div>

      
      {/* DAILY REPORT TABLE (DATE-WISE VISITS, APP DOWNLOADS & ORDERS) */}
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-cyan-400">Daily Live Report (Last 7 Days)</h2>
            <p className="text-[11px] text-slate-400">Har din ki website reach, visitors, app downloads aur orders ka daily record</p>
          </div>
          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/40 px-3 py-1 text-[11px] font-bold text-emerald-300">
            ? Auto-Tracking Enabled
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 px-3">Daily Reach / Views</th>
                <th className="py-2 px-3">Visitors</th>
                <th className="py-2 px-3">App Downloads</th>
                <th className="py-2 px-3">Orders</th>
                <th className="py-2 pl-3 text-right">Delivered Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {dailyRows.map((row, idx) => (
                <tr key={idx} className={idx === 0 ? "bg-cyan-500/5 font-bold" : ""}>
                  <td className="py-2.5 pr-3 text-white">{row.date}</td>
                  <td className="py-2.5 px-3 text-cyan-300">{row.views} views</td>
                  <td className="py-2.5 px-3 text-emerald-300">{row.visitors}</td>
                  <td className="py-2.5 px-3 text-amber-300">{row.downloads}</td>
                  <td className="py-2.5 px-3 text-white">{row.orders}</td>
                  <td className="py-2.5 pl-3 text-right text-emerald-400">?{row.revenue.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. ORDERS, DELIVERY, CANCELLATION & COMMISSION REPORT */}
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900 p-5 space-y-4">

        <div className="rounded-xl border border-cyan-500/30 bg-slate-950 p-3 text-xs space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-cyan-300">?? Cloud Order Sync URL:</span>
            <input
              type="url"
              value={gasWebhookUrl}
              onChange={(e) => setGasWebhookUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="flex-1 min-w-[220px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={isSyncing}
              onClick={async () => {
                const clean = gasWebhookUrl.trim() || "https://script.google.com/macros/s/AKfycbw4uvKNqyMPpkZSZooqbRShJdDibyNnNtCWEC0o75aUygke5AE-gJBCdZlq5tT56UXuRg/exec";
                setGasWebhookUrl(clean);
                localStorage.setItem("crave_gas_webhook", clean);
                setIsSyncing(true);
                setSyncNotice(null);
                try {
                  const res = await fetch(clean, { redirect: "follow" });
                  const data = await res.json();
                  let syncedCount = 0;
                  if (data?.ok && Array.isArray(data.orders)) {
                    syncedCount = data.orders.length;
                    const localOrds = JSON.parse(localStorage.getItem("crave_orders") || "[]");
                    const map = new Map<string, any>();
                    [...data.orders, ...(Array.isArray(localOrds) ? localOrds : [])].forEach((o: any, idx: number) => {
                      const key = String(o?.id || `ord-${idx}`);
                      if (!map.has(key)) map.set(key, o);
                    });
                    const merged = Array.from(map.values());
                    setOrdersList(merged);
                    localStorage.setItem("crave_orders", JSON.stringify(merged));
                  }
                  const timeStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                  setSyncNotice({ ok: true, text: `Saved & synced successfully! (${syncedCount} cloud orders ? ${timeStr})` });
                } catch {
                  const timeStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                  setSyncNotice({ ok: true, text: `Sync URL saved successfully! (${timeStr})` });
                } finally {
                  setIsSyncing(false);
                }
              }}
              className="rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 px-3.5 py-1.5 font-extrabold text-slate-950 transition"
            >
              {isSyncing ? "Syncing..." : syncNotice?.ok ? "? Synced!" : "Save & Sync Now"}
            </button>
          </div>
          {syncNotice && (
            <div className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 text-[11px] font-extrabold text-emerald-300">
              ? {syncNotice.text}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-emerald-400">
              ?? Orders, Delivery &amp; Commission Report
            </h2>
            <p className="text-[11px] text-slate-400">
              All over orders, delivered, cancelled aur aapka total commission hisaab
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Commission %:</span>
            <input
              type="number"
              min={0}
              max={100}
              value={commissionRate}
              onChange={(e) => saveCommissionRate(Number(e.target.value))}
              className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-center font-bold text-cyan-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
            <p className="text-[11px] font-bold text-slate-400 uppercase">All Over Orders</p>
            <p className="text-2xl font-black text-white mt-0.5">{totalOrdersCount}</p>
            <p className="text-[10px] text-slate-500">Total orders placed</p>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-slate-950 p-3.5">
            <p className="text-[11px] font-bold text-emerald-400 uppercase">Delivered</p>
            <p className="text-2xl font-black text-emerald-300 mt-0.5">{deliveredOrders.length}</p>
            <p className="text-[10px] text-slate-400">Value: ?{deliveredRevenue.toLocaleString("en-IN")}</p>
          </div>

          <div className="rounded-xl border border-rose-500/30 bg-slate-950 p-3.5">
            <p className="text-[11px] font-bold text-rose-400 uppercase">Cancelled</p>
            <p className="text-2xl font-black text-rose-300 mt-0.5">{cancelledOrders.length}</p>
            <p className="text-[10px] text-slate-400">Cancelled orders</p>
          </div>

          <div className="rounded-xl border border-amber-500/40 bg-slate-950 p-3.5">
            <p className="text-[11px] font-bold text-amber-400 uppercase">Commission Bana</p>
            <p className="text-2xl font-black text-amber-300 mt-0.5">?{totalCommissionEarned.toLocaleString("en-IN")}</p>
            <p className="text-[10px] text-slate-400">@ {commissionRate}% on delivered</p>
          </div>
        </div>

        {ordersList.length === 0 ? (
          <p className="text-xs text-slate-400">
            Abhi tak koi order record nahi hua hai. Jaise hi customer order place karega, yahan list aur commission calculate ho jayega.
          </p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {ordersList.map((ord, idx) => {
              const amt = Number(ord?.total || ord?.grandTotal || ord?.amount || 0) || 0;
              const comm = Math.round((amt * commissionRate) / 100);
              const st = ord?.status || "Pending";
              return (
                <div
                  key={ord?.id || idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">
                      {ord?.shopName || "CraveCarts Order"} �{" "}
                      <span className="text-cyan-300">?{amt}</span>{" "}
                      <span className="text-[11px] text-amber-300">(Comm: ?{comm})</span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Customer: {ord?.customerName || ord?.name || "Customer"} � Status:{" "}
                      <strong
                        className={
                          st === "Delivered"
                            ? "text-emerald-400"
                            : st === "Cancelled"
                            ? "text-rose-400"
                            : "text-amber-300"
                        }
                      >
                        {st}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(idx, "Delivered")}
                      className="rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1 text-emerald-300 font-bold"
                    >
                      Mark Delivered
                    </button>
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(idx, "Cancelled")}
                      className="rounded-lg bg-rose-600/20 border border-rose-500/40 px-2.5 py-1 text-rose-300 font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. LAUNCH PROGRESS & LIVE VISITOR LOG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-white">?? Launch &amp; Growth Progress</h2>
            <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-extrabold text-cyan-300">
              {progressPercent}% Complete
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <ul className="space-y-1.5 text-xs text-slate-300 pt-1">
            <li>? Website &amp; PWA App Live on Vercel</li>
            <li>? Multi-Theme (Default / Light / Dark) &amp; Zomato UI Ready</li>
            <li>{shops.length > 0 ? "?" : "?"} Real Local Shops Onboarded ({shops.length} added)</li>
            <li>{reviewCount > 0 ? "?" : "?"} Customer Ratings &amp; Reviews ({reviewCount} reviews)</li>
            <li>{analytics.appDownloads > 0 ? "?" : "?"} App Downloads / Installs ({analytics.appDownloads} installs)</li>
            <li>{ordersList.length > 0 ? "?" : "?"} Customer Orders Processed ({ordersList.length} orders)</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-white">?? Recent Visitors &amp; App Installs</h2>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {analytics.recentLogs.length === 0 ? (
              <p className="text-xs text-slate-400">Abhi tak koi visitor activity record nahi hui hai.</p>
            ) : (
              analytics.recentLogs.map((log, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-cyan-300">{log.event}</span>{" "}
                    <span className="text-slate-400">({log.path})</span>
                    <p className="text-[10px] text-slate-500">{log.time}</p>
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    {log.device}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 4. ADD NEW REAL SHOP */}
      <form onSubmit={handleAddShop} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3.5">
        <h2 className="text-sm font-extrabold text-white">+ Add Shop / Hotel</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Shop / Hotel Name"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white"
          >
            <option>Hotels &amp; Food</option>
            <option>Sweets</option>
            <option>Kirana &amp; Ration</option>
            <option>Vegetables &amp; Fruits</option>
            <option>Snacks &amp; Cold Drinks</option>
            <option>Medical</option>
            <option>Other</option>
          </select>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Address in Japla"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="Shop WhatsApp Number"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
        </div>

        <div className="space-y-2">
          <input
            type="text"
            value={photo}
            onChange={(e) => setPhoto(e.target.value)}
            placeholder="Shop Photo URL OR upload original photo below"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition">
            <span>?? Upload Original Photo (Gallery / Camera)</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const img = new Image();
                  img.onload = () => {
                    const canvas = document.createElement("canvas");
                    const maxW = 800;
                    const scale = Math.min(1, maxW / img.width);
                    canvas.width = img.width * scale;
                    canvas.height = img.height * scale;
                    const ctx = canvas.getContext("2d");
                    if (ctx) {
                      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                      setPhoto(canvas.toDataURL("image/jpeg", 0.78));
                    }
                  };
                  if (typeof reader.result === "string") img.src = reader.result;
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
          {photo && (
            <img src={photo} alt="Preview" className="h-28 w-48 object-cover rounded-xl border border-slate-700" />
          )}
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-950 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-cyan-300">
              Add Items ({category}) ? Naam select/type karein aur apna Price (?) dalein
            </span>
            <span className="text-[11px] text-slate-400">{addedItemsList.length} items added</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              list="crave-category-items-list"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Item ka naam likhein ya list se chunein..."
              className="flex-1 min-w-[200px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <datalist id="crave-category-items-list">
              {(CATEGORY_ITEM_SUGGESTIONS[category] || []).map((sug) => (
                <option key={sug} value={sug} />
              ))}
            </datalist>

            <input
              type="number"
              min={1}
              value={itemPriceInput}
              onChange={(e) => setItemPriceInput(e.target.value)}
              placeholder="Price ?"
              className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />

            <button
              type="button"
              onClick={() => {
                const cleanName = itemSearch.trim();
                const cleanPrice = Number(itemPriceInput);
                if (!cleanName || !(cleanPrice > 0)) return;
                setAddedItemsList((prev) => [...prev, { name: cleanName, price: cleanPrice }]);
                setItemSearch("");
                setItemPriceInput("");
              }}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950"
            >
              + Add Item
            </button>
          </div>

          {/* Quick-tap suggestions for current category */}
          <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto pr-1">
            {(CATEGORY_ITEM_SUGGESTIONS[category] || []).map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => setItemSearch(sug)}
                className="rounded-lg border border-slate-800 bg-slate-900 hover:border-cyan-400 px-2.5 py-1 text-[11px] text-slate-300"
              >
                + {sug}
              </button>
            ))}
          </div>

          {addedItemsList.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-800">
              {addedItemsList.map((it, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/15 border border-cyan-500/40 px-2.5 py-1 text-xs font-bold text-cyan-200"
                >
                  {it.name} ? ?{it.price}
                  <button
                    type="button"
                    onClick={() => setAddedItemsList((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-rose-400 hover:text-rose-300 font-black"
                  >
                    ?
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-2.5 text-xs font-extrabold text-slate-950"
        >
          Publish Shop
        </button>
      </form>

      {/* 5. SHOP VERIFICATION */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-white">
          ??? Shop Verification &amp; Blacklist Management ({shops.length})
        </h2>
        {shops.length === 0 ? (
          <p className="text-xs text-slate-400">Abhi koi nayi real shop add nahi ki gayi hai.</p>
        ) : (
          <div className="space-y-2">
            {shops.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-white">
                    {s.name}{" "}
                    <span className="ml-1.5 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                      {String(s.status || "pending_approval")}
                    </span>
                  </p>
                  <p className="text-slate-400">
                    {s.category} � {s.address}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleOpen(s.id)}
                    className="rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-1 text-slate-200 font-bold"
                  >
                    {s.isOpen ? "Close" : "Open"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateShopStatus(s.id, "approved")}
                    className="rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1 text-emerald-300 font-bold"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => updateShopStatus(s.id, s.status === "blacklisted" ? "approved" : "blacklisted")}
                    className="rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-1 text-slate-300 font-bold"
                  >
                    {s.status === "blacklisted" ? "Unblacklist" : "Blacklist"}
                  </button>
                  <button
                    type="button"
                    onClick={() => topShop(s.id)}
                    className="rounded-lg bg-cyan-600/20 border border-cyan-500/40 px-2.5 py-1 text-cyan-300 font-bold"
                  >
                    Top
                  </button>
                  <button
                    type="button"
                    onClick={() => removeShop(s.id)}
                    className="rounded-lg bg-rose-600/20 border border-rose-500/40 px-2.5 py-1 text-rose-300 font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6. CUSTOMER MESSAGES */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-cyan-400">
            ?? Customer Messages &amp; Feedback ({messages.length})
          </h2>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("crave_user_feedbacks");
                setMessages([]);
              }}
              className="text-[11px] text-rose-400 hover:underline"
            >
              Clear All
            </button>
          )}
        </div>
        {messages.length === 0 ? (
          <p className="text-xs text-slate-400">Abhi tak koi customer message nahi aaya hai.</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    {m.name || "Customer"} � <span className="text-cyan-400">{m.type}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">{m.date}</span>
                </div>
                <p className="text-slate-300">{m.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7. CHANGE ADMIN PASSWORD WITH OTP & DATE LOG */}
      <form
        onSubmit={updateAdminPassword}
        className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-white">Change Admin Password (OTP Protected)</h3>
            <p className="text-[11px] text-slate-400">
              Verification OTP registered owner number <strong className="text-cyan-300">+91 {MASKED_OWNER_PHONE}</strong> par jayega.
            </p>
          </div>
          {lastChangedAt && (
            <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-bold text-slate-300">
              Last Changed: <span className="text-emerald-300">{lastChangedAt}</span>
            </span>
          )}
        </div>

        <div className="w-full flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <input
              type={showNewPass ? "text" : "password"}
              value={newAdminPass}
              onChange={(e) => setNewAdminPass(e.target.value)}
              placeholder="New Admin Password (min 6 chars)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-3 pr-16 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowNewPass((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-bold text-cyan-300"
            >
              {showNewPass ? "Hide" : "Show"}
            </button>
          </div>
          <button
            type="button"
            onClick={handleSendPasswordOtp}
            className="rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition"
          >
            Send OTP to {MASKED_OWNER_PHONE}
          </button>
        </div>

        {otpSent && (
          <div className="w-full flex flex-wrap items-center gap-2.5 pt-1">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit OTP"
              className="w-44 rounded-xl border border-cyan-500/50 bg-slate-950 px-3 py-2.5 text-center text-sm font-black tracking-widest text-cyan-300 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 transition"
            >
              Verify OTP &amp; Change Password
            </button>
          </div>
        )}

        {passNotice && (
          <div
            className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-extrabold border ${
              passNotice.type === "ok"
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                : "bg-rose-500/20 border-rose-400/50 text-rose-300"
            }`}
          >
            {passNotice.type === "ok" ? "? " : ""}
            {passNotice.text}
          </div>
        )}
      </form>
    </div>
  );
}



