"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import GpsLocationPin from "@/components/GpsLocationPin";

interface SavedAddressItem {
  id: string;
  label: "Home" | "Work" | "Other";
  address: string;
  mapsUrl?: string;
}

interface CustomerProfile {
  name: string;
  phone: string;
  password: string;
  addresses: SavedAddressItem[];
}

export default function MyAccountPage() {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  const [addrLabel, setAddrLabel] = useState<"Home" | "Work" | "Other">("Home");
  const [newAddress, setNewAddress] = useState("");
  const [newMapsUrl, setNewMapsUrl] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("crave_customer_account");
      if (raw) {
        const parsed: CustomerProfile = JSON.parse(raw);
        if (parsed?.phone) setProfile(parsed);
      }
    } catch {}
  }, []);

  function persistProfile(updated: CustomerProfile) {
    setProfile(updated);
    try {
      localStorage.setItem("crave_customer_account", JSON.stringify(updated));
    } catch {}
  }

  function handleRegisterOrLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 10) {
      setAuthMsg("Kripya apna naam aur 10-digit mobile number darj karein.");
      return;
    }
    const existingAddresses = profile?.addresses || [];
    const newProfile: CustomerProfile = {
      name: name.trim(),
      phone: phone.trim(),
      password: password.trim(),
      addresses: existingAddresses,
    };
    persistProfile(newProfile);
    setAuthMsg("");
  }

  function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !newAddress.trim()) return;
    const item: SavedAddressItem = {
      id: Date.now().toString(),
      label: addrLabel,
      address: newAddress.trim(),
      mapsUrl: newMapsUrl || undefined,
    };
    const updated: CustomerProfile = {
      ...profile,
      addresses: [item, ...profile.addresses],
    };
    persistProfile(updated);
    // Also set as active delivery location
    try {
      localStorage.setItem(
        "crave_customer_location",
        JSON.stringify({
          address: item.address,
          zone: item.address.toLowerCase().includes("hussainabad") ? "Hussainabad" : "Japla",
          mapsUrl: item.mapsUrl,
        })
      );
    } catch {}
    setNewAddress("");
    setNewMapsUrl("");
  }

  function handleDeleteAddress(id: string) {
    if (!profile) return;
    persistProfile({
      ...profile,
      addresses: profile.addresses.filter((a) => a.id !== id),
    });
  }

  function handleLogout() {
    setProfile(null);
    try {
      localStorage.removeItem("crave_customer_account");
    } catch {}
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-6">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-cyan-400">My Account & Saved Addresses</h1>
          <Link
            href="/"
            className="text-xs font-bold text-slate-300 hover:text-cyan-400 border border-slate-700 px-3 py-1.5 rounded-xl"
          >
            &larr; Home
          </Link>
        </div>

        {!profile ? (
          <form
            onSubmit={handleRegisterOrLogin}
            className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 space-y-3.5"
          >
            <div>
              <h2 className="text-sm font-bold text-white">Apni CraveCarts ID Banayein</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Ek baar ID banayein aur apne saare delivery addresses hamesha ke liye save rakhein.
              </p>
            </div>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aapka Poora Naam (e.g. Rahul Kumar)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-Digit Mobile Number"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create PIN / Password (Optional)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />

            {authMsg && <p className="text-xs text-rose-400">{authMsg}</p>}

            <button
              type="submit"
              className="w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs py-3 transition"
            >
              Create / Save My ID
            </button>
          </form>
        ) : (
          <>
            <div className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-cyan-500 text-slate-950 font-black flex items-center justify-center text-base">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{profile.name}</p>
                  <p className="text-xs text-cyan-300">+91 {profile.phone}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs font-bold text-rose-400 border border-rose-500/30 px-3 py-1.5 rounded-xl hover:bg-rose-950/40"
              >
                Logout
              </button>
            </div>

            <form
              onSubmit={handleAddAddress}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3"
            >
              <h2 className="text-sm font-bold text-cyan-400">+ Add New Delivery Address</h2>

              <div className="flex gap-2">
                {(["Home", "Work", "Other"] as const).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setAddrLabel(lbl)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      addrLabel === lbl
                        ? "bg-cyan-500 text-slate-950 border-cyan-400"
                        : "bg-slate-950 text-slate-300 border-slate-700"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Ghar No., Mohalla, Station Road, Japla (822116)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />

              <GpsLocationPin
                onPinLocation={(url) => {
                  setNewMapsUrl(url);
                  setNewAddress((prev) =>
                    prev.includes("maps.google.com")
                      ? prev.replace(/https:\/\/maps\.google\.com\/\?q=[^\s]+/, url)
                      : prev.trim()
                      ? `${prev.trim()} | GPS: ${url}`
                      : `GPS: ${url}`
                  );
                }}
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs py-2.5 transition"
              >
                Save Address
              </button>
            </form>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Saved Addresses ({profile.addresses.length})
              </h3>
              {profile.addresses.length === 0 ? (
                <p className="text-xs text-slate-500 bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  Abhi koi address save nahi hai. Upar se apna Home ya Work address save karein.
                </p>
              ) : (
                profile.addresses.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="inline-block text-[10px] font-extrabold uppercase bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-md mb-1">
                        {item.label}
                      </span>
                      <p className="text-xs text-slate-200 leading-relaxed">{item.address}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(item.id)}
                      className="text-xs text-rose-400 hover:text-rose-300 shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
