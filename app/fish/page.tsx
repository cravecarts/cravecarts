"use client";
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import ZoomModal from "@/components/ZoomModal";

const SONERIVER = ["Chelhwa", "Tengra/Palwa", "Bami", "Pothia", "Singhi/Mangur", "Rewa/Bata"];
const REGULAR = ["Rohu", "Katla", "Bachwa", "Pangas", "Jhinga"];

export default function FishPage() {
  const [zoom, setZoom] = useState<string | null>(null);
  const [soneriverOpen, setSoneriverOpen] = useState(false);
  const [regularOpen, setRegularOpen] = useState(false);

  useEffect(() => {
    const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()));
    setSoneriverOpen(h >= 7 && h < 9);
    setRegularOpen(h >= 7 && h < 17);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <Header />
      <div className="p-4 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Fish Market (मछली बाज़ार)</h1>

        <section className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Sone River Morning Catch (7-9 AM)</h2>
            <span className={`text-xs px-2 py-1 rounded ${soneriverOpen ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              {soneriverOpen ? "Open Now" : "Next Slot: Tomorrow 7:00 AM"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {SONERIVER.map((n) => (
              <div key={n} className="bg-white rounded-xl p-3 shadow-sm">
                <div className="h-24 bg-slate-200 rounded mb-2 cursor-zoom-in" onClick={() => setZoom("https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400")} />
                <div className="font-semibold text-sm">{n}</div>
                <div className="text-xs text-slate-500">{n} (सोन नदी)</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Regular Fish (7 AM - 5 PM)</h2>
            <span className={`text-xs px-2 py-1 rounded ${regularOpen ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              {regularOpen ? "Open Now" : "Next Slot: Tomorrow 7:00 AM"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {REGULAR.map((n) => (
              <div key={n} className="bg-white rounded-xl p-3 shadow-sm">
                <div className="h-24 bg-slate-200 rounded mb-2 cursor-zoom-in" onClick={() => setZoom("https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400")} />
                <div className="font-semibold text-sm">{n}</div>
                <div className="text-xs text-slate-500">{n}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
      {zoom && <ZoomModal src={zoom} alt="Fish" onClose={() => setZoom(null)} />}
    </div>
  );
}