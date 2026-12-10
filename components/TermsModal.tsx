'use client';

import { X } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TermsModal({ isOpen, onClose }: TermsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white">Terms & Rules</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4 text-slate-300 text-sm leading-relaxed">
          <ol className="space-y-4 list-decimal list-inside">
            <li className="pl-2"><span className="font-semibold text-cyan-400">Area Restriction:</span> Delivery services are strictly limited to Japla / Hussainabad (Pin Code 822116).</li>
            <li className="pl-2"><span className="font-semibold text-cyan-400">Prohibited Items:</span> Strictly no alcohol, tobacco, or restricted substances are allowed. Violations lead to permanent bans.</li>
            <li className="pl-2"><span className="font-semibold text-cyan-400">Cancellations:</span> No cancellations are accepted once the shop starts packing your order.</li>
            <li className="pl-2"><span className="font-semibold text-cyan-400">Contact Details:</span> Valid mobile number and a clear landmark are mandatory for all orders.</li>
            <li className="pl-2"><span className="font-semibold text-cyan-400">Payments:</span> COD & Prepaid UPI available. Prepaid is mandatory for orders above ₹500.</li>
            <li className="pl-2"><span className="font-semibold text-cyan-400">Estimated Time:</span> Standard delivery takes 20–40 mins depending on traffic and weather conditions.</li>
          </ol>
        </div>

        <div className="p-5 bg-slate-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg transition-colors"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}
