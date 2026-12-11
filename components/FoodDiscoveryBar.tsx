"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

const FEATURED_DISHES = [
  {
    name: "Chicken Biryani",
    tag: "Non-Veg",
    veg: false,
    query: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Paneer Chilli",
    tag: "Pure Veg",
    veg: true,
    query: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Veg Chowmein",
    tag: "Pure Veg",
    veg: true,
    query: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Sweets & Mithai",
    tag: "Pure Veg",
    veg: true,
    query: "Sweets",
    img: "https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Chicken Roll",
    tag: "Non-Veg",
    veg: false,
    query: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Cold Drinks",
    tag: "Pure Veg",
    veg: true,
    query: "Paan & Cold Drinks",
    img: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=300&q=80&auto=format&fit=crop",
  },
];

export default function FoodDiscoveryBar() {
  const [vegOnly, setVegOnly] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedVeg = localStorage.getItem("crave_veg_only");
      if (savedVeg === "true") setVegOnly(true);
      const rawAcc = localStorage.getItem("crave_customer_account");
      if (rawAcc) {
        const parsed = JSON.parse(rawAcc);
        if (parsed?.name) setUserName(parsed.name.split(" ")[0]);
      }
    } catch {}
  }, []);

  function toggleVeg() {
    const next = !vegOnly;
    setVegOnly(next);
    try {
      localStorage.setItem("crave_veg_only", String(next));
      window.dispatchEvent(new CustomEvent("crave-veg-filter", { detail: next }));
    } catch {}
  }

  const visibleDishes = vegOnly
    ? FEATURED_DISHES.filter((d) => d.veg)
    : FEATURED_DISHES;

  function handleDishClick(categoryName: string) {
    // Click matching category button on the home page if present
    const buttons = Array.from(document.querySelectorAll("button"));
    const target = buttons.find(
      (b) => b.textContent?.trim().toLowerCase() === categoryName.toLowerCase()
    );
    if (target) {
      target.click();
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <div className="mb-5 space-y-4">
      {/* Row 1: My Account Pill + Veg / Non-Veg Toggle */}
      <div className="flex items-center justify-between gap-2.5 bg-slate-900/90 border border-slate-800 rounded-2xl px-3.5 py-2.5">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 border border-cyan-500/35 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition"
        >
          <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-black flex items-center justify-center text-[11px]">
            {userName ? userName.charAt(0).toUpperCase() : "👤"}
          </span>
          <span>{userName ? `Hi, ${userName}` : "My Account"}</span>
        </Link>

        <button
          type="button"
          onClick={toggleVeg}
          className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-extrabold border transition ${
            vegOnly
              ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
              : "bg-slate-950 border-slate-700 text-slate-300"
          }`}
        >
          <span
            className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
              vegOnly ? "border-emerald-400" : "border-rose-400"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                vegOnly ? "bg-emerald-400" : "bg-rose-500"
              }`}
            />
          </span>
          <span>{vegOnly ? "PURE VEG ON" : "VEG / NON-VEG"}</span>
        </button>
      </div>

      {/* Row 2: What's on your mind? Photo Dishes Carousel */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-3.5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-extrabold tracking-wide uppercase text-cyan-400">
            🍽️ What&apos;s on your mind?
          </p>
          <span className="text-[10px] text-slate-400">
            {vegOnly ? "Showing Pure Veg" : "Tap dish to explore"}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {visibleDishes.map((dish) => (
            <button
              key={dish.name}
              type="button"
              onClick={() => handleDishClick(dish.query)}
              className="group flex flex-col items-center text-center rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/50 p-2 transition"
            >
              <div className="relative w-16 h-16 rounded-xl overflow-hidden mb-1.5 border border-slate-700">
                <img
                  src={dish.img}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition"
                  loading="lazy"
                />
                <span
                  className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full border border-white ${
                    dish.veg ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
              </div>
              <span className="text-[11px] font-bold text-slate-200 leading-tight line-clamp-1">
                {dish.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
