/* Generert av bygg.js. Holder hele presentasjonen på enheten, så den virker uten nett. */
const V = "nan-marked-0f14429c0d";
const FILES = ["../assets/nan-ill-cashew-160.webp","../assets/nan-ill-hasselnott-160.webp","../assets/nan-ill-heltnotta-flyr-tom-360.webp","../assets/nan-ill-jordbaer-160.webp","../assets/nan-ill-kakao-160.webp","../assets/nan-ill-kakaosmor-160.webp","../assets/nan-ill-kokos-160.webp","../assets/nan-ill-mandel-160.webp","../assets/nan-ill-mango-160.webp","../assets/nan-ill-matcha-160.webp","../assets/nan-ill-olivenolje-160.webp","../assets/nan-ill-pistasj-160.webp","../assets/nan-ill-rorsukker-160.webp","../assets/nan-ill-salt-160.webp","../assets/nan-ill-solbaer-160.webp","../carousel/art/notter/nan-ill-cashew-512.webp","../carousel/art/notter/nan-ill-hasselnott-512.webp","../carousel/art/notter/nan-ill-jordbaer-512.webp","../carousel/art/notter/nan-ill-kakao-512.webp","../carousel/art/notter/nan-ill-kakaosmor-512.webp","../carousel/art/notter/nan-ill-kokos-512.webp","../carousel/art/notter/nan-ill-mandel-512.webp","../carousel/art/notter/nan-ill-matcha-512.webp","../carousel/art/notter/nan-ill-olivenolje-512.webp","../carousel/art/notter/nan-ill-pistasj-512.webp","../carousel/art/notter/nan-ill-rorsukker-512.webp","../carousel/art/notter/nan-ill-salt-512.webp","../dist/nottekart.min.js","art/grain.png","art/hn-grein.webp","art/ikon-180.png","art/ikon-192.png","art/ikon-512.png","art/kjokken/bananbrod.webp","art/kjokken/bircher.webp","art/kjokken/dressing.webp","art/kjokken/energibiter.webp","art/kjokken/grot.webp","art/kjokken/karri.webp","art/kjokken/riskrem.webp","art/kjokken/vafler.webp","art/logo-symbol.png","art/logo-type.png","art/qr-nottanrop.svg","art/sor-norge.svg","art/stk-cashewdrom.webp","art/stk-jordbaer.webp","art/stk-mandelykke.webp","art/stk-matcha.webp","art/stk-pistasjel.webp","art/stk-sunntella.webp","art/verdi-bare.webp","art/verdi-familie.webp","art/verdi-norsk.webp","art/verdi-plante.webp","deck.css","deck.js","fonts/DMSans-Variable.ttf","fonts/Recoleta-SemiBold.otf","fonts/SpaceMono-Bold.ttf","fonts/SpaceMono-Regular.ttf","foto/ferdig-1.jpg","foto/ferdig-3.jpg","foto/forstart-1.jpg","foto/forstart-2.jpg","foto/forstart-3.jpg","foto/gaven-1.jpg","foto/gaven-2.jpg","foto/hallangspollen-1.jpg","foto/hallangspollen-2.jpg","foto/hand-1.jpg","foto/hand-2.jpg","foto/hand-3.jpg","foto/hand-4.jpg","foto/heltnotta-telefon.webp","foto/hero-hjem.webp","foto/hero-kiosken.webp","foto/jakob.jpg","foto/jonas-1.jpg","foto/jonas-2.jpg","foto/knekken-1.jpg","foto/knekken-2.jpg","foto/lego.jpg","foto/natt-1.jpg","foto/natt-2.jpg","foto/natt-3.jpg","foto/tregere-1.jpg","foto/tregere-2.jpg","foto/tregere-3.jpg","manifest.webmanifest","index.html","./","https://cdn.prod.website-files.com/693eb2bc3e42b68a1bb20701/69aee82867fa33ca5ce604ce_Recoleta-SemiBold.otf"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(FILES.map((f) => c.add(new Request(f, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("nan-marked-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === "navigate" && await c.match("index.html"));
    if (hit) return hit;
    try { const res = await fetch(r); if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }
    catch (err) { return (await c.match("index.html")) || Response.error(); }
  })());
});
