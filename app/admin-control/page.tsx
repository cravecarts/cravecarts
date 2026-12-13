"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { Order, ServiceBooking } from "@/types";

function maskPhone(phone: string) {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 3) return phone;
  return phone.replace(/\d/g, (d, i) => {
    const digitIndex = phone.slice(0, i).replace(/\D/g, '').length;
    if (digitIndex < 2 || digitIndex >= digits.length - 1) return d;
    return '•';
  });
}

function shouldShowContact(status: string) {
  return ['Preparing', 'OutForDelivery', 'ReadyForPickup', 'accepted', 'started', 'picked_up'].includes(status);
}

export default function AdminControlPage() {
  const [activeTab, setActiveTab] = useState<'orders' | 'services'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const ordersChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const servicesChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, servicesRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('service_bookings').select('*').order('created_at', { ascending: false })
      ]);

      if (ordersRes.data) setOrders(ordersRes.data as Order[]);
      if (servicesRes.data) setServices(servicesRes.data as ServiceBooking[]);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Subscribe to orders real-time
    const ordersChannel = supabase
      .channel('admin_orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setOrders(prev => [payload.new as Order, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setOrders(prev => prev.map(o => o.id === (payload.new as Order).id ? (payload.new as Order) : o));
        } else if (payload.eventType === 'DELETE') {
          setOrders(prev => prev.filter(o => o.id !== payload.old.id));
        }
      })
      .subscribe();
    ordersChannelRef.current = ordersChannel;

    // Subscribe to services real-time
    const servicesChannel = supabase
      .channel('admin_services')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_bookings' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setServices(prev => [payload.new as ServiceBooking, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setServices(prev => prev.map(s => s.id === (payload.new as ServiceBooking).id ? (payload.new as ServiceBooking) : s));
        } else if (payload.eventType === 'DELETE') {
          setServices(prev => prev.filter(s => s.id !== payload.old.id));
        }
      })
      .subscribe();
    servicesChannelRef.current = servicesChannel;

    const handleFocus = () => {
      loadData();
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      if (ordersChannelRef.current) supabase.removeChannel(ordersChannelRef.current);
      if (servicesChannelRef.current) supabase.removeChannel(servicesChannelRef.current);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const updateOrderStatus = async (id: string, status: Order['status']) => {
    try {
      const { error } = await supabase.from('orders').update({ status }).eq('id', id);
      if (error) throw error;
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  const updateServiceStatus = async (id: string, status: ServiceBooking['status']) => {
    try {
      const { error } = await supabase.from('service_bookings').update({ status }).eq('id', id);
      if (error) throw error;
      setServices(prev => prev.map(s => s.id === id ? { ...s, status } : s));
    } catch (err) {
      console.error('Error updating service status:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-emerald-400">Admin Portal & Control Center</h1>
            <p className="text-sm text-slate-400">Manage all food orders and home service bookings in real-time</p>
          </div>
          <Link href="/" className="bg-slate-800 hover:bg-slate-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition">
            ← Home
          </Link>
        </div>

        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition ${
              activeTab === 'orders'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Food Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition ${
              activeTab === 'services'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Home Service Bookings ({services.length})
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400">Loading central records...</div>
        ) : activeTab === 'orders' ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400">
                No orders found in Supabase database.
              </div>
            ) : (
              orders.map((ord) => {
                const showContact = shouldShowContact(ord.status);
                const displayPhone = showContact ? ord.customer_phone : maskPhone(ord.customer_phone);
                return (
                  <div key={ord.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-400">#{ord.id}</span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          ord.status === 'Cancelled' ? 'bg-red-500/15 text-red-300 border border-red-500/30' :
                          ord.status === 'Delivered' ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30' :
                          'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}>
                          {ord.status}
                        </span>
                        <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          {ord.payment_method || 'COD'}
                        </span>
                      </div>
                      <p className="font-semibold text-white text-base">{ord.shop_name || 'Store'}</p>
                      <p className="text-sm text-slate-300">
                        Customer: <span className="font-mono text-cyan-300">{displayPhone}</span>
                      </p>
                      {ord.pinned_address && (
                        <p className="text-xs text-slate-400">📍 {ord.pinned_address}</p>
                      )}
                      <p className="text-sm font-bold text-emerald-400 mt-1">
                        Rs. {ord.total_amount}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.id, e.target.value as Order['status'])}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="Preparing">Preparing</option>
                        <option value="ReadyForPickup">Ready For Pickup</option>
                        <option value="OutForDelivery">Out For Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      {showContact && ord.customer_phone && (
                        <a
                          href={`tel:${ord.customer_phone}`}
                          className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs px-3 py-2 rounded-xl font-semibold hover:bg-emerald-500/30"
                        >
                          📞 Call
                        </a>
                      )}
                      <Link
                        href={`/track/${ord.id}`}
                        className="bg-slate-800 hover:bg-slate-700 text-white text-xs px-3 py-2 rounded-xl font-semibold"
                      >
                        Track →
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {services.length === 0 ? (
              <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400">
                No home service bookings found in Supabase database.
              </div>
            ) : (
              services.map((srv) => {
                const showContact = shouldShowContact(srv.status);
                const displayPhone = showContact ? srv.customer_phone : maskPhone(srv.customer_phone);
                return (
                  <div key={srv.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-cyan-400">#{srv.id}</span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          srv.status === 'cancelled' ? 'bg-red-500/15 text-red-300 border border-red-500/30' :
                          srv.status === 'completed' ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30' :
                          'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        }`}>
                          {srv.status}
                        </span>
                        <span className="text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded font-semibold">
                          {srv.service_type}
                        </span>
                      </div>
                      <p className="font-semibold text-white text-base">{srv.customer_name} ({displayPhone})</p>
                      {srv.pinned_address && (
                        <p className="text-xs text-slate-400">📍 {srv.pinned_address}</p>
                      )}
                      {srv.preferred_slot && (
                        <p className="text-xs text-slate-400">
                          Scheduled: {srv.preferred_slot}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={srv.status}
                        onChange={(e) => updateServiceStatus(srv.id, e.target.value as ServiceBooking['status'])}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="started">Started</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      {showContact && srv.customer_phone && (
                        <a
                          href={`tel:${srv.customer_phone}`}
                          className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs px-3 py-2 rounded-xl font-semibold hover:bg-emerald-500/30"
                        >
                          📞 Call
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}