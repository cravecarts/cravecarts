'use client';
import { syncShopToSheet } from "@/lib/liveShops";
import { upsertShopRealtime } from "@/lib/realtimeSync";
import { CATEGORY_ITEM_SUGGESTIONS } from "@/lib/catalogSuggestions";
import React from "react";

import { useState } from 'react';
import { INITIAL_SHOPS, INITIAL_MENU_ITEMS } from '@/lib/mockStore';
import { validateIndianMobile, isRestrictedContent } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { Store, Power, Plus, Trash2, Edit3, ShoppingBag } from 'lucide-react';

export default function ShopkeeperPortal() {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentShop, setCurrentShop] = useState(INITIAL_SHOPS[0]);
  const [items, setItems] = useState(INITIAL_MENU_ITEMS.filter(i => i.shop_id === INITIAL_SHOPS[0].id));

  // Item form modal state
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateIndianMobile(phone)) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    const foundShop = INITIAL_SHOPS.find(s => s.phone === phone || phone === '9876543210');
    if (foundShop) {
      setCurrentShop(foundShop);
      setItems(INITIAL_MENU_ITEMS.filter(i => i.shop_id === foundShop.id));
      setIsLoggedIn(true);
      toast.success(`Welcome back, ${foundShop.name}!`);
    } else {
      toast.error('Invalid phone number or PIN.');
    }
  };

  const toggleShopStatus = () => {
    setCurrentShop(prev => ({ ...prev, is_open: !prev.is_open }));
    toast.success(`Shop is now ${!currentShop.is_open ? 'OPEN' : 'CLOSED'}`);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();

    if (isRestrictedContent(newItemName)) {
      toast.error('Restricted item detected! Items related to alcohol/tobacco are strictly forbidden.');
      return;
    }

    const newItem = {
      id: 'm-' + Date.now(),
      shop_id: currentShop.id,
      name: newItemName,
      price: parseFloat(newItemPrice),
      in_stock: true
    };

    setItems(prev => [...prev, newItem]);
    setNewItemName('');
    setNewItemPrice('');
    toast.success('Item added successfully!');
  };

  const toggleInStock = (id: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, in_stock: !item.in_stock } : item));
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    toast.success('Item deleted.');
  };

  if (!isLoggedIn) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <div className="card p-8 bg-slate-900 border-slate-800">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-cyan-900/50 text-cyan-400 rounded-full flex items-center justify-center mx-auto mb-2">
              <Store size={24} />
            </div>
            <h1 className="text-2xl font-bold text-white">Shopkeeper Portal</h1>
            <p className="text-slate-400 text-xs mt-1">Manage your store & orders</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit Mobile Number"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">4-Digit PIN</label>
              <input
                type="password"
                required
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="4-digit PIN"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl text-sm transition-colors mt-2"
            >
              Login to Shop
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header Info */}
      <div className="card p-6 mb-8 bg-slate-900 border-slate-800 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">{currentShop.name}</h1>
          <p className="text-xs text-slate-400">Owner: {currentShop.owner_name} | {currentShop.landmark}</p>
        </div>

        <button
          onClick={toggleShopStatus}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            currentShop.is_open
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
        >
          <Power size={16} /> {currentShop.is_open ? 'OPEN' : 'CLOSED'}
        </button>
      </div>

      {/* Manage Items */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-white">Menu Items</h2>
          {items.map(item => (
            <div key={item.id} className="card p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-200">{item.name}</h3>
                <p className="text-cyan-400 font-semibold text-sm">₹{item.price}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleInStock(item.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    item.in_stock ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {item.in_stock ? 'In Stock' : 'Out of Stock'}
                </button>
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Item */}
        <div className="card p-5 h-fit bg-slate-900 border-slate-800">
          <h2 className="text-md font-bold text-white mb-4 flex items-center gap-2">
            <Plus size={18} /> Add New Item
          </h2>
          <form onSubmit={handleAddItem} className="space-y-3">
            <input
              type="text"
              placeholder="Item Name"
              required
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white"
            />
            <input
              type="number"
              placeholder="Price (₹)"
              required
              value={newItemPrice}
              onChange={(e) => setNewItemPrice(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white"
            />
            <button
              type="submit"
              className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg text-xs"
            >
              Add Item
            </button>
          </form>
        </div>
      </div>
    
      {/* SHOPKEEPER SELF-SERVICE MENU / ITEM MANAGER */}
      <div className="max-w-3xl mx-auto my-6 rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 text-white space-y-3">
        <h2 className="text-base font-extrabold text-cyan-400">??? Shopkeeper Item &amp; Price Manager</h2>
        <p className="text-xs text-slate-300">
          Apni shop ka naam dalein, category ke hisab se item ka naam select karein aur apna price (?) set karke khud se item add ya remove karein.
        </p>
        <ShopkeeperMenuManager />
      </div>

    </div>
  );
}


function ShopkeeperMenuManager() {
  const [shopQuery, setShopQuery] = React.useState("");
  const [cat, setCat] = React.useState("Hotels & Food");
  const [iName, setIName] = React.useState("");
  const [iPrice, setIPrice] = React.useState("");
  const [shops, setShops] = React.useState<any[]>([]);
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("crave_custom_shops") || "[]");
      if (Array.isArray(saved)) setShops(saved);
    } catch {}
  }, []);

  const matchedShop = shops.find(
    (s) => shopQuery.trim() && String(s.name || "").toLowerCase().includes(shopQuery.trim().toLowerCase())
  );

  function addItemToShop() {
    if (!matchedShop || !iName.trim() || !(Number(iPrice) > 0)) return;
    const updated = shops.map((s) =>
      s.id === matchedShop.id
        ? { ...s, items: [...(Array.isArray(s.items) ? s.items : []), { name: iName.trim(), price: Number(iPrice) }] }
        : s
    );
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));
    const syncedAdd = updated.find((s: any) => s.id === matchedShop.id);
    if (syncedAdd) syncShopToSheet(syncedAdd);
    setIName("");
    setIPrice("");
    setMsg("Item added to your shop!");
    setTimeout(() => setMsg(""), 3000);
  }

  function removeItemFromShop(idx: number) {
    if (!matchedShop) return;
    const updated = shops.map((s) =>
      s.id === matchedShop.id
        ? { ...s, items: (Array.isArray(s.items) ? s.items : []).filter((_: any, i: number) => i !== idx) }
        : s
    );
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));
    const syncedRem = updated.find((s: any) => s.id === matchedShop.id);
    if (syncedRem) syncShopToSheet(syncedRem);
    setMsg("Item removed!");
    setTimeout(() => setMsg(""), 2500);
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={shopQuery}
          onChange={(e) => setShopQuery(e.target.value)}
          placeholder="Apni Registered Shop ka Naam likhein..."
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
        />
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
        >
          {Object.keys(CATEGORY_ITEM_SUGGESTIONS).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {!matchedShop ? (
        <p className="text-[11px] text-slate-400">
          {shops.length === 0
            ? "Pehle upar form se apni shop register karein, phir yahan se items add/remove kar sakenge."
            : "Apni shop ka naam type karein taaki aapke items khul sakein."}
        </p>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <p className="font-bold text-emerald-300">? Active Shop: {matchedShop.name}</p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              list="partner-cat-suggestions"
              value={iName}
              onChange={(e) => setIName(e.target.value)}
              placeholder="Item ka naam likhein ya chunein..."
              className="flex-1 min-w-[180px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
            />
            <datalist id="partner-cat-suggestions">
              {(CATEGORY_ITEM_SUGGESTIONS[cat] || []).map((sug: string) => (
                <option key={sug} value={sug} />
              ))}
            </datalist>
            <input
              type="number"
              min={1}
              value={iPrice}
              onChange={(e) => setIPrice(e.target.value)}
              placeholder="Price ?"
              className="w-24 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
            />
            <button
              type="button"
              onClick={addItemToShop}
              className="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 font-extrabold text-slate-950"
            >
              + Add Item
            </button>
          </div>

          {msg && <p className="text-emerald-400 font-bold">{msg}</p>}

          <div className="flex flex-wrap gap-2 pt-1">
            {(matchedShop.items || []).map((it: any, idx: number) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-200"
              >
                {it.name} � ?{it.price}
                <button
                  type="button"
                  onClick={() => removeItemFromShop(idx)}
                  className="text-rose-400 font-black"
                >
                  �
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
