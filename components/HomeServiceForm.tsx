"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function HomeServiceForm({ type }: { type: 'Plumber' | 'Electrician' }) {
  const [issue, setIssue] = useState("");
  const [msg, setMsg] = useState("");

  const submit = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setMsg("Login required"); return; }
    await supabase.from("home_services").insert({ user_id: user.id, service_type: type, issue });
    setMsg("Request submitted! Shop will approve via WhatsApp.");
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
      <h3 className="font-bold">Book {type}</h3>
      <input value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="Quick issue description" className="w-full border p-2 rounded" />
      <button onClick={submit} className="w-full bg-cyan-600 text-white py-2 rounded">Submit Request</button>
      {msg && <p className="text-sm font-semibold">{msg}</p>}
    </div>
  );
}