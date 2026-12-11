"use client";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type ThemeMode = "default" | "light" | "dark";

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeMode>("default");
  const pathname = usePathname();

  useEffect(() => {
    try {
      const saved = (localStorage.getItem("crave_theme_mode") as ThemeMode) || "default";
      applyTheme(saved);
    } catch {}
  }, [pathname]);

  function applyTheme(mode: ThemeMode) {
    setTheme(mode);
    try {
      localStorage.setItem("crave_theme_mode", mode);
    } catch {}

    // Highlight exact active navigation link based on current URL pathname
    if (typeof document !== "undefined") {
      document.querySelectorAll("header a, nav a").forEach((el) => {
        const href = el.getAttribute("href");
        if (!href) return;
        const isCurrent = href === pathname || (href !== "/" && pathname?.startsWith(href));
        if (isCurrent) {
          el.setAttribute("data-active-nav", "true");
        } else {
          el.removeAttribute("data-active-nav");
        }
      });

      // Style footer headings in Light mode: SUPPORT & CONTACT (Green), RULES & LEGAL (Red), Managed by (Black)
      document.querySelectorAll("footer h1, footer h2, footer h3, footer h4, footer p, footer span, footer div").forEach((el) => {
        const txt = (el.textContent || "").trim().toLowerCase();
        if (el.children.length === 0) {
          if (txt === "support & contact" || txt.includes("support & contact")) {
            el.setAttribute("data-footer-role", "support");
          } else if (txt === "rules & legal" || txt.includes("rules & legal")) {
            el.setAttribute("data-footer-role", "legal");
          } else if (txt.includes("managed by")) {
            el.setAttribute("data-footer-role", "managed");
          }
        }
      });
    }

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

        /* 2. Top Navbar: Jet Black Bar, ONLY active tab gets bright cyan pill/underline */
        header, nav, header > div, nav > div { background-color: #090d16 !important; border-color: #1e293b !important; }
        header a, nav a, header button, nav button {
          color: #cbd5e1 !important;
          border-bottom: 2px solid transparent !important;
          transition: all 0.15s ease;
        }
        header a[data-active-nav="true"], nav a[data-active-nav="true"] {
          color: #22d3ee !important;
          font-weight: 800 !important;
          border-bottom: 2.5px solid #22d3ee !important;
          background-color: rgba(34, 211, 238, 0.12) !important;
          padding: 4px 10px !important;
          border-radius: 8px 8px 0 0 !important;
        }
        header svg, nav svg { color: #ffffff !important; stroke: #ffffff !important; }

        /* 3. Current Location Card: Pure White with Bold Black Text */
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

        /* 5. Main Text High-Contrast Black */
        main h1, main h2, main h3, main p, main span, main div { color: #090d16; }
        main .text-white, main .text-slate-100, main .text-slate-200 { color: #090d16 !important; }
        main .text-slate-300, main .text-slate-400, main .text-slate-500 { color: #1e293b !important; font-weight: 500 !important; }
        main .text-cyan-300, main .text-cyan-400 { color: #0e7490 !important; font-weight: 700 !important; }

        /* 6. Footer Colors in Light Mode */
        footer, footer > div { background-color: #ffffff !important; border-top: 1px solid #cbd5e1 !important; }
        footer h1, footer h2, footer h3, footer h4, footer p, footer span, footer a, footer div {
          color: #090d16 !important;
        }
        footer [data-footer-role="support"] {
          color: #059669 !important;
          font-weight: 800 !important;
        }
        footer [data-footer-role="legal"] {
          color: #dc2626 !important;
          font-weight: 800 !important;
        }
        footer [data-footer-role="managed"] {
          color: #090d16 !important;
          font-weight: 800 !important;
        }

        /* 7. Active Pills & Badges */
        .bg-cyan-500, .bg-cyan-500 * { background-color: #090d16 !important; color: #ffffff !important; }
        .bg-emerald-500, .bg-emerald-500 * { background-color: #059669 !important; color: #ffffff !important; }
      `;
    } else if (mode === "dark") {
      styleTag.innerHTML = `
        html, body, main { background-color: #02040a !important; color: #f8fafc !important; }
        header, nav { background-color: #050811 !important; border-bottom: 1px solid #1e293b !important; }
        header a[data-active-nav="true"], nav a[data-active-nav="true"] {
          color: #22d3ee !important;
          font-weight: 800 !important;
          border-bottom: 2px solid #22d3ee !important;
        }
        .bg-slate-950 { background-color: #02040a !important; }
        .bg-slate-900 { background-color: #090d16 !important; }
      `;
    } else {
      styleTag.innerHTML = `
        header a[data-active-nav="true"], nav a[data-active-nav="true"] {
          color: #22d3ee !important;
          font-weight: 800 !important;
          border-bottom: 2px solid #22d3ee !important;
        }
      `;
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
