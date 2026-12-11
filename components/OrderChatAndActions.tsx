"use client";

import React, { useState, useEffect } from "react";

interface ChatMsg {
  id: string;
  sender: "Customer" | "Delivery Boy";
  text: string;
  time: string;
}

interface Props {
  orderId: string;
  role: "Customer" | "Delivery Boy";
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
  orderId,
  role,
  targetPhone,
  targetLabel,
  orderSummaryText
}: Props) {
  const storageKey = `cravecarts_chat_${orderId || "general"}`;
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [tgStatus, setTgStatus] = useState("");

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
    const timer = setInterval(readMsgs, 1500);
    return () => clearInterval(timer);
  }, [storageKey]);

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    const next: ChatMsg[] = [
      ...messages,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: role,
        text: clean,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ];
    setMessages(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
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
    <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4 space-y-3 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-cyan-300">
            Order Chat & Quick Connect ({role})
          </h3>
          <p className="text-[11px] text-slate-400">
            {targetLabel ? `Contact: ${targetLabel}` : "Coordinate delivery instructions quickly"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {cleanPhone ? (
            <a
              href={`tel:${cleanPhone}`}
              className="rounded-xl bg-emerald-500/20 border border-emerald-400/50 px-3 py-1.5 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/30"
            >
              📞 Voice Call ({cleanPhone})
            </a>
          ) : (
            <span className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-[11px] text-slate-400">
              📞 Phone N/A
            </span>
          )}

          <button
            type="button"
            onClick={handleTelegramBotShare}
            className="rounded-xl bg-sky-500/20 border border-sky-400/50 px-3 py-1.5 text-xs font-extrabold text-sky-200 hover:bg-sky-500/30"
          >
            🤖 Telegram Bot Alert
          </button>
        </div>
      </div>

      {tgStatus && (
        <p className="text-[11px] text-sky-300 bg-sky-950/50 border border-sky-800/60 rounded-lg px-2.5 py-1.5">
          {tgStatus}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {QUICK_REPLIES[role].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-400"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="max-h-44 overflow-y-auto space-y-2 rounded-xl bg-slate-950 p-3 border border-slate-800/90">
        {messages.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-2">
            No messages yet. Use a quick note or type below to message.
          </p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-lg px-3 py-2 text-xs ${
                m.sender === role
                  ? "bg-cyan-950/60 border border-cyan-800/60 text-cyan-100 ml-6"
                  : "bg-slate-900 border border-slate-800 text-slate-200 mr-6"
              }`}
            >
              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                <span className="font-bold">{m.sender}</span>
                <span>{m.time}</span>
              </div>
              <p>{m.text}</p>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(draft);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message for delivery / customer..."
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400"
        >
          Send
        </button>
      </form>
    </div>
  );
}
