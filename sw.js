// Laat de app ook werken zonder bereik. Een nieuwe versie verschijnt bij de volgende keer openen.
const CACHE = "kroegentocht-afvinken-1";
const BESTANDEN = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const oud = await cache.match(e.request, { ignoreSearch: true });
    const nieuw = fetch(e.request).then(async r => {
      if (r.ok) await cache.put(url.origin + url.pathname, r.clone());
      return r;
    });
    if (!oud) return nieuw;
    e.waitUntil(nieuw.catch(() => {}));
    return oud;
  })());
});
