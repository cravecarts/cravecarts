"use client";

import React, { useState, useEffect } from "react";
import OrderChatAndActions from "@/components/OrderChatAndActions";
import Link from "next/link";

const NEXT_STAGE: Record<string, string> = {
  "Order Placed": "Shop Preparing",
  "Shop Preparing": "Out for Delivery",
  "Out for Delivery": "Delivered",
};

export default function DeliveryDashboardPage() {
  const [orders, setOrders] = useState<any[]>([]);

  const loadOrders = () => {
    try {
      const list = JSON.parse(localStorage.getItem("cravecarts_orders") || "[]");
      if (Array.isArray(list)) setOrders(list);
    } catch {}
  };

  useEffect(() => {
    loadOrders();
    window.addEventListener("storage", loadOrders);
    return () => window.removeEventListener("storage", loadOrders);
  }, []);

  const advanceStage = (orderId: string) => {
    const updated = orders.map((o) => {
      if (o.id !== orderId) return o;
      const next = NEXT_STAGE[o.status] || "Delivered";
      return { ...o, status: next };
    });
    setOrders(updated);
    try {
      localStorage.setItem("cravecarts_orders", JSON.stringify(updated));
    } catch {}
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 text-white space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Japla • 822116 Delivery Console
          </p>
          <h1 className="text-2xl font-extrabold">Delivery Orders & Live Status</h1>
        </div>
        <Link
          href="/"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400"
        >
          ← Home
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center text-sm text-slate-400">
          No active orders in this browser yet. Orders placed via Cart Checkout will appear here automatically.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-extrabold text-cyan-300">#{ord.id}</span>
                  <span className="ml-3 rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                    {ord.status}
                  </span>
                </div>
                <span className="text-sm font-extrabold text-white">
                  ₹{ord.total} • {ord.paymentMode || "UPI"}
                </span>
              </div>

              <div className="text-xs text-slate-300 space-y-1">
                <p>
                  <strong className="text-white">{ord.customer?.name}</strong> ({ord.customer?.phone}) —{" "}
                  {ord.customer?.address}
                </p>
                <p className="text-pink-300 font-semibold">
                  Order For: {ord.orderFor === "LOVED_ONES" ? `Loved Ones${ord.recipient?.name ? " (" + ord.recipient.name + (ord.recipient?.phone ? ", " + ord.recipient.phone : "") + ")" : ""}` : "Self"}
                </p>
                <p className="text-slate-400">
                  Items: {(ord.items || []).map((i: any) => `${i.name} (×${i.qty})`).join(", ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {ord.status !== "Delivered" && (
                  <button
                    type="button"
                    onClick={() => advanceStage(ord.id)}
                    className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    Mark as "{NEXT_STAGE[ord.status]}"
                  </button>
                )}
                <Link
                  href={`/track/${ord.id}`}
                  className="rounded-xl border border-cyan-500/40 bg-cyan-950/50 px-3.5 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-900/60"
                >
                  Open Live Tracker →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
