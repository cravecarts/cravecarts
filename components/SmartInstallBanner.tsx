"use client";
import React, { useEffect, useState } from "react";

declare global {
  interface Window {
    __craveInstallPrompt?: any;
    __craveAppInstalled?: boolean;
  }
}

export default function SmartInstallBanner() {
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://") ||
      window.__craveAppInstalled === true;

    if (isStandalone) {
      setCanInstall(false);
      return;
    }

    if (window.__craveInstallPrompt) {
      setCanInstall(true);
    }

    const onReady = () => setCanInstall(true);
    const onInstalled = () => {
      window.__craveAppInstalled = true;
      window.__craveInstallPrompt = null;
      setCanInstall(false);
    };

    window.addEventListener("crave-install-ready", onReady);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("crave-install-ready", onReady);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!canInstall) return null;

  async function handleOneClickInstall() {
    const promptEvent = window.__craveInstallPrompt;
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    window.__craveInstallPrompt = null;
    if (choice?.outcome === "accepted") {
      setCanInstall(false);
    }
  }

  return (
    <div className="mb-5 bg-cyan-950/40 border border-cyan-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-bold text-cyan-400">Install CraveCarts App</p>
        <p className="text-xs text-slate-300 mt-0.5">Fast ordering directly from your home screen.</p>
      </div>
      <button
        type="button"
        onClick={handleOneClickInstall}
        className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition shrink-0"
      >
        Install
      </button>
    </div>
  );
}
