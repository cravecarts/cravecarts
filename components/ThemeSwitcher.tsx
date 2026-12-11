"use client";
import React, { useEffect, useState } from "react";

type ThemeMode = "default" | "light" | "dark";

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeMode>("default");

  useEffect(() => {
    try {
      const saved = (localStorage.getItem("crave_theme_mode") as ThemeMode) || "default";
      applyTheme(saved);
    } catch {}
  }, []);

  function applyTheme(mode: ThemeMode) {
    setTheme(mode);
    try {
      localStorage.setItem("crave_theme_mode", mode);
    } catch {}

    const root = document.documentElement;
    root.setAttribute("data-theme", mode);

    let styleTag = document.getElementById("crave-theme-overrides");
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "crave-theme-overrides";
      document.head.appendChild(styleTag);
    }

    if (mode === "light") {
      styleTag.innerHTML = `
        /* 1. Page Background: Clean Off-White with Pitch Black Text */
        html, body, main { background-color: #f5f4ef !important; color: #090d16 !important; }

        /* 2. Top Navbar: Rich Jet Black Bar, keeping Active Tab Highlight intact */
        header, nav, header > div, nav > div { background-color: #090d16 !important; border-color: #1e293b !important; }
        header a:not([class*="emerald"]):not([class*="cyan"]),
        nav a:not([class*="emerald"]):not([class*="cyan"]),
        header button:not([class*="emerald"]):not([class*="cyan"]),
        nav button:not([class*="emerald"]):not([class*="cyan"]) { color: #e2e8f0 !important; }
        header a[class*="emerald"], nav a[class*="emerald"],
        header button[class*="emerald"], nav button[class*="emerald"],
        header .text-emerald-400, nav .text-emerald-400 {
          color: #34d399 !important;
          font-weight: 800 !important;
          border-bottom: 2px solid #34d399 !important;
        }
        header a[class*="cyan"], nav a[class*="cyan"],
        header .text-cyan-400, nav .text-cyan-400 {
          color: #22d3ee !important;
          font-weight: 800 !important;
        }
        header svg, nav svg { color: #ffffff !important; stroke: #ffffff !important; }

        /* 3. Current Location Card: Pure White Card with Black Text & Bold Border */
        .bg-gradient-to-r { background-image: none !important; background-color: #ffffff !important; border: 1.5px solid #090d16 !important; box-shadow: 0 4px 14px rgba(0,0,0,0.06) !important; }
        .bg-gradient-to-r p { color: #090d16 !important; font-weight: 700 !important; }

        /* 4. Shop Cards & Containers: Pure White with Sharp Black Text */
        .bg-slate-950, .bg-slate-950\\/80, .bg-slate-950\\/90,
        .bg-slate-900, .bg-slate-900\\/90, .bg-slate-900\\/60,
        .bg-slate-800, .bg-slate-800\\/80, .bg-slate-800\\/60, .bg-slate-800\\/50 {
          background-color: #ffffff !important;
          color: #090d16 !important;
          border-color: #cbd5e1 !important;
        }

        /* 5. High-Contrast Typography */
        main h1, main h2, main h3, main p, main span, main div { color: #090d16; }
        main .text-white, main .text-slate-100, main .text-slate-200 { color: #090d16 !important; }
        main .text-slate-300, main .text-slate-400, main .text-slate-500 { color: #334155 !important; font-weight: 500 !important; }
        main .text-cyan-300, main .text-cyan-400 { color: #0e7490 !important; font-weight: 700 !important; }

        /* 6. Active Pills & Badges: Black/Cyan Contrast */
        .bg-cyan-500, .bg-cyan-500 * { background-color: #090d16 !important; color: #ffffff !important; }
        .bg-emerald-500, .bg-emerald-500 * { background-color: #059669 !important; color: #ffffff !important; }
      `;
    } else if (mode === "dark") {
      styleTag.innerHTML = `
        html, body, main { background-color: #02040a !important; color: #f8fafc !important; }
        header, nav { background-color: #050811 !important; border-bottom: 1px solid #1e293b !important; }
        .bg-slate-950 { background-color: #02040a !important; }
        .bg-slate-900 { background-color: #090d16 !important; }
      `;
    } else {
      styleTag.innerHTML = "";
    }
  }

  const options: { id: ThemeMode; label: string; icon: string }[] = [
    { id: "default", label: "Default", icon: "✨" },
    { id: "light", label: "Light", icon: "☀️" },
    { id: "dark", label: "Dark", icon: "🌙" },
  ];

  return (
    <div className="inline-flex items-center rounded-full bg-slate-900 border border-slate-700/80 p-0.5 text-[11px] font-bold">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => applyTheme(opt.id)}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
            theme === opt.id
              ? "bg-cyan-500 text-slate-950 shadow-sm"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <span>{opt.icon}</span>
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
}
