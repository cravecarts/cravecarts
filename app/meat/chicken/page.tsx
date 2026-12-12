"use client";
import { useState, useEffect } from "react";

const ITEMS = [
  { name: "Broiler Chicken" },
  { name: "Desi Chicken" },
];

export default function ChickenPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <div className="p-4 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Chicken</h1>
        <div className="grid grid-cols-1 gap-4">
          {ITEMS.map((m) => (
            <div key={m.name} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
              <div className="font-bold text-slate-900 dark:text-white mb-2">{m.name}</div>
              <div className="flex flex-wrap gap-1 mb-2">
                {["250g","500g","1kg"].map((w) => <span key={w} className="text-[10px] bg-slate-100 dark:bg-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">{w}</span>)}
              </div>
              <button className="w-full bg-cyan-600 text-white text-xs py-1.5 rounded-lg hover:bg-cyan-700 transition">Add to Cart</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
