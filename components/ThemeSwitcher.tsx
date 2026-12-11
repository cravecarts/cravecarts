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
        body, main { background-color: #f6f5f0 !important; color: #0f172a !important; }
        header, nav { background-color: #ffffff !important; border-bottom: 1px solid #cbd5e1 !important; }
        header a, nav a, header button, nav button, header span, nav span { color: #0f172a !important; }
        .bg-slate-950, .bg-slate-950\\/80, .bg-slate-950\\/90 { background-color: #ffffff !important; color: #0f172a !important; }
        .bg-slate-900, .bg-slate-900\\/90, .bg-slate-900\\/60, .bg-slate-800 { background-color: #ffffff !important; color: #0f172a !important; border-color: #cbd5e1 !important; }
        .from-slate-900 { background-image: linear-gradient(to right, #ffffff, #ecfeff, #ffffff) !important; border-color: #06b6d4 !important; }
        .text-white, .text-slate-100, .text-slate-200 { color: #0f172a !important; }
        .text-slate-300, .text-slate-400 { color: #334155 !important; }
        .text-cyan-300, .text-cyan-400 { color: #0e7490 !important; }
        .border-slate-800, .border-slate-700, .border-slate-700\\/80 { border-color: #cbd5e1 !important; }
        .bg-cyan-500, .bg-cyan-500 span, .bg-emerald-500, .bg-emerald-500 span { color: #020617 !important; }
      `;
    } else if (mode === "dark") {
      styleTag.innerHTML = `
        body, main { background-color: #02040a !important; color: #f8fafc !important; }
        header, nav { background-color: #050811 !important; }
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
