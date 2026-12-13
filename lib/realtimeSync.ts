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

export async function upsertShopRealtime(shop: SyncedShop): Promise<void> {
  const payload: SyncedShop = {
    ...shop,
    id: String(shop.id || shop.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")),
    updated_at: new Date().toISOString()
  };

  const current = readCachedShops();
  const idx = current.findIndex((s) => s.id === payload.id);
  const next = idx >= 0 ? current.map((s, i) => (i === idx ? payload : s)) : [payload, ...current];
  writeCachedShops(next);

  const sb = getSupabaseClient();
  if (sb) {
    await sb.from("shops").upsert(payload, { onConflict: "id" });
  }
}

export function subscribeShopsRealtime(onChange: (shops: SyncedShop[]) => void): () => void {
  onChange(readCachedShops());

  const onLocal = () => onChange(readCachedShops());
  if (typeof window !== "undefined") {
    window.addEventListener("cravecarts_shops_updated", onLocal);
  }

  const sb = getSupabaseClient();
  let channel: ReturnType<NonNullable<typeof sb>["channel"]> | null = null;

  if (sb) {
    sb.from("shops")
      .select("*")
      .order("updated_at", { ascending: false })
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          writeCachedShops(data as SyncedShop[]);
          onChange(data as SyncedShop[]);
        }
      });

    channel = sb
      .channel("cravecarts-shops-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "shops" }, () => {
        sb.from("shops")
          .select("*")
          .order("updated_at", { ascending: false })
          .then(({ data }) => {
            if (Array.isArray(data)) {
              writeCachedShops(data as SyncedShop[]);
              onChange(data as SyncedShop[]);
            }
          });
      })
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
    await sb.from("order_messages").upsert(msg, { onConflict: "id" });
  }
}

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

  onMessages(readLocal());

  const onLocal = () => onMessages(readLocal());
  if (typeof window !== "undefined") {
    window.addEventListener("cravecarts_chat_updated", onLocal);
  }

  const sb = getSupabaseClient();
  let channel: ReturnType<NonNullable<typeof sb>["channel"]> | null = null;

  if (sb) {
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
