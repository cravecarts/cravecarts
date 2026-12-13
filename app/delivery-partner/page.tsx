"use client";
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import InstallAppButton from '@/components/InstallAppButton';
import { Order } from '@/types';

type OrderWithActions = Order & {
  displayCustomerPhone?: string;
  displayRiderPhone?: string;
  showCustomerContact?: boolean;
  showRiderContact?: boolean;
};

export default function DeliveryPartnerPortal() {
  const [orders, setOrders] = useState<OrderWithActions[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Phone masking function - first 2 + last 1, mask middle
  const maskPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length <= 3) return phone;
    return phone.replace(/\d/g, (d, i) => {
      const digitIndex = phone.slice(0, i).replace(/\D/g, '').length;
      if (digitIndex < 2 || digitIndex >= digits.length - 1) return d;
      return '•';
    });
  };

  // Determine if contact should be shown based on status
  const shouldShowContact = (status: string) => {
    return ['accepted', 'started', 'picked_up', 'OutForDelivery'].includes(status);
  };

  // Load initial orders from Supabase
  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const ordersWithDisplay = (data || []).map(order => ({
        ...order,
        displayCustomerPhone: shouldShowContact(order.status) ? order.customer_phone : maskPhone(order.customer_phone),
        displayRiderPhone: shouldShowContact(order.status) && order.rider_phone ? order.rider_phone : maskPhone(order.rider_phone || ''),
        showCustomerContact: shouldShowContact(order.status),
        showRiderContact: shouldShowContact(order.status) && !!order.rider_phone
      }));

      setOrders(ordersWithDisplay);
      setAuthorized(true);
    } catch (error) {
      console.error('Error loading orders:', error);
      setStatusMsg("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to real-time updates
  useEffect(() => {
    loadOrders();

    // Subscribe to orders changes
    const channel = supabase
      .channel('orders_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          const order = payload.new as Order;

          if (payload.eventType === 'INSERT') {
            setOrders(prev => {
              const exists = prev.find(o => o.id === order.id);
              if (exists) return prev;
              const newOrder: OrderWithActions = {
                ...order,
                displayCustomerPhone: shouldShowContact(order.status) ? order.customer_phone : maskPhone(order.customer_phone),
                displayRiderPhone: shouldShowContact(order.status) && order.rider_phone ? order.rider_phone : maskPhone(order.rider_phone || ''),
                showCustomerContact: shouldShowContact(order.status),
                showRiderContact: shouldShowContact(order.status) && !!order.rider_phone
              };
              return [newOrder, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            setOrders(prev => prev.map(o => {
              if (o.id === order.id) {
                return {
                  ...order,
                  displayCustomerPhone: shouldShowContact(order.status) ? order.customer_phone : maskPhone(order.customer_phone),
                  displayRiderPhone: shouldShowContact(order.status) && order.rider_phone ? order.rider_phone : maskPhone(order.rider_phone || ''),
                  showCustomerContact: shouldShowContact(order.status),
                  showRiderContact: shouldShowContact(order.status) && !!order.rider_phone
                };
              }
              return o;
            }));
          } else if (payload.eventType === 'DELETE') {
            setOrders(prev => prev.filter(o => o.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, []);

  const updateOrderStatus = async (id: string, newStatus: string) => {
    try {
      // First check if order is still in pending state (for accept)
      if (newStatus === 'accepted' || newStatus === 'Confirmed') {
        const { data: current, error: fetchError } = await supabase
          .from('orders')
          .select('status, rider_id')
          .eq('id', id)
          .single();

        if (fetchError) throw fetchError;

        if (current.status !== 'Confirmed' && current.status !== 'Pending' && current.status !== 'Pending') {
          setStatusMsg("This order has already been accepted by another partner");
          setTimeout(() => setStatusMsg(""), 3000);
          return;
        }

        if (current.rider_id) {
          setStatusMsg("This order has already been assigned to a rider");
          setTimeout(() => setStatusMsg(""), 3000);
          return;
        }

        // Atomic update with conditional check
        const { error } = await supabase
          .from('orders')
          .update({
            status: newStatus === 'accepted' ? 'Confirmed' : newStatus,
            rider_id: 'current-rider-id', // In real app, get from auth
            rider_phone: '+91 99999 99999'
          })
          .eq('id', id)
          .in('status', ['Confirmed', 'Pending'])
          .is('rider_id', null);

        if (error) throw error;
      } else {
        // For other status transitions, just update
        const { error } = await supabase
          .from('orders')
          .update({ status: newStatus })
          .eq('id', id);

        if (error) throw error;
      }

      setStatusMsg(`Status updated to ${newStatus}`);
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (error) {
      console.error('Error updating status:', error);
      setStatusMsg("Failed to update status");
      setTimeout(() => setStatusMsg(""), 3000);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
      case 'Pending': return 'bg-amber-600/20 border-amber-500/40 text-amber-300';
      case 'Preparing': return 'bg-blue-600/20 border-blue-500/40 text-blue-300';
      case 'OutForDelivery': return 'bg-purple-600/20 border-purple-500/40 text-purple-300';
      case 'ReadyForPickup': return 'bg-cyan-600/20 border-cyan-500/40 text-cyan-300';
      case 'Delivered': return 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300';
      case 'Cancelled': return 'bg-rose-600/20 border-rose-500/40 text-rose-300';
      default: return 'bg-slate-600/20 border-slate-500/40 text-slate-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-4 text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  if (!authorized) return <div className="min-h-screen bg-slate-950 p-4 text-white text-center">Access Denied</div>;

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-white">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Delivery Partner Portal</h1>
          <InstallAppButton />
        </div>

        {statusMsg && (
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-500/50 px-4 py-2.5 text-xs font-bold text-emerald-300">
            {statusMsg}
          </div>
        )}

        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-lg">No delivery orders yet</p>
              <p className="text-sm">New orders will appear here in real-time</p>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id} className="p-4 border border-slate-700 rounded-xl bg-slate-900">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-lg">{order.shop_name || 'CraveCarts Order'}</p>
                    <p className="text-sm text-slate-400">To: {order.customer_name} | {order.address}</p>
                    <p className="text-cyan-400 font-bold mt-1">₹{order.total_amount}</p>
                    {order.pinned_address && (
                      <p className="text-xs text-slate-500 mt-1">📍 {order.pinned_address}</p>
                    )}
                    {order.delivery_lat && order.delivery_lng && (
                      <a href={`https://www.google.com/maps/search/?api=1&query=${order.delivery_lat},${order.delivery_lng}`} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-400 underline mt-1 inline-block">
                        Open in Google Maps
                      </a>
                    )}
                  </div>
                  <span className={`text-xs font-bold uppercase px-2 py-1 rounded border ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                {/* Contact Info - lifecycle based */}
                <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs text-slate-400">Customer:</span>
                    {order.showCustomerContact ? (
                      <>
                        <span className="font-mono text-sm text-white">{order.customer_phone}</span>
                        <a href={`tel:${order.customer_phone.replace(/\D/g, '')}`} className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                          📞 Call
                        </a>
                        <a href={`https://wa.me/${order.customer_phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none bg-green-500 hover:bg-green-600 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                          💬 WhatsApp
                        </a>
                      </>
                    ) : (
                      <span className="font-mono text-sm text-slate-400">{order.displayCustomerPhone}</span>
                    )}
                  </div>

                  {order.rider_phone && (
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs text-slate-400">Rider:</span>
                      {order.showRiderContact ? (
                        <>
                          <span className="font-mono text-sm text-white">{order.rider_phone}</span>
                          <a href={`tel:${order.rider_phone.replace(/\D/g, '')}`} className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                            📞 Call Rider
                          </a>
                          <a href={`https://wa.me/${order.rider_phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none bg-blue-500 hover:bg-blue-600 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                            💬 WhatsApp Rider
                          </a>
                        </>
                      ) : (
                        <span className="font-mono text-sm text-slate-400">{order.displayRiderPhone}</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Status Actions */}
                <div className="flex gap-2 mt-4 flex-wrap">
                  {order.status === 'Confirmed' ? (
                    <>
                      <button onClick={() => updateOrderStatus(order.id, 'accepted')} className="flex-1 min-w-[120px] bg-emerald-600 hover:bg-emerald-700 py-2 rounded-lg font-bold text-white transition-colors">Accept</button>
                      <button onClick={() => updateOrderStatus(order.id, 'Cancelled')} className="flex-1 min-w-[120px] bg-rose-600 hover:bg-rose-700 py-2 rounded-lg font-bold text-white transition-colors">Deny</button>
                    </>
                  ) : null}
                  {order.status === 'Preparing' && (
                    <button onClick={() => updateOrderStatus(order.id, 'ReadyForPickup')} className="flex-1 min-w-[120px] bg-cyan-600 hover:bg-cyan-700 py-2 rounded-lg font-bold text-white transition-colors">Ready for Pickup</button>
                  )}
                  {order.status === 'ReadyForPickup' && (
                    <button onClick={() => updateOrderStatus(order.id, 'OutForDelivery')} className="flex-1 min-w-[120px] bg-purple-600 hover:bg-purple-700 py-2 rounded-lg font-bold text-white transition-colors">Picked Up / Out for Delivery</button>
                  )}
                  {order.status === 'OutForDelivery' && (
                    <>
                      <button onClick={() => updateOrderStatus(order.id, 'Delivered')} className="flex-1 min-w-[120px] bg-emerald-600 hover:bg-emerald-700 py-2 rounded-lg font-bold text-white transition-colors">Delivered</button>
                      <button onClick={() => updateOrderStatus(order.id, 'Cancelled')} className="flex-1 min-w-[120px] bg-rose-600 hover:bg-rose-700 py-2 rounded-lg font-bold text-white transition-colors">Cancel</button>
                    </>
                  )}
                  {['Delivered', 'Cancelled'].includes(order.status) && (
                    <span className="text-xs text-slate-400 self-center px-2">Order closed</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
