"use client";
import { ShoppingBag } from "lucide-react";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import InstallAppButton from "./InstallAppButton";
import CustomerProfileChip from "./CustomerProfileChip";

interface HeaderProps {
  cartCount?: number;
  onCartClick?: () => void;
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
          <Link href="/home-service" className="text-cyan-300 hover:text-cyan-200 font-semibold transition">
            Home Services
          </Link>
          <Link href="/meat" className="text-slate-200 hover:text-cyan-400 transition">
            Meat
          </Link>
          <Link href="/fish" className="text-slate-200 hover:text-cyan-400 transition">
            Fish
          </Link>
          <Link href="/eggs" className="text-slate-200 hover:text-cyan-400 transition">
            Eggs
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

        {/* Right Side: Mobile Install + My Order + Cart + Hamburger */}
        <div className="flex items-center gap-2">
          <div className="md:hidden">
            <InstallAppButton />
          </div>

          <CustomerProfileChip />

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
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-slate-100 hover:text-cyan-400"
          >
            Home
          </Link>
          <Link
            href="/home-service"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-slate-100 hover:text-cyan-400"
          >
            Home Services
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