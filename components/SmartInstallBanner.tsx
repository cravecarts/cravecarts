"use client";
import React, { useEffect, useState } from "react";

declare global {
  interface Window {
    __craveInstallPrompt?: any;
    __craveAppInstalled?: boolean;
  }
}

export default function SmartInstallBanner() {
  const [promptReady, setPromptReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://") ||
      window.__craveAppInstalled === true;

    if (standalone) {
      setPromptReady(false);
      return;
    }

    if (window.__craveInstallPrompt) {
      setPromptReady(true);
    }

    const onReady = () => setPromptReady(true);
    const onInstalled = () => {
      window.__craveAppInstalled = true;
      window.__craveInstallPrompt = null;
      setPromptReady(false);
    };

    window.addEventListener("crave-install-ready", onReady);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("crave-install-ready", onReady);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!promptReady || dismissed) return null;

  async function handleOneClickInstall() {
    const promptEvent = window.__craveInstallPrompt;
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    window.__craveInstallPrompt = null;
    if (choice?.outcome === "accepted") {
      setPromptReady(false);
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
          onClick={handleOneClickInstall}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition"
        >
          Install
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close"
          className="text-slate-400 hover:text-white text-sm px-1.5 py-1"
        >
          &#10005;
        </button>
      </div>
    </div>
  );
}
