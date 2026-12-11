"use client";
import React, { useEffect, useState } from "react";

export default function SmartInstallBanner() {
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isInstalled =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://") ||
      localStorage.getItem("cravecarts_app_installed") === "1";

    if (isInstalled) {
      localStorage.setItem("cravecarts_app_installed", "1");
      setVisible(false);
      return;
    }

    setVisible(true);

    const onBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const onInstalled = () => {
      localStorage.setItem("cravecarts_app_installed", "1");
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  async function handleInstall() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        localStorage.setItem("cravecarts_app_installed", "1");
        setVisible(false);
      }
    } else {
      alert("Browser ke upar 3-dots menu par tap karke 'Add to Home screen' ya 'Install app' chunein.");
    }
  }

  return (
    <div className="mb-5 bg-cyan-950/40 border border-cyan-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-bold text-cyan-400">Install CraveCarts App</p>
        <p className="text-xs text-slate-300 mt-0.5">Fast ordering directly from your home screen.</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleInstall}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition"
        >
          Install
        </button>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem("cravecarts_app_installed", "1");
            setVisible(false);
          }}
          aria-label="Close install banner"
          className="text-slate-400 hover:text-white text-sm px-1.5 py-1"
        >
          &#10005;
        </button>
      </div>
    </div>
  );
}