"use client";
import React, { useState } from "react";

interface GpsLocationPinProps {
  onPinLocation: (mapsUrl: string, coordsText: string) => void;
}

export default function GpsLocationPin({ onPinLocation }: GpsLocationPinProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "pinned" | "error">("idle");
  const [mapsLink, setMapsLink] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  function handlePinGps() {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setStatus("error");
      setErrorMsg("Aapke device/browser mein GPS support available nahi hai.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const acc = Math.round(pos.coords.accuracy);
        // t=k opens Google Maps directly in Satellite View
        const url = `https://maps.google.com/?q=${lat},${lng}&t=k`;
        const satEmbed = `https://maps.google.com/maps?q=${lat},${lng}&t=k&z=19&output=embed`;
        setMapsLink(url);
        setEmbedUrl(satEmbed);
        setAccuracy(acc);
        setStatus("pinned");
        onPinLocation(url, `${lat}, ${lng}`);
      },
      (err) => {
        setStatus("error");
        if (err.code === 1) {
          setErrorMsg("Location permission allow karein taaki rider ghar tak pahunch sake.");
        } else {
          setErrorMsg("GPS signal weak hai, phone ka Location (GPS) ON karke dobara try karein.");
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  }

  return (
    <div className="my-2 rounded-xl border border-cyan-500/30 bg-slate-900/80 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base">🛰️</span>
          <div>
            <p className="text-xs font-bold text-cyan-300">Exact Delivery Location (Satellite GPS)</p>
            <p className="text-[11px] text-slate-400">
              {status === "pinned"
                ? `Satellite Pin locked (~${accuracy}m accuracy)`
                : "Gali/ghar aasani se dhundhne ke liye Satellite GPS pin karein"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePinGps}
          disabled={status === "loading"}
          className="shrink-0 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg transition"
        >
          {status === "loading"
            ? "Locating..."
            : status === "pinned"
            ? "Update Pin"
            : "Pin My Exact GPS"}
        </button>
      </div>

      {status === "pinned" && embedUrl && (
        <div className="space-y-2">
          <div className="overflow-hidden rounded-lg border border-slate-700 h-44 w-full bg-slate-950">
            <iframe
              title="Satellite Delivery Location"
              src={embedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="flex items-center justify-between bg-emerald-950/50 border border-emerald-500/30 rounded-lg px-2.5 py-1.5 text-[11px]">
            <span className="text-emerald-300 font-medium">Satellite GPS attached to order</span>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 underline font-semibold"
            >
              Open Satellite Map
            </a>
          </div>
        </div>
      )}

      {status === "error" && errorMsg && (
        <p className="text-[11px] text-rose-400">{errorMsg}</p>
      )}
    </div>
  );
}
