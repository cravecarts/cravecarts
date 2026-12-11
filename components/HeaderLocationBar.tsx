"use client";
import React, { useEffect, useState } from "react";
import SatelliteMapEmbed from "./SatelliteMapEmbed";

interface SavedLocation {
  address: string;
  zone: string;
  lat?: number;
  lng?: number;
  mapsUrl?: string;
}

export default function HeaderLocationBar() {
  const [loc, setLoc] = useState<SavedLocation>({
    address: "Tap to detect your delivery location in Japla...",
    zone: "Japla",
  });
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [manualAddress, setManualAddress] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem("crave_customer_location");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.address) {
          setLoc(parsed);
          setManualAddress(parsed.address);
          return;
        }
      }
    } catch {}
    detectLiveLocation(true);
  }, []);

  function saveLocation(data: SavedLocation) {
    setLoc(data);
    setManualAddress(data.address);
    try {
      localStorage.setItem("crave_customer_location", JSON.stringify(data));
      window.dispatchEvent(new CustomEvent("crave-location-updated", { detail: data }));
    } catch {}
  }

  function detectLiveLocation(silent = false) {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      if (!silent) setErrorMsg("Device mein GPS support available nahi hai.");
      return;
    }
    setLoading(true);
    setErrorMsg("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}&t=k`;
        let formattedAddress = `${lat}, ${lng}, Japla (822116)`;
        let detectedZone = "Japla";

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
            { headers: { "Accept-Language": "en" } }
          );
          if (res.ok) {
            const data = await res.json();
            if (data?.display_name) {
              formattedAddress = data.display_name;
            }
            const raw = JSON.stringify(data?.address || {}).toLowerCase();
            if (raw.includes("hussainabad")) detectedZone = "Hussainabad";
            else if (raw.includes("japla")) detectedZone = "Japla";
          }
        } catch {}

        saveLocation({
          address: formattedAddress,
          zone: detectedZone,
          lat,
          lng,
          mapsUrl,
        });
        setLoading(false);
      },
      () => {
        setLoading(false);
        if (!silent) {
          setErrorMsg("Location permission allow karein ya neeche apna pata likhein.");
        } else {
          setLoc((prev) => ({
            ...prev,
            address: "JP Chowk / Station Road, Japla (Tap to set exact GPS)",
          }));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function handleSaveManual(e: React.FormEvent) {
    e.preventDefault();
    if (!manualAddress.trim()) return;
    const zone = manualAddress.toLowerCase().includes("hussainabad") ? "Hussainabad" : "Japla";
    saveLocation({
      ...loc,
      address: manualAddress.trim(),
      zone,
    });
    setOpenModal(false);
  }

  return (
    <>
      <div
        onClick={() => setOpenModal(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setOpenModal(true)}
        className="mb-4 cursor-pointer rounded-2xl border border-cyan-500/35 bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 p-3.5 shadow-md transition hover:border-cyan-400/60"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
              <span>📍</span>
              <span>Current Location</span>
              <span className="text-[10px] text-cyan-300">&#9662;</span>
              {loading && <span className="text-[10px] text-slate-400 animate-pulse">(Detecting...)</span>}
            </div>
            <p className="mt-1 truncate text-xs sm:text-sm font-medium text-white">
              {loc.address}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 text-slate-950 px-2.5 py-0.5 text-[11px] font-extrabold shadow-sm">
              <span>Zone: {loc.zone}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              detectLiveLocation(false);
            }}
            className="shrink-0 rounded-xl border border-cyan-500/40 bg-slate-950/80 px-2.5 py-1.5 text-[11px] font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition"
          >
            {loading ? "Locating..." : "🛰️ Live GPS"}
          </button>
        </div>
      </div>

      {openModal && (
        <div
          onClick={() => setOpenModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-slate-900 p-5 text-white space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-cyan-400">Set Delivery Location</h3>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                &#10005;
              </button>
            </div>

            <button
              type="button"
              onClick={() => detectLiveLocation(false)}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-bold text-xs py-2.5 transition"
            >
              <span>🛰️</span>
              <span>{loading ? "Detecting Satellite GPS..." : "Use My Current Live GPS"}</span>
            </button>

            {loc.lat && loc.lng && (
              <SatelliteMapEmbed
                lat={loc.lat} lng={loc.lng}
                zoom={18}
                heightClass="h-40"
              />
            )}

            <form onSubmit={handleSaveManual} className="space-y-2.5">
              <label className="block text-[11px] text-slate-300 font-medium">
                Ghar / Mohalla / Landmark likhein:
              </label>
              <input
                type="text"
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="Jaise: Station Road, Mehdinagar, Japla"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              {errorMsg && <p className="text-[11px] text-rose-400">{errorMsg}</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2.5 transition"
              >
                Save Delivery Location
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

