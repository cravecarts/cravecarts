"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface ChatMsg {
  id: string;
  sender: "Customer" | "Delivery Boy";
  text: string;
  time: string;
}

interface Props {
  orderId?: string;
  defaultRole?: "Customer" | "Delivery Boy";
  targetPhone?: string;
  targetLabel?: string;
  orderSummaryText?: string;
}

const QUICK_REPLIES: Record<"Customer" | "Delivery Boy", string[]> = {
  Customer: [
    "Please call on arrival.",
    "Leave at main gate / security.",
    "How many minutes away?"
  ],
  "Delivery Boy": [
    "Order picked up from shop in Japla.",
    "Reached near your location, please step out.",
    "Trying to reach you on call."
  ]
};

export default function OrderChatAndActions({
  orderId: orderIdProp,
  defaultRole = "Customer",
  targetPhone,
  targetLabel,
  orderSummaryText
}: Props) {
  const params = useParams<{ orderID?: string }>();
  const orderId = String(orderIdProp || params?.orderID || "TRACK");
  const storageKey = `cravecarts_chat_${orderId || "general"}`;
  const [isOpen, setIsOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<"Customer" | "Delivery Boy">(defaultRole);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [tgStatus, setTgStatus] = useState("");

  useEffect(() => {
    setActiveRole(defaultRole);
  }, [defaultRole]);

  useEffect(() => {
    const readMsgs = () => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setMessages(parsed);
        }
      } catch {}
    };
    readMsgs();
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === storageKey) readMsgs();
    };
    const onCustom = () => readMsgs();
    window.addEventListener("storage", onStorage);
    window.addEventListener("cravecarts_chat_updated", onCustom);
    const timer = setInterval(readMsgs, 1200);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("cravecarts_chat_updated", onCustom);
      clearInterval(timer);
    };
  }, [storageKey]);

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    const next: ChatMsg[] = [
      ...messages,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: activeRole,
        text: clean,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ];
    setMessages(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event("cravecarts_chat_updated"));
    } catch {}
    setDraft("");
  };

  const handleTelegramBotShare = async () => {
    const alertText =
      orderSummaryText ||
      `CraveCarts Japla (822116) Order #${orderId || "N/A"} - Delivery update & coordination.`;
    try {
      await navigator.clipboard?.writeText(alertText);
    } catch {}
    setTgStatus("Order alert copied for Telegram Bot. Opening Telegram...");
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(
      "https://cravecarts.vercel.app"
    )}&text=${encodeURIComponent(alertText)}`;
    window.open(tgUrl, "_blank", "noopener,noreferrer");
  };

  const cleanPhone = (targetPhone || "").replace(/[^0-9+]/g, "");

  return (
    <div className="my-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-extrabold text-cyan-300">
            2-Way Order Chat & Connect {orderId ? `(#${orderId})` : ""}
          </p>
          <p className="text-[11px] text-slate-400">
            {targetLabel ? `Contact: ${targetLabel}` : "Customer & Delivery Boy live chat"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 transition-colors"
          >
            💬 Open Chat Box ({messages.length})
          </button>

          {cleanPhone ? (
            <a
              href={`tel:${cleanPhone}`}
              className="rounded-xl bg-emerald-500/20 border border-emerald-400/50 px-3 py-2 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/30"
            >
              📞 Call ({cleanPhone})
            </a>
          ) : (
            <span className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-[11px] text-slate-400">
              📞 Phone N/A
            </span>
          )}

          <button
            type="button"
            onClick={handleTelegramBotShare}
            className="rounded-xl bg-sky-500/20 border border-sky-400/50 px-3 py-2 text-xs font-extrabold text-sky-200 hover:bg-sky-500/30"
          >
            🤖 Telegram Bot
          </button>
        </div>
      </div>

      {tgStatus && (
        <p className="mt-2 text-[11px] text-sky-300 bg-sky-950/50 border border-sky-800/60 rounded-lg px-2.5 py-1.5">
          {tgStatus}
        </p>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/98 backdrop-blur-md text-white">
          {/* Full-Screen Header */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-cyan-300">
                2-Way Live Chat {orderId ? `• Order #${orderId}` : ""}
              </h2>
              <p className="text-[11px] text-slate-400">
                {targetLabel ? `Connected with ${targetLabel}` : "Customer ↔ Delivery Boy Conversation"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="rounded-xl bg-emerald-500/20 border border-emerald-400/50 px-3 py-1.5 text-xs font-bold text-emerald-200"
                >
                  📞 Voice Call
                </a>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-slate-700"
              >
                ✕ Close
              </button>
            </div>
          </div>

          {/* 2-Way Role Switcher */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/60 px-4 py-2.5">
            <span className="text-xs font-bold text-slate-300">Send message as:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveRole("Customer")}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold border transition-colors ${
                  activeRole === "Customer"
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                🙋 Customer
              </button>
              <button
                type="button"
                onClick={() => setActiveRole("Delivery Boy")}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold border transition-colors ${
                  activeRole === "Delivery Boy"
                    ? "border-amber-400 bg-amber-500/20 text-amber-200"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                🛵 Delivery Boy
              </button>
            </div>
          </div>

          {/* Quick Replies */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-800/60 px-4 py-2.5 bg-slate-950">
            {QUICK_REPLIES[activeRole].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-400"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Full-Height Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center">
                <p className="text-xs sm:text-sm text-slate-400 max-w-sm">
                  Start 2-way conversation between Customer and Delivery Boy. Switch roles above to test replies.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const isCustomer = m.sender === "Customer";
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm ${
                      isCustomer
                        ? "ml-auto bg-cyan-500/20 border border-cyan-400/40 text-cyan-100"
                        : "mr-auto bg-amber-500/15 border border-amber-400/40 text-amber-100"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[10px] opacity-80 mb-1">
                      <span className="font-extrabold">
                        {isCustomer ? "🙋 Customer" : "🛵 Delivery Boy"}
                      </span>
                      <span>{m.time}</span>
                    </div>
                    <p className="break-words">{m.text}</p>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(draft);
            }}
            className="flex gap-2 border-t border-slate-800 bg-slate-900 p-3 sm:p-4"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Write message as ${activeRole}...`}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-cyan-500 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-cyan-400"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
