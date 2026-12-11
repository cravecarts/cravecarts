"use client";

import React, { useState, useEffect } from "react";
import { Download } from "lucide-react";

export default function InstallAppButton({ className = "" }: { className?: string }) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
      return;
    }
    const onBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice;
      if (res && res.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setHint("Tap browser menu (⋮) → 'Add to Home screen' or 'Install app'");
    setTimeout(() => setHint(""), 5000);
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-950/70 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-colors"
      >
        <Download size={15} />
        <span>Install App</span>
      </button>
      {hint && (
        <div className="fixed bottom-20 right-4 z-[95] max-w-xs rounded-xl border border-cyan-500/40 bg-slate-950/95 px-3.5 py-2.5 text-xs font-semibold text-cyan-200 shadow-2xl">
          {hint}
        </div>
      )}
    </div>
  );
}
