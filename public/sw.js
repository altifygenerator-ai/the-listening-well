const CACHE = "listening-well-v15";
const APP_SHELL = ["/", "/styles.css?v=1.8.0-growth1", "/app.js?v=1.8.0-growth1", "/manifest.webmanifest", "/icon.svg"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const pathname = new URL(event.request.url).pathname;
  if (event.request.method !== "GET" || pathname.startsWith("/api/") || pathname.startsWith("/_vercel/")) return;
  event.respondWith(fetch(event.request).then(response => {
    const copy = response.clone();
    if (response.ok && !pathname.startsWith('/admin')) caches.open(CACHE).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || (pathname === "/" ? caches.match("/") : new Response("This page is not available offline.", {status: 503, headers: {"Content-Type":"text/plain; charset=utf-8"}})))));
});
