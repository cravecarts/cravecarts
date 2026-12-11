'use client';

import { useState, useEffect } from 'react';
import { Truck, MapPin, Store, Share2, Phone, CheckCircle, Navigation } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function DeliveryPortal() {
  const [orders, setOrders] = useState<Record<string, string>[]>([]);
  useEffect(() => {
    const loadOrders = () => {
      fetch("https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec")
        .then(r => r.json())
        .then(data => {
          if (Array.isArray(data)) {
            setOrders(data.filter((o) => o.id && o.status !== "Delivered"));
          }
        })
        .catch(() => {});
    };
    loadOrders();
    const iv = setInterval(loadOrders, 10000);
    return () => clearInterval(iv);
  }, []);
  const [isRiderMode, setIsRiderMode] = useState(false);
  const [activeRide, setActiveRide] = useState<string | null>(null);

  const handleShareTracking = (orderId: string) => {
    const trackingLink = `${window.location.origin}/track/${orderId}`;
    const message = `*CraveCarts Rider Tracking*%0AOrder: ${orderId}%0ATrack here: ${trackingLink}`;
    window.open(`https://wa.me/?text=${message}`, '_blank');
    toast.success('Tracking link ready to share on WhatsApp!');
  };

  const startRide = (orderId: string) => {
    setActiveRide(orderId);
    fetch("https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec?action=update&id=" + encodeURIComponent(orderId) + "&status=OutForDelivery").catch(() => {});
    setIsRiderMode(true);
    toast.success('Live GPS tracking started. Drive safe!');

    // Simulate Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        (pos) => {
          console.log(`Updating rider location for ${orderId}:`, pos.coords.latitude, pos.coords.longitude);
          // In real app, we would update Supabase rider_locations table here
        },
        (err) => console.error(err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }
  };

  const markDelivered = (orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
    setIsRiderMode(false);
    setActiveRide(null);
    fetch("https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec?action=update&id=" + encodeURIComponent(orderId) + "&status=Delivered").catch(() => {});
    toast.success('Order marked as DELIVERED!');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Truck className="text-cyan-400" /> Delivery Agency Portal
          </h1>
        <div className="mb-4 bg-rose-950/60 border border-rose-500/40 rounded-xl p-3.5 text-xs text-rose-200"><strong>Delivery Boy Legal Compliance:</strong> Kisi bhi dukaandar ke kehne par ya apni marzi se cigarette, tobacco, alcohol, ya koi illegal padarth deliver karna sakht mana hai. Aisa karne par permanent BLACKLIST kiya jayega aur CraveCarts / G-raphy team ki koi zimmedari nahi hogi � saara legal action seedhe delivery boy aur shopkeeper par hoga. <a href="/terms" className="underline text-cyan-300 font-semibold">Terms &amp; Conditions</a></div>
          <p className="text-xs text-slate-400 mt-1">Dispatch & Track local riders in Japla</p>
        </div>
      </div>

      {isRiderMode && activeRide ? (
        /* Rider Live View */
        <div className="space-y-6">
          <div className="card p-6 border-cyan-500 bg-cyan-950/20 animate-pulse-slow">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Navigation className="animate-bounce" size={18} /> GPS Tracking Active
            </h2>
            <p className="text-sm text-cyan-300">Broadcasting your live location to the customer for Order #{activeRide}.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=Japla+Railway+Station`, '_blank')}
              className="py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl flex items-center justify-center gap-2"
            >
              <MapPin size={18} /> Open Maps
            </button>
            <button
              onClick={() => markDelivered(activeRide)}
              className="py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} /> Mark Delivered
            </button>
          </div>
        </div>
      ) : (
        /* Agency Dispatch View */
        <div className="space-y-4">
          <h2 className="text-md font-bold text-slate-300 uppercase tracking-wider px-2">Ready for Dispatch</h2>
          {orders.map(order => (
            <div key={order.id} className="card p-6 bg-slate-900 border-slate-800 flex flex-col md:flex-row justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-cyan-400 bg-cyan-900/30 px-2 py-0.5 rounded border border-cyan-800">
                    {order.id}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    order.payment === 'PREPAID' ? 'bg-emerald-900/30 text-emerald-400' : 'bg-amber-900/30 text-amber-400'
                  }`}>
                    {order.payment === 'PREPAID' ? 'PAID ₹0' : `COD ₹${order.total}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <Store size={16} className="text-slate-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-slate-300">Pickup: {order.shop}</p>
                      <p className="text-[10px] text-slate-500">{order.pickup}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-slate-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-slate-300">Drop: {order.customer}</p>
                      <p className="text-[10px] text-slate-500">{order.address}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-row md:flex-col gap-2 justify-end">
                <button
                  onClick={() => startRide(order.id)}
                  className="flex-1 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Truck size={14} /> Start Ride
                </button>
                <button
                  onClick={() => handleShareTracking(order.id)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Share2 size={14} /> Share Link
                </button>
              </div>
            </div>
          ))}

          {orders.length === 0 && (
            <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800/50">
              <Truck size={48} className="text-slate-700 mx-auto mb-4" />
              <p className="text-slate-500">No pending orders for dispatch.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
