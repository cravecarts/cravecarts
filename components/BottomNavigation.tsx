"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Home, ShoppingBag, Package, User } from "lucide-react";
import { readGlobalCart } from "./GlobalCartDrawer";

export default function BottomNavigation() {
  const [cartCount, setCartCount] = useState(0);
  const [pathname, setPathname] = useState("/");

  useEffect(() => {
    const syncCart = () => {
      const items = readGlobalCart();
      const total = items.reduce((s, it) => s + Number(it.qty || 1), 0);
      setCartCount(total);
    };
    syncCart();
    window.addEventListener("cravecarts-cart-updated", syncCart);
    window.addEventListener("storage", syncCart);
    const t = setInterval(syncCart, 1500);
    return () => {
      window.removeEventListener("cravecarts-cart-updated", syncCart);
      window.removeEventListener("storage", syncCart);
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    const onRouteChange = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onRouteChange);
    const origPush = history.pushState;
    history.pushState = function (...args) {
      origPush.apply(this, args);
      onRouteChange();
    };
    const origReplace = history.replaceState;
    history.replaceState = function (...args) {
      origReplace.apply(this, args);
      onRouteChange();
    };
    return () => {
      window.removeEventListener("popstate", onRouteChange);
    };
  }, []);

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950 border-t border-slate-800 md:hidden">
      <div className="flex items-center justify-around h-16">
        <Link
          href="/"
          className={`flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors ${
            isActive("/") ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
          }`}
          aria-label="Home"
        >
          <Home size={22} />
          <span>Home</span>
        </Link>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("cravecarts-open-cart"))}
          className="relative flex flex-col items-center gap-1 px-4 py-2 text-xs font-extrabold text-slate-950 bg-cyan-400 rounded-full shadow-lg hover:bg-cyan-300 transition-all"
          aria-label={`Cart ${cartCount > 0 ? `(${cartCount} items)` : "(empty)"}`}
        >
          <ShoppingBag size={24} />
          <span>Cart</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center px-1">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </button>

        <Link
          href="/my-orders"
          className={`flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors ${
            isActive("/my-orders") ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
          }`}
          aria-label="Orders"
        >
          <Package size={22} />
          <span>Orders</span>
        </Link>

        <Link
          href="/account"
          className={`flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors ${
            isActive("/account") ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
          }`}
          aria-label="Account"
        >
          <User size={22} />
          <span>Account</span>
        </Link>
      </div>
    </nav>
  );
}