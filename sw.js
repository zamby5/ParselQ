/* Service Worker: uygulama kabuğu önbelleği. Dosyaları değiştirince VERSION'u artırın. */
const VERSION = "v7";
const CACHE = "parsel-platform-" + VERSION;
const SHELL = ["./", "index.html", "css/style.css", "js/app.js", "js/live.js", "js/connect.js", "js/pwa.js", "js/i18n.js", "data/store.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("parsel-platform-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;                                   // Worker/Groq/Tavily POST istekleri ağa gider
  const own = u.origin === self.location.origin, leaflet = u.hostname === "unpkg.com";
  if (!own && !leaflet) return;                                     // harita karoları ve diğer dış istekler önbelleğe alınmaz
  if (own) {                                                        // kendi dosyalarımız: önce ağ (güncel), ağ yoksa önbellek
    e.respondWith(fetch(r, { cache: "no-cache" }).then((res) => {
      if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r).then((hit) => hit || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => {                      // Leaflet (unpkg): önbellekten anında aç, arka planda yenile
    const net = fetch(r).then((res) => {
      if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); }
      return res;
    }).catch(() => hit || Response.error());
    return hit || net;
  }));
});
