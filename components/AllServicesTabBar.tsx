"use client";

import React, { useState } from "react";

const SERVICE_ITEMS = [
  { label: "Home", href: "/", icon: "🏠", desc: "All shops, hotels & quick search" },
  { label: "Home Services", href: "/home-service", icon: "🛠️", desc: "Electrician & Plumber booking" },
  { label: "Fresh Meat & Fish", href: "/meat", icon: "🍗", desc: "Fresh meat, chicken, mutton & Sone River fish" },
  { label: "My Orders", href: "/my-orders", icon: "📦", desc: "Track active & past orders" },
  { label: "Partner with Us", href: "/partner-with-us", icon: "🤝", desc: "List your shop or hotel on CraveCarts" },
  { label: "Delivery Agency", href: "/delivery", icon: "🛵", desc: "Delivery & rider dispatch board" },
  { label: "Shop Login", href: "/partner", icon: "🏪", desc: "Manage shop menu & orders" },
  { label: "Dairy & Eggs", href: "/dairy", icon: "🥛", desc: "Daily dairy & eggs essentials" },
  { label: "Medicine & Puja", href: "/medicine", icon: "💊", desc: "OTC care & /puja essentials" }
];

export default function AllServicesTabBar() {
  const [open, setOpen] = useState(false);

  return (
    <div id="cravecarts-all-services-bar" className="mx-auto w-full max-w-6xl px-3 py-2">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="shrink-0 rounded-full border border-cyan-400/50 bg-cyan-500/20 px-4 py-1.5 text-xs font-bold text-cyan-200 shadow-sm transition hover:bg-cyan-500/30"
        >
          ✨ All Services {open ? "▲" : "▼"}
        </button>
        <a
          href="/home-service"
          className="shrink-0 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
        >
          🛠️ Home Services
        </a>
        <a
          href="/meat"
          className="shrink-0 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
        >
          🍗 Fresh Meat
        </a>
        <a
          href="/my-orders"
          className="shrink-0 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
        >
          📦 My Orders
        </a>
        <a
          href="/partner-with-us"
          className="shrink-0 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
        >
          🤝 Partner with Us
        </a>
        <a
          href="/delivery"
          className="shrink-0 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
        >
          🛵 Delivery Agency
        </a>
        <a
          href="/partner"
          className="shrink-0 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
        >
          🏪 Shop Login
        </a>
      </div>

      {open && (
        <div className="mt-2 grid grid-cols-1 gap-2 rounded-2xl border border-slate-700 bg-slate-900/95 p-3 shadow-xl sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 transition hover:border-cyan-500/50 hover:bg-slate-900"
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-white">{item.label}</div>
                <div className="text-xs text-slate-400">{item.desc}</div>
              </div>
              <span className="text-slate-500">›</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
