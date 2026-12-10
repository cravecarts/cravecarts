'use client';

import { useState } from 'react';
import TermsModal from './TermsModal';
import { Mail, ShieldCheck } from 'lucide-react';

export default function Footer() {
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  return (
    <footer className="bg-slate-950 border-t border-slate-800 pt-12 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div>
            <h3 className="text-xl font-bold text-white mb-4">CraveCarts Japla</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Your local delivery partner for Japla / Hussainabad. Bringing your favorite food, sweets, and daily essentials right to your doorstep.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">Support & Contact</h4>
            <a
              href="mailto:support.cravecarts@gmail.com"
              className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors text-sm mb-2"
            >
              <Mail size={16} />
              support.cravecarts@gmail.com
            </a>
            <p className="text-xs text-slate-500 mt-2">Available 9:00 AM - 10:00 PM</p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">Rules & Legal</h4>
            <button
              onClick={() => setIsTermsOpen(true)}
              className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors text-sm"
            >
              <ShieldCheck size={16} />
              Terms & Rules
            </button>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} CraveCarts. All rights reserved.
          </p>
          <p className="text-slate-400 text-sm font-medium">
            Managed by <span className="text-cyan-500">G-raphy and Team</span>
          </p>
        </div>
      </div>

      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
    </footer>
  );
}
