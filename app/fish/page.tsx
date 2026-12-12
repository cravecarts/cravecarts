"use client";
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import ZoomModal from "@/components/ZoomModal";

const SONERIVER = [
  { name: "Chelhwa", img: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400" },
  { name: "Tengra/Palwa", img: "https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=400" },
  { name: "Bami", img: "https://images.unsplash.com/photo-1516684732162-799a0060b3e5?w=400" },
  { name: "Pothia", img: "https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=400" },
  { name: "Singhi/Mangur", img: "https://images.unsplash.com/photo-1544943910-4c1dc44aab44?w=400" },
  { name: "Rewa/Bata", img: "https://images.unsplash.com/photo-1599084993091-1e1563f10c00?w=400" },
];
const REGULAR = [
  { name: "Rohu", img: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&sat=-20" },
  { name: "Katla", img: "https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=400&sat=-20" },
  { name: "Bachwa", img: "https://images.unsplash.com/photo-1516684732162-799a0060b3e5?w=400&sat=-20" },
  { name: "Pangas", img: "https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=400&sat=-20" },
  { name: "Jhinga", img: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400" },
];

function inSlot(start: number, end: number) {
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()));
  return h >= start && h < end;
}

function Card({ name, badge, img }: { name: string; badge: string; img: string }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm flex flex-col">
      <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded mb-2 cursor-zoom-in overflow-hidden" onClick={() => setZoom(img)}>
        <img src={img} alt={name} className="h-full w-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/logo.png"; }} />
      </div>
      {zoom && <ZoomModal src={zoom} alt={name} onClose={() => setZoom(null)} />}
      <div className="flex items-start justify-between mb-1">
        <div className="font-semibold text-sm text-slate-900 dark:text-white">{name}</div>
        <span className="text-[10px] bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300 px-1.5 py-0.5 rounded">{badge}</span>
      </div>
      <button className="mt-auto w-full bg-cyan-600 text-white text-xs py-1.5 rounded-lg hover:bg-cyan-700 transition">Add to Cart</button>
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
      <Header />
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
            {SONERIVER.map((n) => <Card key={n.name} name={n.name} badge="Fish" img={n.img} />)}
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
            {REGULAR.map((n) => <Card key={n.name} name={n.name} badge="Fish" img={n.img} />)}
          </div>
        </section>
      </div>
    </div>
  );
}