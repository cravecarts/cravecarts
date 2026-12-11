"use client";
import React, { useState } from "react";
import Link from "next/link";
import { getAutoItemImage } from "@/lib/itemImages";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";
const ADMIN_WA = "917209008225";

export default function PartnerWithUsPage() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Hotels & Food");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [shopImage, setShopImage] = useState("");
  const [menuText, setMenuText] = useState("Paneer Butter Masala - 140\nVeg Biryani - 110\nSpecial Thali - 120");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) return;
    setSubmitting(true);

    const shopId = "SHOP-" + Math.floor(1000 + Math.random() * 9000);
    const items = menuText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split("-");
        const itemName = (parts[0] || "Special Item").trim();
        const price = Number(String(parts[1] || "50").replace(/[^0-9]/g, "")) || 50;
        return {
          id: shopId + "-ITEM-" + (idx + 1),
          name: itemName,
          price,
          image: getAutoItemImage(itemName, category),
        };
      });

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "registerShop",
          shopId,
          name: name.trim(),
          category,
          address: address.trim(),
          phone: phone.trim(),
          image: shopImage.trim() || getAutoItemImage(name, category),
          items,
        }),
      });
    } catch {}

    setSubmittedId(shopId);
    setSubmitting(false);

    const origin = typeof window !== "undefined" ? window.location.origin : "https://cravecarts.vercel.app";
    const approveLink = `${origin}/admin-control?shopId=${shopId}&action=APPROVED&name=${encodeURIComponent(name.trim())}`;
    const denyLink = `${origin}/admin-control?shopId=${shopId}&action=DENIED&name=${encodeURIComponent(name.trim())}`;

    const waMsg = encodeURIComponent(
      `*New Shop Verification Request - CraveCarts*\n` +
      `*Shop ID:* ${shopId}\n` +
      `*Shop Name:* ${name.trim()}\n` +
      `*Category:* ${category}\n` +
      `*Address:* ${address.trim()}\n` +
      `*Owner WhatsApp:* ${phone.trim()}\n` +
      `*Items:* ${items.map((i) => `${i.name} (Rs.${i.price})`).join(", ")}\n\n` +
      `*ACCEPT (Approve Shop):*\n${approveLink}\n\n` +
      `*DENIED (Reject Shop):*\n${denyLink}`
    );
    window.open(`https://wa.me/${ADMIN_WA}?text=${waMsg}`, "_blank");
  }

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Apni Dukan CraveCarts Par Jodein</h1>
          <p className="text-sm text-slate-400 mt-1">
            Japla / Hussainabad ke dukaandar khud apni shop aur menu register kar sakte hain. Admin verification ke baad shop live ho jayegi.
          </p>
        </div>

        {submittedId ? (
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-emerald-400">Verification Request Sent ({submittedId})</h2>
            <p className="text-sm text-slate-300">
              Aapki dukan ki details save ho gayi hain aur Admin ke WhatsApp par Accept / Denied verification link bhej diya gaya hai.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSubmittedId("")}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
              >
                Register Another Shop
              </button>
              <Link href="/" className="bg-emerald-500 text-slate-950 text-xs font-semibold px-4 py-2.5 rounded-xl">
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Shop / Hotel Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jaise: Hotel Aakashdeep"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                >
                  <option>Hotels & Food</option>
                  <option>Sweets</option>
                  <option>Kirana & Ration</option>
                  <option>Paan & Cold Drinks</option>
                  <option>Medical</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Shop WhatsApp Number *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Shop Address (Japla) *</label>
              <input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jaise: JP Chowk, Station Road, Japla"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Shop Photo Link (Optional - khali chhodne par auto photo lagegi)</label>
              <input
                value={shopImage}
                onChange={(e) => setShopImage(e.target.value)}
                placeholder="https://..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Menu Items & Price (Har line me: Item Name - Price) *</label>
              <textarea
                required
                rows={4}
                value={menuText}
                onChange={(e) => setMenuText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <p className="text-[11px] text-slate-500 mt-1">Har dish/item ki photo uske naam ke hisaab se code apne-aap laga dega.</p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 rounded-xl text-sm transition"
            >
              {submitting ? "Sending..." : "Submit & Send WhatsApp Verification"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-slate-400 hover:text-white">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}