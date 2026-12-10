"use client";
import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import MapComponent from "@/components/MapComponent";
import { Phone, CheckCircle2, Clock, MapPin, Truck } from "lucide-react";
export default function OrderTrackingPage() { return <Suspense fallback={<div>Loading...</div>}><OrderTrackingContent /></Suspense>; }
function OrderTrackingContent() {
  const params = useParams();
  const orderID = (params?.orderID as string) || 'ORD-101';

  const [currentStep, setCurrentStep] = useState(2); // 1: Confirmed, 2: Preparing, 3: Out for Delivery, 4: Delivered
  const [etaMinutes, setEtaMinutes] = useState(18);
  useEffect(() => {
    const checkStatus = () => {
      fetch("https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec")
        .then(r => r.json())
        .then(data => {
          if (Array.isArray(data)) {
            const found = data.find((o: any) => o.id === orderID);
            if (found) {
              if (found.status === "Delivered") setCurrentStep(4);
              else if (found.status === "OutForDelivery") setCurrentStep(3);
              else setCurrentStep(2);
            }
          }
        })
        .catch(() => {});
    };
    checkStatus();
    const sIv = setInterval(checkStatus, 10000);
    return () => clearInterval(sIv);
  }, [orderID]);

  useEffect(() => {
    const timer = setInterval(() => {
      setEtaMinutes(prev => (prev > 1 ? prev - 1 : 1));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const STEPS = [
    'Order Confirmed',
    'Preparing / Packing',
    'Out for Delivery',
    'Delivered'
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="card p-6 bg-slate-900 border-slate-800 space-y-6">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Order #{orderID}</h1>
            <p className="text-xs text-slate-400">Japla / Hussainabad (822116)</p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Estimated Delivery</span>
            <p className="text-lg font-bold text-cyan-400">~{etaMinutes} mins</p>
          </div>
        </div>

        {/* Status Bar */}
        <div className="space-y-4">
          <div className="flex justify-between">
            {STEPS.map((step, idx) => (
              <div key={step} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-2 ${
                  idx + 1 <= currentStep ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-500'
                }`}>
                  {idx + 1 <= currentStep ? <CheckCircle2 size={16} /> : idx + 1}
                </div>
                <span className="text-[10px] text-center text-slate-400 font-medium px-1">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Rider Info */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-cyan-900/50 flex items-center justify-center text-cyan-400">
              <Truck size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Ramesh Kumar</h3>
              <p className="text-xs text-slate-400">Delivery Partner</p>
            </div>
          </div>
          <a
            href="tel:9876543210"
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs"
          >
            <Phone size={14} /> Call Partner
          </a>
        </div>

        {/* Live OpenStreetMap */}
        <div>
          <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-cyan-500" /> Live Delivery Tracking
          </h3>
          <MapComponent lat={24.5362} lng={84.0152} />
        </div>
      </div>
    </div>
  );
}
