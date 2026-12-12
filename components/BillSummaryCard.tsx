"use client";
import React, { useEffect, useState } from "react";

interface BillSummaryCardProps {
  itemTotal: number;
  deliveryFee?: number;
  platformFee?: number;
  onTotalChange?: (grandTotal: number, tip: number) => void;
  isFirstFiveOrders?: boolean;
}

export default function BillSummaryCard({
  itemTotal,
  deliveryFee = 20,
  platformFee = 5,
  onTotalChange,
  isFirstFiveOrders = false,
}: BillSummaryCardProps) {
  const [tip, setTip] = useState<number>(0);
  const [customMode, setCustomMode] = useState(false);
  const [customInput, setCustomInput] = useState("");

  const safeN = (val: any) => { const n = Number(val); return Number.isFinite(n) ? n : 0; };
const safeItemTotal = Math.max(0, safeN(itemTotal));
const safePlatformFee = safeItemTotal > 0 ? safeN(platformFee) : 0;
const safeDeliveryFee = safeN(deliveryFee);
  const mrpTotal = Math.round(safeItemTotal * 1.2);
  const savedAmount = Math.max(0, mrpTotal - safeItemTotal);
  const isFreeDelivery = isFirstFiveOrders || safeItemTotal > 199;
  const effectiveDeliveryFee = safeItemTotal > 0 ? (isFreeDelivery ? 0 : safeDeliveryFee) : 0;
  const remainingForFreeDelivery = Math.max(0, 200 - safeItemTotal);
  const grandTotal = Math.max(0, safeItemTotal + effectiveDeliveryFee + (safeItemTotal > 0 ? safePlatformFee : 0) + safeN(tip));

  useEffect(() => {
    try {
      localStorage.setItem(
        "crave_bill_summary",
        JSON.stringify({ itemTotal: safeItemTotal, deliveryFee, platformFee, tip, grandTotal })
      );
    } catch {}
    if (onTotalChange) onTotalChange(grandTotal, tip);
  }, [safeItemTotal, deliveryFee, platformFee, tip, grandTotal, onTotalChange]);

  function selectPresetTip(amount: number) {
    setCustomMode(false);
    setTip((prev) => (prev === amount ? 0 : amount));
  }

  return (
    <div className="my-3 space-y-3 text-slate-900">
      {/* Off-White Zomato-style Bill Summary Card */}
      <div className="rounded-2xl border border-stone-300/80 bg-[#F8F7F4] shadow-md overflow-hidden">
        <div className="p-4 space-y-2.5">
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Bill Summary
          </h3>

          {safeItemTotal > 0 && (
        <div className={`mb-3 rounded-xl px-3 py-2 text-xs font-semibold ${isFreeDelivery ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"}`}>
          {isFreeDelivery
            ? isFirstFiveOrders
            ? "🎁 Welcome Offer: Aapke pehle 5 orders par Delivery & Platform Fee bilkul FREE hai!"
            : "🎉 Badhai ho! ₹199 se zyada ke order par aapko FREE Delivery mil gayi hai."
            : `🚚 ₹${remainingForFreeDelivery} ka samaan aur daaliye aur FREE Delivery paiye!`}
        </div>
      )}
      {/* Item Total */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">Item total</span>
            <div className="flex items-center gap-1.5">
              {savedAmount > 0 && (
                <span className="text-slate-400 line-through">₹{mrpTotal}</span>
              )}
              <span className="font-bold text-slate-900">₹{safeItemTotal}</span>
            </div>
          </div>

          {/* Delivery Partner Fee */}
          <div className="flex items-start justify-between text-xs pt-0.5">
            <div>
              <span className="font-medium text-slate-700 border-b border-dashed border-slate-400 pb-0.5">
                Delivery partner fee
              </span>
              <p className="text-[10px] text-slate-500 mt-1">
                Goes to them for their time &amp; effort
              </p>
            </div>
            <span className="font-bold text-slate-900">
              {isFreeDelivery ? (
            <span className="font-bold text-emerald-600">
              <span className="mr-1.5 text-slate-400 line-through font-normal">₹{deliveryFee}</span>
              FREE
            </span>
          ) : (
            <>₹{effectiveDeliveryFee}</>
          )}
            </span>
          </div>

          {/* Platform Fee */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 border-b border-dashed border-slate-400 pb-0.5">
              Platform fee
            </span>
            <span className="font-bold text-slate-900">
              ₹{safeItemTotal > 0 ? platformFee : 0}
            </span>
          </div>

          {/* Delivery Tip if selected */}
          {tip > 0 && (
            <div className="flex items-center justify-between text-xs text-emerald-700">
              <span className="font-medium">Delivery partner tip ❤️</span>
              <span className="font-bold">₹{tip}</span>
            </div>
          )}

          <div className="border-t border-stone-300/80 my-2" />

          {/* Grand Total */}
          <div className="flex items-center justify-between text-sm font-black text-slate-950">
            <span>To pay</span>
            <span>₹{grandTotal}</span>
          </div>
        </div>

        {/* Bottom Savings Ribbon */}
        {savedAmount > 0 && (
          <div className="bg-blue-100/80 border-t border-blue-200 px-4 py-2 flex items-center justify-center gap-1.5 text-xs font-bold text-blue-700">
            <span>🥳</span>
            <span>You saved ₹{savedAmount} on this order</span>
          </div>
        )}
      </div>

      {/* Dual Thank-You Messages */}
      <div className="rounded-2xl border border-stone-300/80 bg-[#F8F7F4] p-4 shadow-sm space-y-2 text-center">
        <p className="text-xs font-semibold text-slate-700">🙏 Thank you for ordering with our partner shop! Visit again soon.</p>
        <p className="text-xs font-bold text-cyan-700">💙 CraveCarts - Japla & Hussainabad (822116). Order again & get ₹199 free delivery!</p>
      </div>

      {/* Gratitude Corner: Tip your delivery partner */}
      <div className="rounded-2xl border border-stone-300/80 bg-[#F8F7F4] p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">
              GRATITUDE CORNER
            </p>
            <h4 className="text-xs font-extrabold text-slate-900">
              Tip your delivery partner
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
              They&apos;ll get notified instantly. 100% tip goes to the rider after delivery.
            </p>
          </div>
          <span className="text-2xl shrink-0">🛵</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[5, 10, 15, 20].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => selectPresetTip(amt)}
              className={`rounded-xl py-2 text-xs font-extrabold border transition ${
                !customMode && tip === amt
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-white text-slate-800 border-stone-300 hover:border-slate-400"
              }`}
            >
              ₹{amt}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setCustomMode((prev) => !prev);
              setTip(0);
            }}
            className={`rounded-xl py-2 text-xs font-extrabold border transition ${
              customMode
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-800 border-stone-300 hover:border-slate-400"
            }`}
          >
            Other
          </button>
        </div>

        {customMode && (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                setTip(Math.max(0, Number(e.target.value) || 0));
              }}
              placeholder="Enter tip amount (₹)"
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}
