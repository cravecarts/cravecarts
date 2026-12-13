"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { Order } from "@/types";

const CANCEL_REASONS = ["Ordered by mistake", "Changed mind", "Delay in delivery", "Other"];

function isCancelled(status: string) {
  return status.toLowerCase() === "cancelled";
}
function isDelivered(status: string) {
  return status.toLowerCase() === "delivered";
}
function isActive(status: string) {
  return !isCancelled(status) && !isDelivered(status);
}

function maskPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 3) return phone;
  return phone.replace(/\d/g, (d, i) => {
    const digitIndex = phone.slice(0, i).replace(/\D/g, '').length;
    if (digitIndex < 2 || digitIndex >= digits.length - 1) return d;
    return '•';
  });
}

function shouldShowContact(status: string) {
  return ['Preparing', 'OutForDelivery', 'ReadyForPickup'].includes(status);
}

type OrderWithDisplay = Order & {
  displayCustomerPhone: string;
  showCustomerContact: boolean;
};

export default function MyOrdersPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<OrderWithDisplay[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const [cancelTarget, setCancelTarget] = useState<OrderWithDisplay | null>(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [cancelling, setCancelling] = useState(false);

  // Load customer phone from localStorage on mount
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cravecarts_my_orders") || "[]");
      if (Array.isArray(saved) && saved.length > 0 && saved[0].phone) {
        const cleanPhone = String(saved[0].phone).replace(/[^0-9]/g, "").slice(-10);
        if (cleanPhone.length === 10) {
          const formattedPhone = "+91 " + cleanPhone.slice(0, 5) + " " + cleanPhone.slice(5);
          setCustomerPhone(formattedPhone);
          setQuery(cleanPhone);
        }
      }
    } catch {}
  }, []);

  // Load orders for customer phone
  const loadOrders = async (phone: string) => {
    if (!phone) return;
    setLoading(true);
    setSearched(true);
    try {
      const cleanPhone = phone.replace(/[^0-9]/g, '').slice(-10);
      const formattedPhone = "+91 " + cleanPhone.slice(0, 5) + " " + cleanPhone.slice(5);

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_phone', formattedPhone)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const ordersWithDisplay = (data || []).map(order => ({
        ...order,
        displayCustomerPhone: shouldShowContact(order.status)
          ? order.customer_phone
          : maskPhone(order.customer_phone),
        showCustomerContact: shouldShowContact(order.status)
      }));

      setOrders(ordersWithDisplay);
    } catch (error) {
      console.error('Error loading orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to real-time updates for customer's orders
  useEffect(() => {
    if (!customerPhone) return;

    const loadAndSubscribe = async () => {
      await loadOrders(customerPhone);

      const channel = supabase
        .channel('customer_orders')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'orders',
          },
          (payload) => {
            const order = payload.new as Order;

            // Only process orders for current customer
            if (order.customer_phone !== customerPhone) return;

            if (payload.eventType === 'INSERT') {
              setOrders(prev => {
                const exists = prev.find(o => o.id === order.id);
                if (exists) return prev;
                return [{
                  ...order,
                  displayCustomerPhone: shouldShowContact(order.status)
                    ? order.customer_phone
                    : maskPhone(order.customer_phone),
                  showCustomerContact: shouldShowContact(order.status)
                }, ...prev];
              });
            } else if (payload.eventType === 'UPDATE') {
              setOrders(prev => prev.map(o => {
                if (o.id === order.id) {
                  return {
                    ...order,
                    displayCustomerPhone: shouldShowContact(order.status)
                      ? order.customer_phone
                      : maskPhone(order.customer_phone),
                    showCustomerContact: shouldShowContact(order.status)
                  };
                }
                return o;
              }));
            } else if (payload.eventType === 'DELETE') {
              setOrders(prev => prev.filter(o => o.id !== payload.old.id));
            }
          }
        )
        .subscribe();

      channelRef.current = channel;
    };

    loadAndSubscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [customerPhone]);

  // Also listen for tab focus to re-sync
  useEffect(() => {
    const handleFocus = () => {
      if (customerPhone) {
        loadOrders(customerPhone);
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [customerPhone]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = query.replace(/[^0-9]/g, '').slice(-10);
    if (cleanPhone.length === 10) {
      const formattedPhone = "+91 " + cleanPhone.slice(0, 5) + " " + cleanPhone.slice(5);
      setCustomerPhone(formattedPhone);
      loadOrders(formattedPhone);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    const ordId = cancelTarget.id;
    setCancelling(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'Cancelled', cancel_reason: cancelReason })
        .eq('id', ordId);

      if (error) throw error;

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === ordId) return { ...o, status: 'Cancelled', cancelReason };
          return o;
        })
      );
    } catch (error) {
      console.error('Error cancelling order:', error);
    } finally {
      setCancelling(false);
      setCancelTarget(null);
      setCancelReason(CANCEL_REASONS[0]);
    }
  };

  const renderCancel = (ord: OrderWithDisplay) => {
    if (!isActive(ord.status)) return null;
    return (
      <button
        type="button"
        onClick={() => setCancelTarget(ord)}
        className="inline-flex items-center justify-center bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/40 font-semibold text-sm px-4 py-2.5 rounded-xl whitespace-nowrap transition"
      >
        Cancel Order
      </button>
    );
  };

  const statusBadge = (status: string) => {
    const cancelled = isCancelled(status);
    const cls = cancelled
      ? "bg-red-500/15 text-red-300 border border-red-500/30"
      : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
    return (
      <span className={`text-xs px-2.5 py-0.5 rounded-full ${cls}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-emerald-400">My Orders</h1>
            <p className="text-sm text-slate-400">Apna Mobile Number ya Order ID daalkar live status dekhein</p>
          </div>
          <Link href="/" className="text-sm bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg">
            ← Home
          </Link>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="10-digit Mobile No. ya ORD-123456..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-5 py-3 rounded-xl transition"
          >
            {loading ? "Checking..." : "Find"}
          </button>
        </form>

        {orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((ord: OrderWithDisplay, idx: number) => {
              const ordId = ord.id;
              return (
                <div key={ordId || idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-emerald-400">#{ordId}</span>
                      {statusBadge(ord.status)}
                    </div>
                    <p className="font-medium text-white">{ord.shop_name || "CraveCarts Store"}</p>
                    {ord.items && <p className="text-xs text-slate-400 mt-0.5">
                      {Array.isArray(ord.items) ? ord.items.map(i => i.name).join(', ') : ord.items.note || 'Custom order'}
                    </p>}
                    <p className="text-sm text-slate-300 mt-1">
                      Total: <span className="font-semibold text-white">Rs. {ord.total_amount}</span> ({ord.payment_method || "COD"})
                    </p>
                    {ord.pinned_address && (
                      <p className="text-xs text-slate-500 mt-1">📍 {ord.pinned_address}</p>
                    )}
                    {ord.delivery_lat && ord.delivery_lng && (
                      <a href={`https://www.google.com/maps/search/?api=1&query=${ord.delivery_lat},${ord.delivery_lng}`} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-400 underline mt-1 inline-block">
                        Open in Google Maps
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {renderCancel(ord)}
                    <Link
                      href={"/track/" + ordId}
                      className="inline-flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-xl whitespace-nowrap"
                    >
                      Track Live →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : searched && !loading ? (
          <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl">
            <p className="text-slate-300 font-medium">Koi order nahi mila</p>
            <p className="text-xs text-slate-500 mt-1">Apna sahi 10-digit mobile number ya Order ID check karein</p>
          </div>
        ) : null}
      </div>

      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-2">Cancel Order?</h2>
            <p className="text-sm text-slate-300 mb-4">
              Order #{cancelTarget.id} cancel karna chahte hain? Ye action wapas nahi ho sakta.
            </p>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Reason (optional)</label>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white mb-4"
            >
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => { setCancelTarget(null); }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm"
              >
                No, Keep
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                disabled={cancelling}
                className="px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-sm disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
