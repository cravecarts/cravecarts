"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import OrderChatAndActions from "@/components/OrderChatAndActions";

const STAGES = ["Order Placed", "Shop Preparing", "Out for Delivery", "Delivered"];
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

function isCancelled(status: any) {
  return String(status || "").toLowerCase() === "cancelled";
}

function TrackOrderContent() {
  const params = useParams<{ orderID: string }>();
  const orderId = decodeURIComponent(String(params?.orderID || ""));
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    const load = () => {
      try {
        const list = JSON.parse(localStorage.getItem("cravecarts_orders") || "[]");
        if (Array.isArray(list)) {
          const found = list.find((o: any) => String(o.id || o.orderId) === String(orderId));
          if (found) setOrder(found);
        }
      } catch {}
    };
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [orderId]);

  const cancelled = isCancelled(order?.status);
  const currentIdx = cancelled ? 0 : Math.max(0, STAGES.indexOf(order?.status || "Order Placed"));

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 text-white space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Japla • 822116 Live Tracker
          </p>
          <h1 className="text-2xl font-extrabold">Order #{orderId || "Tracker"}</h1>
        </div>
        <Link
          href="/"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400"
        >
          ← Home
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-semibold text-slate-400">Current Status</span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full px-3 py-1 text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/50">
              App Alert + WhatsApp Ready ✓
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${cancelled ? "bg-red-500/20 text-red-300 border border-red-500/50" : "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50"}`}>
              {order?.status || "Order Placed"}
            </span>
          </div>
        </div>

        {!cancelled && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STAGES.map((st, idx) => {
              const active = idx <= currentIdx;
              return (
                <div
                  key={st}
                  className={`rounded-xl border p-3 text-center text-xs font-bold ${
                    active
                      ? "border-emerald-400/60 bg-emerald-950/50 text-emerald-200"
                      : "border-slate-800 bg-slate-950 text-slate-500"
                  }`}
                >
                  <div className="mb-1 text-sm">{active ? "✅" : "⏳"}</div>
                  <div>{st}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {order ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-base font-extrabold text-cyan-300">Order Summary</h2>
            <button
              type="button"
              onClick={() => {
                try {
                  const num = String(order.shopWhatsappNumber || "7209008225").replace(/\D/g, "").slice(-10);
                  const text = encodeURIComponent(`Order ${order.id} - ${order.shopName}`);
                  window.open(`https://wa.me/91${num}?text=${text}`, "_blank", "noopener,noreferrer");
                } catch {}
              }}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white"
            >
              Resend Order on Shop WhatsApp
            </button>
          </div>
          <div className="space-y-2 text-sm">
            {(order.items || []).map((it: any, i: number) => (
              <div key={i} className="flex justify-between border-b border-slate-800/80 pb-2">
                <div>
                  <p className="font-bold">{it.name}</p>
                  <p className="text-xs text-slate-400">
                    {it.shop_name} × {it.qty}
                  </p>
                </div>
                <p className="font-bold text-emerald-300">₹{Number(it.price || 0) * Number(it.qty || 1)}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-base font-extrabold pt-1">
            <span>Total ({order.paymentMode || "Demo UPI"})</span>
            <span className="text-emerald-300">₹{order.total || 0}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-8 text-xs text-slate-400">Loading order tracker...</div>}>
      <TrackOrderContent />
      <div className="mx-auto max-w-2xl px-4 pb-8">
        <OrderChatAndActions defaultRole="Customer" />
      </div>
    </Suspense>
  );
}
