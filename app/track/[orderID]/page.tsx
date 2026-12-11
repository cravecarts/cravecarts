"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

function TrackOrderContent() {
  const params = useParams();
  const orderID = String(params?.orderID || "");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderID) return;
    let active = true;

    async function loadOrder() {
      try {
        const res = await fetch(SCRIPT_URL + "?action=getOrders", { cache: "no-store" });
        const data = await res.json();
        const rows = Array.isArray(data) ? data : (data.orders || []);
        const found = rows.find(
          (r: any) => String(r.id || r.orderId || "").trim().toLowerCase() === orderID.trim().toLowerCase()
        );
        if (active && found) setOrder(found);
      } catch {}
      if (active) setLoading(false);
    }

    loadOrder();
    const timer = setInterval(loadOrder, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [orderID]);

  const rawStatus = String(order?.status || "Confirmed").toLowerCase();
  let step = 1;
  if (rawStatus.includes("deliver") && !rawStatus.includes("out") && !rawStatus.includes("ready")) {
    step = 4;
  } else if (rawStatus.includes("out") || rawStatus.includes("ride") || rawStatus.includes("transit")) {
    step = 3;
  } else if (rawStatus.includes("prepar") || rawStatus.includes("pack") || rawStatus.includes("ready") || rawStatus.includes("accept")) {
    step = 2;
  }

  const steps = [
    { num: 1, label: "Order Confirmed" },
    { num: 2, label: "Preparing / Packing" },
    { num: 3, label: "Out for Delivery" },
    { num: 4, label: "Delivered" },
  ];

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Order #{orderID}</h1>
            <p className="text-sm text-slate-400">Japla / Hussainabad (822116)</p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Live Status</span>
            <span className="text-lg font-bold text-emerald-400">
              {step === 4 ? "Delivered ?" : step === 3 ? "On the Way (~10 mins)" : step === 2 ? "Preparing (~20 mins)" : "Confirmed (~25 mins)"}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-4 gap-2 text-center">
            {steps.map((s) => {
              const done = step >= s.num;
              return (
                <div key={s.num} className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition ${
                      done ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/30" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {done ? "?" : s.num}
                  </div>
                  <span className={`text-xs font-medium ${done ? "text-white" : "text-slate-500"}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center text-slate-400">
            Live order details load ho rahe hain...
          </div>
        ) : order ? (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <p className="text-xs text-slate-400">Shop / Restaurant</p>
                <p className="text-lg font-bold text-emerald-400">{order.shop || "CraveCarts Partner"}</p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {order.status || "Order Confirmed"}
              </span>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-1">Ordered Items</p>
              <p className="text-sm text-white bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                {order.items || "Items synced with shopkeeper"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <p className="text-xs text-slate-400">Total Amount</p>
                <p className="text-base font-bold text-white">Rs. {order.total || "0"} ({order.payment || "COD"})</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Customer</p>
                <p className="text-sm font-medium text-slate-200">{order.customer || "Customer"}</p>
              </div>
            </div>

            {order.address && (
              <div>
                <p className="text-xs text-slate-400">Delivery Address</p>
                <p className="text-sm text-slate-300">{order.address}</p>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Need help with this order?</span>
              <a
                href="tel:+917209000000"
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs px-4 py-2 rounded-lg"
              >
                Call CraveCarts Support
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center">
            <p className="text-slate-300 font-medium">Order #{orderID} sheet me sync ho raha hai...</p>
            <p className="text-xs text-slate-500 mt-1">Agar abhi order kiya hai to 5 second me apne-aap dikh jayega.</p>
          </div>
        )}

        <div className="mt-6 flex justify-between text-sm">
          <Link href="/my-orders" className="text-emerald-400 hover:underline">? My Orders</Link>
          <Link href="/" className="text-slate-400 hover:text-white">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B132B] text-white p-8 text-center">Loading order tracking...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
