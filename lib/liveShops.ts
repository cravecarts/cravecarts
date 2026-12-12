import { getAutoItemImage } from "./itemImages";

export const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyZqAMTcRVJOsizs61aFhKCGKE5T96o7zuLhLj3d4saVbm5hySRkXd4dNaPnZg5VsGXkw/exec";

export interface LiveShopItem {
  id: string;
  name: string;
  price: number;
  image?: string;
}

export interface LiveShop {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  image?: string;
  isOpen?: boolean;
  items: LiveShopItem[];
}

export async function fetchSheetApprovedShops(): Promise<LiveShop[]> {
  try {
    const res = await fetch(`${SCRIPT_URL}?action=getApprovedShops&t=${Date.now()}`, { cache: "no-store" });
    const data = await res.json();
    const list = Array.isArray(data?.shops) ? data.shops : [];
    const filtered = list.filter((s: any) => {
      const st = String(s?.status || "APPROVED").toUpperCase();
      if (st === "BLACKLISTED" || st === "DELETED" || st === "DENIED" || st === "PENDING") return false;
      return true;
    });
    return filtered.map((s: any) => ({
      id: String(s.id || ""),
      name: String(s.name || "Partner Shop"),
      category: String(s.category || "Hotels & Food"),
      address: String(s.address || "Japla, Hussainabad"),
      phone: String(s.phone || ""),
      image: s.image || getAutoItemImage(String(s.name || ""), String(s.category || "")),
      isOpen: String(s.status || "APPROVED").toUpperCase() === "APPROVED",
      items: Array.isArray(s.items)
        ? s.items.map((it: any, idx: number) => ({
            id: String(it.id || `${s.id}-item-${idx + 1}`),
            name: String(it.name || "Special Item"),
            price: Number(it.price) || 0,
            image: it.image || getAutoItemImage(String(it.name || ""), String(s.category || "")),
          }))
        : [],
    }));
  } catch {
    return [];
  }
}
export async function syncShopToSheet(shop: any) {
  try {
    const statusRaw = String(shop?.status || "pending_approval").toLowerCase();
    let status = "PENDING";
    if (statusRaw === "approved" || statusRaw === "active" || statusRaw === "live") status = "APPROVED";
    else if (statusRaw === "blacklisted" || statusRaw === "denied") status = "BLACKLISTED";
    else if (statusRaw === "deleted") status = "DELETED";

    const payload = {
      action: shop?._delete ? "deleteShop" : "upsertShop",
      shop: {
        id: String(shop.id || ""),
        name: String(shop.name || ""),
        category: String(shop.category || "Hotels & Food"),
        address: String(shop.address || shop.landmark || "Japla, Hussainabad"),
        phone: String(shop.whatsapp || shop.phone || ""),
        whatsapp: String(shop.whatsapp || shop.phone || ""),
        image: String(shop.photo || shop.image || ""),
        status,
        isOpen: shop?.isOpen !== false && shop?.is_open !== false,
        open: shop?.isOpen !== false && shop?.is_open !== false,
        isTop: Boolean(shop?.isTop),
        sortOrder: Number(shop?.sortOrder ?? 0),
        pinnedAt: shop?.pinnedAt || null,
        items: Array.isArray(shop?.items) ? shop.items : Array.isArray(shop?.menu) ? shop.menu : [],
      },
    };
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
  } catch {}
}