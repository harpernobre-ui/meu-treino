const V = "treino-v4";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "av/body-2.gz", "av/shirt-2.gz", "av/face-2.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* Tenta a rede primeiro; com sinal ruim (academia), usa a cópia salva depois de 2,5 s. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  /* o boneco não muda sem trocar de nome: usa sempre a cópia salva, sem gastar internet */
  if (e.request.url.includes("/av/")) { e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); } return r; }))); return; }
  const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); } return r; });
  const saved = () => caches.match(e.request).then(m => m || (e.request.mode === "navigate" ? caches.match("index.html") : undefined));
  const slow = new Promise(ok => setTimeout(ok, 2500)).then(saved).then(m => m || net);
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(m => m || Response.error())));
  e.waitUntil(net.catch(() => {}));
});
