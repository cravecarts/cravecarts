"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import ThemeSwitcher from "./ThemeSwitcher";

interface DishItem {
  name: string;
  veg: boolean;
  category: string;
  img: string;
}

const ALL_DISHES: DishItem[] = [
  {
    name: "Biryani",
    veg: false,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Paneer",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Pizza",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Noodles",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Sweets",
    veg: true,
    category: "Sweets",
    img: "https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Rolls",
    veg: false,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Thali",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Momo",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Burger",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Chicken",
    veg: false,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Egg Curry",
    veg: false,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Cold Drinks",
    veg: true,
    category: "Snacks & Cold Drinks",
    img: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Dosa",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Manchurian",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Paratha",
    veg: true,
    category: "Hotels & Food",
    img: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=300&q=80&auto=format&fit=crop",
  },
  {
    name: "Cake",
    veg: true,
    category: "Sweets",
    img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&q=80&auto=format&fit=crop",
  },
];

export default function FoodDiscoveryBar() {
  const [vegOnly, setVegOnly] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [selectedDish, setSelectedDish] = useState<string>("All");
  const [showAllModal, setShowAllModal] = useState(false);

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

  const visibleDishes = vegOnly ? ALL_DISHES.filter((d) => d.veg) : ALL_DISHES;

  function selectDish(dish: DishItem) {
    setSelectedDish(dish.name);
    setShowAllModal(false);
    const buttons = Array.from(document.querySelectorAll("button"));
    const target = buttons.find(
      (b) => b.textContent?.trim().toLowerCase() === dish.category.toLowerCase()
    );
    if (target) {
      target.click();
    }
  }

  return (
    <div className="mb-3 space-y-2.5">
      {/* Compact Top Bar: My Account + Zomato-style VEG MODE Switch */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 border border-cyan-500/40 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition"
        >
          <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-black flex items-center justify-center text-[11px]">
            {userName ? userName.charAt(0).toUpperCase() : "👤"}
          </span>
          <span>{userName ? `Hi, ${userName}` : "My Account"}</span>
        </Link>
        <ThemeSwitcher />

        <button
          type="button"
          onClick={toggleVeg}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 border border-slate-700/80 px-3 py-1.5 transition"
        >
          <span className="text-[10px] font-extrabold tracking-wider uppercase text-slate-200 leading-none">
            VEG MODE
          </span>
          <span
            className={`w-9 h-5 rounded-full p-0.5 transition flex items-center ${
              vegOnly ? "bg-emerald-500 justify-end" : "bg-slate-700 justify-start"
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-white shadow" />
          </span>
        </button>
      </div>

      {/* Zomato-style Horizontal Slide / Drag Strip with "All" option first */}
      <div className="flex items-start gap-3.5 overflow-x-auto pb-2 pt-1 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* ALL DISHES OPTION */}
        <button
          type="button"
          onClick={() => {
            setSelectedDish("All");
            setShowAllModal(true);
          }}
          className="shrink-0 flex flex-col items-center w-16 group focus:outline-none"
        >
          <div
            className={`w-14 h-14 rounded-full overflow-hidden border-2 transition shadow-md ${
              selectedDish === "All" ? "border-cyan-400 scale-105" : "border-slate-700"
            }`}
          >
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=240&q=80&auto=format&fit=crop"
              alt="All Dishes"
              className="w-full h-full object-cover"
            />
          </div>
          <span
            className={`mt-1.5 text-[11px] font-bold ${
              selectedDish === "All" ? "text-cyan-400" : "text-slate-300"
            }`}
          >
            All
          </span>
          <span
            className={`mt-1 h-0.5 w-8 rounded-full transition ${
              selectedDish === "All" ? "bg-cyan-400" : "bg-transparent"
            }`}
          />
        </button>

        {/* SLIDABLE DISH ITEMS */}
        {visibleDishes.map((dish) => {
          const active = selectedDish === dish.name;
          return (
            <button
              key={dish.name}
              type="button"
              onClick={() => selectDish(dish)}
              className="shrink-0 flex flex-col items-center w-16 group focus:outline-none"
            >
              <div
                className={`relative w-14 h-14 rounded-full overflow-hidden border-2 transition shadow-md ${
                  active ? "border-cyan-400 scale-105" : "border-slate-700 group-hover:border-slate-500"
                }`}
              >
                <img
                  src={dish.img}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <span
                className={`mt-1.5 text-[11px] font-semibold truncate w-full text-center ${
                  active ? "text-cyan-400 font-bold" : "text-slate-300"
                }`}
              >
                {dish.name}
              </span>
              <span
                className={`mt-1 h-0.5 w-8 rounded-full transition ${
                  active ? "bg-cyan-400" : "bg-transparent"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Zomato-style "Cuisines and dishes" Full Grid Modal when "All" is clicked */}
      {showAllModal && (
        <div
          onClick={() => setShowAllModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[82vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-slate-700 bg-slate-900 p-5 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-slate-900 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-base font-extrabold text-white">Cuisines and dishes</h3>
                <p className="text-[11px] text-slate-400">
                  {vegOnly ? "Showing Pure Veg dishes" : "Tap any dish to browse local hotels & shops"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-sm text-slate-300"
              >
                &#10005;
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3.5">
              {visibleDishes.map((dish) => (
                <button
                  key={dish.name}
                  type="button"
                  onClick={() => selectDish(dish)}
                  className="flex flex-col items-center text-center group"
                >
                  <div className="relative w-16 h-16 rounded-full overflow-hidden border border-slate-700 group-hover:border-cyan-400 transition shadow">
                    <img
                      src={dish.img}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                      loading="lazy"
                    />
                    <span
                      className={`absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-white ${
                        dish.veg ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    />
                  </div>
                  <span className="mt-1.5 text-[11px] font-medium text-slate-200 leading-tight line-clamp-1">
                    {dish.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
