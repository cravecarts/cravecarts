"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { playOrderSound } from "@/lib/orderSounds";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

function formatIndianWA(rawPhone: string): string {
  const digits = String(rawPhone || "").replace(/[^0-9]/g, "");
  if (digits.length === 10) return "91" + digits;
  return digits;
}

function AdminApprovalContent() {
  const searchParams = useSearchParams();
  const shopId = searchParams.get("shopId") || "";
  const action = searchParams.get("action") || "";
  const shopName = searchParams.get("name") || shopId;
  const paramPhone = searchParams.get("phone") || "";

  const [shopPhone, setShopPhone] = useState(paramPhone);
  const [statusMsg, setStatusMsg] = useState("Ready for Admin Verification");
  const [lastDecision, setLastDecision] = useState<"APPROVED" | "DENIED" | "BLACKLISTED" | "">("");
  const [processing, setProcessing] = useState(false);

  function buildShopkeeperWALink(decision: "APPROVED" | "DENIED" | "BLACKLISTED", phoneToUse: string) {
    const waNum = formatIndianWA(phoneToUse);
    if (!waNum) return "";
    let msg = "";
    if (decision === "APPROVED") {
      msg =
        `*Congratulations ${shopName}!*\n` +
        `Aapki dukan (ID: *${shopId}*) *CraveCarts* par *APPROVE* ho gayi hai aur ab live hai: https://cravecarts.vercel.app\n\n` +
        `Note: CraveCarts Terms & Conditions ke mutabik cigarette, tobacco, ya koi bhi illegal item bechna ya Delivery Boy se mangwana sakht mana hai.`;
    } else if (decision === "BLACKLISTED") {
      msg =
        `*BLACKLIST NOTICE - CraveCarts*\n` +
        `Shop: *${shopName}* (ID: *${shopId}*)\n` +
        `CraveCarts ke Terms & Conditions ka ulanghan (restricted/illegal item ya delivery misuse) karne ke karan aapki dukan ko website se *permanently BLACKLIST* kar diya gaya hai. CraveCarts ya team kisi bhi gair-kanooni gatividhi ki zimmedari nahi leti.`;
    } else {
      msg =
        `*Verification Update - CraveCarts*\n` +
        `Namaste *${shopName}* (ID: *${shopId}*), abhi aapka shop registration *DENIED (Reject)* kiya gaya hai. Kripya sahi details aur Terms & Conditions ke saath dobara apply karein.`;
    }
    return `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
  }

  async function applyDecision(decision: "APPROVED" | "DENIED" | "BLACKLISTED", autoOpenWA = false) {
    if (!shopId) return;
    setProcessing(true);
    let resolvedPhone = shopPhone;
    try {
      const res = await fetch(
        `${SCRIPT_URL}?action=setShopStatus&shopId=${encodeURIComponent(shopId)}&status=${decision}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (data?.phone) {
        resolvedPhone = String(data.phone);
        setShopPhone(resolvedPhone);
      }
    } catch {}

    setLastDecision(decision);
    setProcessing(false);

    if (decision === "APPROVED") {
      playOrderSound("delivered");
      setStatusMsg(`APPROVED: ${shopName} (${shopId}) ab live hai!`);
    } else if (decision === "BLACKLISTED") {
      playOrderSound("cancelled");
      setStatusMsg(`BLACKLISTED: ${shopName} (${shopId}) ko permanently block kar diya gaya hai.`);
    } else {
      playOrderSound("cancelled");
      setStatusMsg(`DENIED: ${shopName} (${shopId}) ka request reject kar diya gaya hai.`);
    }

    const waUrl = buildShopkeeperWALink(decision, resolvedPhone);
    if (autoOpenWA && waUrl && typeof window !== "undefined") {
      window.open(waUrl, "_blank");
    }
  }

  useEffect(() => {
    if (shopId && (action === "APPROVED" || action === "DENIED" || action === "BLACKLISTED")) {
      applyDecision(action, true);
    }
  }, [shopId, action]);

  const notifyUrl = lastDecision ? buildShopkeeperWALink(lastDecision, shopPhone) : "";

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-10">
      <div className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <h1 className="text-xl font-bold text-white">CraveCarts Admin Verification &amp; Blacklist</h1>
        {shopId ? (
          <>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <p className="text-xs text-slate-400">Shop Verification Control</p>
              <p className="text-lg font-bold text-emerald-400">{shopName}</p>
              <p className="text-xs text-slate-400">ID: {shopId} {shopPhone ? `| WhatsApp: ${shopPhone}` : ""}</p>
            </div>

            <p className="text-sm font-medium text-cyan-300">{processing ? "Updating Google Sheet..." : statusMsg}</p>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => applyDecision("APPROVED", true)}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 rounded-xl text-xs sm:text-sm"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => applyDecision("DENIED", true)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2.5 rounded-xl text-xs sm:text-sm"
              >
                Denied
              </button>
              <button
                type="button"
                onClick={() => applyDecision("BLACKLISTED", true)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs sm:text-sm"
              >
                Blacklist
              </button>
            </div>

            {notifyUrl && (
              <a
                href={notifyUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full text-center bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-3 rounded-xl text-sm"
              >
                Send Automatic WhatsApp Notification to Shopkeeper
              </a>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-400">
            WhatsApp par aane wale Shop Verification link par click karne par yahan se Accept, Denied, ya Blacklist kar sakte hain aur shopkeeper ko WhatsApp notification bhej sakte hain.
          </p>
        )}
        <div className="pt-2 flex justify-between text-sm">
          <Link href="/terms" className="text-cyan-400 hover:underline">Terms &amp; Conditions</Link>
          <Link href="/" className="text-emerald-400 hover:underline">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}


function AdminAuthWrapper({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [pass, setPass] = React.useState("");
  const [err, setErr] = React.useState("");

  React.useEffect(() => {
    try {
      if (sessionStorage.getItem("crave_admin_auth") === "true") setAuthorized(true);
    } catch {}
  }, []);

  if (authorized) return <>{children}</>;

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const expectedPass = localStorage.getItem("crave_admin_password") || "CraveAdmin@2026";
          if (email.trim().toLowerCase() === "support.cravecarts@gmail.com" && pass === expectedPass) {
            sessionStorage.setItem("crave_admin_auth", "true");
            setAuthorized(true);
          } else {
            setErr("Access Denied: Invalid Admin Email or Password.");
          }
        }}
        className="w-full max-w-sm rounded-2xl border border-cyan-500/40 bg-slate-900 p-6 text-white space-y-3.5 shadow-2xl"
      >
        <h2 className="text-base font-extrabold text-cyan-400">?? Admin Portal Authentication</h2>
        <p className="text-xs text-slate-400">Only authorized CraveCarts admin can access this portal.</p>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Admin Email"
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <input
          type="password"
          required
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          placeholder="Admin Password"
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        {err && <p className="text-xs text-rose-400 font-semibold">{err}</p>}
        <button type="submit" className="w-full rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs py-2.5">
          Unlock Admin Portal
        </button>
      </form>
    </div>
  );
}

function RawAdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B132B] text-white p-8 text-center">Loading Admin Panel...</div>}>
      <AdminApprovalContent />
    </Suspense>
  );
}
export default function ProtectedAdminPage() { return <AdminAuthWrapper><RawAdminPage /></AdminAuthWrapper>; }


