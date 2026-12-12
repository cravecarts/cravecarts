import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}

export async function GET(req: Request) {
  const secret = req.headers.get("authorization");
  if (process.env.CRON_SECRET && secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = getSupabase();
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, last_cart_updated_at, cart_reminder_sent")
    .lt("last_cart_updated_at", cutoff)
    .eq("cart_reminder_sent", false);

  let sent = 0;
  for (const p of profiles || []) {
    await supabase.from("notifications_log").insert({
      user_id: p.id,
      title: "Cart reminder",
      body: "Aapka cart aapko yaad kar raha hai... items still waiting! Free delivery above ₹199.",
      status: "queued",
    });
    await supabase.from("profiles").update({ cart_reminder_sent: true }).eq("id", p.id);
    sent++;
  }
  return NextResponse.json({ sent });
}