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
        body { background-color: #f6f5f0 !important; color: #0f172a !important; }
        .bg-slate-950, .bg-slate-950\\/80, .bg-slate-950\\/90 { background-color: #f6f5f0 !important; color: #0f172a !important; }
        .bg-slate-900, .bg-slate-900\\/90, .bg-slate-900\\/60 { background-color: #ffffff !important; color: #0f172a !important; border-color: #e2e8f0 !important; }
        .text-white, .text-slate-100, .text-slate-200 { color: #0f172a !important; }
        .text-slate-300, .text-slate-400 { color: #475569 !important; }
        .border-slate-800, .border-slate-700 { border-color: #cbd5e1 !important; }
      `;
    } else if (mode === "dark") {
      styleTag.innerHTML = `
        body { background-color: #02040a !important; color: #f8fafc !important; }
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
