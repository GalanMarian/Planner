// Service worker: primește notificările trimise de workerul Cloudflare (notify/)
// și deschide aplicația pe pagina potrivită când atingi notificarea.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Fișierele aplicației se cer mereu proaspete de pe server (revalidare cu ETag),
// ca aplicația de pe ecranul principal să ia imediat versiunea nouă.
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(r.mode === "navigate" ? new Request(r.url, { cache: "no-cache", credentials: "same-origin" }) : new Request(r, { cache: "no-cache" }));
      if (r.mode === "navigate" && res.redirected) return fetch(r);
      return res;
    } catch {
      return fetch(r);
    }
  })());
});

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Planner", {
    body: d.body || "",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    tag: d.tag || "planner",
    data: { url: d.url || "./" }
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if ("focus" in w) {
        if ("navigate" in w) { try { await w.navigate(url); } catch { /* */ } }
        return w.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
