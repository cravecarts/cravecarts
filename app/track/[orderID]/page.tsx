"use client";
import SatelliteMapEmbed from "@/components/SatelliteMapEmbed";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { playOrderSound, OrderSoundStage } from "@/lib/orderSounds";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

function getStageFromStatus(raw: string): OrderSoundStage {
  const s = raw.toLowerCase();
  if (s.includes("cancel") || s.includes("reject") || s.includes("denied")) return "cancelled";
  if (s.includes("deliver") && !s.includes("out") && !s.includes("ready")) return "delivered";
  if (s.includes("out") || s.includes("ride") || s.includes("transit")) return "out";
  if (s.includes("prepar") || s.includes("pack") || s.includes("ready") || s.includes("dispatch") || s.includes("accept")) return "dispatch";
  return "placed";
}

function TrackOrderContent() {
  const params = useParams();
  const orderID = String(params?.orderID || "");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevStageRef = useRef<OrderSoundStage | null>(null);

  useEffect(() => {
    if (!orderID) return;
    let active = true;

    async function loadOrder() {
      try {
        const res = await fetch(SCRIPT_URL, { cache: "no-store" });
        const data = await res.json();
        const rows = Array.isArray(data) ? data : (data.orders || []);
        const found = rows.find(
          (r: any) => String(r.id || r.orderId || "").trim().toLowerCase() === orderID.trim().toLowerCase()
        );
        if (active && found) {
          setOrder(found);
          const currentStage = getStageFromStatus(String(found.status || "Confirmed"));
          if (prevStageRef.current === null) {
            prevStageRef.current = currentStage;
            if (soundEnabled) playOrderSound(currentStage);
          } else if (prevStageRef.current !== currentStage) {
            prevStageRef.current = currentStage;
            if (soundEnabled) playOrderSound(currentStage);
          }
        }
      } catch {}
      if (active) setLoading(false);
    }

    loadOrder();
    const timer = setInterval(loadOrder, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [orderID, soundEnabled]);

  const rawStatus = String(order?.status || "Confirmed");
  const stage = getStageFromStatus(rawStatus);
  const isCancelled = stage === "cancelled";

  let step = 1;
  if (stage === "delivered") step = 4;
  else if (stage === "out") step = 3;
  else if (stage === "dispatch") step = 2;

  const steps = [
    { num: 1, label: "Order Confirmed" },
    { num: 2, label: "Preparing / Dispatch" },
    { num: 3, label: "Out for Delivery" },
    { num: 4, label: "Delivered" },
  ];

  const lat = step >= 4 ? 24.5345 : step === 3 ? 24.5322 : 24.5305;
  const lon = step >= 4 ? 84.0068 : step === 3 ? 84.0045 : 84.0022;
  const mapUrl = `https://maps.google.com/maps?q=24.5318,84.0044&t=k&z=16&output=embed - 0.012}%2C${lat - 0.008}%2C${lon + 0.012}%2C${lat + 0.008}&layer=mapnik&marker=${lat}%2C${lon}`;

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">Order #{orderID}</h1>
            <p className="text-sm text-slate-400">Japla / Hussainabad (822116)</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playOrderSound(stage);
              }}
              className={`text-xs font-semibold px-3 py-2 rounded-xl border transition ${
                soundEnabled
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}
            >
              {soundEnabled ? "Sound Alerts: ON" : "Sound Alerts: OFF"}
            </button>
            <div className="text-right">
              <span className="text-xs text-slate-400 block">Status</span>
              <span className={`text-base font-bold ${isCancelled ? "text-rose-400" : "text-cyan-400"}`}>
                {isCancelled ? "Cancelled" : step === 4 ? "Delivered" : step === 3 ? "~10 mins" : step === 2 ? "~18 mins" : "~25 mins"}
              </span>
            </div>
          </div>
        </div>

        {isCancelled ? (
          <div className="bg-rose-950/50 border border-rose-500/40 rounded-2xl p-6 text-center">
            <p className="text-lg font-bold text-rose-400">Order Cancelled</p>
            <p className="text-xs text-slate-300 mt-1">Yeh order cancel kar diya gaya hai. Kisi madad ke liye support se sampark karein.</p>
          </div>
        ) : (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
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
                      {done ? "OK" : s.num}
                    </div>
                    <span className={`text-xs font-medium ${done ? "text-white" : "text-slate-500"}`}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-400 mb-2">Tap to test stage notification tones:</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => playOrderSound("placed")} className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-lg">1. Placed</button>
            <button type="button" onClick={() => playOrderSound("dispatch")} className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-lg">2. Dispatch</button>
            <button type="button" onClick={() => playOrderSound("out")} className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-lg">3. Out for Delivery</button>
            <button type="button" onClick={() => playOrderSound("delivered")} className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-lg">4. Delivered</button>
            <button type="button" onClick={() => playOrderSound("cancelled")} className="text-xs bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 px-2.5 py-1.5 rounded-lg">5. Cancelled</button>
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
              <span className={`text-xs px-3 py-1 rounded-full border ${isCancelled ? "bg-rose-500/15 text-rose-300 border-rose-500/30" : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"}`}>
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
                <p className="text-sm font-medium text-slate-200">
                  {String(order.customer || "Customer").replace(/(\d{5})\d{5}/, "$1*****")}
                </p>
              </div>
            </div>

            {order.address && (
              <div>
                <p className="text-xs text-slate-400">Delivery Address</p>
                <p className="text-sm text-slate-300">{order.address}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center">
            <p className="text-slate-300 font-medium">Order #{orderID} sheet me sync ho raha hai...</p>
            <p className="text-xs text-slate-500 mt-1">Agar abhi order kiya hai to 5 second me apne-aap dikh jayega.</p>
          </div>
        )}

        {!isCancelled && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-sm">
                DP
              </div>
              <div>
                <p className="font-bold text-white">
                  {order?.rider || (step >= 3 ? "CraveCarts Rider (On Route)" : "Assigning Rider...")}
                </p>
                <p className="text-xs text-slate-400">
                  {step === 4 ? "Order Delivered Safely" : step === 3 ? "Out for Delivery in Japla" : "Delivery Partner"}
                </p>
              </div>
            </div>
            <a
              href="tel:+917209008225"
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs px-4 py-2.5 rounded-xl whitespace-nowrap"
            >
              Call Support
            </a>
          </div>
        )}

        {!isCancelled && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <h2 className="font-semibold text-sm text-white">Live Delivery Tracking - Japla (822116)</h2>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-cyan-400 hover:underline"
              >
                Open in Google Maps
              </a>
            </div>
            <div className="w-full h-64 rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
              {(() => {
        const rawText = JSON.stringify(order || {});
        const coordMatch = rawText.match(/q=(-?\d+\.\d+),(-?\d+\.\d+)/);
        const pLat = coordMatch ? parseFloat(coordMatch[1]) : 24.5318;
        const pLng = coordMatch ? parseFloat(coordMatch[2]) : 84.0044;
        return <SatelliteMapEmbed lat={pLat} lng={pLng} useLiveGpsIfDefault={!coordMatch} zoom={18} heightClass="h-56" />;
      })()}
            </div>
          </div>
        )}

        <div className="flex justify-between text-sm pt-2">
          <Link href="/my-orders" className="text-emerald-400 hover:underline">Back to My Orders</Link>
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