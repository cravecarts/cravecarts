// v-20261211213539
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: "CraveCarts", body: event.data ? event.data.text() : "" }; }
  const title = data.title || "CraveCarts";
  
  const actions = data.actions || [
    { action: "accept", title: "Accept" },
    { action: "denied", title: "Denied" }
  ];

  const options = {
    body: data.body || "Aapka order update aa gaya!",
    icon: data.icon || "/logo.png",
    badge: data.badge || "/logo.png",
    image: data.image,
    tag: data.tag || "cravecarts",
    data: { url: data.url || "/", orderId: data.orderId, bookingId: data.bookingId },
    requireInteraction: true,
    vibrate: [200, 100, 200, 100, 200],
    actions: actions
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const notificationData = event.notification.data || {};
  let targetUrl = notificationData.url || "/";
  
  if (event.action === "accept") {
    targetUrl += (targetUrl.includes("?") ? "&" : "?") + "action=accept";
  } else if (event.action === "denied") {
    targetUrl += (targetUrl.includes("?") ? "&" : "?") + "action=denied";
  }

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.includes(self.location.origin) && "focus" in c) {
          c.navigate(targetUrl);
          return c.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open("cravecarts-live-v1").then((cache) => cache.put(event.request, clone)).catch(() => {});
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
