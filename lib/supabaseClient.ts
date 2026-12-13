import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (typeof window === "undefined" && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return null;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !anonKey) return null;

  if (!cachedClient) {
    cachedClient = createClient(url, anonKey, {
      realtime: { params: { eventsPerSecond: 10 } }
    });
  }
  return cachedClient;
}

const fallbackUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cmxcfbbcocqavgkuacop.supabase.co";
const fallbackKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_9BZFw0qlzAKGyDWP197Wdg_sM2S6g0o";

export const supabase: SupabaseClient = createClient(fallbackUrl, fallbackKey, {
  realtime: { params: { eventsPerSecond: 10 } }
});
