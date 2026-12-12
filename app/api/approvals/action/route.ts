import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const action = searchParams.get("action"); // approve | reject
  if (!token || !action) return NextResponse.json({ error: "missing params" }, { status: 400 });

  const supabase = getSupabase();
  const { data: tok } = await supabase.from("approval_tokens").select("*").eq("token", token).single();
  if (!tok || tok.used) return NextResponse.json({ error: "invalid/expired token" }, { status: 400 });
  if (new Date(tok.expires_at) < new Date()) return NextResponse.json({ error: "expired" }, { status: 400 });

  const newStatus = action === "approve" ? "Approved" : "Rejected";

  if (tok.entity_type === "partner_request") {
    await supabase.from("partner_requests").update({ status: newStatus }).eq("id", tok.entity_id);
  } else if (tok.entity_type === "home_service") {
    await supabase.from("home_services").update({ status: newStatus }).eq("id", tok.entity_id);
  }

  await supabase.from("approval_tokens").update({ used: true }).eq("id", tok.id);
  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL || ""}/admin-control?approval=${newStatus}`);
}