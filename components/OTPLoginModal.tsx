"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { X, Mail, MessageCircle } from "lucide-react";

export default function OTPLoginModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<"email" | "whatsapp">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"request" | "verify">("request");
  const [msg, setMsg] = useState("");

  if (!open) return null;

  const requestEmailOtp = async () => {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) setMsg(error.message); else { setMsg("6-digit OTP sent to email"); setStep("verify"); }
  };
  const verifyEmailOtp = async () => {
    const { error } = await supabase.auth.verifyOtp({ email, token: otp, type: "email" });
    if (error) setMsg(error.message); else { setMsg("Logged in!"); onClose(); }
  };

  const sendWhatsAppOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000);
    const text = encodeURIComponent(`CraveCarts verification code: ${code}. Valid 10 min.`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
    setMsg(`Code ${code} generated. Send via WhatsApp & verify on server.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-3 right-3"><X /></button>
        <h2 className="text-xl font-bold mb-4">Login to CraveCarts</h2>
        <div className="flex gap-2 mb-4">
          <button onClick={() => setMode("email")} className={`flex-1 py-2 rounded ${mode === "email" ? "bg-cyan-500 text-white" : "bg-slate-100"}`}>Email OTP</button>
          <button onClick={() => setMode("whatsapp")} className={`flex-1 py-2 rounded ${mode === "whatsapp" ? "bg-green-500 text-white" : "bg-slate-100"}`}>WhatsApp OTP</button>
        </div>
        {mode === "email" ? (
          step === "request" ? (
            <>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full border p-2 rounded mb-3" />
              <button onClick={requestEmailOtp} className="w-full bg-cyan-500 text-white py-2 rounded">Send OTP</button>
            </>
          ) : (
            <>
              <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit OTP" className="w-full border p-2 rounded mb-3" />
              <button onClick={verifyEmailOtp} className="w-full bg-cyan-500 text-white py-2 rounded">Verify</button>
            </>
          )
        ) : (
          <>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (WhatsApp)" className="w-full border p-2 rounded mb-3" />
            <button onClick={sendWhatsAppOtp} className="w-full bg-green-500 text-white py-2 rounded flex items-center justify-center gap-2"><MessageCircle size={18} /> Send via WhatsApp</button>
          </>
        )}
        {msg && <p className="mt-3 text-sm text-slate-600">{msg}</p>}
      </div>
    </div>
  );
}