"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";
import HomeServiceForm from "@/components/HomeServiceForm";
import GpsLocationPin from "@/components/GpsLocationPin";
import InstallAppButton from "@/components/InstallAppButton";
import { ServiceBooking } from "@/types";

const SERVICES = ["Electrician", "Plumber", "AC repair", "Washing machine repair", "Compounder", "Nurse", "Doctor"];

// Mock providers - in real app, these would come from a providers table
const PROVIDERS: Record<string, { id: string; name: string; phone: string; area: string }[]> = {
  Electrician: [
    { id: "e1", name: "Ravi Kumar", phone: "+91 98765 43210", area: "Japla" },
    { id: "e2", name: "Sunil Yadav", phone: "+91 91234 56789", area: "Hussainabad" },
  ],
  Plumber: [
    { id: "p1", name: "Manoj Singh", phone: "+91 99887 76543", area: "Japla" },
    { id: "p2", name: "Imran Ali", phone: "+91 90123 45678", area: "Hussainabad" },
  ],
  "AC repair": [
    { id: "ac1", name: "Rajesh Verma", phone: "+91 98123 45670", area: "Japla" },
    { id: "ac2", name: "Deepak Singh", phone: "+91 97654 32109", area: "Hussainabad" },
  ],
  "Washing machine repair": [
    { id: "w1", name: "Sanjay Das", phone: "+91 96456 78230", area: "Japla" },
    { id: "w2", name: "Amit Kumar", phone: "+91 93456 78231", area: "Hussainabad" },
  ],
  Compounder: [
    { id: "c1", name: "Mohan Kumar", phone: "+91 92456 78232", area: "Japla" },
    { id: "c2", name: "Vijay Singh", phone: "+91 91456 78233", area: "Hussainabad" },
  ],
  Nurse: [
    { id: "n1", name: "Kamal Devi", phone: "+91 88456 78234", area: "Japla" },
  ],
  Doctor: [
    { id: "d1", name: "Dr. Suresh Mahato", phone: "+91 88456 78235", area: "Japla" },
  ],
};

// Phone masking function - first 2 + last 1, mask middle
function maskPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 3) return phone;
  return phone.replace(/\d/g, (d, i) => {
    const digitIndex = phone.slice(0, i).replace(/\D/g, '').length;
    if (digitIndex < 2 || digitIndex >= digits.length - 1) return d;
    return '•';
  });
}

// Determine if contact should be shown based on status
function shouldShowContact(status: string) {
  return ['accepted', 'started', 'picked_up'].includes(status);
}

type BookingWithDisplay = ServiceBooking & {
  displayPhone: string;
  showContact: boolean;
};

export default function HomeServicePage() {
  const [tab, setTab] = useState<string>("Electrician");
  const [issue, setIssue] = useState("");
  const [msg, setMsg] = useState("");
  const [pin, setPin] = useState<{ mapsUrl: string; coordsText: string } | null>(null);
  const [bookings, setBookings] = useState<BookingWithDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const providers = PROVIDERS[tab] || [];

  // Load existing bookings for current customer (using phone as identifier)
  const loadBookings = async () => {
    try {
      // In real app, get customer phone from auth/profile
      const customerPhone = '+91 99999 99999'; // Placeholder

      const { data, error } = await supabase
        .from('service_bookings')
        .select('*')
        .eq('customer_phone', customerPhone)
        .eq('service_type', tab)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const bookingsWithDisplay = (data || []).map(booking => ({
        ...booking,
        displayPhone: shouldShowContact(booking.status)
          ? (booking.provider_phone || booking.customer_phone)
          : maskPhone(booking.provider_phone || booking.customer_phone),
        showContact: shouldShowContact(booking.status)
      }));

      setBookings(bookingsWithDisplay);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to real-time updates for customer's bookings
  useEffect(() => {
    loadBookings();

    const channel = supabase
      .channel('customer_service_bookings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'service_bookings',
          // Filter would be ideal but we'll filter in handler
        },
        (payload) => {
          const booking = payload.new as ServiceBooking;
          const customerPhone = '+91 99999 99999'; // Placeholder - use actual customer phone

          // Only process bookings for current customer and service type
          if (booking.customer_phone !== customerPhone || booking.service_type !== tab) return;

          if (payload.eventType === 'INSERT') {
            setBookings(prev => {
              const exists = prev.find(b => b.id === booking.id);
              if (exists) return prev;
              return [{
                ...booking,
                displayPhone: shouldShowContact(booking.status)
                  ? (booking.provider_phone || booking.customer_phone)
                  : maskPhone(booking.provider_phone || booking.customer_phone),
                showContact: shouldShowContact(booking.status)
              }, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            setBookings(prev => prev.map(b => {
              if (b.id === booking.id) {
                return {
                  ...booking,
                  displayPhone: shouldShowContact(booking.status)
                    ? (booking.provider_phone || booking.customer_phone)
                    : maskPhone(booking.provider_phone || booking.customer_phone),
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
  }, [tab]);

  // Reload when tab changes
  useEffect(() => {
    setLoading(true);
    loadBookings();
  }, [tab]);

  const placeBooking = async (provider: typeof providers[0]) => {
    try {
      setMsg("Booking...");
      // In real app, get customer info from auth/profile
      const customerName = "Customer";
      const customerPhone = "+91 99999 99999";

      const { error } = await supabase
        .from('service_bookings')
        .insert({
          customer_name: customerName,
          customer_phone: customerPhone,
          service_type: tab,
          issue,
          provider_id: provider.id,
          provider_name: provider.name,
          provider_phone: provider.phone,
          status: 'pending',
          visiting_fee: 199,
          preferred_slot: 'ASAP'
        });

      if (error) throw error;

      setMsg(`Booking placed! Waiting for ${provider.name} to accept.`);
      setIssue("");
    } catch (error) {
      console.error('Error placing booking:', error);
      setMsg("Failed to place booking. Please try again.");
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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <div className="p-4 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Home Services (Japla / Hussainabad 822116)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Book Electrician, Plumber, AC repair, Washing machine repair, Compounder, Nurse &amp; Doctor. Phone numbers stay masked until the booking is accepted.</p>
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {SERVICES.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap ${tab === t ? "bg-cyan-600 text-white" : "bg-slate-800 dark:bg-slate-800 text-slate-200 dark:text-slate-200 border border-slate-700"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <input
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="Quick issue description"
            className="w-full border border-slate-700 bg-slate-800 p-2 rounded text-white dark:text-white"
          />
        </div>

        {msg && <p className="text-sm font-semibold text-green-400 mb-4">{msg}</p>}

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
          </div>
        ) : (
          <>
            {/* Available Providers */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white dark:text-white mb-3">Available Providers</h3>
              <div className="grid gap-3">
                {providers.map((p) => {
                  // Check if customer already has a pending/active booking with this provider
                  const existingBooking = bookings.find(b =>
                    b.provider_id === p.id &&
                    ['pending', 'accepted', 'started', 'picked_up'].includes(b.status)
                  );

                  return (
                    <div key={p.id} className="bg-slate-800 dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-700">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white dark:text-white">{p.name}</div>
                          <div className="text-sm text-slate-400 dark:text-slate-400">{p.area}</div>
                          <div className="mt-2 font-mono text-sm">
                            {existingBooking && existingBooking.showContact ? (
                              <span className="text-green-400">{existingBooking.displayPhone}</span>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500">{maskPhone(p.phone)}</span>
                            )}
                          </div>
                          {existingBooking && (
                            <span className={`text-xs font-bold mt-1 inline-block px-2 py-0.5 rounded ${getStatusColor(existingBooking.status)}`}>
                              {existingBooking.status.replace('_', ' ')}
                            </span>
                          )}
                        </div>
                        {!existingBooking && (
                          <button
                            onClick={() => placeBooking(p)}
                            disabled={!issue.trim()}
                            className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-600/50 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                          >
                            Book
                          </button>
                        )}
                        {existingBooking && !existingBooking.showContact && (
                          <span className="text-xs font-bold text-amber-400">Waiting for provider...</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Customer's Bookings History */}
            {bookings.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white dark:text-white mb-3">Your Bookings</h3>
                <div className="grid gap-3">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="bg-slate-800 dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-700">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-white">{booking.provider_name || 'Provider'}</p>
                          <p className="text-sm text-slate-400">{booking.issue || 'No description'}</p>
                          <p className="text-cyan-400 font-bold mt-1">Visiting Fee: ₹{booking.visiting_fee}</p>
                        </div>
                        <span className={`text-xs font-bold uppercase px-2 py-1 rounded border ${getStatusColor(booking.status)}`}>
                          {booking.status.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Contact Info - lifecycle based */}
                      <div className="mt-3 pt-3 border-t border-slate-700">
                        <div className="flex items-center gap-3 flex-wrap">
                          {booking.showContact && booking.provider_phone ? (
                            <>
                              <span className="font-mono text-sm text-white">{booking.provider_phone}</span>
                              <a href={`tel:${booking.provider_phone.replace(/\D/g, '')}`} className="bg-green-600 hover:bg-green-700 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                                📞 Call
                              </a>
                              <a href={`https://wa.me/${booking.provider_phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="bg-green-500 hover:bg-green-600 py-1.5 px-3 rounded-lg text-center text-xs font-bold text-white transition-colors">
                                💬 WhatsApp
                              </a>
                            </>
                          ) : (
                            <span className="font-mono text-sm text-slate-400">{booking.displayPhone}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-6">
          <GpsLocationPin onPinLocation={(mapsUrl, coordsText) => setPin({ mapsUrl, coordsText })} />
          {pin && (
            <div className="mt-2 rounded-xl border border-cyan-500/30 bg-cyan-950/50 p-3 text-xs">
              <p className="font-bold text-cyan-300">Customer Pinned Location</p>
              <p className="text-slate-300">Lat, Long: {pin.coordsText}</p>
              <a href={pin.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-semibold">
                Open in Google Maps
              </a>
            </div>
          )}
          <HomeServiceForm type={tab as "Plumber" | "Electrician"} />
        </div>

        <div className="mt-4">
          <InstallAppButton />
        </div>
      </div>
    </div>
  );
}
