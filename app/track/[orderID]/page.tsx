"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import OrderChatAndActions from "@/components/OrderChatAndActions";

const STAGES = ["Order Placed", "Shop Preparing", "Out for Delivery", "Delivered"];

function TrackOrderContent() {
  const params = useParams<{ orderID: string }>();
  const orderId = decodeURIComponent(String(params?.orderID || ""));
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    const load = () => {
      try {
        const list = JSON.parse(localStorage.getItem("cravecarts_orders") || "[]");
        if (Array.isArray(list)) {
          const found = list.find((o: any) => String(o.id) === String(orderId));
          if (found) setOrder(found);
        }
      } catch {}
    };
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [orderId]);

  const currentIdx = Math.max(0, STAGES.indexOf(order?.status || "Order Placed"));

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
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Current Status</span>
          <span className="rounded-full bg-cyan-500/20 border border-cyan-400/50 px-3 py-1 text-xs font-extrabold text-cyan-300">
            {order?.status || "Order Placed"}
          </span>
        </div>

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
              
      <OrderChatAndActions
        orderId={orderId}
        role="Customer"
        targetPhone={order?.orderFor === "LOVED_ONES" ? order?.recipient?.phone : order?.customer?.phone}
        targetLabel={
          order?.orderFor === "LOVED_ONES"
            ? `Loved One (${order?.recipient?.name || "Recipient"})`
            : order?.customer?.name || "Customer"
        }
        orderSummaryText={`CraveCarts Order #${orderId} | Status: ${order?.status || "Order Placed"} | Total: ₹${order?.total || 0}`}
      />
</div>
            );
          })}
        </div>
      </div>

      {order ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <h2 className="text-base font-extrabold text-cyan-300">Order Summary</h2>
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
          {order.customer && (
            <div className="rounded-xl bg-slate-950 p-3 text-xs text-slate-300 space-y-1">
              <p><span className="text-slate-500">Customer:</span> {order.customer.name} ({order.customer.phone})</p>
              <p><span className="text-slate-500">Address:</span> {order.customer.address}, Japla 822116</p>
              <p>
                <span className="text-slate-500">Order For:</span>{" "}
                {order.orderFor === "LOVED_ONES"
                  ? `Loved Ones${order.recipient?.name ? " — " + order.recipient.name : ""}${order.recipient?.phone ? " (" + order.recipient.phone + ")" : ""}`
                  : "Self"}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center text-xs text-slate-400">
          Order details are sent directly on WhatsApp. Check My Orders or place a new order from the Cart.
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-8 text-xs text-slate-400">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
