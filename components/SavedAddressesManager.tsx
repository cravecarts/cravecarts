"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { MapPin, Plus } from "lucide-react";

export default function SavedAddressesManager() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [label, setLabel] = useState("Home");
  const [full, setFull] = useState("");
  const [landmark, setLandmark] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("saved_addresses").select("*").eq("user_id", user.id);
    setAddresses(data || []);
  };
  useEffect(() => { load(); }, []);

  const captureGps = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setLat(pos.coords.latitude); setLng(pos.coords.longitude);
    });
  };

  const save = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("saved_addresses").insert({
      user_id: user.id, label, full_address: full, locality_or_landmark: landmark, latitude: lat, longitude: lng,
    });
    setFull(""); setLandmark(""); load();
  };

  return (
    <div className="p-4 space-y-3">
      <h3 className="font-bold text-lg">Saved Addresses</h3>
      {addresses.map((a) => (
        <div key={a.id} className="border rounded p-3 flex items-start gap-2">
          <MapPin className="mt-1" size={18} />
          <div>
            <div className="font-semibold">{a.label}</div>
            <div className="text-sm">{a.full_address}</div>
            {a.locality_or_landmark && <div className="text-xs text-slate-500">{a.locality_or_landmark}</div>}
          </div>
        </div>
      ))}
      <div className="border rounded p-3 space-y-2">
        <select value={label} onChange={(e) => setLabel(e.target.value)} className="border p-2 rounded w-full">
          <option>Home</option><option>Work</option><option>Other</option>
        </select>
        <input value={full} onChange={(e) => setFull(e.target.value)} placeholder="Full address" className="border p-2 rounded w-full" />
        <input value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Landmark" className="border p-2 rounded w-full" />
        <button onClick={captureGps} className="text-sm text-cyan-600">Capture GPS Pin</button>
        {lat && <span className="text-xs text-slate-500">{lat.toFixed(4)}, {lng?.toFixed(4)}</span>}
        <button onClick={save} className="w-full bg-cyan-500 text-white py-2 rounded flex items-center justify-center gap-2"><Plus size={16} /> Save Address</button>
      </div>
    </div>
  );
}