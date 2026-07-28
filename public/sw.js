const CACHE_NAME = "waos-shell-v1.0.1";
const CORE = ["/", "/manifest.webmanifest", "/version.json", "/store/index.json", "/apps/bubble-clock.wa", "/apps/focus-board.wa", "/icon-192.png", "/icon-512.png"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (event) => { if (event.data?.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/version.json") { event.respondWith(fetch(event.request)); return; }
  if (event.request.mode === "navigate") {
    const network = fetch(event.request).then(async (response) => {
      if (response.ok) await (await caches.open(CACHE_NAME)).put("/", response.clone());
      return response;
    });
    event.waitUntil(network.catch(() => undefined));
    event.respondWith(caches.match("/").then((cached) => cached || network).catch(() => caches.match("/")));
    return;
  }
  event.respondWith(caches.match(event.request).then(async (cached) => {
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response.ok) await (await caches.open(CACHE_NAME)).put(event.request, response.clone());
    return response;
  }));
});
