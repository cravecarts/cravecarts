"use client";
import { useState } from "react";
import Header from "@/components/Header";
import ZoomModal from "@/components/ZoomModal";

const ITEMS = [
  { name: "Fresh Milk (Amul / Sudha)", img: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400" },
  { name: "Paneer (Fresh Cottage Cheese)", img: "https://images.unsplash.com/photo-1631452180519-c014fe462914?w=400" },
  { name: "Curd / Dahi", img: "https://images.unsplash.com/photo-1571212515416-fef01fc43637?w=400" },
  { name: "Butter", img: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400" },
  { name: "Cheese Slices", img: "https://images.unsplash.com/photo-1486297678199-49656e703106?w=400" },
  { name: "Pure Desi Ghee", img: "https://images.unsplash.com/photo-1628088062854-d18830e4f55e?w=400" },
  { name: "Flavored Milk", img: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400" },
  { name: "Fresh Cream", img: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400" },
  { name: "Khoya / Mawa", img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400" },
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
          {ITEMS.map((it) => <Card key={it.name} name={it.name} img={it.img} />)}
        </div>
      </div>
    </div>
  );
}