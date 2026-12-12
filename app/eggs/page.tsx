"use client";
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import ZoomModal from "@/components/ZoomModal";

const EGGS = [
  { name: "Boiler/White Eggs", img: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400" },
  { name: "Desi/Brown Eggs", img: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=400" },
];
const PACKS = ["6 pcs", "12 pcs", "15 pcs", "30 pcs"];

function Card({ name, img }: { name: string; img: string }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
      <div className="flex gap-3">
        <div className="h-20 w-20 bg-slate-200 dark:bg-slate-700 rounded cursor-zoom-in overflow-hidden" onClick={() => setZoom(img)}>
          <img src={img} alt={name} className="h-full w-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/logo.png"; }} />
        </div>
        {zoom && <ZoomModal src={zoom} alt={name} onClose={() => setZoom(null)} />}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-1">
            <div className="font-bold text-slate-900 dark:text-white">{name}</div>
            <span className="text-[10px] bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 px-1.5 py-0.5 rounded">Eggs</span>
          </div>
          <div className="flex flex-wrap gap-1 mb-2">
            {PACKS.map((p) => <span key={p} className="text-[10px] bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 px-2 py-0.5 rounded">{p}</span>)}
          </div>
          <button className="w-full bg-cyan-600 text-white text-xs py-1.5 rounded-lg hover:bg-cyan-700 transition">Add to Cart</button>
        </div>
      </div>
    </div>
  );
}

export default function EggsPage() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()));
    setOpen(h >= 8 && h < 19);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <Header />
      <div className="p-4 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Eggs (अंडे)</h1>
          <span className={`text-xs px-2 py-1 rounded ${open ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
            {open ? "Open Now" : "Next Slot: Tomorrow 8:00 AM"}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {EGGS.map((e) => <Card key={e.name} name={e.name} img={e.img} />)}
        </div>
      </div>
    </div>
  );
}