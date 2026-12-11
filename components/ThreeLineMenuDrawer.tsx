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

  const [senderContact, setSenderContact] = useState("");
  const [msgText, setMsgText] = useState("");
  const [msgSent, setMsgSent] = useState("");
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("crave_admin_auth") === "true") {
        setIsAdminUnlocked(true);
      }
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
        sessionStorage.setItem("crave_admin_auth", "true");
      } catch {}
      setIsAdminUnlocked(true);
      setSheet(null);
      setOpen(false);
      router.push("/admin-control");
    } else {
      setAuthError("Galat Email ya Password! Sirf authorized admin hi login kar sakta hai.");
    }
  }

  function handleAdminClick() {
    if (isAdminUnlocked) {
      setOpen(false);
      router.push("/admin-control");
    } else {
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

  async function sendQuickNote(e: React.FormEvent, label: string) {
    e.preventDefault();
    if (!msgText.trim()) return;
    const cleanMsg = msgText.trim();
    const cleanContact = senderContact.trim() || "Not provided";
    try {
      const list = JSON.parse(localStorage.getItem("crave_user_feedbacks") || "[]");
      list.unshift({
        type: label,
        contact: cleanContact,
        text: cleanMsg,
        date: new Date().toLocaleString("en-IN"),
      });
      localStorage.setItem("crave_user_feedbacks", JSON.stringify(list));
    } catch {}

    setMsgSent("Sending message...");
    try {
      await fetch("https://formsubmit.co/ajax/support.cravecarts@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `CraveCarts ${label} from Customer`,
          Category: label,
          Customer_Name_Or_Phone: cleanContact,
          Message: cleanMsg,
          Location: "Japla / Hussainabad (822116)",
        }),
      });
    } catch {}

    setMsgText("");
    setSenderContact("");
    setMsgSent("Message bhej diya gaya! CraveCarts team (support.cravecarts@gmail.com) ko mil jayega.");
    setTimeout(() => setMsgSent(""), 4500);
  }

  const savedFeedbacks: { type: string; text: string; date: string }[] =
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
        className="flex items-center gap-1.5 rounded-full border-2 border-cyan-400 bg-slate-950 px-3 py-2 text-xs font-extrabold text-white shadow-2xl hover:bg-cyan-500 hover:text-slate-950 transition"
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

            {/* ACTIVE SUB-SHEET APPEARS RIGHT AT THE TOP IMMEDIATELY ON CLICK */}
            {sheet === "admin-login" && (
              <form
                onSubmit={handleAdminSubmit}
                className="rounded-2xl bg-slate-950 text-white p-4 space-y-3 border-2 border-cyan-400 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-cyan-400">🔐 Admin Portal Login</h4>
                  <button
                    type="button"
                    onClick={() => setSheet(null)}
                    className="rounded-lg bg-slate-800 px-2 py-0.5 text-xs text-slate-300"
                  >
                    ✕ Close
                  </button>
                </div>
                <p className="text-[11px] text-slate-300">
                  Sirf authorized Admin Email aur Password se hi Admin Portal khulega.
                </p>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Admin Email" autoComplete="off"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Admin Password"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
                {authError && <p className="text-[11px] text-rose-400 font-bold">{authError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs py-2.5"
                >
                  Verify &amp; Open Admin Portal
                </button>
              </form>
            )}

            {sheet === "contact" && (
              <form
                onSubmit={(e) => sendQuickNote(e, "Contact Us")}
                className="rounded-2xl bg-white border-2 border-emerald-500 p-4 space-y-2.5 shadow-lg"
              >
                <div className="flex items-center justify-between">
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
                <p className="text-xs text-slate-700">
                  Service Area: <strong className="text-slate-950">Japla &amp; Hussainabad (822116)</strong>
                </p>
                <input
                  type="text"
                  required
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder="Aapka Naam aur Mobile Number"
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder="Aapka Naam ya Mobile (Optional)"
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />
                <textarea
                  rows={2}
                  required
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Apna sawal ya message likhein..."
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />
                {msgSent && <p className="text-xs font-bold text-emerald-600">{msgSent}</p>}
                <button type="submit" className="w-full rounded-xl bg-emerald-600 text-white font-bold text-xs py-2.5">
                  Send Message
                </button>
              </form>
            )}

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
                      <span className="font-bold text-slate-800">{f.type}</span> •{" "}
                      <span className="text-[10px] text-slate-500">{f.date}</span>
                      <p className="text-slate-700 mt-0.5">{f.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}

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
                <textarea
                  rows={2}
                  required
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="App experience ya naye feature ka sujhav dein..."
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />
                {msgSent && <p className="text-xs font-bold text-emerald-600">{msgSent}</p>}
                <button type="submit" className="w-full rounded-xl bg-slate-900 text-white font-bold text-xs py-2.5">
                  Submit Feedback
                </button>
              </form>
            )}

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
              <button
                type="button"
                onClick={handleAdminClick}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">🔐</span>
                  <div>
                    <p className="text-sm font-extrabold text-slate-950">Admin Portal</p>
                    <p className="text-[11px] text-slate-500">
                      {isAdminUnlocked ? "Unlocked • Open Dashboard" : "Email & Password Protected"}
                    </p>
                  </div>
                </div>
                <span className="text-slate-400 font-bold">›</span>
              </button>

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

