"use client";
import React, { useEffect, useState } from "react";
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
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState<ActiveSheet>(null);

  // Admin Login States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  // Feedback & Contact States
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
  }, []);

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
      setAuthError("Galat Admin Email ya Password! Sirf authorized admin hi access kar sakta hai.");
    }
  }

  function handleAdminClick() {
    if (isAdminUnlocked) {
      setOpen(false);
      router.push("/admin-control");
    } else {
      setEmail("");
      setPassword("");
      setAuthError("");
      setSheet("admin-login");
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
    if (!msgText.trim()) return;
    try {
      const list = JSON.parse(localStorage.getItem("crave_user_feedbacks") || "[]");
      list.unshift({
        type: label,
        text: msgText.trim(),
        date: new Date().toLocaleString("en-IN"),
      });
      localStorage.setItem("crave_user_feedbacks", JSON.stringify(list));
    } catch {}
    setMsgText("");
    setMsgSent("Aapka message CraveCarts team ko mil gaya hai!");
    setTimeout(() => setMsgSent(""), 3000);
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
      {/* 3-Line Hamburger Button pinned neatly in Top-Right Header Area */}
      <button
        type="button"
        onClick={() => {
          setSheet(null);
          setOpen(true);
        }}
        aria-label="Open Menu"
        title="More, Admin Portal & Contact Us"
        className="fixed top-3.5 right-3 z-[9999] flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/40 bg-slate-900/95 text-white shadow-lg backdrop-blur hover:border-cyan-400 hover:bg-cyan-500 hover:text-slate-950 transition"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Slide-Over Drawer */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[10000] bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-sm overflow-y-auto bg-[#F8F7F4] text-slate-900 shadow-2xl p-4 space-y-4"
          >
            {/* Drawer Header */}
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

            {/* Admin Portal & Contact Us Quick Cards */}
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
                onClick={() => {
                  setMsgSent("");
                  setSheet("contact");
                }}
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

            {/* "More" Card matching the screenshot exactly */}
            <div className="rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-2">
                <span className="h-4 w-1 rounded-full bg-rose-500" />
                <h3 className="text-sm font-extrabold text-slate-900">More</h3>
              </div>

              <div className="divide-y divide-stone-200/80">
                <button
                  type="button"
                  onClick={() => setSheet("your-feedback")}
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
                  onClick={() => setSheet("about")}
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
                  onClick={() => {
                    setMsgSent("");
                    setSheet("send-feedback");
                  }}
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
                  onClick={() => setSheet("safety")}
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
                  onClick={() => setSheet("accessibility")}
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
                  onClick={() => setSheet("settings")}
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

            {/* Sub-Sheets inside Drawer */}
            {sheet === "admin-login" && (
              <form
                onSubmit={handleAdminSubmit}
                className="rounded-2xl bg-slate-950 text-white p-4 space-y-3 border border-cyan-500/40 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-cyan-400">🔐 Admin Portal Login</h4>
                  <button type="button" onClick={() => setSheet(null)} className="text-xs text-slate-400">
                    Close
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  Sirf authorized Admin Email aur Password se hi Admin Dashboard khulega.
                </p>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Admin Email (support.cravecarts@gmail.com)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Admin Password"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
                {authError && <p className="text-[11px] text-rose-400 font-semibold">{authError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs py-2.5 transition"
                >
                  Verify &amp; Open Admin Portal
                </button>
              </form>
            )}

            {sheet === "contact" && (
              <form
                onSubmit={(e) => sendQuickNote(e, "Contact Us")}
                className="rounded-2xl bg-white border border-stone-300 p-4 space-y-2.5"
              >
                <h4 className="text-sm font-extrabold text-slate-900">📞 Contact Us</h4>
                <p className="text-xs text-slate-600">
                  Email: <strong className="text-slate-900">support.cravecarts@gmail.com</strong>
                </p>
                <p className="text-xs text-slate-600">
                  Service Area: <strong className="text-slate-900">Japla &amp; Hussainabad (822116)</strong>
                </p>
                <textarea
                  rows={2}
                  required
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Apna sawal ya message likhein..."
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />
                {msgSent && <p className="text-xs font-bold text-emerald-600">{msgSent}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-600 text-white font-bold text-xs py-2"
                >
                  Send Message
                </button>
              </form>
            )}

            {sheet === "your-feedback" && (
              <div className="rounded-2xl bg-white border border-stone-300 p-4 space-y-2">
                <h4 className="text-sm font-extrabold text-slate-900">👍 Your Feedback</h4>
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
              <div className="rounded-2xl bg-white border border-stone-300 p-4 space-y-1.5 text-xs text-slate-700">
                <h4 className="text-sm font-extrabold text-slate-900">ⓘ About CraveCarts</h4>
                <p>
                  CraveCarts Japla (Jharkhand) ka apna hyperlocal food, sweets aur daily essentials ordering platform hai.
                </p>
                <p className="font-bold text-slate-900 pt-1">Managed by G-raphy and team</p>
              </div>
            )}

            {sheet === "send-feedback" && (
              <form
                onSubmit={(e) => sendQuickNote(e, "App Feedback")}
                className="rounded-2xl bg-white border border-stone-300 p-4 space-y-2.5"
              >
                <h4 className="text-sm font-extrabold text-slate-900">📝 Send Feedback</h4>
                <textarea
                  rows={2}
                  required
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="App experience ya naye feature ka sujhav dein..."
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-slate-900"
                />
                {msgSent && <p className="text-xs font-bold text-emerald-600">{msgSent}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 text-white font-bold text-xs py-2"
                >
                  Submit Feedback
                </button>
              </form>
            )}

            {sheet === "safety" && (
              <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4 space-y-2 text-xs">
                <h4 className="text-sm font-extrabold text-rose-700">⚠️ Report a Safety Emergency</h4>
                <p className="text-slate-700">
                  Kisi bhi emergency mein turant helpline par call karein:
                </p>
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
              <div className="rounded-2xl bg-white border border-stone-300 p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">♿ Larger Readable Text</h4>
                  <p className="text-[11px] text-slate-500">Aasani se padhne ke liye text size badhayein</p>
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
              <div className="rounded-2xl bg-white border border-stone-300 p-4 space-y-2 text-xs">
                <h4 className="text-sm font-extrabold text-slate-900">⚙️ Settings</h4>
                <p className="text-slate-600">
                  Theme badalne ke liye home screen par <strong>Default / Light / Dark</strong> button use karein.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/account");
                  }}
                  className="w-full rounded-xl bg-slate-900 text-white font-bold py-2 mt-1"
                >
                  Manage Saved Addresses &amp; Profile
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
