"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

const CANCEL_REASONS = ["Ordered by mistake", "Changed mind", "Delay in delivery", "Other"];

function isCancelled(status: any) {
  return String(status || "").toLowerCase() === "cancelled";
}
function isDelivered(status: any) {
  return String(status || "").toLowerCase() === "delivered";
}
function isActive(status: any) {
  return !isCancelled(status) && !isDelivered(status);
}

export default function MyOrdersPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [localOrders, setLocalOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const [cancelTarget, setCancelTarget] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cravecarts_my_orders") || "[]");
      setLocalOrders(Array.isArray(saved) ? saved : []);
      if (saved.length > 0 && saved[0].phone) {
        const cleanPhone = String(saved[0].phone).replace(/[^0-9]/g, "").slice(-10);
        if (cleanPhone.length === 10) {
          setQuery(cleanPhone);
          fetchOrders(cleanPhone);
        }
      }
    } catch {}
  }, []);

  async function fetchOrders(searchVal: string) {
    const q = searchVal.trim().toLowerCase();
    if (!q) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(SCRIPT_URL + "?action=getOrders", { cache: "no-store" });
      const data = await res.json();
      const rows = Array.isArray(data) ? data : (data.orders || []);
      const matched = rows.filter((r: any) => {
        const id = String(r.id || r.orderId || "").toLowerCase();
        const phone = String(r.phone || r.customer || "").toLowerCase();
        return id.includes(q) || phone.includes(q);
      });
      setOrders(matched.reverse());
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  async function confirmCancel() {
    if (!cancelTarget) return;
    const ordId = cancelTarget.id || cancelTarget.orderId;
    setCancelling(true);
    try {
      try {
        await fetch(SCRIPT_URL + "?action=cancelOrder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: ordId, reason: cancelReason, status: "Cancelled" }),
        });
      } catch {}
      setOrders((prev) =>
        prev.map((o) => {
          const id = o.id || o.orderId;
          if (id === ordId) return { ...o, status: "Cancelled", cancelReason };
          return o;
        })
      );
      try {
        const saved = JSON.parse(localStorage.getItem("cravecarts_my_orders") || "[]");
        const next = Array.isArray(saved)
          ? saved.map((o: any) => {
              const id = o.id || o.orderId;
              if (id === ordId) return { ...o, status: "Cancelled", cancelReason };
              return o;
            })
          : saved;
        localStorage.setItem("cravecarts_my_orders", JSON.stringify(next));
        setLocalOrders(next);
      } catch {}
      try {
        const bookingKey = `cravecarts_home_service_booking_${ordId}`;
        const raw = localStorage.getItem(bookingKey);
        if (raw) {
          const b = JSON.parse(raw);
          localStorage.setItem(bookingKey, JSON.stringify({ ...b, status: "Cancelled", providerContactRevealed: false, providerPhone: null }));
        }
        localStorage.removeItem(`cravecarts_revealed_contact_${ordId}`);
      } catch {}
    } finally {
      setCancelling(false);
      setCancelTarget(null);
      setCancelReason(CANCEL_REASONS[0]);
    }
  }

  const renderCancel = (ord: any) => {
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

  const statusBadge = (status: any) => {
    const s = String(status || "Confirmed");
    const cancelled = isCancelled(s);
    const cls = cancelled
      ? "bg-red-500/15 text-red-300 border border-red-500/30"
      : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
    return (
      <span className={`text-xs px-2.5 py-0.5 rounded-full ${cls}`}>
        {s}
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

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrders(query);
          }}
          className="flex gap-2 mb-6"
        >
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
            {orders.map((ord: any, idx: number) => {
              const ordId = ord.id || ord.orderId;
              return (
                <div key={ordId || idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-emerald-400">#{ordId}</span>
                      {statusBadge(ord.status)}
                    </div>
                    <p className="font-medium text-white">{ord.shop || "CraveCarts Store"}</p>
                    {ord.items && <p className="text-xs text-slate-400 mt-0.5">{ord.items}</p>}
                    <p className="text-sm text-slate-300 mt-1">
                      Total: <span className="font-semibold text-white">Rs. {ord.total}</span> ({ord.payment || "COD"})
                    </p>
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
        ) : localOrders.length > 0 && !searched ? (
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Recent Orders on this Phone</p>
            {localOrders.map((ord: any, idx: number) => {
              const ordId = ord.id || ord.orderId;
              return (
                <div key={ord.id || idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-bold text-emerald-400">#{ord.id}</span>
                    {statusBadge(ord.status)}
                    <p className="font-medium text-white">{ord.shop}</p>
                    <p className="text-xs text-slate-400">{ord.items}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!isCancelled(ord.status) && !isDelivered(ord.status) && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(ord)}
                        className="bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/40 font-semibold text-sm px-4 py-2.5 rounded-xl"
                      >
                        Cancel Order
                      </button>
                    )}
                    <Link
                      href={"/track/" + ord.id}
                      className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-xl"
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
              Order #{cancelTarget.id || cancelTarget.orderId} cancel karna chahte hain? Ye action wapas nahi ho sakta.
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
