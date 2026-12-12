"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ParcelForm() {
  const [data, setData] = useState({ p: "", d: "", item: "" });

  const submit = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("pickup_drops").insert({
      user_id: user?.id, pickup_address: data.p, drop_address: data.d, item_description: data.item
    });
    alert("Parcel request submitted!");
  };

  return (
    <div className="p-4 space-y-3">
        <input placeholder="Pickup Address" className="w-full border p-2 rounded" onChange={e => setData({...data, p: e.target.value})} />
        <input placeholder="Drop Address" className="w-full border p-2 rounded" onChange={e => setData({...data, d: e.target.value})} />
        <textarea placeholder="Item description" className="w-full border p-2 rounded" onChange={e => setData({...data, item: e.target.value})} />
        <button onClick={submit} className="w-full bg-cyan-600 text-white py-2 rounded">Book Parcel</button>
    </div>
  );
}