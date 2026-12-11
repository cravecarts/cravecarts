"use client";
import React, { useEffect, useState } from "react";

declare global {
  interface Window {
    __craveInstallPrompt?: any;
    __craveAppInstalled?: boolean;
  }
}

export default function SmartInstallBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkHidden = () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true ||
        document.referrer.includes("android-app://") ||
        window.__craveAppInstalled === true ||
        localStorage.getItem("cravecarts_app_installed") === "1";

      if (standalone) {
        localStorage.setItem("cravecarts_app_installed", "1");
        setVisible(false);
        return true;
      }
      return false;
    };

    if (checkHidden()) return;

    // Show banner only if browser has NOT already installed the app
    setVisible(true);

    const onReady = () => {
      if (!checkHidden()) setVisible(true);
    };

    const onInstalled = () => {
      window.__craveAppInstalled = true;
      localStorage.setItem("cravecarts_app_installed", "1");
      setVisible(false);
    };

    window.addEventListener("crave-install-ready", onReady);
    window.addEventListener("appinstalled", onInstalled);

    // Also hide if browser getInstalledRelatedApps detects CraveCarts is already installed
    const navAny = navigator as any;
    if (typeof navAny.getInstalledRelatedApps === "function") {
      navAny.getInstalledRelatedApps().then((apps: any[]) => {
        if (apps && apps.length > 0) {
          onInstalled();
        }
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener("crave-install-ready", onReady);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  async function handleSingleClickInstall() {
    const promptEvent = window.__craveInstallPrompt;
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__craveInstallPrompt = null;
      if (choice?.outcome === "accepted") {
        localStorage.setItem("cravecarts_app_installed", "1");
        setVisible(false);
      }
    } else {
      // If prompt already used or app already installed in Chrome, mark installed and hide cleanly
      localStorage.setItem("cravecarts_app_installed", "1");
      setVisible(false);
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
          onClick={handleSingleClickInstall}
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
          aria-label="Dismiss"
          className="text-slate-400 hover:text-white text-sm px-1.5 py-1"
        >
          &#10005;
        </button>
      </div>
    </div>
  );
}