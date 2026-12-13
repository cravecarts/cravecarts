"use client";
import React from 'react';
import Link from 'next/link';

const SERVICE_ITEMS = [
  { name: "Home Services", href: "/home-service", icon: "🛠️" },
  { name: "Fresh Meat", href: "/meat", icon: "🍗" },
  { name: "Shop Login", href: "/partner", icon: "🏪" },
  { name: "Delivery Partner", href: "/delivery", icon: "🛵" },
];

export default function AllServicesTabBar() {
  return (
    <div id="cravecarts-all-services-bar" className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3">
      <div className="max-w-4xl mx-auto px-4">
        <h2 className="text-sm font-bold text-slate-500 mb-3 uppercase tracking-wider">All Services</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SERVICE_ITEMS.map((item) => (
            <Link 
              key={item.name} 
              href={item.href}
              className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 transition-all border border-slate-100 dark:border-slate-700"
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
