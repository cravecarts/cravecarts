"use client";
import { useState } from "react";
import Header from "@/components/Header";
import ZoomModal from "@/components/ZoomModal";

const ITEMS = ["Fresh Milk (Amul / Sudha)", "Paneer (Fresh Cottage Cheese)", "Curd / Dahi", "Butter", "Cheese Slices", "Pure Desi Ghee", "Flavored Milk", "Fresh Cream", "Khoya / Mawa"];
const IMG = "https://images.unsplash.com/photo-1528750997573-59b89d66f4f7?w=400";

function Card({ name }: { name: string }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm flex flex-col border border-slate-100 dark:border-slate-700">
      <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded mb-2 cursor-zoom-in overflow-hidden" onClick={() => setZoom(IMG)}>
        <img src={IMG} alt={name} className="h-full w-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/logo.png"; }} />
      </div>
      {zoom && <ZoomModal src={zoom} alt={name} onClose={() => setZoom(null)} />}
      <div className="font-semibold text-sm text-slate-900 dark:text-white mb-2">{name}</div>
      <div className="mt-auto">
        <span className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Dairy</span>
      </div>
    </div>
  );
}

export default function DairyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <Header />
      <div className="p-4 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dairy Products (डेयरी उत्पाद)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Fresh daily milk, paneer, and milk products.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {ITEMS.map((n) => <Card key={n} name={n} />)}
        </div>
      </div>
    </div>
  );
}