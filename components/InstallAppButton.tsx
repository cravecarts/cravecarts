"use client";
import React, { useState, useEffect } from "react";
import { Download, Smartphone, X, CheckCircle, ExternalLink } from "lucide-react";

interface AppOption {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  role: string;
  iconBg: string;
  iconEmoji: string;
}

const APPS: AppOption[] = [
  {
    id: "customer",
    name: "1. CraveCarts",
    subtitle: "Customer Ordering App",
    url: "/",
    role: "customer",
    iconBg: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    iconEmoji: "🍔"
  },
  {
    id: "services",
    name: "2. Home Services",
    subtitle: "Home Service & Provider App",
    url: "/home-service",
    role: "service",
    iconBg: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    iconEmoji: "🛠️"
  },
  {
    id: "delivery",
    name: "3. Delivery Partner",
    subtitle: "Delivery Rider App",
    url: "/delivery-partner",
    role: "delivery",
    iconBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
    iconEmoji: "🛵"
  },
  {
    id: "store",
    name: "4. Merchant / Store Partner",
    subtitle: "Shop & Hotel Owner App",
    url: "/partner",
    role: "store",
    iconBg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    iconEmoji: "🏪"
  }
];

export default function InstallAppButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [installSuccess, setInstallSuccess] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallApp = async (app: AppOption) => {
    // If native prompt is available, trigger it with role query param
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === "accepted") {
          setInstallSuccess(`Successfully installed ${app.name}!`);
        }
        setDeferredPrompt(null);
      } catch (err) {
        console.error("Install prompt error:", err);
      }
    }
  };

  const handleOpenPage = (app: AppOption) => {
    // Navigate to the app page with role query param
    window.location.href = `${app.url}?source=pwa&role=${app.role}`;
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 rounded-2xl shadow-lg transition flex items-center gap-2 text-xs md:text-sm"
      >
        <Download size={16} />
        <span>Install App</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-6 max-h-[85vh] overflow-y-auto my-auto">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full transition"
            >
              <X size={18} />
            </button>

            <div className="text-center space-y-1 pr-8">
              <div className="inline-flex p-3 bg-cyan-500/20 text-cyan-400 rounded-2xl mb-2">
                <Smartphone size={28} />
              </div>
              <h2 className="text-xl font-extrabold text-white">Choose App to Install</h2>
              <p className="text-xs text-slate-400">
                Select your role or portal below to install CraveCarts as a dedicated PWA app on your device.
              </p>
            </div>

            {installSuccess && (
              <div className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs p-3 rounded-xl text-center font-semibold flex items-center justify-center gap-2">
                <CheckCircle size={15} /> {installSuccess}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {APPS.map((app) => (
                <div
                  key={app.id}
                  onClick={() => handleInstallApp(app)}
                  className="bg-slate-950/90 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 text-left transition flex flex-col justify-between space-y-3 group shadow-md cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl p-2 rounded-xl bg-slate-900 border border-slate-800">
                      {app.iconEmoji}
                    </span>
                    <ExternalLink size={15} className="text-slate-500 group-hover:text-cyan-400 transition" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-sm group-hover:text-cyan-300 transition">
                      {app.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-tight">
                      {app.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => handleOpenPage(app)}
                      className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs py-2 rounded-xl transition"
                    >
                      Open Page
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">💡 Browser Install Tip:</p>
              <p>
                If the automated install prompt is unavailable in your browser, tap your browser menu (<strong className="text-white">⋮</strong> or <strong className="text-white">Share</strong>) and select <strong className="text-cyan-300">"Install app"</strong> or <strong className="text-cyan-300">"Add to Home Screen"</strong>.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}