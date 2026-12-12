"use client";
import { useState } from "react";
import Header from "@/components/Header";
import ZoomModal from "@/components/ZoomModal";

const ITEMS = [
  { name: "Paracetamol 500mg", img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400" },
  { name: "Cough Syrup", img: "https://images.unsplash.com/photo-1626716493137-b67fe9501e76?w=400" },
  { name: "Pain Relief Spray", img: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400" },
  { name: "Baby Wipes", img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400" },
  { name: "Baby Diapers (Small/Medium/Large)", img: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400" },
  { name: "Baby Lotion", img: "https://images.unsplash.com/photo-1600428877878-1a0fd85beda8?w=400" },
  { name: "Hand Sanitizer", img: "https://images.unsplash.com/photo-1584483766114-2cea6facdf57?w=400" },
  { name: "First Aid Kit", img: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=400" },
  { name: "Thermometer", img: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=400" },
  { name: "Surgical Mask", img: "https://images.unsplash.com/photo-1584634731339-252c581abfc5?w=400" },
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
        <span className="text-[10px] bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Health & Baby</span>
      </div>
    </div>
  );
}

export default function MedicinePage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <Header />
      <div className="p-4 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Medicines & Baby Care (दवाईयाँ)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Essential OTC medicines and baby care products delivered safely.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {ITEMS.map((it) => <Card key={it.name} name={it.name} img={it.img} />)}
        </div>
      </div>
    </div>
  );
}