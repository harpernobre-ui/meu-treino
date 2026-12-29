const V = "treino-v5";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* Tenta a rede primeiro; com sinal ruim (academia), usa a cópia salva depois de 2,5 s. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); } return r; });
  const saved = () => caches.match(e.request).then(m => m || (e.request.mode === "navigate" ? caches.match("index.html") : undefined));
  const slow = new Promise(ok => setTimeout(ok, 2500)).then(saved).then(m => m || net);
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(m => m || Response.error())));
  e.waitUntil(net.catch(() => {}));
});
