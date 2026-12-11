"use client";
import { fetchSheetApprovedShops } from "@/lib/liveShops";

import { useState } from 'react';
import { INITIAL_SHOPS } from '@/lib/mockStore';
import { Shop } from '@/types';
import Link from 'next/link';
import { Store, Clock, MapPin } from 'lucide-react';

const CATEGORIES = ['All', 'Hotels & Food', 'Sweets', 'Kirana & Ration', 'Paan & Cold Drinks', 'Medical', 'Other'];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredShops = selectedCategory === 'All'
    ? INITIAL_SHOPS
    : INITIAL_SHOPS.filter(s => s.category === selectedCategory);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* PWA Install Prompt Banner */}
      <div className="bg-cyan-900/20 border border-cyan-800 p-4 rounded-xl mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-cyan-400">📲 Install CraveCarts App</h2>
          <p className="text-xs text-slate-300">Fast ordering directly from your home screen.</p>
        </div>
        <button className="bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm font-bold">Install</button>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              selectedCategory === cat
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Shops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredShops.map((shop) => (
          <Link href={`/shop/${shop.id}`} key={shop.id} className="card p-5 group">
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-bold group-hover:text-cyan-400 transition-colors">{shop.name}</h3>
              <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${shop.is_open ? 'bg-emerald-900/50 text-emerald-400' : 'bg-red-900/50 text-red-400'}`}>
                {shop.is_open ? 'OPEN' : 'CLOSED'}
              </span>
            </div>
            <p className="text-sm text-slate-400 mb-4">{shop.category}</p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <MapPin size={14} />
                {shop.landmark}
              </div>
              <div className="flex items-center gap-1">
                <Clock size={14} />
                ~25 mins
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
