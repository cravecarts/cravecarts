"use client";
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import InstallAppButton from '@/components/InstallAppButton';
import { ServiceBooking } from '@/types';

type BookingWithActions = ServiceBooking & {
  displayPhone?: string;
  showContact?: boolean;
};

export default function ServicePartnerPortal() {
  const [bookings, setBookings] = useState<BookingWithActions[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const isPartner = true; // In real app, check partner auth/profile

  // Phone masking function - first 2 + last 1, mask middle
  const maskPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length <= 3) return phone;
    const firstTwo = digits.slice(0, 2);
    const lastOne = digits.slice(-1);
    const maskedCount = digits.length - 3;
    return phone.replace(/\d/g, (d, i) => {
      const digitIndex = phone.slice(0, i).replace(/\D/g, '').length;
      if (digitIndex < 2 || digitIndex >= digits.length - 1) return d;
      return '•';
    });
  };

  // Determine if contact should be shown based on status
  const shouldShowContact = (status: string) => {
    return ['accepted', 'started', 'picked_up'].includes(status);
  };

  // Load initial bookings from Supabase
  const loadBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('service_bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const bookingsWithDisplay = (data || []).map(booking => ({
        ...booking,
        displayPhone: shouldShowContact(booking.status) ? booking.provider_phone || booking.customer_phone : maskPhone(booking.provider_phone || booking.customer_phone),
        showContact: shouldShowContact(booking.status)
      }));

      setBookings(bookingsWithDisplay);
      setAuthorized(true);
    } catch (error) {
      console.error('Error loading bookings:', error);
      setStatusMsg("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to real-time updates
  useEffect(() => {
    loadBookings();

    // Subscribe to service_bookings changes
    const channel = supabase
      .channel('service_bookings_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'service_bookings',
        },
        (payload) => {
          const booking = payload.new as ServiceBooking;

          if (payload.eventType === 'INSERT') {
            setBookings(prev => {
              const exists = prev.find(b => b.id === booking.id);
              if (exists) return prev;
              const newBooking: BookingWithActions = {
                ...booking,
                displayPhone: shouldShowContact(booking.status) ? booking.provider_phone || booking.customer_phone : maskPhone(booking.provider_phone || booking.customer_phone),
                showContact: shouldShowContact(booking.status)
              };
              return [newBooking, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            setBookings(prev => prev.map(b => {
              if (b.id === booking.id) {
                return {
                  ...booking,
                  displayPhone: shouldShowContact(booking.status) ? booking.provider_phone || booking.customer_phone : maskPhone(booking.provider_phone || booking.customer_phone),
                  showContact: shouldShowContact(booking.status)
                };
              }
              return b;
            }));
          } else if (payload.eventType === 'DELETE') {
            setBookings(prev => prev.filter(b => b.id !== payload.old.id));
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

  const updateBookingStatus = async (id: string, newStatus: string) => {
    try {
      // First check if booking is still in pending state (for accept)
      if (newStatus === 'accepted') {
        const { data: current, error: fetchError } = await supabase
          .from('service_bookings')
          .select('status, provider_id')
          .eq('id', id)
          .single();

        if (fetchError) throw fetchError;

        if (current.status !== 'pending' || current.provider_id) {
          setStatusMsg("This booking has already been accepted by another partner");
          setTimeout(() => setStatusMsg(""), 3000);
          return;
        }

        // Atomic update with conditional check
        const { error } = await supabase
          .from('service_bookings')
          .update({
            status: newStatus,
            provider_id: 'current-partner-id', // In real app, get from auth
            provider_name: 'Current Partner',
            provider_phone: '+91 99999 99999'
          })
          .eq('id', id)
          .eq('status', 'pending')
          .is('provider_id', null);

        if (error) throw error;
      } else {
        // For other status transitions, just update
        const { error } = await supabase
          .from('service_bookings')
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
      case 'pending': return 'bg-amber-600/20 border-amber-500/40 text-amber-300';
      case 'accepted': return 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300';
      case 'started': return 'bg-blue-600/20 border-blue-500/40 text-blue-300';
      case 'picked_up': return 'bg-purple-600/20 border-purple-500/40 text-purple-300';
      case 'completed':
      case 'delivered': return 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300';
      case 'cancelled':
      case 'denied': return 'bg-rose-600/20 border-rose-500/40 text-rose-300';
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
          <h1 className="text-xl font-bold">Service Partner Portal</h1>
          <InstallAppButton />
        </div>

        {statusMsg && (
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-500/50 px-4 py-2.5 text-xs font-bold text-emerald-300">
            {statusMsg}
          </div>
        )}

        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-lg">No service bookings yet</p>
              <p className="text-sm">New bookings will appear here in real-time</p>
            </div>
          ) : (
            bookings.map(booking => (
              <div key={booking.id} className="p-4 border border-slate-700 rounded-xl bg-slate-900">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-lg">{booking.service_type}</p>
                    <p className="text-sm text-slate-400">{booking.customer_name} | {booking.address || 'Address not provided'}</p>
                    <p className="text-cyan-400 font-bold mt-1">Visiting Fee: ₹{booking.visiting_fee}</p>
                    {booking.pinned_address && (
                      <p className="text-xs text-slate-500 mt-1">📍 {booking.pinned_address}</p>
                    )}
                    {booking.maps_url && (
                      <a href={booking.maps_url} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-400 underline mt-1 inline-block">
                        Open in Google Maps
                      </a>
                    )}
                  </div>
                  <span className={`text-xs font-bold uppercase px-2 py-1 rounded border ${getStatusColor(booking.status)}`}>
                    {booking.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Contact Info - lifecycle based */}
                <div className="mt-3 pt-3 border-t border-slate-800">
                  <div className="flex items-center gap-3 flex-wrap">
                    {booking.showContact && booking.provider_phone ? (
                      <>
                        <span className="font-mono text-sm text-white">{booking.provider_phone}</span>
                        <a href={`tel:${booking.provider_phone.replace(/\D/g, '')}`} className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                          📞 Call
                        </a>
                        <a href={`https://wa.me/${booking.provider_phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none bg-green-500 hover:bg-green-600 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                          💬 WhatsApp
                        </a>
                      </>
                    ) : (
                      <span className="font-mono text-sm text-slate-400">{booking.displayPhone || maskPhone(booking.customer_phone)}</span>
                    )}
                    {booking.provider_name && booking.showContact && (
                      <span className="text-xs text-slate-400 ml-auto">Provider: {booking.provider_name}</span>
                    )}
                  </div>
                </div>

                {/* Status Actions */}
                <div className="flex gap-2 mt-4 flex-wrap">
                  {booking.status === 'pending' && (
                    <>
                      <button onClick={() => updateBookingStatus(booking.id, 'accepted')} className="flex-1 min-w-[120px] bg-emerald-600 hover:bg-emerald-700 py-2 rounded-lg font-bold text-white transition-colors">Accept</button>
                      <button onClick={() => updateBookingStatus(booking.id, 'denied')} className="flex-1 min-w-[120px] bg-rose-600 hover:bg-rose-700 py-2 rounded-lg font-bold text-white transition-colors">Deny</button>
                    </>
                  )}
                  {booking.status === 'accepted' && (
                    <>
                      <button onClick={() => updateBookingStatus(booking.id, 'started')} className="flex-1 min-w-[120px] bg-amber-600 hover:bg-amber-700 py-2 rounded-lg font-bold text-white transition-colors">Started</button>
                      <button onClick={() => updateBookingStatus(booking.id, 'completed')} className="flex-1 min-w-[120px] bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-bold text-white transition-colors">Complete</button>
                    </>
                  )}
                  {booking.status === 'started' && (
                    <>
                      <button onClick={() => updateBookingStatus(booking.id, 'picked_up')} className="flex-1 min-w-[120px] bg-purple-600 hover:bg-purple-700 py-2 rounded-lg font-bold text-white transition-colors">Picked Up</button>
                      <button onClick={() => updateBookingStatus(booking.id, 'completed')} className="flex-1 min-w-[120px] bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-bold text-white transition-colors">Complete</button>
                    </>
                  )}
                  {['completed', 'delivered', 'cancelled', 'denied'].includes(booking.status) && (
                    <span className="text-xs text-slate-400 self-center px-2">Booking closed</span>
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
