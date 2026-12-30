const V = "geral-v2", M = "geral-midia-1";
const CORE = ["./", "index.html", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png", "icone-android.png"];
const MEDIA = ["cenas/abre.bin", "cenas/abre.mp4", "cenas/exercicios/abducao.jpg", "cenas/exercicios/abducao.mp4", "cenas/exercicios/barra-fixa.jpg", "cenas/exercicios/barra-fixa.mp4", "cenas/exercicios/crossover.jpg", "cenas/exercicios/crossover.mp4", "cenas/exercicios/desenvolvimento.jpg", "cenas/exercicios/desenvolvimento.mp4", "cenas/exercicios/elevacao-lateral.jpg", "cenas/exercicios/elevacao-lateral.mp4", "cenas/exercicios/extensora.jpg", "cenas/exercicios/extensora.mp4", "cenas/exercicios/face-pull.jpg", "cenas/exercicios/face-pull.mp4", "cenas/exercicios/flexao.jpg", "cenas/exercicios/flexao.mp4", "cenas/exercicios/flexora.jpg", "cenas/exercicios/flexora.mp4", "cenas/exercicios/hip-thrust.jpg", "cenas/exercicios/hip-thrust.mp4", "cenas/exercicios/leg-press.jpg", "cenas/exercicios/leg-press.mp4", "cenas/exercicios/panturrilha.jpg", "cenas/exercicios/panturrilha.mp4", "cenas/exercicios/puxada-frontal.jpg", "cenas/exercicios/puxada-frontal.mp4", "cenas/exercicios/remada-apoiada.jpg", "cenas/exercicios/remada-apoiada.mp4", "cenas/exercicios/remada-baixa.jpg", "cenas/exercicios/remada-baixa.mp4", "cenas/exercicios/remada-curvada.jpg", "cenas/exercicios/remada-curvada.mp4", "cenas/exercicios/rosca-alternada.jpg", "cenas/exercicios/rosca-alternada.mp4", "cenas/exercicios/rosca-direta.jpg", "cenas/exercicios/rosca-direta.mp4", "cenas/exercicios/rosca-martelo.jpg", "cenas/exercicios/rosca-martelo.mp4", "cenas/exercicios/stiff.jpg", "cenas/exercicios/stiff.mp4", "cenas/exercicios/supino-inclinado.jpg", "cenas/exercicios/supino-inclinado.mp4", "cenas/exercicios/supino-reto.jpg", "cenas/exercicios/supino-reto.mp4", "cenas/exercicios/triceps-corda.jpg", "cenas/exercicios/triceps-corda.mp4", "cenas/exercicios/triceps-testa.jpg", "cenas/exercicios/triceps-testa.mp4", "cenas/l-alongamento.jpg", "cenas/l-basquete.jpg", "cenas/l-beach.jpg", "cenas/l-bike.jpg", "cenas/l-boxe.jpg", "cenas/l-calistenia.jpg", "cenas/l-caminhada.jpg", "cenas/l-corda.jpg", "cenas/l-corrida.jpg", "cenas/l-danca.jpg", "cenas/l-escalada.jpg", "cenas/l-funcional.jpg", "cenas/l-futebol.jpg", "cenas/l-ioga.jpg", "cenas/l-jiujitsu.jpg", "cenas/l-musculacao.jpg", "cenas/l-natacao.jpg", "cenas/l-pilates.jpg", "cenas/l-remo.jpg", "cenas/l-surfe.jpg", "cenas/l-tenis.jpg", "cenas/l-trilha.jpg", "cenas/l-volei.jpg", "cenas/p-alongamento.jpg", "cenas/p-basquete.jpg", "cenas/p-beach.jpg", "cenas/p-bike.jpg", "cenas/p-boxe.jpg", "cenas/p-calistenia.jpg", "cenas/p-caminhada.jpg", "cenas/p-corda.jpg", "cenas/p-corrida.jpg", "cenas/p-danca.jpg", "cenas/p-escalada.jpg", "cenas/p-funcional.jpg", "cenas/p-futebol.jpg", "cenas/p-ioga.jpg", "cenas/p-jiujitsu.jpg", "cenas/p-musculacao.jpg", "cenas/p-natacao.jpg", "cenas/p-pilates.jpg", "cenas/p-remo.jpg", "cenas/p-surfe.jpg", "cenas/p-tenis.jpg", "cenas/p-trilha.jpg", "cenas/p-volei.jpg", "cenas/v-corrida.jpg", "cenas/v-corrida.mp4", "cenas/v-musculacao.jpg", "cenas/v-musculacao.mp4", "cenas/v-natacao.jpg", "cenas/v-natacao.mp4", "cenas/v-pilates.jpg", "cenas/v-pilates.mp4"];
/* ignora a cópia do navegador para não guardar arquivo antigo */
const novo = u => new Request(u, { cache: "reload" });
/* o essencial precisa entrar; fotos e vídeos entram se der e completam depois */
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(novo)).then(() => caches.open(M)).then(c => Promise.allSettled(MEDIA.map(async m => { const u = new URL(m, self.registration.scope).href; if (await c.match(u)) return; const velha = await caches.match(u); return velha ? c.put(u, velha) : c.add(novo(m)); })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== M && k.startsWith("geral-")).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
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
  if (u.origin === location.origin && /\.(mp4|jpg|bin)$/.test(u.pathname)) { e.respondWith(media(e.request).catch(() => Response.error())); return; }
  const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)).catch(() => {}); } return r; });
  const saved = () => caches.open(V).then(c => c.match(e.request)).then(m => m || (e.request.mode === "navigate" ? caches.open(V).then(c => c.match("index.html")) : undefined));
  const slow = new Promise(ok => setTimeout(ok, 2500)).then(saved).then(m => m || net);
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(m => m || Response.error())));
  e.waitUntil(net.catch(() => {}));
});
