"use client";
import React, { useState } from 'react';
import Link from 'next/link';

const SERVICE_ITEMS = [
  { name: "Home Services", href: "/home-service", icon: "🛠️" },
  { name: "Fresh Meat", href: "/meat", icon: "🍗" },
  { name: "Shop Login", href: "/partner", icon: "🏪" },
  { name: "Delivery Partner", href: "/delivery", icon: "🛵" },
];

const ADMIN_PORTAL_ITEM = { name: "Admin Portal", href: "/admin-control", icon: "🔐" };

export default function AllServicesTabBar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div id="cravecarts-all-services-bar" className="bg-slate-900 border-b border-slate-800 py-3">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-left"
          aria-expanded={isOpen}
        >
          <span className="text-xl">📋</span>
          <span className="text-sm font-semibold text-slate-200">All Services</span>
          <span className="ml-auto text-slate-400 transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
            ▼
          </span>
        </button>

        {isOpen && (
          <div className="mt-3 animate-slide-down">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {SERVICE_ITEMS.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-800 hover:bg-cyan-900/20 transition-all border border-slate-700"
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-xs font-semibold text-slate-200">{item.name}</span>
                </Link>
              ))}
            </div>

            {/* Admin Portal - separate section */}
            <div className="pt-3 border-t border-slate-800">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Admin</p>
              <Link
                href={ADMIN_PORTAL_ITEM.href}
                className="flex items-center gap-2 p-3 rounded-xl bg-slate-800 hover:bg-rose-900/20 transition-all border border-slate-700"
              >
                <span className="text-xl">{ADMIN_PORTAL_ITEM.icon}</span>
                <span className="text-xs font-semibold text-slate-200">{ADMIN_PORTAL_ITEM.name}</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
