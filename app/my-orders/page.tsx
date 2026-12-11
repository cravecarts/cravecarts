"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

export default function MyOrdersPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [localOrders, setLocalOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cravecarts_my_orders") || "[]");
      setLocalOrders(Array.isArray(saved) ? saved : []);
      if (saved.length > 0 && saved[0].phone) {
        const cleanPhone = String(saved[0].phone).replace(/[^0-9]/g, "").slice(-10);
        if (cleanPhone.length === 10) {
          setQuery(cleanPhone);
          fetchOrders(cleanPhone);
        }
      }
    } catch {}
  }, []);

  async function fetchOrders(searchVal: string) {
    const q = searchVal.trim().toLowerCase();
    if (!q) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(SCRIPT_URL + "?action=getOrders", { cache: "no-store" });
      const data = await res.json();
      const rows = Array.isArray(data) ? data : (data.orders || []);
      const matched = rows.filter((r: any) => {
        const id = String(r.id || r.orderId || "").toLowerCase();
        const phone = String(r.phone || r.customer || "").toLowerCase();
        return id.includes(q) || phone.includes(q);
      });
      setOrders(matched.reverse());
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-emerald-400">My Orders</h1>
            <p className="text-sm text-slate-400">Apna Mobile Number ya Order ID daalkar live status dekhein</p>
          </div>
          <Link href="/" className="text-sm bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg">
            ? Home
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrders(query);
          }}
          className="flex gap-2 mb-6"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="10-digit Mobile No. ya ORD-123456..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-5 py-3 rounded-xl transition"
          >
            {loading ? "Checking..." : "Find"}
          </button>
        </form>

        {orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((ord: any, idx: number) => {
              const ordId = ord.id || ord.orderId;
              return (
                <div key={ordId || idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-emerald-400">#{ordId}</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {ord.status || "Confirmed"}
                      </span>
                    </div>
                    <p className="font-medium text-white">{ord.shop || "CraveCarts Store"}</p>
                    {ord.items && <p className="text-xs text-slate-400 mt-0.5">{ord.items}</p>}
                    <p className="text-sm text-slate-300 mt-1">
                      Total: <span className="font-semibold text-white">Rs. {ord.total}</span> ({ord.payment || "COD"})
                    </p>
                  </div>
                  <Link
                    href={"/track/" + ordId}
                    className="inline-flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-xl whitespace-nowrap"
                  >
                    Track Live ?
                  </Link>
                </div>
              );
            })}
          </div>
        ) : localOrders.length > 0 && !searched ? (
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Recent Orders on this Phone</p>
            {localOrders.map((ord: any, idx: number) => (
              <div key={ord.id || idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="font-bold text-emerald-400">#{ord.id}</span>
                  <p className="font-medium text-white">{ord.shop}</p>
                  <p className="text-xs text-slate-400">{ord.items}</p>
                </div>
                <Link
                  href={"/track/" + ord.id}
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-xl"
                >
                  Track Live ?
                </Link>
              </div>
            ))}
          </div>
        ) : searched && !loading ? (
          <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl">
            <p className="text-slate-300 font-medium">Koi order nahi mila</p>
            <p className="text-xs text-slate-500 mt-1">Apna sahi 10-digit mobile number ya Order ID check karein</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
