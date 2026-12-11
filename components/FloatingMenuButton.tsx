"use client";

import React from "react";

export default function FloatingMenuButton() {
  const handleMenuClick = () => {
    // Prefer clicking an existing Menu button/trigger if present on the page
    const buttons = Array.from(document.querySelectorAll("button, a"));
    const existingMenu = buttons.find((el) => {
      if (el.getAttribute("data-floating-menu") === "true") return false;
      const txt = (el.textContent || "").trim().toLowerCase();
      return txt === "menu" || txt.includes("view menu") || txt.includes("open menu");
    });

    if (existingMenu && existingMenu instanceof HTMLElement) {
      existingMenu.click();
      return;
    }

    // Fallback: scroll to menu section or top of page
    const menuSec =
      document.querySelector("#menu") ||
      document.querySelector("[data-menu-section]") ||
      document.querySelector("main");
    if (menuSec && menuSec instanceof HTMLElement) {
      menuSec.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <button
      type="button"
      data-floating-menu="true"
      onClick={handleMenuClick}
      aria-label="Floating Menu"
      className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full border border-cyan-300/50 bg-slate-900/95 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-cyan-200 shadow-lg shadow-cyan-950/70 backdrop-blur-md hover:border-cyan-300 hover:bg-slate-800 active:scale-95 transition-all"
    >
      <span className="text-base leading-none">☰</span>
      <span>Menu</span>
    </button>
  );
}
