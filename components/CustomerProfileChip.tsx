"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function CustomerProfileChip() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem("crave_customer_account");
        if (raw) {
          const p = JSON.parse(raw);
          if (p?.name) setName(p.name);
        } else {
          const saved = JSON.parse(localStorage.getItem("cravecarts_customer_profile") || "null");
          if (saved?.customerName) setName(saved.customerName);
        }
      } catch {}
    };
    load();
    window.addEventListener("storage", load);
    const t = setInterval(load, 2000);
    return () => {
      window.removeEventListener("storage", load);
      clearInterval(t);
    };
  }, []);

  const initial = (name || "Customer").trim().charAt(0).toUpperCase();
  const label = name ? `Hi, ${name.split(" ")[0]}` : "Account";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-cyan-400/50 bg-slate-900/80 px-2.5 py-1.5 text-xs font-bold text-white hover:border-cyan-300 transition"
        aria-label="Customer profile"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500 text-slate-950 text-sm font-extrabold">
          {initial}
        </span>
        <span className="hidden sm:inline">{label}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-48 rounded-xl border border-slate-700 bg-slate-950 p-2 shadow-2xl">
          <Link
            href="/my-orders"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-emerald-300 hover:bg-slate-800"
          >
            📦 My Order
          </Link>
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            👤 My Account
          </Link>
        </div>
      )}
    </div>
  );
}