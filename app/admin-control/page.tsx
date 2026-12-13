"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { Order, ServiceBooking, Shop } from "@/types";
import { Lock, Unlock, LogOut, ShieldCheck, Phone, MessageSquare, Trash2, Pin, Clock, CheckCircle, AlertTriangle, Store, Hotel, Wrench, Search, RefreshCw } from "lucide-react";

function maskPhone(phone: string) {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 3) return phone;
  return phone.replace(/\d/g, (d, i) => {
    const digitIndex = phone.slice(0, i).replace(/\D/g, '').length;
    if (digitIndex < 2 || digitIndex >= digits.length - 1) return d;
    return '•';
  });
}

function shouldShowContact(status: string) {
  return ['Preparing', 'OutForDelivery', 'ReadyForPickup', 'accepted', 'started', 'picked_up', 'Confirmed'].includes(status);
}

export default function AdminControlPage() {
  // Authentication State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminIdInput, setAdminIdInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  // Portal State
  const [activeTab, setActiveTab] = useState<'orders' | 'services' | 'directory'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<ServiceBooking[]>([]);
  const [directoryItems, setDirectoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Directory filter & modal state
  const [dirFilter, setDirFilter] = useState<'All' | 'Stores' | 'Hotels' | 'Services'>('All');
  const [pinModalItem, setPinModalItem] = useState<any | null>(null);
  const [selectedRank, setSelectedRank] = useState<1 | 2>(1);
  const [selectedPlanAmount, setSelectedPlanAmount] = useState<200 | 500>(200);
  const [selectedDays, setSelectedDays] = useState<number>(10);

  const ordersChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const servicesChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const shopsChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Check sessionStorage on mount
  useEffect(() => {
    try {
      const authState = sessionStorage.getItem("cravecarts_admin_auth");
      if (authState === "true") {
        setIsAdminLoggedIn(true);
      }
    } catch {}
  }, []);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const correctId = process.env.NEXT_PUBLIC_ADMIN_ID || "admin";
    const correctPass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "crave2026@admin";

    if (adminIdInput.trim() === correctId && adminPasswordInput === correctPass) {
      setIsAdminLoggedIn(true);
      setLoginError("");
      try {
        sessionStorage.setItem("cravecarts_admin_auth", "true");
      } catch {}
    } else {
      setLoginError("Invalid Admin ID or Password. Please try again.");
    }
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setAdminIdInput("");
    setAdminPasswordInput("");
    try {
      sessionStorage.removeItem("cravecarts_admin_auth");
    } catch {}
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, servicesRes, shopsRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('service_bookings').select('*').order('created_at', { ascending: false }),
        supabase.from('shops').select('*').order('created_at', { ascending: false })
      ]);

      if (ordersRes.data) setOrders(ordersRes.data as Order[]);
      if (servicesRes.data) setServices(servicesRes.data as ServiceBooking[]);
      if (shopsRes.data) {
        // Also merge local cache shops if any
        let localShops = [];
        try {
          localShops = JSON.parse(localStorage.getItem("cravecarts_shops_cache_v1") || "[]");
        } catch {}
        const mergedMap = new Map();
        [...(shopsRes.data || []), ...localShops].forEach((s: any) => {
          if (s?.id) mergedMap.set(s.id, s);
        });
        setDirectoryItems(Array.from(mergedMap.values()));
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdminLoggedIn) return;
    loadData();

    // Subscribe to orders real-time
    const ordersChannel = supabase
      .channel('admin_orders_control')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setOrders(prev => [payload.new as Order, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setOrders(prev => prev.map(o => o.id === (payload.new as Order).id ? (payload.new as Order) : o));
        } else if (payload.eventType === 'DELETE') {
          setOrders(prev => prev.filter(o => o.id !== payload.old.id));
        }
      })
      .subscribe();
    ordersChannelRef.current = ordersChannel;

    // Subscribe to services real-time
    const servicesChannel = supabase
      .channel('admin_services_control')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_bookings' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setServices(prev => [payload.new as ServiceBooking, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setServices(prev => prev.map(s => s.id === (payload.new as ServiceBooking).id ? (payload.new as ServiceBooking) : s));
        } else if (payload.eventType === 'DELETE') {
          setServices(prev => prev.filter(s => s.id !== payload.old.id));
        }
      })
      .subscribe();
    servicesChannelRef.current = servicesChannel;

    // Subscribe to shops real-time
    const shopsChannel = supabase
      .channel('admin_shops_control')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shops' }, () => {
        loadData();
      })
      .subscribe();
    shopsChannelRef.current = shopsChannel;

    const handleFocus = () => loadData();
    window.addEventListener('focus', handleFocus);

    return () => {
      if (ordersChannelRef.current) supabase.removeChannel(ordersChannelRef.current);
      if (servicesChannelRef.current) supabase.removeChannel(servicesChannelRef.current);
      if (shopsChannelRef.current) supabase.removeChannel(shopsChannelRef.current);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAdminLoggedIn]);

  const updateOrderStatus = async (id: string, status: Order['status']) => {
    try {
      const { error } = await supabase.from('orders').update({ status }).eq('id', id);
      if (error) throw error;
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  const updateServiceStatus = async (id: string, status: ServiceBooking['status']) => {
    try {
      const { error } = await supabase.from('service_bookings').update({ status }).eq('id', id);
      if (error) throw error;
      setServices(prev => prev.map(s => s.id === id ? { ...s, status } : s));
    } catch (err) {
      console.error('Error updating service status:', err);
    }
  };

  // Directory Management Actions
  const toggleBlacklistShop = async (shop: any) => {
    const nextBlacklist = !shop.blacklisted;
    try {
      await supabase.from('shops').update({ blacklisted: nextBlacklist, status: nextBlacklist ? 'blacklisted' : 'approved' }).eq('id', shop.id);
      setDirectoryItems(prev => prev.map(s => s.id === shop.id ? { ...s, blacklisted: nextBlacklist, status: nextBlacklist ? 'blacklisted' : 'approved' } : s));
    } catch (err) {
      console.error("Error toggling blacklist:", err);
    }
  };

  const removeShop = async (shopId: string) => {
    if (!window.confirm("Are you sure you want to remove this listing from CraveCarts?")) return;
    try {
      await supabase.from('shops').delete().eq('id', shopId);
      setDirectoryItems(prev => prev.filter(s => s.id !== shopId));
    } catch (err) {
      console.error("Error removing shop:", err);
    }
  };

  const applyPinning = async () => {
    if (!pinModalItem) return;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + selectedDays * 24 * 60 * 60 * 1000).toISOString();

    const payload = {
      pinned_rank: selectedRank,
      pin_plan_amount: selectedPlanAmount,
      pin_duration_days: selectedDays,
      pinned_at: now.toISOString(),
      pin_expires_at: expiresAt
    };

    try {
      const { error } = await supabase.from('shops').update(payload).eq('id', pinModalItem.id);
      if (error) throw error;
      setDirectoryItems(prev => prev.map(s => s.id === pinModalItem.id ? { ...s, ...payload } : s));
      setPinModalItem(null);
    } catch (err) {
      console.error("Error applying pin plan:", err);
      alert("Failed to update pinning in Supabase.");
    }
  };

  const removePinning = async (shopId: string) => {
    const payload = {
      pinned_rank: null,
      pin_plan_amount: null,
      pin_duration_days: null,
      pinned_at: null,
      pin_expires_at: null
    };
    try {
      await supabase.from('shops').update(payload).eq('id', shopId);
      setDirectoryItems(prev => prev.map(s => s.id === shopId ? { ...s, ...payload } : s));
    } catch (err) {
      console.error("Error removing pin:", err);
    }
  };

  // Helper for countdown
  const getPinCountdown = (expiresAt: string) => {
    if (!expiresAt) return null;
    const diff = new Date(expiresAt).getTime() - new Date().getTime();
    if (diff <= 0) return "Expired";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    return `${days}d ${hours}h ${mins}m left`;
  };

  // If NOT logged in, render Admin Login Gate
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0B132B] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-slate-900/95 border border-slate-800 rounded-3xl p-8 shadow-2xl relative">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-cyan-500 text-slate-950 p-4 rounded-2xl shadow-xl">
            <Lock size={32} />
          </div>
          <div className="text-center mt-6 mb-8">
            <h1 className="text-2xl font-extrabold text-cyan-400">Admin Authentication Gate</h1>
            <p className="text-xs text-slate-400 mt-1">Restricted access to CraveCarts Central Control Center</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Admin ID</label>
              <input
                type="text"
                value={adminIdInput}
                onChange={(e) => setAdminIdInput(e.target.value)}
                placeholder="Enter Admin ID"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Admin Password</label>
              <input
                type="password"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                placeholder="Enter Password"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-400 font-semibold bg-red-950/40 border border-red-500/30 p-2.5 rounded-xl text-center">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold py-3.5 rounded-xl transition shadow-lg mt-2"
            >
              Unlock Admin Portal
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-slate-400 hover:text-cyan-300 transition">
              ← Back to CraveCarts Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-emerald-400" size={28} />
              <h1 className="text-3xl font-bold text-emerald-400">Admin Portal & Control Center</h1>
            </div>
            <p className="text-sm text-slate-400">Manage orders, home services, and listed directory pinning in real-time</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="bg-slate-800 hover:bg-slate-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition">
              ← Home
            </Link>
            <button
              onClick={handleLogout}
              className="bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30 text-sm font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5"
            >
              <LogOut size={16} />
              Lock / Logout
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition ${
              activeTab === 'orders'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Food Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition ${
              activeTab === 'services'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Home Service Bookings ({services.length})
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition ${
              activeTab === 'directory'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Listed Directory & Pinning ({directoryItems.length})
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400">Loading central records...</div>
        ) : activeTab === 'orders' ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400">
                No orders found in Supabase database.
              </div>
            ) : (
              orders.map((ord) => {
                const showContact = shouldShowContact(ord.status);
                const displayPhone = showContact ? ord.customer_phone : maskPhone(ord.customer_phone);
                return (
                  <div key={ord.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-400">#{ord.id}</span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          ord.status === 'Cancelled' ? 'bg-red-500/15 text-red-300 border border-red-500/30' :
                          ord.status === 'Delivered' ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30' :
                          'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}>
                          {ord.status}
                        </span>
                        <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          {ord.payment_method || 'COD'}
                        </span>
                      </div>
                      <p className="font-semibold text-white text-base">{ord.shop_name || 'Store'}</p>
                      <p className="text-sm text-slate-300">
                        Customer: <span className="font-mono text-cyan-300">{displayPhone}</span>
                      </p>
                      {ord.pinned_address && (
                        <p className="text-xs text-slate-400">📍 {ord.pinned_address}</p>
                      )}
                      <p className="text-sm font-bold text-emerald-400 mt-1">
                        Rs. {ord.total_amount}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.id, e.target.value as Order['status'])}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="ReadyForPickup">Ready For Pickup</option>
                        <option value="OutForDelivery">Out For Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      {showContact && ord.customer_phone && (
                        <a
                          href={`tel:${ord.customer_phone}`}
                          className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs px-3 py-2 rounded-xl font-semibold hover:bg-emerald-500/30 flex items-center gap-1"
                        >
                          <Phone size={13} /> Call
                        </a>
                      )}
                      <Link
                        href={`/track/${ord.id}`}
                        className="bg-slate-800 hover:bg-slate-700 text-white text-xs px-3 py-2 rounded-xl font-semibold"
                      >
                        Track →
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : activeTab === 'services' ? (
          <div className="space-y-4">
            {services.length === 0 ? (
              <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400">
                No home service bookings found in Supabase database.
              </div>
            ) : (
              services.map((srv) => {
                const showContact = shouldShowContact(srv.status);
                const displayPhone = showContact ? srv.customer_phone : maskPhone(srv.customer_phone);
                return (
                  <div key={srv.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-cyan-400">#{srv.id}</span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          srv.status === 'cancelled' ? 'bg-red-500/15 text-red-300 border border-red-500/30' :
                          srv.status === 'completed' ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30' :
                          'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        }`}>
                          {srv.status}
                        </span>
                        <span className="text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded font-semibold">
                          {srv.service_type}
                        </span>
                      </div>
                      <p className="font-semibold text-white text-base">{srv.customer_name} ({displayPhone})</p>
                      {srv.pinned_address && (
                        <p className="text-xs text-slate-400">📍 {srv.pinned_address}</p>
                      )}
                      {srv.preferred_slot && (
                        <p className="text-xs text-slate-400">
                          Scheduled: {srv.preferred_slot}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={srv.status}
                        onChange={(e) => updateServiceStatus(srv.id, e.target.value as ServiceBooking['status'])}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="started">Started</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      {showContact && srv.customer_phone && (
                        <a
                          href={`tel:${srv.customer_phone}`}
                          className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs px-3 py-2 rounded-xl font-semibold hover:bg-emerald-500/30 flex items-center gap-1"
                        >
                          <Phone size={13} /> Call
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* Listed Directory & Paid Timed Pinning Tab */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
              <div className="flex gap-2">
                {(['All', 'Stores', 'Hotels', 'Services'] as const).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setDirFilter(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                      dirFilter === cat ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                Pin Plan 1: <strong className="text-cyan-400">₹200 / 10 Days</strong> | Pin Plan 2: <strong className="text-cyan-400">₹500 / 28 Days</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {directoryItems
                .filter(item => {
                  const cat = String(item.category || "").toLowerCase();
                  if (dirFilter === 'Stores') return !cat.includes('hotel') && !cat.includes('service');
                  if (dirFilter === 'Hotels') return cat.includes('hotel') || cat.includes('food');
                  if (dirFilter === 'Services') return cat.includes('service') || cat.includes('electrician') || cat.includes('plumber');
                  return true;
                })
                .map(item => {
                  const isPinned = item.pinned_rank && item.pin_expires_at && new Date(item.pin_expires_at) > new Date();
                  const countdown = isPinned ? getPinCountdown(item.pin_expires_at) : null;

                  return (
                    <div key={item.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-xl">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-extrabold text-white text-base">{item.name || item.shop_name}</h3>
                          <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg ${
                            isPinned ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {isPinned ? `Pinned #${item.pinned_rank}` : 'Unpinned'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">Owner/Provider: <strong className="text-white">{item.owner_name || 'N/A'}</strong></p>
                        <p className="text-xs text-slate-400">Area Pin: <strong className="text-cyan-300">{item.pin_code || '822116'}</strong></p>
                        <p className="text-xs text-slate-400">Phone: <strong className="font-mono text-emerald-300">{item.phone}</strong></p>

                        {isPinned && (
                          <div className="bg-cyan-950/40 border border-cyan-500/30 rounded-xl p-2.5 space-y-1 text-xs">
                            <div className="flex items-center justify-between text-cyan-300 font-semibold">
                              <span>⏱️ {countdown}</span>
                              <span className="text-[10px] bg-cyan-500/20 px-2 py-0.5 rounded">₹{item.pin_plan_amount}</span>
                            </div>
                            <p className="text-[10px] text-slate-400">
                              Expires: {new Date(item.pin_expires_at).toLocaleString()}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-800">
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${item.phone}`}
                            className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold py-2 rounded-xl text-center transition flex items-center justify-center gap-1"
                          >
                            <Phone size={13} /> Call Owner
                          </a>
                          <a
                            href={`https://wa.me/91${item.phone?.replace(/\D/g, '')}?text=Hello%20from%20CraveCarts%20Admin`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-semibold py-2 rounded-xl text-center transition flex items-center justify-center gap-1"
                          >
                            <MessageSquare size={13} /> WhatsApp
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          {isPinned ? (
                            <button
                              type="button"
                              onClick={() => removePinning(item.id)}
                              className="flex-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold py-2 rounded-xl transition"
                            >
                              Unpin Now
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPinModalItem(item)}
                              className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold py-2 rounded-xl transition flex items-center justify-center gap-1"
                            >
                              <Pin size={13} /> Paid Pinning
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => toggleBlacklistShop(item)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                              item.blacklisted ? 'bg-red-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            }`}
                          >
                            {item.blacklisted ? 'Blacklisted' : 'Blacklist'}
                          </button>

                          <button
                            type="button"
                            onClick={() => removeShop(item.id)}
                            className="p-2 bg-slate-800 hover:bg-red-950/60 text-red-400 rounded-xl transition"
                            title="Remove Listing"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* Paid Pinning Modal */}
      {pinModalItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-cyan-400">Paid Timed Pinning</h3>
              <button onClick={() => setPinModalItem(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <p className="text-xs text-slate-300">
              Pinning <strong className="text-white">{pinModalItem.name || pinModalItem.shop_name}</strong> on customer home screen:
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Select Pin Rank</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedRank(1)}
                    className={`p-3 rounded-xl border text-xs font-bold transition ${
                      selectedRank === 1 ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    Pin #1 (Top Position)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRank(2)}
                    className={`p-3 rounded-xl border text-xs font-bold transition ${
                      selectedRank === 2 ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    Pin #2 (Second Position)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Select Pin Plan & Amount</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => { setSelectedPlanAmount(200); setSelectedDays(10); }}
                    className={`p-3 rounded-xl border text-left transition ${
                      selectedPlanAmount === 200 ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    <p className="font-extrabold text-sm">₹200</p>
                    <p className="text-[10px] text-slate-400">10 Days Duration</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedPlanAmount(500); setSelectedDays(28); }}
                    className={`p-3 rounded-xl border text-left transition ${
                      selectedPlanAmount === 500 ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500' : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    <p className="font-extrabold text-sm">₹500</p>
                    <p className="text-[10px] text-slate-400">28 Days Duration</p>
                  </button>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                <p>⚡ Auto-Expiry enabled: Will automatically unpin after {selectedDays} days.</p>
                <p>⚡ Total cost: <strong className="text-cyan-400">₹{selectedPlanAmount}</strong></p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPinModalItem(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 rounded-xl text-xs transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyPinning}
                className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold py-3 rounded-xl text-xs transition shadow-lg"
              >
                Confirm & Apply Pin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}