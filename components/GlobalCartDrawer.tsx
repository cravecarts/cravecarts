"use client";
import { INITIAL_SHOPS } from "@/lib/mockStore";
import { fetchSheetApprovedShops } from "@/lib/liveShops";
import React, { useState, useEffect, useRef } from "react";
import { ShoppingBag, X, Plus, Minus, Trash2, Send, GripVertical } from "lucide-react";

export interface GlobalCartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  shop_id: string;
  shop_name: string;
}

export function readGlobalCart(): GlobalCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem("cravecarts_global_cart") || "[]");
    if (Array.isArray(raw)) return raw;
  } catch {}
  return [];
}

export function writeGlobalCart(items: GlobalCartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("cravecarts_global_cart", JSON.stringify(items));
  window.dispatchEvent(new Event("cravecarts-cart-updated"));
}

export default function GlobalCartDrawer() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<GlobalCartItem[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [paymentMode, setPaymentMode] = useState<"UPI" | "COD">("UPI");
  const [orderFor, setOrderFor] = useState<"SELF" | "LOVED_ONES">("SELF");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [upiMethod, setUpiMethod] = useState<"ID" | "QR">("ID");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const demoUpiId = "demo-shop@upi";

  // Draggable floating pill coordinates (default bottom-left above mobile bar)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const offsetRef = useRef({ dx: 0, dy: 0 });
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const sync = () => {
    setItems(readGlobalCart());
  };

  useEffect(() => {
    sync();
    try {
      const savedPos = JSON.parse(localStorage.getItem("cravecarts_cart_pos") || "null");
      if (savedPos && typeof savedPos.x === "number" && typeof savedPos.y === "number") {
        const maxX = Math.max(8, window.innerWidth - 150);
        const maxY = Math.max(8, window.innerHeight - 56);
        setPos({
          x: Math.min(Math.max(8, savedPos.x), maxX),
          y: Math.min(Math.max(8, savedPos.y), maxY),
        });
      } else {
        setPos({ x: 16, y: Math.max(80, window.innerHeight - 76) });
      }
    } catch {
      setPos({ x: 16, y: Math.max(80, window.innerHeight - 76) });
    }

    try {
      const saved = JSON.parse(localStorage.getItem("cravecarts_customer_profile") || "null");
      if (saved) {
        if (saved.customerName) setName(saved.customerName);
        if (saved.customerPhone) setPhone(saved.customerPhone);
        if (saved.address) setAddress(saved.address);
        if (saved.landmark) setLandmark(saved.landmark);
      }
    } catch {}

    const handleOpenCart = () => setOpen(true);
    window.addEventListener("cravecarts-cart-updated", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("cravecarts-open-cart", handleOpenCart);
    const t = setInterval(sync, 1500);
    return () => {
      window.removeEventListener("cravecarts-cart-updated", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("cravecarts-open-cart", handleOpenCart);
      clearInterval(t);
    };
  }, []);

  const clampPos = (x: number, y: number) => {
    const w = btnRef.current?.offsetWidth || 145;
    const h = btnRef.current?.offsetHeight || 46;
    const maxX = Math.max(8, window.innerWidth - w - 8);
    const maxY = Math.max(8, window.innerHeight - h - 8);
    return {
      x: Math.min(Math.max(8, x), maxX),
      y: Math.min(Math.max(8, y), maxY),
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!pos) return;
    draggingRef.current = true;
    movedRef.current = false;
    offsetRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const next = clampPos(e.clientX - offsetRef.current.dx, e.clientY - offsetRef.current.dy);
    if (pos && (Math.abs(next.x - pos.x) > 4 || Math.abs(next.y - pos.y) > 4)) {
      movedRef.current = true;
    }
    setPos(next);
  };

  const onPointerUp = async (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    if (pos) {
      try {
        localStorage.setItem("cravecarts_cart_pos", JSON.stringify(pos));
      } catch {}
    }
    if (!movedRef.current) {
      setOpen(true);
    }
  };

  const totalQty = items.reduce((s, it) => s + Number(it.qty || 1), 0);
  const itemTotal = items.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0);

  const updateQty = async (id: string, shopId: string, delta: number) => {
    const next = items
      .map((it) =>
        it.id === id && it.shop_id === shopId ? { ...it, qty: it.qty + delta } : it
      )
      .filter((it) => it.qty > 0);
    setItems(next);
    writeGlobalCart(next);
  };

  const clearCart = async () => {
    setItems([]);
    writeGlobalCart([]);
  };

  const handleUnifiedCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const istHour = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        hour12: false,
      }).format(new Date())
    );
    if (istHour >= 23 || istHour < 7) {
      setErrorMsg("Delivery is closed after 11:00 PM. Orders resume at 7:00 AM.");
      return;
    }

    if (items.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg("Please fill Name, Phone Number, and Full Address.");
      return;
    }
    if (orderFor === "LOVED_ONES" && !recipientPhone.trim()) {
      setErrorMsg("Please enter Loved One's phone number for delivery.");
      return;
    }

    try {
      localStorage.setItem(
        "cravecarts_customer_profile",
        JSON.stringify({
          customerName: name,
          customerPhone: phone,
          address,
          landmark,
          pinCode: "822116",
        })
      );
    } catch {}

    const lines = items.map(
      (it, idx) =>
        `${idx + 1}. ${it.name} (${it.shop_name}) x${it.qty} = ₹${it.price * it.qty}`
    );

    const msg = [
      "🛒 *NEW MULTI-ITEM ORDER - CRAVECARTS*",
      "--------------------------------",
      ...lines,
      "--------------------------------",
      `*Order For:* ${orderFor === "LOVED_ONES" ? "Loved Ones (" + (recipientName.trim() || "Recipient") + " - " + recipientPhone.trim() + ")" : "Self"}\n*Items Total:* ₹${itemTotal}`,
      `*Customer:* ${name}`,
      `*Phone:* ${phone}`,
      `*Address:* ${address}${landmark ? " (Landmark: " + landmark + ")" : ""}`,
      "*Pin Code:* 822116 (Japla)",
    ].join("\n");

    const orderId = "CC-" + Date.now().toString().slice(-6);
    try {
      const existingOrders = JSON.parse(localStorage.getItem("cravecarts_orders") || "[]");
      const newOrder = {
        orderFor,
        id: orderId,
        createdAt: new Date().toISOString(),
        status: "Order Placed",
        paymentMode,
        total: itemTotal,
        items,
        customer: { name, phone, address, landmark, pinCode: "822116" },
        recipient: orderFor === "LOVED_ONES" ? { name: recipientName.trim(), phone: recipientPhone.trim() } : null,
      };
      localStorage.setItem(
        "cravecarts_orders",
        JSON.stringify([newOrder, ...(Array.isArray(existingOrders) ? existingOrders : [])])
      );
      localStorage.setItem("cravecarts_last_order_id", orderId);
    } catch {}

        let shopWaRaw = "";
    const targetShopId = String(items[0]?.shop_id || "").trim();
    const targetShopName = String(items[0]?.shop_name || "").trim().toLowerCase();
    try {
      const localShops = JSON.parse(localStorage.getItem("crave_custom_shops") || "[]");
      const allShops: any[] = [
        ...(Array.isArray(localShops) ? localShops : []),
        ...(Array.isArray(INITIAL_SHOPS) ? INITIAL_SHOPS : []),
      ];
      try {
        const sheetShops = await fetchSheetApprovedShops();
        if (Array.isArray(sheetShops)) allShops.push(...sheetShops);
      } catch {}
      const matched = allShops.find(
        (s: any) =>
          (targetShopId && String(s.id || "").trim() === targetShopId) ||
          (targetShopName && String(s.name || "").trim().toLowerCase() === targetShopName)
      );
      shopWaRaw = String(matched?.whatsapp || matched?.phone || "");
    } catch {}

    const digits = shopWaRaw.replace(/\D/g, "");
    const tenDigit = digits.length >= 10 ? digits.slice(-10) : "";
    const targetWa = tenDigit ? "91" + tenDigit : "919999999999";

    const cleanLines = items.map(
      (it, idx) => `${idx + 1}. ${it.name} (${it.shop_name}) x${it.qty} = Rs.${it.price * it.qty}`
    );

    const fullMsg = [
      "*NEW ORDER - CRAVECARTS*",
      `*Order ID:* ${orderId}`,
      `*Shop:* ${items[0]?.shop_name || "CraveCarts Partner"}`,
      "------------------------",
      ...cleanLines,
      "------------------------",
      `*Total Bill:* Rs.${itemTotal}`,
      `*Order For:* ${orderFor === "LOVED_ONES" ? "Loved Ones (" + (recipientName.trim() || "Recipient") + " - " + recipientPhone.trim() + ")" : "Self"}`,
      `*Customer:* ${name}`,
      `*Phone:* ${phone}`,
      `*Address:* ${address}${landmark ? " (Landmark: " + landmark + ")" : ""}`,
      "*Pin Code:* 822116 (Japla)",
      `*Payment Mode:* ${paymentMode === "UPI" ? "UPI (" + upiMethod + ")" : "Cash on Delivery"}`,
      `*Track Order:* https://cravecarts.vercel.app/track/${orderId}`,
    ].join("\n");

    const waUrl = `https://wa.me/${targetWa}?text=${encodeURIComponent(fullMsg)}`;
    clearCart();
    setOpen(false);
    window.location.href = waUrl;
  };

  return (
    <>
      {/* Slide-over Multi-Item Cart & Unified Checkout Drawer */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[90] flex justify-end bg-black/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-950 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="text-cyan-400" size={20} />
                <h2 className="text-lg font-extrabold">Your Cart ({totalQty})</h2>
              </div>
              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/40 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-900/50"
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Cart"
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-500/50 bg-rose-950/80 px-3 py-1.5 text-xs font-extrabold text-rose-200 hover:bg-rose-600 hover:text-white transition-colors"
                >
                  <X size={16} />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
                  <p className="text-base font-bold text-slate-200">Your cart is empty</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Open any shop and add multiple items—they will all collect here for single checkout.
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="mt-4 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 transition-colors"
                  >
                    ✕ Close & Browse Shops
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {items.map((it) => (
                      <div
                        key={`${it.shop_id}-${it.id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-white">{it.name}</p>
                          <p className="truncate text-[11px] text-cyan-300">{it.shop_name}</p>
                          <p className="mt-0.5 text-xs font-semibold text-slate-300">
                            ₹{it.price} × {it.qty} = ₹{it.price * it.qty}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1">
                          <button
                            type="button"
                            onClick={() => updateQty(it.id, it.shop_id, -1)}
                            className="p-0.5 text-slate-300 hover:text-white"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="min-w-[18px] text-center text-xs font-extrabold">
                            {it.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(it.id, it.shop_id, 1)}
                            className="p-0.5 text-cyan-400 hover:text-cyan-300"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5 text-sm">
                    <div className="flex items-center justify-between font-bold text-white">
                      <span>Items Subtotal ({totalQty} items)</span>
                      <span className="text-emerald-300">₹{itemTotal}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      All selected items from one or multiple shops will be ordered together in one checkout.
                    </p>
                  </div>

                  <form onSubmit={handleUnifiedCheckout} className="space-y-3">
                    <h3 className="text-sm font-extrabold text-cyan-300">
                      Delivery Details (Single Checkout)
                    </h3>
                    {errorMsg && (
                      <div className="rounded-xl border border-rose-500/50 bg-rose-950/70 px-3 py-2 text-xs font-semibold text-rose-200">
                        {errorMsg}
                      </div>
                    )}
                    <input
                      type="text"
                      placeholder="Your Full Name *"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="Mobile / WhatsApp Number *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Full Delivery Address (Mohalla / Ward / Chowk) *"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Nearby Landmark (Optional)"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                    />

                    <div className="rounded-xl border border-slate-800 bg-slate-900/95 p-3 space-y-2.5">
                      <p className="text-xs font-extrabold text-cyan-300">Order For</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setOrderFor("SELF")}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            orderFor === "SELF"
                              ? "border-cyan-400 bg-cyan-950/70 text-cyan-200"
                              : "border-slate-700 bg-slate-950 text-slate-400"
                          }`}
                        >
                          🙋 For Myself
                        </button>
                        <button
                          type="button"
                          onClick={() => setOrderFor("LOVED_ONES")}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            orderFor === "LOVED_ONES"
                              ? "border-pink-400 bg-pink-950/60 text-pink-200"
                              : "border-slate-700 bg-slate-950 text-slate-400"
                          }`}
                        >
                          💝 For Loved Ones
                        </button>
                      </div>

                      {orderFor === "LOVED_ONES" && (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            placeholder="Loved One's Name (Optional)"
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-pink-400 focus:outline-none"
                          />
                          <input
                            type="tel"
                            placeholder="Loved One's Phone Number *"
                            value={recipientPhone}
                            onChange={(e) => setRecipientPhone(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-pink-400 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-900/95 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-extrabold text-cyan-300">Payment Method (Demo)</p>
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                          Demo Mode
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMode("UPI")}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            paymentMode === "UPI"
                              ? "border-cyan-400 bg-cyan-950/70 text-cyan-200"
                              : "border-slate-700 bg-slate-950 text-slate-400"
                          }`}
                        >
                          📱 Demo UPI
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMode("COD")}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            paymentMode === "COD"
                              ? "border-emerald-400 bg-emerald-950/70 text-emerald-200"
                              : "border-slate-700 bg-slate-950 text-slate-400"
                          }`}
                        >
                          💵 Cash on Delivery
                        </button>
                      </div>

                      {paymentMode === "UPI" && (
                        <div className="rounded-lg border border-cyan-500/30 bg-slate-950 p-3 space-y-2.5">
                          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-900 p-1">
                            <button
                              type="button"
                              onClick={() => setUpiMethod("ID")}
                              className={`rounded-md py-1.5 text-xs font-bold transition-colors ${
                                upiMethod === "ID"
                                  ? "bg-cyan-500 text-slate-950"
                                  : "text-slate-300 hover:text-white"
                              }`}
                            >
                              UPI ID
                            </button>
                            <button
                              type="button"
                              onClick={() => setUpiMethod("QR")}
                              className={`rounded-md py-1.5 text-xs font-bold transition-colors ${
                                upiMethod === "QR"
                                  ? "bg-cyan-500 text-slate-950"
                                  : "text-slate-300 hover:text-white"
                              }`}
                            >
                              QR Code
                            </button>
                          </div>

                          {upiMethod === "ID" ? (
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs">
                              <span className="truncate font-mono text-cyan-300">{demoUpiId}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(demoUpiId);
                                  setCopiedUpi(true);
                                  setTimeout(() => setCopiedUpi(false), 2000);
                                }}
                                className="rounded bg-cyan-500 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
                              >
                                {copiedUpi ? "Copied!" : "Copy ID"}
                              </button>
                            </div>
                          ) : (
                            <div className="text-center">
                              <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                                  `upi://pay?pa=${demoUpiId}&pn=CraveCarts%20Demo&am=${itemTotal}&cu=INR`
                                )}`}
                                alt="Demo UPI QR Code"
                                className="mx-auto h-32 w-32 rounded-lg bg-white p-1.5"
                              />
                            </div>
                          )}

                          <p className="text-[11px] text-slate-400">
                            Demo preview only. Real shopkeeper UPI ID will be added when onboarding each shop.
                          </p>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg hover:bg-emerald-400 transition-colors"
                    >
                      <Send size={16} />
                      Checkout All {totalQty} Items (₹{itemTotal})
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
