'use client';

import { useState } from 'react';
import { validateIndianMobile } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { CheckCircle2, Store } from 'lucide-react';

export default function PartnerWithUsPage() {
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [category, setCategory] = useState('Hotels & Food');
  const [orderMode, setOrderMode] = useState<'Menu' | 'KiranaList'>('Menu');
  const [phone, setPhone] = useState('');
  const [landmark, setLandmark] = useState('');
  const [callTime, setCallTime] = useState('10 AM–1 PM');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateIndianMobile(phone)) {
      toast.error('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    const formEl = e.currentTarget as HTMLFormElement;
  const fields = Array.from(formEl.querySelectorAll("input, select, textarea"))
    .map((el: any) => (el.value || "").trim())
    .filter(Boolean);
  const msg = [
    "*New CraveCarts Partner Request*",
    ...fields.map((v, i) => (i + 1) + ". " + v),
    "",
    "Please verify and list on CraveCarts."
  ].join("\n");
  window.open("https://wa.me/917209008225?text=" + encodeURIComponent(msg), "_blank");
  setSubmitted(true);
    toast.success('Application submitted successfully!');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-xl">
      <div className="card p-8 bg-slate-900 border-slate-800">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-cyan-900/50 text-cyan-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <Store size={24} />
          </div>
          <h1 className="text-2xl font-bold text-white">Partner With CraveCarts</h1>
          <p className="text-slate-400 text-sm mt-1">Grow your local shop in Japla / Hussainabad</p>
        </div>

        {submitted ? (
          <div className="text-center py-8 space-y-4">
            <CheckCircle2 size={48} className="text-emerald-400 mx-auto" />
            <h2 className="text-xl font-bold text-white">Application Received!</h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Thank you for applying to partner with CraveCarts. Our team will review your application and contact you on <span className="text-cyan-400 font-bold">{phone}</span> during your preferred schedule (<span className="text-cyan-400 font-bold">{callTime}</span>).
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-4 px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-lg"
            >
              Submit Another Application
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Shop Name</label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Royal Sweets"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Owner Name</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Suresh Kumar"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
                >
                  <option value="Hotels & Food">Hotels & Food</option>
                  <option value="Sweets">Sweets</option>
                  <option value="Kirana & Ration">Kirana & Ration</option>
                  <option value="Paan & Cold Drinks">Paan & Cold Drinks</option>
                  <option value="Medical">Medical</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Order Mode</label>
                <select
                  value={orderMode}
                  onChange={(e) => setOrderMode(e.target.value as 'Menu' | 'KiranaList')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
                >
                  <option value="Menu">Standard Menu Mode</option>
                  <option value="KiranaList">Kirana List Photo Mode</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Mobile / WhatsApp Number</label>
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
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Shop Address / Landmark</label>
              <input
                type="text"
                required
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Near JP Chowk, Japla"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Best Call Schedule</label>
              <select
                value={callTime}
                onChange={(e) => setCallTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white"
              >
                <option value="10 AM–1 PM">10 AM – 1 PM</option>
                <option value="1 PM–5 PM">1 PM – 5 PM</option>
                <option value="5 PM–8 PM">5 PM – 8 PM</option>
                <option value="Anytime">Anytime</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl text-md transition-colors mt-4"
            >
              Submit Application
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
