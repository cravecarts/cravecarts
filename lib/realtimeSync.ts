import { getSupabaseClient } from "./supabaseClient";

export interface SyncedShop {
  id: string;
  name: string;
  category?: string;
  area?: string;
  phone?: string;
  upi_id?: string;
  is_pure_veg?: boolean;
  menu_json?: unknown[];
  updated_at?: string;
  owner_name?: string;
  landmark?: string;
  pin_code?: string;
  is_open?: boolean;
  order_mode?: 'Menu' | 'KiranaList';
  completed_orders_count?: number;
  free_trial_limit?: number;
  is_active?: boolean;
  pin?: string;
  created_at?: string;
  thank_you_message?: string;
}

export interface SyncedChatMessage {
  id: string;
  order_id: string;
  sender: "Customer" | "Delivery Boy";
  text: string;
  created_at: string;
}

const SHOPS_CACHE_KEY = "cravecarts_shops_cache_v1";

export function readCachedShops(): SyncedShop[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SHOPS_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCachedShops(shops: SyncedShop[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SHOPS_CACHE_KEY, JSON.stringify(shops));
    window.dispatchEvent(new Event("cravecarts_shops_updated"));
  } catch {}
}

/**
 * Upsert a shop to Supabase shops table directly
 * This is the new primary method for shop creation/editing
 */
export async function upsertShopRealtime(shop: SyncedShop): Promise<void> {
  const payload: SyncedShop = {
    ...shop,
    id: String(shop.id || shop.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")),
    updated_at: new Date().toISOString()
  };

  // Update local cache immediately for responsive UI
  const current = readCachedShops();
  const idx = current.findIndex((s) => s.id === payload.id);
  const next = idx >= 0 ? current.map((s, i) => (i === idx ? payload : s)) : [payload, ...current];
  writeCachedShops(next);

  // Sync to Supabase
  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from("shops").upsert(payload, { onConflict: "id" });
    if (error) {
      console.error("Failed to upsert shop to Supabase:", error);
    }
  }
}

/**
 * Subscribe to real-time shops updates from Supabase
 * This replaces localStorage-only approach with cross-device real-time sync
 */
export function subscribeShopsRealtime(onChange: (shops: SyncedShop[]) => void): () => void {
  // Initialize with cached data immediately
  onChange(readCachedShops());

  const onLocal = () => onChange(readCachedShops());
  if (typeof window !== "undefined") {
    window.addEventListener("cravecarts_shops_updated", onLocal);
  }

  const sb = getSupabaseClient();
  let channel: ReturnType<NonNullable<typeof sb>["channel"]> | null = null;

  if (sb) {
    // Initial fetch from Supabase
    sb.from("shops")
      .select("*")
      .order("updated_at", { ascending: false })
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          writeCachedShops(data as SyncedShop[]);
          onChange(data as SyncedShop[]);
        }
      });

    // Subscribe to real-time postgres_changes
    channel = sb
      .channel("cravecarts-shops-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "shops" },
        () => {
          sb.from("shops")
            .select("*")
            .order("updated_at", { ascending: false })
            .then(({ data }) => {
              if (Array.isArray(data)) {
                writeCachedShops(data as SyncedShop[]);
                onChange(data as SyncedShop[]);
              }
            });
        }
      )
      .subscribe();
  }

  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener("cravecarts_shops_updated", onLocal);
    }
    if (channel && sb) {
      sb.removeChannel(channel);
    }
  };
}

/**
 * Send a chat message to Supabase order_messages table
 */
export async function sendChatMessageRealtime(msg: SyncedChatMessage): Promise<void> {
  const key = `cravecarts_chat_${msg.order_id}`;
  if (typeof window !== "undefined") {
    try {
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      const list = Array.isArray(existing) ? existing : [];
      if (!list.some((m: { id?: string }) => m.id === msg.id)) {
        list.push(msg);
        localStorage.setItem(key, JSON.stringify(list));
        window.dispatchEvent(new Event("cravecarts_chat_updated"));
      }
    } catch {}
  }

  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from("order_messages").upsert(msg, { onConflict: "id" });
    if (error) {
      console.error("Failed to send chat message:", error);
    }
  }
}

/**
 * Subscribe to real-time order chat messages from Supabase
 */
export function subscribeOrderChatRealtime(
  orderId: string,
  onMessages: (msgs: SyncedChatMessage[]) => void
): () => void {
  const key = `cravecarts_chat_${orderId}`;

  const readLocal = (): SyncedChatMessage[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  // Initialize with local cache
  onMessages(readLocal());

  const onLocal = () => onMessages(readLocal());
  if (typeof window !== "undefined") {
    window.addEventListener("cravecarts_chat_updated", onLocal);
  }

  const sb = getSupabaseClient();
  let channel: ReturnType<NonNullable<typeof sb>["channel"]> | null = null;

  if (sb) {
    // Initial fetch from Supabase
    sb.from("order_messages")
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          try {
            localStorage.setItem(key, JSON.stringify(data));
          } catch {}
          onMessages(data as SyncedChatMessage[]);
        }
      });

    // Subscribe to real-time INSERT events
    channel = sb
      .channel(`cravecarts-chat-${orderId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "order_messages", filter: `order_id=eq.${orderId}` },
        (payload) => {
          const row = payload.new as SyncedChatMessage;
          if (!row?.id) return;
          const current = readLocal();
          if (!current.some((m) => m.id === row.id)) {
            const next = [...current, row];
            try {
              localStorage.setItem(key, JSON.stringify(next));
            } catch {}
            onMessages(next);
          }
        }
      )
      .subscribe();
  }

  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener("cravecarts_chat_updated", onLocal);
    }
    if (channel && sb) {
      sb.removeChannel(channel);
    }
  };
}

/**
 * Fetch all shops directly from Supabase (for SSR or initial load)
 */
export async function fetchShopsFromSupabase(): Promise<SyncedShop[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];

  const { data, error } = await sb
    .from("shops")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch shops from Supabase:", error);
    return [];
  }

  return (data as SyncedShop[]) || [];
}

/**
 * Fetch a single shop by ID from Supabase
 */
export async function fetchShopFromSupabase(id: string): Promise<SyncedShop | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  const { data, error } = await sb
    .from("shops")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Failed to fetch shop from Supabase:", error);
    return null;
  }

  return data as SyncedShop;
}

/**
 * Fetch chat messages for an order from Supabase
 */
export async function fetchChatMessagesFromSupabase(orderId: string): Promise<SyncedChatMessage[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];

  const { data, error } = await sb
    .from("order_messages")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to fetch chat messages from Supabase:", error);
    return [];
  }

  return (data as SyncedChatMessage[]) || [];
}