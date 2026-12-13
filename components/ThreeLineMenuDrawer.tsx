"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type ActiveSheet =
  | null
  | "admin-login"
  | "contact"
  | "your-feedback"
  | "about"
  | "send-feedback"
  | "safety"
  | "accessibility"
  | "settings";

const ADMIN_EMAIL = "support.cravecarts@gmail.com";
const DEFAULT_ADMIN_PASS = "CraveAdmin@2026";

export default function ThreeLineMenuDrawer() {
  const router = useRouter();
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState<ActiveSheet>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  const [senderName, setSenderName] = useState("");
  const [msgText, setMsgText] = useState("");
  const [msgSent, setMsgSent] = useState("");
  const [lastMailto, setLastMailto] = useState("");
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    try {
      
      if (localStorage.getItem("crave_large_text") === "true") {
        setLargeText(true);
        document.documentElement.style.fontSize = "17px";
      }
    } catch {}

    const handleOpenEvent = () => {
      setSheet(null);
      setOpen(true);
    };
    window.addEventListener("crave-open-menu", handleOpenEvent);
    return () => window.removeEventListener("crave-open-menu", handleOpenEvent);
  }, []);

  function openSubSheet(target: ActiveSheet) {
    setMsgSent("");
    setLastMailto("");
    setAuthError("");
    setSheet(target);
    if (drawerRef.current) {
      drawerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleAdminSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const savedPass =
      (typeof window !== "undefined" && localStorage.getItem("crave_admin_password")) ||
      DEFAULT_ADMIN_PASS;

    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === savedPass) {
      try {
        
      } catch {}
      setIsAdminUnlocked(true);
      setSheet(null);
      setOpen(false);
      window.location.href = "/admin-control";
    } else {
      setAuthError("Galat Email ya Password! Sirf authorized admin hi login kar sakta hai.");
    }
  }

  function handleAdminClick() {
    if (false) { setOpen(false); } else {
      setEmail("");
      setPassword("");
      openSubSheet("admin-login");
    }
  }

  function handleLogout() {
    try {
      sessionStorage.removeItem("crave_admin_auth");
      localStorage.removeItem("crave_customer_account");
    } catch {}
    setIsAdminUnlocked(false);
    setOpen(false);
    setSheet(null);
    window.location.href = "/";
  }

  function toggleLargeText() {
    const next = !largeText;
    setLargeText(next);
    try {
      localStorage.setItem("crave_large_text", String(next));
    } catch {}
    document.documentElement.style.fontSize = next ? "17px" : "16px";
  }

  function sendQuickNote(e: React.FormEvent, label: string) {
    e.preventDefault();
    if (!senderName.trim() || !msgText.trim()) return;

    const cleanName = senderName.trim();
    const cleanMsg = msgText.trim();

    try {
      const list = JSON.parse(localStorage.getItem("crave_user_feedbacks") || "[]");
      list.unshift({
        type: label,
        name: cleanName,
        text: cleanMsg,
        date: new Date().toLocaleString("en-IN"),
      });
      localStorage.setItem("crave_user_feedbacks", JSON.stringify(list));
    } catch {}

    const subject = encodeURIComponent(`CraveCarts ${label} - ${cleanName}`);
    const body = encodeURIComponent(`Name: ${cleanName}\nCategory: ${label}\nMessage: ${cleanMsg}`);
    setLastMailto(`mailto:${ADMIN_EMAIL}?subject=${subject}&body=${body}`);

    setSenderName("");
    setMsgText("");
    setMsgSent("Message save ho gaya! Admin Portal mein aur Email par bhejne ke liye ready hai.");
  }

  const savedFeedbacks: { type: string; name?: string; text: string; date: string }[] =
    typeof window !== "undefined"
      ? (() => {
          try {
            return JSON.parse(localStorage.getItem("crave_user_feedbacks") || "[]");
          } catch {
            return [];
          }
        })()
      : [];

  return (
    <>
      {/* Top-Right 3-Line Menu Pill */}
      <button
        type="button"
        onClick={() => {
          setSheet(null);
          setOpen(true);
        }}
        aria-label="Open Menu"
        style={{ position: "fixed", top: "14px", right: "14px", zIndex: 99999 }}
        className="flex items-center gap-1.5 rounded-full border-2 border-cyan-400 bg-slate-950 px-3 py-2 text-xs font-extrabold text-white shadow-2xl hover:!bg-cyan-400 hover:!text-slate-950 transition"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.6} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <span>Menu</span>
      </button>

      {/* Slide-Over Drawer */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 100000 }}
          className="bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <div
            ref={drawerRef}
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-sm overflow-y-auto bg-[#F8F7F4] text-slate-900 shadow-2xl p-4 space-y-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-300 pb-3">
              <div>
                <h2 className="text-base font-black text-slate-950">CraveCarts Menu</h2>
                <p className="text-[11px] text-slate-500">Japla, Jharkhand • 822116</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-8 w-8 rounded-full bg-stone-200 hover:bg-stone-300 flex items-center justify-center text-sm font-bold text-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Admin Login Sheet */}
            

            {/* Contact Us Sheet (Strictly 2 Fields: 1st Name, 2nd Message) */}
            {sheet === "contact" && (
              <form
                onSubmit={(e) => sendQuickNote(e, "Contact Us")}
                className="rounded-2xl bg-white border-2 border-emerald-500 p-4 space-y-2.5 shadow-lg"
              >
                <div className="flex items-center justify-between">
            <div id="cravecarts-slide-nav" className="mb-3 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50 border-b border-slate-100">
                Quick Navigation
              </div>
              <a href="/" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 border-b border-slate-100 active:bg-slate-100">
                <span>🏠 Home</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/home-service" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 border-b border-slate-100 active:bg-slate-100">
                <span>🛠️ Home Services</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/meat" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 border-b border-slate-100 active:bg-slate-100">
                <span>🍗 Fresh Meat &amp; Fish</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/my-orders" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 border-b border-slate-100 active:bg-slate-100">
                <span>📦 My Orders</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/partner-with-us" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 border-b border-slate-100 active:bg-slate-100">
                <span>🤝 Partner with Us</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/delivery" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 border-b border-slate-100 active:bg-slate-100">
                <span>🛵 Delivery Agency</span>
                <span className="text-slate-400">›</span>
              </a>
              <a href="/partner" className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900 active:bg-slate-100">
                <span>🏪 Shop Login</span>
                <span className="text-slate-400">›</span>
              </a>
            </div>

                  <h4 className="text-sm font-extrabold text-slate-900">📞 Contact Us</h4>
                  <button
                    type="button"
                    onClick={() => setSheet(null)}
                    className="rounded-lg bg-stone-200 px-2 py-0.5 text-xs text-slate-700"
                  >
                    ✕ Close
                  </button>
                </div>
                <p className="text-xs text-slate-700">
                  Email: <strong className="text-slate-950">support.cravecarts@gmail.com</strong>
                </p>

                {/* Column 1: Name */}
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                />

                {/* Column 2: Message */}
                <textarea
                  rows={3}
                  required
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                />

                {msgSent && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 space-y-1.5">
                    <p className="text-xs font-bold text-emerald-700">✅ {msgSent}</p>
                    {lastMailto && (
                      <a
                        href={lastMailto}
                        className="inline-block rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        📧 Direct Gmail Se Bhejein
                      </a>
                    )}
                  </div>
                )}

                <button type="submit" className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5">
                  Send Message
                </button>
              </form>
            )}

            {/* Your Feedback Sheet */}
            {sheet === "your-feedback" && (
              <div className="rounded-2xl bg-white border-2 border-slate-800 p-4 space-y-2 shadow-lg">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900">👍 Your Feedback</h4>
                  <button type="button" onClick={() => setSheet(null)} className="text-xs text-slate-500">
                    ✕ Close
                  </button>
                </div>
                {savedFeedbacks.length === 0 ? (
                  <p className="text-xs text-slate-500">Abhi tak aapne koi feedback submit nahi kiya hai.</p>
                ) : (
                  savedFeedbacks.map((f, idx) => (
                    <div key={idx} className="rounded-lg bg-stone-100 p-2 text-xs">
                      <span className="font-bold text-slate-900">{f.name || "Customer"}</span> ({f.type}) •{" "}
                      <span className="text-[10px] text-slate-500">{f.date}</span>
                      <p className="text-slate-700 mt-0.5">{f.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* About Sheet */}
            {sheet === "about" && (
              <div className="rounded-2xl bg-white border-2 border-slate-800 p-4 space-y-1.5 text-xs text-slate-700 shadow-lg">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900">ⓘ About CraveCarts</h4>
                  <button type="button" onClick={() => setSheet(null)} className="text-xs text-slate-500">
                    ✕ Close
                  </button>
                </div>
                <p>
                  CraveCarts Japla (Jharkhand) ka apna hyperlocal food, sweets aur daily essentials ordering platform hai.
                </p>
                <p className="font-bold text-slate-900 pt-1">Managed by G-raphy and team</p>
              </div>
            )}

            {/* Send Feedback Sheet (Strictly 2 Fields: 1st Name, 2nd Message) */}
            {sheet === "send-feedback" && (
              <form
                onSubmit={(e) => sendQuickNote(e, "App Feedback")}
                className="rounded-2xl bg-white border-2 border-slate-800 p-4 space-y-2.5 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900">📝 Send Feedback</h4>
                  <button type="button" onClick={() => setSheet(null)} className="text-xs text-slate-500">
                    ✕ Close
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />

                <textarea
                  rows={3}
                  required
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Write your feedback..."
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />

                {msgSent && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 space-y-1.5">
                    <p className="text-xs font-bold text-emerald-700">✅ {msgSent}</p>
                    {lastMailto && (
                      <a
                        href={lastMailto}
                        className="inline-block rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        📧 Direct Gmail Se Bhejein
                      </a>
                    )}
                  </div>
                )}

                <button type="submit" className="w-full rounded-xl bg-slate-900 text-white font-bold text-xs py-2.5">
                  Submit Feedback
                </button>
              </form>
            )}

            {/* Safety Emergency Sheet */}
            {sheet === "safety" && (
              <div className="rounded-2xl bg-rose-50 border-2 border-rose-500 p-4 space-y-2 text-xs shadow-lg">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-rose-700">⚠️ Report a Safety Emergency</h4>
                  <button type="button" onClick={() => setSheet(null)} className="text-xs text-rose-700">
                    ✕ Close
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a href="tel:112" className="rounded-lg bg-rose-600 text-white font-bold px-3 py-1.5">
                    Call 112 (Emergency)
                  </a>
                  <a href="tel:100" className="rounded-lg bg-slate-900 text-white font-bold px-3 py-1.5">
                    Call 100 (Police)
                  </a>
                  <a href="tel:108" className="rounded-lg bg-emerald-600 text-white font-bold px-3 py-1.5">
                    Call 108 (Ambulance)
                  </a>
                </div>
              </div>
            )}

            {/* Accessibility Sheet */}
            {sheet === "accessibility" && (
              <div className="rounded-2xl bg-white border-2 border-slate-800 p-4 flex items-center justify-between shadow-lg">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">♿ Larger Readable Text</h4>
                  <p className="text-[11px] text-slate-500">Text size badhayein</p>
                </div>
                <button
                  type="button"
                  onClick={toggleLargeText}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    largeText ? "bg-emerald-600 text-white" : "bg-stone-200 text-slate-800"
                  }`}
                >
                  {largeText ? "ON" : "OFF"}
                </button>
              </div>
            )}

            {/* Settings Sheet */}
            {sheet === "settings" && (
              <div className="rounded-2xl bg-white border-2 border-slate-800 p-4 space-y-2 text-xs shadow-lg">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900">⚙️ Settings</h4>
                  <button type="button" onClick={() => setSheet(null)} className="text-xs text-slate-500">
                    ✕ Close
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/account");
                  }}
                  className="w-full rounded-xl bg-slate-900 text-white font-bold py-2.5"
                >
                  Manage Saved Addresses &amp; Profile
                </button>
              </div>
            )}

            {/* Admin Portal & Contact Us */}
            <div className="rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden divide-y divide-stone-200">
              <a href="/admin-control" className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition">
                <div className="flex items-center gap-3">
                  <span className="text-lg">🔐</span>
                  <div>
                    <p className="text-sm font-extrabold text-slate-950">Admin Portal</p>
                    <p className="text-[11px] text-slate-500">
                      {isAdminUnlocked ? "Unlocked • Open Dashboard" : "Restricted Access"}
                    </p>
                  </div>
                </div>
                <span className="text-slate-400 font-bold">›</span>
              </a>

              <button
                type="button"
                onClick={() => openSubSheet("contact")}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">📞</span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Contact us</p>
                    <p className="text-[11px] text-slate-500">Help, support &amp; inquiries</p>
                  </div>
                </div>
                <span className="text-slate-400 font-bold">›</span>
              </button>
            </div>

            {/* More Section */}
            <div className="rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-2">
                <span className="h-4 w-1 rounded-full bg-rose-500" />
                <h3 className="text-sm font-extrabold text-slate-900">More</h3>
              </div>

              <div className="divide-y divide-stone-200/80">
                <button
                  type="button"
                  onClick={() => openSubSheet("your-feedback")}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
                >
                  <div className="flex items-center gap-3 text-slate-800">
                    <span className="text-base text-slate-500">👍</span>
                    <span className="text-sm font-medium">Your feedback</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSubSheet("about")}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
                >
                  <div className="flex items-center gap-3 text-slate-800">
                    <span className="text-base text-slate-500">ⓘ</span>
                    <span className="text-sm font-medium">About</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSubSheet("send-feedback")}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
                >
                  <div className="flex items-center gap-3 text-slate-800">
                    <span className="text-base text-slate-500">📝</span>
                    <span className="text-sm font-medium">Send feedback</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSubSheet("safety")}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
                >
                  <div className="flex items-center gap-3 text-slate-800">
                    <span className="text-base text-rose-500">⚠️</span>
                    <span className="text-sm font-medium">Report a safety emergency</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSubSheet("accessibility")}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
                >
                  <div className="flex items-center gap-3 text-slate-800">
                    <span className="text-base text-slate-500">♿</span>
                    <span className="text-sm font-medium">Accessibility</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSubSheet("settings")}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
                >
                  <div className="flex items-center gap-3 text-slate-800">
                    <span className="text-base text-slate-500">⚙️</span>
                    <span className="text-sm font-medium">Settings</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-rose-50 transition"
                >
                  <div className="flex items-center gap-3 text-rose-600">
                    <span className="text-base">⏻</span>
                    <span className="text-sm font-semibold">Log out</span>
                  </div>
                  <span className="text-slate-400">›</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


