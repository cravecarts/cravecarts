"use client";
import { ShoppingBag } from "lucide-react";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import InstallAppButton from "./InstallAppButton";

interface HeaderProps {
  cartCount?: number;
  onCartClick?: () => void;
}

// Mobile Profile Chip for Menu Drawer
function CustomerProfileChipMobile() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem("crave_customer_account");
        if (raw) {
          const p = JSON.parse(raw);
          if (p?.name) setName(p.name);
        } else {
          const saved = JSON.parse(localStorage.getItem("cravecarts_customer_profile") || "null");
          if (saved?.customerName) setName(saved.customerName);
        }
      } catch {}
    };
    load();
    window.addEventListener("storage", load);
    const t = setInterval(load, 2000);
    return () => {
      window.removeEventListener("storage", load);
      clearInterval(t);
    };
  }, []);

  const initial = (name || "Customer").trim().charAt(0).toUpperCase();
  const label = name ? `Hi, ${name.split(" ")[0]}` : "Account";

  return (
    <div className="relative mb-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 rounded-full border border-cyan-400/50 bg-slate-900/80 px-4 py-2.5 text-white hover:border-cyan-300 transition text-left"
        aria-label="Customer profile"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500 text-slate-950 text-base font-extrabold">
          {initial}
        </span>
        <div className="flex-1 text-left">
          <p className="font-semibold text-white text-sm">{label}</p>
          <p className="text-[11px] text-slate-400">Profile &amp; Orders</p>
        </div>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-700 bg-slate-950 p-2 shadow-2xl">
          <Link
            href="/my-orders"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-emerald-300 hover:bg-slate-800"
          >
            📦 My Order
          </Link>
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            👤 My Account
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Header({ cartCount = 0, onCartClick }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerCartCount, setHeaderCartCount] = useState(0);
  const [headerCartHref, setHeaderCartHref] = useState("/my-orders");

  useEffect(() => {
    const syncCart = () => {
      try {
        let total = 0;
        let lastShopHref = "/my-orders";
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i) || "";
          if (k.toLowerCase().includes("cart")) {
            const raw = JSON.parse(localStorage.getItem(k) || "null");
            if (Array.isArray(raw) && raw.length > 0) {
              total += raw.reduce((s: number, it: any) => s + Number(it?.qty || it?.quantity || 1), 0);
              const shopId = raw[0]?.shop_id || k.replace(/[^a-zA-Z0-9_-]/g, "");
              if (shopId && shopId !== "cart") lastShopHref = `/shop/${shopId}`;
            }
          }
        }
        setHeaderCartCount(total);
        setHeaderCartHref(lastShopHref);
      } catch {}
    };
    syncCart();
    window.addEventListener("storage", syncCart);
    const t = setInterval(syncCart, 2000);
    return () => {
      window.removeEventListener("storage", syncCart);
      clearInterval(t);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#0B132B]/95 backdrop-blur border-b border-slate-800/80 text-white">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="CraveCarts"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            className="w-8 h-8 rounded-lg object-cover"
          />
          <span className="text-xl font-extrabold tracking-tight text-cyan-400">
            CraveCarts
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          <Link href="/" className="text-slate-200 hover:text-cyan-400 transition">
            Home
          </Link>
          <Link href="/#cravecarts-all-services-bar" className="text-cyan-300 hover:text-cyan-200 font-semibold transition">
            All Services
          </Link>
          <Link href="/meat" className="text-slate-200 hover:text-cyan-400 transition">
            Fresh Meat
          </Link>
          <Link href="/partner-with-us" className="text-slate-200 hover:text-cyan-400 transition">
            Partner with Us
          </Link>
          <Link href="/delivery" className="text-slate-200 hover:text-cyan-400 transition">
            Delivery Agency
          </Link>
          <Link
            href="/partner"
            className="bg-slate-800/90 hover:bg-slate-700 border border-slate-700 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition"
          >
            Shop Login
          </Link>
          <InstallAppButton />
        </nav>

        {/* Right Side: Mobile Install + Cart + Hamburger */}
        <div className="flex items-center gap-2">
          <div className="md:hidden">
            <InstallAppButton />
          </div>

          <button
            type="button"
            onClick={() => {
              if (onCartClick) onCartClick();
              else window.dispatchEvent(new Event("open-cravecarts-cart"));
            }}
            aria-label="Open Cart"
            className="relative p-2 rounded-lg hover:bg-slate-800 transition"
          >
            <svg className="w-6 h-6 text-slate-200" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="absolute -top-0.5 -right-0.5 bg-cyan-400 text-slate-950 text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0B132B] border-t border-slate-800 px-5 py-4 space-y-3 text-base">
          {/* Profile / Account at top of menu drawer */}
          <CustomerProfileChipMobile />

          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-slate-100 hover:text-cyan-400"
          >
            Home
          </Link>
          <Link
            href="/#cravecarts-all-services-bar"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-slate-100 hover:text-cyan-400"
          >
            All Services
          </Link>
          <Link
            href="/my-orders"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-emerald-400 font-bold"
          >
            My Order
          </Link>
          <Link
            href="/partner-with-us"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-slate-100 hover:text-cyan-400"
          >
            Partner with Us
          </Link>
          <Link
            href="/delivery"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-slate-100 hover:text-cyan-400"
          >
            Delivery Agency
          </Link>
          <Link
            href="/partner"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-center bg-slate-800/90 border border-slate-700 text-cyan-300 font-semibold py-2.5 rounded-xl mt-2"
          >
            Shopkeeper Login
          </Link>
          <div className="pt-1">
            <InstallAppButton />
          </div>
        </div>
      )}
    </header>
  );
}