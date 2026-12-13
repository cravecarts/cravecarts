"use client";
import { CATEGORY_ITEM_SUGGESTIONS } from "@/lib/catalogSuggestions";
import { upsertShopRealtime } from "@/lib/realtimeSync";
import React, { useState } from "react";
import Link from "next/link";
import { getAutoItemImage } from "@/lib/itemImages";
import { findRestrictedWord } from "@/lib/restrictedFilter";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";
const ADMIN_WA = "917209008225";

export default function PartnerWithUsPage() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Hotels & Food");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [shopImage, setShopImage] = useState("");
  const [menuText, setMenuText] = useState("Paneer Butter Masala - 140\nVeg Biryani - 110\nSpecial Thali - 120");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [blockedAlert, setBlockedAlert] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState("");

  function validateCleanInput(text: string) {
    const found = findRestrictedWord(text);
    if (found) {
      setBlockedAlert(`RESTRICTED ITEM DETECTED ("${found}"): Cigarette, tobacco, alcohol, ya illegal items CraveCarts par sakht mana hain. Kripya ise hatayein.`);
      return false;
    }
    setBlockedAlert("");
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) return;

    const fullPayloadText = `${name} ${category} ${address} ${menuText}`;
    if (!validateCleanInput(fullPayloadText)) return;

    if (!acceptedTerms) {
      setBlockedAlert("Kripya pehle CraveCarts ke Terms & Conditions ko accept karein.");
      return;
    }

    setSubmitting(true);
    const shopId = "SHOP-" + Math.floor(1000 + Math.random() * 9000);
    const cleanPhone = phone.replace(/[^0-9]/g, "");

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
          phone: cleanPhone,
          image: shopImage.trim() || getAutoItemImage(name, category),
          items,
        }),
      });
    } catch {}

    setSubmittedId(shopId);
    setSubmitting(false);

    const origin = typeof window !== "undefined" ? window.location.origin : "https://cravecarts.vercel.app";
    const baseQuery = `shopId=${shopId}&name=${encodeURIComponent(name.trim())}&phone=${encodeURIComponent(cleanPhone)}`;
    const approveLink = `${origin}/admin-control?${baseQuery}&action=APPROVED`;
    const denyLink = `${origin}/admin-control?${baseQuery}&action=DENIED`;
    const blacklistLink = `${origin}/admin-control?${baseQuery}&action=BLACKLISTED`;

    const waMsg = encodeURIComponent(
      `*New Shop Verification - CraveCarts*\n` +
      `*Shop ID:* ${shopId}\n` +
      `*Shop Name:* ${name.trim()}\n` +
      `*Category:* ${category}\n` +
      `*Address:* ${address.trim()}\n` +
      `*Shop WhatsApp:* ${cleanPhone}\n` +
      `*T&C Accepted:* YES (Zero Liability & No Tobacco/Illegal Items)\n` +
      `*Items:* ${items.map((i) => `${i.name} (Rs.${i.price})`).join(", ")}\n\n` +
      `*1. ACCEPT (Approve & Notify Shop):*\n${approveLink}\n\n` +
      `*2. DENIED (Reject & Notify Shop):*\n${denyLink}\n\n` +
      `*3. BLACKLIST (Policy Violation):*\n${blacklistLink}`
    );
    window.open(`https://wa.me/${ADMIN_WA}?text=${waMsg}`, "_blank");
  }

  return (
    <div className="min-h-screen bg-[#0B132B] text-white px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Apni Dukan CraveCarts Par Jodein</h1>
          <p className="text-sm text-slate-400 mt-1">
            Japla / Hussainabad ke dukaandar khud apni shop aur menu register kar sakte hain. Admin verification ke baad aapko WhatsApp par confirmation milega.
          </p>
        </div>

        {blockedAlert && (
          <div className="mb-4 bg-rose-950/70 border border-rose-500 text-rose-200 px-4 py-3 rounded-xl text-xs font-semibold">
            {blockedAlert}
          </div>
        )}

        {submittedId ? (
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-emerald-400">Verification Request Sent ({submittedId})</h2>
            <p className="text-sm text-slate-300">
              Aapki dukan ki details Admin ke paas bhej di gayi hain. Jaise hi Admin Accept karenge, aapke WhatsApp number ({phone}) par confirmation notification aa jayega.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setSubmittedId(""); setAcceptedTerms(false); }}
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
                onChange={(e) => { setName(e.target.value); validateCleanInput(e.target.value); }}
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
            <option>Vegetables & Fruits</option>
                  <option>Cold Drinks & Snacks</option>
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
                  placeholder="10-digit WhatsApp number"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Shop Address (Japla) *</label>
              <input
                required
                value={address}
                onChange={(e) => { setAddress(e.target.value); validateCleanInput(e.target.value); }}
                placeholder="Jaise: JP Chowk, Station Road, Japla"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Shop Photo Link (Optional)</label>
              <input
                value={shopImage}
                onChange={(e) => setShopImage(e.target.value)}
                placeholder="https://..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Menu Items &amp; Price (Har line me: Item Name - Price) *</label>
              <textarea
                required
                rows={4}
                value={menuText}
                onChange={(e) => { setMenuText(e.target.value); validateCleanInput(e.target.value); }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <p className="text-[11px] text-rose-400/90 mt-1">
                Note: Cigarette, bidi, tobacco, gutkha, alcohol, ya illegal saman dalne par form automatically block ho jayega.
              </p>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 leading-relaxed">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => { setAcceptedTerms(e.target.checked); if (e.target.checked) setBlockedAlert(""); }}
                  className="mt-1 accent-emerald-500 w-4 h-4"
                />
                <span>
                  Main CraveCarts ke{" "}
                  <Link href="/terms" target="_blank" className="text-cyan-400 underline font-semibold">
                    Terms &amp; Conditions
                  </Link>{" "}
                  se sehmat hoon. Main apni dukan par <strong>cigarette, tobacco, gutkha, alcohol, ya koi illegal padarth</strong> nahi bechunga aur na hi Delivery Boy se deliver karwaunga. Yadi main ya delivery boy koi bhi illegal padarth deliver karte hain, to CraveCarts humein <strong>permanently BLACKLIST</strong> karega aur <strong>CraveCarts ya team iski koi zimmedari nahi legi — jo bhi legal action hoga wo seedhe shopkeeper aur/ya delivery boy par hoga</strong>.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || Boolean(blockedAlert)}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold py-3 rounded-xl text-sm transition"
            >
              {submitting ? "Sending..." : "Accept Terms & Send Verification"}
            </button>
          </form>
        )}

        <div className="mt-6 flex justify-center gap-6 text-sm">
          <Link href="/terms" className="text-cyan-400 hover:underline">Read Full Terms &amp; Conditions</Link>
          <Link href="/" className="text-slate-400 hover:text-white">Back to Home</Link>
        </div>
      </div>
    
      {/* SHOPKEEPER SELF-SERVICE MENU / ITEM MANAGER */}
      <div className="max-w-3xl mx-auto my-6 rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 text-white space-y-3">
        <h2 className="text-base font-extrabold text-cyan-400">??? Shopkeeper Item &amp; Price Manager</h2>
        <p className="text-xs text-slate-300">
          Apni shop ka naam dalein, category ke hisab se item ka naam select karein aur apna price (?) set karke khud se item add ya remove karein.
        </p>
        <ShopkeeperMenuManager />
      </div>

    </div>
  );
}

function ShopkeeperMenuManager() {
  const [shopQuery, setShopQuery] = React.useState("");
  const [cat, setCat] = React.useState("Hotels & Food");
  const [iName, setIName] = React.useState("");
  const [iPrice, setIPrice] = React.useState("");
  const [shops, setShops] = React.useState<any[]>([]);
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("crave_custom_shops") || "[]");
      if (Array.isArray(saved)) setShops(saved);
    } catch {}
  }, []);

  const matchedShop = shops.find(
    (s) => shopQuery.trim() && String(s.name || "").toLowerCase().includes(shopQuery.trim().toLowerCase())
  );

  function addItemToShop() {
    if (!matchedShop || !iName.trim() || !(Number(iPrice) > 0)) return;
    const updated = shops.map((s) =>
      s.id === matchedShop.id
        ? { ...s, items: [...(Array.isArray(s.items) ? s.items : []), { name: iName.trim(), price: Number(iPrice) }] }
        : s
    );
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));
    setIName("");
    setIPrice("");
    setMsg("Item added to your shop!");
    setTimeout(() => setMsg(""), 3000);
  }

  function removeItemFromShop(idx: number) {
    if (!matchedShop) return;
    const updated = shops.map((s) =>
      s.id === matchedShop.id
        ? { ...s, items: (Array.isArray(s.items) ? s.items : []).filter((_: any, i: number) => i !== idx) }
        : s
    );
    setShops(updated);
    localStorage.setItem("crave_custom_shops", JSON.stringify(updated));
    setMsg("Item removed!");
    setTimeout(() => setMsg(""), 2500);
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={shopQuery}
          onChange={(e) => setShopQuery(e.target.value)}
          placeholder="Apni Registered Shop ka Naam likhein..."
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
        />
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
        >
          {Object.keys(CATEGORY_ITEM_SUGGESTIONS).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {!matchedShop ? (
        <p className="text-[11px] text-slate-400">
          {shops.length === 0
            ? "Pehle upar form se apni shop register karein, phir yahan se items add/remove kar sakenge."
            : "Apni shop ka naam type karein taaki aapke items khul sakein."}
        </p>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <p className="font-bold text-emerald-300">? Active Shop: {matchedShop.name}</p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              list="partner-cat-suggestions"
              value={iName}
              onChange={(e) => setIName(e.target.value)}
              placeholder="Item ka naam likhein ya chunein..."
              className="flex-1 min-w-[180px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
            />
            <datalist id="partner-cat-suggestions">
              {(CATEGORY_ITEM_SUGGESTIONS[cat] || []).map((sug: string) => (
                <option key={sug} value={sug} />
              ))}
            </datalist>
            <input
              type="number"
              min={1}
              value={iPrice}
              onChange={(e) => setIPrice(e.target.value)}
              placeholder="Price ?"
              className="w-24 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
            />
            <button
              type="button"
              onClick={addItemToShop}
              className="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 font-extrabold text-slate-950"
            >
              + Add Item
            </button>
          </div>

          {msg && <p className="text-emerald-400 font-bold">{msg}</p>}

          <div className="flex flex-wrap gap-2 pt-1">
            {(matchedShop.items || []).map((it: any, idx: number) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-200"
              >
                {it.name} � ?{it.price}
                <button
                  type="button"
                  onClick={() => removeItemFromShop(idx)}
                  className="text-rose-400 font-black"
                >
                  �
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
