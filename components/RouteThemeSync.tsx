"use client";
import { useEffect } from "react";

export default function RouteThemeSync() {
  useEffect(() => {
    function syncAll() {
      const cleanPath = (window.location.pathname || "/").replace(/\/+$/, "") || "/";

      // 1. Highlight ONLY matching nav links
      document.querySelectorAll("header a, nav a, footer a").forEach((el) => {
        const rawHref = el.getAttribute("href") || "";
        const cleanHref = rawHref.split("?")[0].replace(/\/+$/, "") || "/";
        const txt = (el.textContent || "").trim().toLowerCase();
        const isLogo = el.querySelector("img") !== null || txt === "cravecarts";

        if (txt.includes("terms") && (txt.includes("rules") || cleanHref === "/terms")) {
          el.setAttribute("data-terms-link", "true");
        }

        if (isLogo) {
          el.removeAttribute("data-active-nav");
          return;
        }

        const isCurrent =
          cleanHref === cleanPath ||
          (cleanHref !== "/" && cleanPath.startsWith(cleanHref));

        if (isCurrent) {
          el.setAttribute("data-active-nav", "true");
        } else {
          el.removeAttribute("data-active-nav");
        }
      });

      // 2. Tag Footer Roles
      document
        .querySelectorAll("footer a, footer button, footer span, footer h3, footer h4, footer p, footer div")
        .forEach((el) => {
          const txt = (el.textContent || "").trim().toLowerCase();
          if (txt === "terms & rules" || txt === "terms and rules") {
            el.setAttribute("data-terms-link", "true");
          }
          if (el.children.length === 0) {
            if (txt.includes("support & contact")) el.setAttribute("data-footer-role", "support");
            else if (txt.includes("rules & legal")) el.setAttribute("data-footer-role", "legal");
            else if (txt.includes("managed by")) el.setAttribute("data-footer-role", "managed");
          }
        });

      // 3. Apply Theme Rules
      const mode = localStorage.getItem("crave_theme_mode") || "default";
      let styleTag = document.getElementById("crave-theme-overrides");
      if (!styleTag) {
        styleTag = document.createElement("style");
        styleTag.id = "crave-theme-overrides";
        document.head.appendChild(styleTag);
      }

      const activeNavCss = `
        header a[data-active-nav="true"], nav a[data-active-nav="true"] {
          color: #22d3ee !important;
          font-weight: 800 !important;
          border-bottom: 2.5px solid #22d3ee !important;
          background-color: rgba(34, 211, 238, 0.14) !important;
          padding: 4px 10px !important;
          border-radius: 8px 8px 0 0 !important;
        }
        footer a[data-terms-link="true"], a[data-terms-link="true"], [data-terms-link="true"] {
          color: #dc2626 !important;
          background-color: rgba(220, 38, 38, 0.12) !important;
          border: 1px solid rgba(220, 38, 38, 0.45) !important;
          padding: 3px 10px !important;
          border-radius: 8px !important;
          font-weight: 800 !important;
          display: inline-block !important;
          text-decoration: underline !important;
          text-underline-offset: 3px !important;
        }
        [data-terms-link="true"][data-active-nav="true"] {
          background-color: #dc2626 !important;
          color: #ffffff !important;
        }
      `;

      if (mode === "light") {
        styleTag.innerHTML =
          activeNavCss +
          `
          html, body, main { background-color: #f5f4ef !important; color: #090d16 !important; }
          header, nav, header > div, nav > div { background-color: #090d16 !important; border-color: #1e293b !important; }
          header a:not([data-active-nav="true"]), nav a:not([data-active-nav="true"]) {
            color: #cbd5e1 !important;
            border-bottom: 2px solid transparent !important;
          }
          header svg, nav svg { color: #ffffff !important; stroke: #ffffff !important; }
          .bg-gradient-to-r { background-image: none !important; background-color: #ffffff !important; border: 1.5px solid #090d16 !important; }
          .bg-gradient-to-r p { color: #090d16 !important; font-weight: 700 !important; }
          .bg-slate-950, .bg-slate-950\\/80, .bg-slate-950\\/90,
          .bg-slate-900, .bg-slate-900\\/90, .bg-slate-900\\/60,
          .bg-slate-800, .bg-slate-800\\/80, .bg-slate-800\\/60, .bg-slate-800\\/50 {
            background-color: #ffffff !important;
            color: #090d16 !important;
            border-color: #cbd5e1 !important;
          }
          main h1, main h2, main h3, main p, main span, main div, main label { color: #090d16; }
          main .text-white, main .text-slate-100, main .text-slate-200 { color: #090d16 !important; }
          main .text-slate-300, main .text-slate-400, main .text-slate-500 { color: #1e293b !important; }
          main input, main select, main textarea { background-color: #ffffff !important; color: #090d16 !important; border-color: #94a3b8 !important; }
          footer, footer > div { background-color: #ffffff !important; border-top: 1px solid #cbd5e1 !important; }
          footer h1, footer h2, footer h3, footer h4, footer p, footer span:not([data-terms-link="true"]), footer a:not([data-terms-link="true"]), footer div {
            color: #090d16 !important;
          }
          footer [data-footer-role="support"] { color: #059669 !important; font-weight: 800 !important; }
          footer [data-footer-role="legal"] { color: #dc2626 !important; font-weight: 800 !important; }
          footer [data-footer-role="managed"] { color: #090d16 !important; font-weight: 800 !important; }
          .bg-cyan-500, .bg-cyan-500 * { background-color: #090d16 !important; color: #ffffff !important; }
          .bg-emerald-500, .bg-emerald-500 * { background-color: #059669 !important; color: #ffffff !important; }
        `;
      } else if (mode === "dark") {
        styleTag.innerHTML =
          activeNavCss +
          `
          html, body, main { background-color: #02040a !important; color: #f8fafc !important; }
          header, nav { background-color: #050811 !important; border-bottom: 1px solid #1e293b !important; }
          .bg-slate-950 { background-color: #02040a !important; }
          .bg-slate-900 { background-color: #090d16 !important; }
        `;
      } else {
        styleTag.innerHTML = activeNavCss;
      }
    }

        // Clear stale PWA caches so latest Admin & Storefront pages always load
    if ("caches" in window) {
      caches.keys().then((names) => names.forEach((n) => caches.delete(n))).catch(() => {});
    }
    syncAll();
    const interval = setInterval(syncAll, 300);
    window.addEventListener("popstate", syncAll);
    return () => {
      clearInterval(interval);
      window.removeEventListener("popstate", syncAll);
    };
  }, []);

  return null;
}

