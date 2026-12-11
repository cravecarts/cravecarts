"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

function AdminApprovalContent() {
  const searchParams = useSearchParams();
  const shopId = searchParams.get("shopId") || "";
  const action = searchParams.get("action") || "";
  const shopName = searchParams.get("name") || shopId;
  const [statusMsg, setStatusMsg] = useState("Ready for Admin Verification");
  const [processing, setProcessing] = useState(false);

  async function applyDecision(decision: "APPROVED" | "DENIED") {
    if (!shopId) return;
    setProcessing(true);
    try {
      await fetch(`${SCRIPT_URL}?action=setShopStatus&shopId=${encodeURIComponent(shopId)}&status=${decision}`, {
        cache: "no-store",
      });
      setStatusMsg(
        decision === "APPROVED"
          ? `APPROVED: ${shopName} (${shopId}) ab CraveCarts par live hai!`
          : `DENIED: ${shopName} (${shopId}) ko reject kar diya gaya hai.`
      );
    } catch {
      setStatusMsg("Request sent to Google Sheet.");
    }
    setProcessing(false);
  }

  useEffect(() => {
    if (shopId && (action === "APPROVED" || action === "DENIED")) {
      applyDecision(action);
    }
  }, [shopId, action]);

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-10">
      <div className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <h1 className="text-xl font-bold text-white">CraveCarts Admin Verification</h1>
        {shopId ? (
          <>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Shop Verification Request</p>
              <p className="text-lg font-bold text-emerald-400 mt-0.5">{shopName}</p>
              <p className="text-xs text-slate-500">ID: {shopId}</p>
            </div>
            <p className="text-sm font-medium text-cyan-300">{processing ? "Updating Google Sheet..." : statusMsg}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => applyDecision("APPROVED")}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 rounded-xl text-sm"
              >
                Accept & Publish
              </button>
              <button
                type="button"
                onClick={() => applyDecision("DENIED")}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Denied / Reject
              </button>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-400">
            WhatsApp par aane wale Shop Verification link par click karne par yahan se 1-tap Accept ya Denied ho jayega.
          </p>
        )}
        <div className="pt-2">
          <Link href="/" className="text-sm text-emerald-400 hover:underline">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminControlPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B132B] text-white p-8 text-center">Loading Admin Panel...</div>}>
      <AdminApprovalContent />
    </Suspense>
  );
}