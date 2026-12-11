'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Menu, User, MapPin } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0f172a]/80 backdrop-blur-md border-b border-slate-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="CraveCarts Logo" width={40} height={40} className="rounded-md" />
          <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            CraveCarts
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/" className="hover:text-cyan-400 transition-colors">Home</Link>
            <a href="/my-orders" className="text-slate-300 hover:text-white transition font-medium">My Order</a>
          <Link href="/partner-with-us" className="hover:text-cyan-400 transition-colors">Partner with Us</Link>
          <Link href="/delivery" className="hover:text-cyan-400 transition-colors">Delivery Agency</Link>
          <Link href="/partner" className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors">Shop Login</Link>
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1 text-xs text-slate-400">
            <MapPin size={14} className="text-cyan-500" />
            <span>Japla, 822116</span>
          </div>

          <button className="relative p-2 text-slate-300 hover:text-white">
            <ShoppingCart size={22} />
            <span className="absolute top-0 right-0 w-4 h-4 bg-cyan-600 text-[10px] flex items-center justify-center rounded-full text-white font-bold">0</span>
          </button>

          <button
            className="md:hidden p-2 text-slate-300"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 animate-in slide-in-from-top duration-300">
          <div className="flex flex-col p-4 gap-4">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-slate-800 rounded">Home</Link>
            <Link href="/partner-with-us" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-slate-800 rounded">Partner with Us</Link>
            <Link href="/delivery" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-slate-800 rounded">Delivery Agency</Link>
            <Link href="/partner" onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-cyan-900/30 text-cyan-400 rounded text-center font-bold">Shopkeeper Login</Link>
          </div>
        </div>
      )}
    </header>
  );
}
