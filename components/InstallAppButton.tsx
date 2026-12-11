"use client";
import React, { useEffect, useState } from "react";

declare global {
  interface Window {
    __craveInstallPrompt?: any;
    __craveAppInstalled?: boolean;
  }
}

export default function InstallAppButton({ className = "" }: { className?: string }) {
  const [promptReady, setPromptReady] = useState(false);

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

  if (!promptReady) return null;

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
    <button
      type="button"
      onClick={handleOneClickInstall}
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
  );
}
