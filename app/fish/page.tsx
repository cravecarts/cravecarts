"use client";
import { useState, useEffect } from "react";

const SONERIVER = ["Chelhwa", "Tengra/Palwa", "Bami", "Pothia", "Singhi/Mangur", "Rewa/Bata"];
const REGULAR = ["Rohu", "Katla", "Bachwa", "Pangas", "Jhinga"];

function inSlot(start: number, end: number) {
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()));
  return h >= start && h < end;
}

function Card({ name, badge }: { name: string; badge: string }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
      <div className="flex items-start justify-between mb-2">
        <div className="font-bold text-slate-900 dark:text-white">{name}</div>
        <span className="text-[10px] bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300 px-1.5 py-0.5 rounded">{badge}</span>
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {["250g", "500g", "1kg"].map((w) => <span key={w} className="text-[10px] bg-slate-100 dark:bg-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">{w}</span>)}
      </div>
      <button className="w-full bg-cyan-600 text-white text-xs py-1.5 rounded-lg hover:bg-cyan-700 transition">Add to Cart</button>
    </div>
  );
}

export default function FishPage() {
  const [soneriverOpen, setSoneriverOpen] = useState(false);
  const [regularOpen, setRegularOpen] = useState(false);

  useEffect(() => {
    setSoneriverOpen(inSlot(7, 9));
    setRegularOpen(inSlot(7, 17));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <div className="p-4 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Fish Market (मछली बाज़ार)</h1>

        <section className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Sone River Morning Catch (7-9 AM)</h2>
            <span className={`text-xs px-2 py-1 rounded ${soneriverOpen ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              {soneriverOpen ? "Open Now" : "Next Slot: Tomorrow 7:00 AM"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {SONERIVER.map((n) => <Card key={n} name={n} badge="Fish" />)}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Regular Fish (7 AM - 5 PM)</h2>
            <span className={`text-xs px-2 py-1 rounded ${regularOpen ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              {regularOpen ? "Open Now" : "Next Slot: Tomorrow 7:00 AM"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {REGULAR.map((n) => <Card key={n} name={n} badge="Fish" />)}
          </div>
        </section>
      </div>
    </div>
  );
}
