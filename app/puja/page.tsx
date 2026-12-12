"use client";
import { useState } from "react";
import Header from "@/components/Header";
import ZoomModal from "@/components/ZoomModal";

const ITEMS = [
  { name: "Agarbatti", img: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?w=400" },
  { name: "Diya & Baati", img: "https://images.unsplash.com/photo-1604608672516-f1b9b1f3d71a?w=400" },
  { name: "Ghee (Puja Special)", img: "https://images.unsplash.com/photo-1628088062854-d18830e4f55e?w=400" },
  { name: "Kapur (Camphor)", img: "https://images.unsplash.com/photo-1609951651556-533227401d3e?w=400" },
  { name: "Kalava / Mauli", img: "https://images.unsplash.com/photo-1609743522653-523543824610?w=400" },
  { name: "Roli & Akshat", img: "https://images.unsplash.com/photo-1617638924702-92b84e19f0c5?w=400" },
  { name: "Puja Thali", img: "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=400" },
  { name: "Coconut", img: "https://images.unsplash.com/photo-1580913428023-02c695666d61?w=400" },
  { name: "Incense Sticks", img: "https://images.unsplash.com/photo-1601989278919-4e7d9c65e2e6?w=400" },
];

function Card({ name, img }: { name: string; img: string }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm flex flex-col border border-slate-100 dark:border-slate-700">
      <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded mb-2 cursor-zoom-in overflow-hidden" onClick={() => setZoom(img)}>
        <img src={img} alt={name} className="h-full w-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/logo.png"; }} />
      </div>
      {zoom && <ZoomModal src={zoom} alt={name} onClose={() => setZoom(null)} />}
      <div className="font-semibold text-sm text-slate-900 dark:text-white mb-2">{name}</div>
      <div className="mt-auto">
        <span className="text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Puja</span>
      </div>
    </div>
  );
}

export default function PujaPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <Header />
      <div className="p-4 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Puja Essentials (पूजा सामग्री)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Everything you need for your daily rituals and festivals.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {ITEMS.map((it) => <Card key={it.name} name={it.name} img={it.img} />)}
        </div>
      </div>
    </div>
  );
}