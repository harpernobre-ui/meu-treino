const V = "treino-v26", M = "treino-midia-1";
const CORE = ["./", "index.html", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png", "icone-android.png"];
const MEDIA = ["abre.mp4", "abre.bin", "nat.jpg", "pil.jpg", "cor.jpg", "sA.jpg", "sB.jpg", "sC.jpg", "sD.jpg", "cA.jpg", "cB.jpg", "cC.jpg", "cD.jpg", "lnat.jpg", "lpil.jpg", "lcor.jpg", "tA.jpg", "tA.mp4", "tB.jpg", "tB.mp4", "tC.jpg", "tC.mp4", "tD.jpg", "tD.mp4", "nat.mp4", "pil.mp4", "cor.mp4"].map(f => "cenas/" + f)
  .concat(["puxada-frontal", "remada-apoiada", "remada-baixa", "face-pull", "rosca-direta", "rosca-martelo", "rosca-alternada", "supino-reto", "supino-inclinado", "desenvolvimento", "elevacao-lateral", "crossover", "triceps-corda", "triceps-testa", "leg-press", "stiff", "hip-thrust", "extensora", "flexora", "abducao", "panturrilha", "barra-fixa", "flexao", "remada-curvada"].flatMap(f => ["cenas/exercicios/" + f + ".jpg", "cenas/exercicios/" + f + ".mp4"]));
/* ignora a cópia do navegador para não guardar arquivo antigo */
const novo = u => new Request(u, { cache: "reload" });
/* o essencial precisa entrar; fotos e vídeos entram se der e completam depois */
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(novo)).then(() => caches.open(M)).then(c => Promise.allSettled(MEDIA.map(async m => { const u = new URL(m, self.registration.scope).href; if (await c.match(u)) return; const velha = await caches.match(u); return velha ? c.put(u, velha) : c.add(novo(m)); })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== M && k.startsWith("treino-")).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* mídia: cópia salva primeiro. O iPhone pede vídeo em partes e exige resposta 206. */
async function media(req) {
  const c = await caches.open(M), url = req.url.split("?")[0];
  let r = await c.match(url);
  if (!r) { r = await fetch(url); if (!r.ok) return r; await c.put(url, r.clone()); }
  const h = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (!h) return r;
  const b = await r.arrayBuffer(), n = b.byteLength;
  const s = h[1] ? +h[1] : Math.max(0, n - +h[2]), f = h[1] && h[2] ? Math.min(+h[2], n - 1) : n - 1;
  if (s >= n) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + n } });
  return new Response(b.slice(s, f + 1), { status: 206, headers: { "Content-Type": r.headers.get("Content-Type") || "video/mp4", "Content-Range": `bytes ${s}-${f}/${n}`, "Content-Length": String(f - s + 1), "Accept-Ranges": "bytes" } });
}
/* o resto: rede primeiro; com sinal ruim (academia), usa a cópia salva depois de 2,5 s. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.href.startsWith(new URL("ergue/", self.registration.scope).href)) return;
  if (u.origin === location.origin && /\.(mp4|jpg|bin)$/.test(u.pathname)) { e.respondWith(media(e.request).catch(() => Response.error())); return; }
  const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)).catch(() => {}); } return r; });
  const saved = () => caches.match(e.request).then(m => m || (e.request.mode === "navigate" ? caches.match("index.html") : undefined));
  const slow = new Promise(ok => setTimeout(ok, 2500)).then(saved).then(m => m || net);
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(m => m || Response.error())));
  e.waitUntil(net.catch(() => {}));
});
