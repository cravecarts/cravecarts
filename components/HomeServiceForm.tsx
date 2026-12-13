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
    <div className="bg-slate-900 dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-800 space-y-3">
      <h3 className="font-bold text-white dark:text-white">Book {type}</h3>
      <input value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="Quick issue description" className="w-full border border-slate-700 bg-slate-800 p-2 rounded text-white dark:text-white" />
      <button onClick={submit} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded font-semibold transition-colors">Submit Request</button>
      {msg && <p className="text-sm font-semibold text-green-400">{msg}</p>}
    </div>
  );
}