"use client";

import { useEffect } from "react";
import { getSupabaseClient } from "@/lib/supabaseClient";

function looksLikeShopArray(arr: unknown): arr is Record<string, unknown>[] {
  if (!Array.isArray(arr) || arr.length === 0) return false;
  return arr.some(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof (item as Record<string, unknown>).name === "string" &&
      ("category" in item || "area" in item || "menu" in item || "items" in item || String((item as Record<string, unknown>).id || "").startsWith("custom-"))
  );
}

export default function SupabaseShopsBridge() {
  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb || typeof window === "undefined") return;

    const findShopStorageKey = (): string => {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        try {
          const parsed = JSON.parse(localStorage.getItem(k) || "null");
          if (looksLikeShopArray(parsed)) return k;
        } catch {}
      }
      return "cravecarts_custom_shops";
    };

    const pushLocalShopsToSupabase = async () => {
      const key = findShopStorageKey();
      try {
        const raw = localStorage.getItem(key);
        const list = raw ? JSON.parse(raw) : [];
        if (!looksLikeShopArray(list)) return;

        for (const s of list) {
          const id = String(s.id || String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"));
          await sb.from("shops").upsert(
            {
              id,
              name: String(s.name || ""),
              category: String(s.category || "Foods"),
              area: String(s.area || "Japla (822116)"),
              phone: String(s.phone || ""),
              upi_id: String(s.upi_id || s.upiId || ""),
              is_pure_veg: Boolean(s.is_pure_veg ?? s.isPureVeg ?? false),
              menu_json: Array.isArray(s.menu_json) ? s.menu_json : Array.isArray(s.menu) ? s.menu : Array.isArray(s.items) ? s.items : [s],
              updated_at: new Date().toISOString()
            },
            { onConflict: "id" }
          );
        }
      } catch {}
    };

    const pullSupabaseShopsToLocal = async () => {
      const { data } = await sb.from("shops").select("*").order("updated_at", { ascending: false });
      if (!Array.isArray(data) || data.length === 0) return;

      const key = findShopStorageKey();
      let existing: Record<string, unknown>[] = [];
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(parsed)) existing = parsed;
      } catch {}

      const map = new Map<string, Record<string, unknown>>();
      for (const item of existing) {
        if (item && typeof item === "object" && item.id) {
          map.set(String(item.id), item);
        }
      }

      let changed = false;
      for (const row of data) {
        const embedded = Array.isArray(row.menu_json) && row.menu_json.length === 1 && typeof row.menu_json[0] === "object" && row.menu_json[0]?.name
          ? (row.menu_json[0] as Record<string, unknown>)
          : null;

        const merged: Record<string, unknown> = {
          ...(embedded || {}),
          id: row.id,
          name: row.name,
          category: row.category || "Foods",
          area: row.area || "Japla (822116)",
          phone: row.phone || "",
          upiId: row.upi_id || "",
          isPureVeg: Boolean(row.is_pure_veg)
        };

        const prev = map.get(String(row.id));
        if (!prev || JSON.stringify(prev) !== JSON.stringify(merged)) {
          map.set(String(row.id), merged);
          changed = true;
        }
      }

      if (changed) {
        const nextList = Array.from(map.values());
        localStorage.setItem(key, JSON.stringify(nextList));
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new Event("cravecarts_shops_updated"));
      }
    };

    // Intercept localStorage.setItem on this tab so any shop save immediately syncs to Supabase
    const origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k: string, v: string) => {
      origSetItem(k, v);
      try {
        const parsed = JSON.parse(v);
        if (looksLikeShopArray(parsed)) {
          void pushLocalShopsToSupabase();
        }
      } catch {}
    };

    void pushLocalShopsToSupabase().then(() => pullSupabaseShopsToLocal());

    const channel = sb
      .channel("cravecarts-global-shops-bridge")
      .on("postgres_changes", { event: "*", schema: "public", table: "shops" }, () => {
        void pullSupabaseShopsToLocal();
      })
      .subscribe();

    return () => {
      localStorage.setItem = origSetItem;
      void sb.removeChannel(channel);
    };
  }, []);

  return null;
}
