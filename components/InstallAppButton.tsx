"use client";
import React, { useEffect, useState } from "react";

declare global {
  interface Window {
    __craveInstallPrompt?: any;
    __craveAppInstalled?: boolean;
  }
}

export default function InstallAppButton({ className = "" }: { className?: string }) {
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://") ||
      window.__craveAppInstalled === true;

    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const onInstalled = () => {
      window.__craveAppInstalled = true;
      window.__craveInstallPrompt = null;
      setIsInstalled(true);
      setShowGuide(false);
    };

    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  if (isInstalled) return null;

  async function handleInstallClick() {
    const promptEvent = window.__craveInstallPrompt;
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__craveInstallPrompt = null;
      if (choice?.outcome === "accepted") {
        setIsInstalled(true);
      }
    } else {
      setShowGuide(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className={
          className ||
          "inline-flex items-center gap-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition"
        }
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3" />
        </svg>
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-xs w-full p-5 text-white space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-cyan-400">Install CraveCarts</h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                &#10005;
              </button>
            </div>
            <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Chrome ke upar daayein kone mein <strong className="text-white">3-dots (&#8942;)</strong> par tap karein.</li>
              <li><strong className="text-cyan-300">&quot;Add to Home screen&quot;</strong> ya <strong className="text-cyan-300">&quot;Install app&quot;</strong> chunein.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs py-2 rounded-xl transition"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
