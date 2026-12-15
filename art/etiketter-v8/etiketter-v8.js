/* Etiketter v8 «Riso»: the label language from the emballasje canvas (v8 prototype, Cashewdrøm jordbær),
   drawn in HTML and exported as PNG, one per product and size.
   Run: node art/etiketter-v8/etiketter-v8.js [produkt] [gram]   → art/etiketter-v8/out/
   Facts:
   - producer: Ramen & Pho AS, org.nr 827 387 932, Nessetveien 75, 1407 Vinterbro (Brønnøysundregistrene, read 15 Dec 2026)
   - ingredients, allergens, nutrition: the 1 Dec label engine (branch amazing-allen, art/etiketter/etiketter.js),
     which took them from the Webflow CMS «Produkter» on 1 Dec 2026
   - origins: src/notter.json
   Not sourced yet (kept from the v8 prototype, Lego to confirm): storage/shelf-life line, label sizes, GTIN. */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = __dirname;
const ROOT = path.join(DIR, "..", "..");
const OUT = path.join(DIR, "out");
const SRC = path.join(DIR, "src");
fs.mkdirSync(OUT, { recursive: true });
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
// Recoleta is licensed: kept outside git (RECOLETA env or fonts-local/), Fraunces stands in without it.
const RECOLETA = process.env.RECOLETA || path.join(ROOT, "fonts-local", "Recoleta-SemiBold.otf");
const FONTS = `${fs.existsSync(RECOLETA) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(RECOLETA)})}` : ""}
@font-face{font-family:"Fraunces";font-weight:700;src:url(${font("fraunces", "fraunces-latin-700-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:500;src:url(${font("dm-sans", "dm-sans-latin-500-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:400;src:url(${font("dm-mono", "dm-mono-latin-400-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("dm-mono", "dm-mono-latin-500-normal.woff2")})}`;

const PRODUSENT = { navn: "Ramen &amp; Pho AS", orgnr: "827 387 932", adresse: "Nessetveien 75, 1407 Vinterbro", tlf: "929 70 305" };
const OPPBEVARING = "Oppbevares i romtemperatur, ikke i kjøleskap. Holdbar 12 mnd. uåpnet, ca. 3 mnd. etter åpning.";
const NUT = ["Energi", "Fett", "– hvorav mettede fettsyrer", "Karbohydrat", "– hvorav sukkerarter", "Kostfiber", "Protein", "Salt"];
const INK = "#3A2512";

// Size ladder from the v8 canvas (width × height in mm). 700 g height is read off the v8 render's proportions.
const STR = { 700: [240, 127], 400: [240, 67], 250: [240, 44], 120: [189, 31] };

const P = {
  mandelykke: {
    navn: "Mandelykke", betegnelse: "Mandelsmør", tid: "Skumring · Oslofjorden",
    key: "#CC6121", plate: "#FFA169", accent: "#FF7A2A",
    scene: "mandelykke-pano.webp", scenePos: "50% 62%", nut: "nut-mandel.png",
    ingredienser: "Ristede <b>mandler</b>, havsalt.",
    spor: "Kan inneholde spor av andre <b>nøtter</b>.",
    naering: ["2494 kJ / 596 kcal", "52,3 g", "4,1 g", "20,9 g", "4,9 g", "10,9 g", "20,9 g", "0,34 g"],
    opphav: "Mandler fra California",
  },
};

function ean13(code) {
  const L = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
  const R = L.map((s) => s.replace(/./g, (b) => (b === "0" ? "1" : "0")));
  const G = R.map((s) => s.split("").reverse().join(""));
  const PAR = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
  const d = code.split("").map(Number), par = PAR[d[0]];
  let bits = "101";
  for (let i = 1; i <= 6; i++) bits += (par[i - 1] === "L" ? L : G)[d[i]];
  bits += "01010";
  for (let i = 7; i <= 12; i++) bits += R[d[i]];
  bits += "101";
  const rects = [...bits].map((b, i) => (b === "1" ? `<rect x="${i + 7}" y="0" width="1" height="58"/>` : "")).join("");
  const t = (s, x) => `<text x="${x}" y="68" font-size="9" font-family="DM Mono">${s}</text>`;
  return `<svg viewBox="0 0 109 70">${rects}${t(code[0], 0)}${t(code.slice(1, 7), 12)}${t(code.slice(7), 58)}</svg>`;
}

const ikon = {
  web: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>`,
  pin: (c) => `<svg viewBox="0 0 24 24"><path fill="${c}" stroke="${INK}" stroke-width="1.5" d="M12 22s7-7.5 7-12.5a7 7 0 0 0-14 0C5 14.5 12 22 12 22Z"/><circle cx="12" cy="9.5" r="2.4" fill="#FBF7F3"/></svg>`,
  hus: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="1.8"><path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/></svg>`,
  lokk: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="1.8"><rect x="3" y="5" width="18" height="5" rx="1.5"/><path d="M5 10v9h14v-9M10 14h4"/></svg>`,
};

function stempel(c) {
  // round postmark: «LAGET VED OSLOFJORDEN» around a small fjord with a boathouse
  return `<svg viewBox="0 0 120 120"><defs><path id="ring" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs>
  <g fill="none" stroke="${INK}" stroke-width="2.2" opacity=".78"><circle cx="60" cy="60" r="56"/><circle cx="60" cy="60" r="34"/></g>
  <text font-family="DM Mono" font-weight="500" font-size="10.5" letter-spacing="2.4" fill="${INK}" opacity=".78"><textPath href="#ring">LAGET VED OSLOFJORDEN · VINTERBRO ·</textPath></text>
  <g opacity=".78" stroke="${INK}" stroke-width="2" fill="none"><path d="M33 66c6-3 10-3 15 0s10 3 15 0 10-3 15 0 6 2 9 1"/><path d="M36 74c6-2 10-2 14 0s9 2 13 0 9-2 13 0"/>
  <path d="M42 58l8-12 6 6 6-9 14 15"/><path d="M68 58v-8h9v8" fill="${c}"/></g></svg>`;
}

function label(id, gram) {
  const p = P[id];
  const [Wmm, Hmm] = STR[gram];
  const k = 8; // px per mm
  const W = Wmm * k, H = Hmm * k, u = W / 1098; // u: one px of the 1098-px v8 render
  const rows = NUT.map((n, i) => `<div class="row${n.startsWith("–") ? " sub" : ""}"><span>${n}</span><span>${p.naering[i]}</span></div>`).join("");
  const navnStr = 66;
  return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;background:#FBF7F3;color:${INK};font:400 ${11.2 * u}px/1.38 "DM Sans",sans-serif}
.scene{position:absolute;left:0;right:0;bottom:0;height:${Math.round(H * 0.56)}px;background:url(${url(path.join(SRC, p.scene))}) ${p.scenePos}/cover no-repeat;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 34%);mask-image:linear-gradient(to bottom,transparent 0,#000 34%)}
.grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.55;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .23 0 0 0 0 .15 0 0 0 0 .07 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")}
.kort{position:absolute;background:#FBF7F3;border:${1.6 * u}px solid ${INK};border-radius:${9 * u}px;
  box-shadow:${5 * u}px ${5 * u}px 0 -${1 * u}px rgba(58,37,18,.0), ${5 * u}px ${5 * u}px 0 0 transparent;
  background-clip:padding-box}
.kort::after{content:"";position:absolute;inset:0;transform:translate(${5 * u}px,${5 * u}px);z-index:-1;border-radius:inherit;
  background:radial-gradient(${INK} 28%,transparent 32%) 0 0/${3.4 * u}px ${3.4 * u}px;opacity:.55}
.info{left:${36 * u}px;top:${30 * u}px;width:${277 * u}px;padding:${10 * u}px ${12 * u}px ${12 * u}px}
.pill{display:inline-block;font:500 ${9.6 * u}px/1 "DM Mono",monospace;letter-spacing:.1em;text-transform:uppercase;
  padding:${3.4 * u}px ${8 * u}px;border:${1.3 * u}px solid ${INK};border-radius:${20 * u}px;background:#FBF7F3;
  box-shadow:${2.2 * u}px ${2.2 * u}px 0 ${p.accent}}
.info p{margin:${5 * u}px 0 ${7 * u}px}
.row{display:flex;justify-content:space-between;border-bottom:${0.8 * u}px solid rgba(58,37,18,.45);padding:${1.6 * u}px 0 ${1.2 * u}px}
.row.sub span:first-child{padding-left:0}
.tabell{margin:${5 * u}px 0 ${8 * u}px}
.opphav{display:flex;align-items:center;gap:${6 * u}px;margin-top:${8 * u}px}
.opphav img{width:${15 * u}px}
.midt{position:absolute;left:${330 * u}px;right:${330 * u}px;top:${34 * u}px;text-align:center}
.mark{width:${50 * u}px;display:block;margin:0 auto}
.ord{width:${150 * u}px;display:block;margin:${5 * u}px auto 0}
.navn{font:600 ${navnStr * u}px/1 "Recoleta","Fraunces",serif;color:${p.key};letter-spacing:-.005em;margin-top:${14 * u}px;
  text-shadow:${2.4 * u}px ${2.4 * u}px 0 ${p.plate}}
.bet{font:500 ${13 * u}px/1.2 "DM Sans";margin-top:${12 * u}px}
.tid{margin-top:${10 * u}px;font-size:${7.6 * u}px;box-shadow:${2 * u}px ${2 * u}px 0 ${p.accent}}
.tlf{right:${36 * u}px;top:${30 * u}px;width:${276 * u}px;padding:0 0 ${10 * u}px;overflow:visible}
.tlf .bar{background:${p.key};color:#FBF7F3;font:500 ${7.8 * u}px/1 "DM Mono";letter-spacing:.12em;display:flex;justify-content:space-between;
  padding:${4.5 * u}px ${10 * u}px;border-radius:${7 * u}px ${7 * u}px 0 0}
.tape{position:absolute;top:-${9 * u}px;left:${112 * u}px;width:${52 * u}px;height:${17 * u}px;background:rgba(222,206,178,.85);transform:rotate(-4deg)}
.tlf h4{font:600 ${15.5 * u}px/1.12 "Recoleta","Fraunces",serif;margin:${10 * u}px ${12 * u}px 0;width:${150 * u}px}
.tlf .nr{font:500 ${15.5 * u}px/1 "DM Mono";color:${p.key};margin:${5 * u}px ${12 * u}px ${8 * u}px;letter-spacing:.06em;text-shadow:${1.4 * u}px ${1.4 * u}px 0 ${p.plate}}
.tlf .heltnotta{position:absolute;right:${6 * u}px;top:${18 * u}px;width:${78 * u}px}
.tlf ul{list-style:none;padding:0 ${12 * u}px;margin:0;display:grid;gap:${5 * u}px;font-size:${10.4 * u}px}
.tlf li{display:flex;align-items:center;gap:${7 * u}px}
.tlf li svg{width:${13 * u}px;height:${13 * u}px;flex:none}
.stempel{position:absolute;left:${262 * u}px;top:${328 * u}px;width:${80 * u}px;transform:rotate(-14deg)}
.nott{position:absolute;left:${330 * u}px;bottom:${36 * u}px;width:${118 * u}px;
  filter:drop-shadow(0 0 0 #FBF7F3) drop-shadow(${3 * u}px 0 0 #FBF7F3) drop-shadow(-${3 * u}px 0 0 #FBF7F3) drop-shadow(0 ${3 * u}px 0 #FBF7F3) drop-shadow(0 -${3 * u}px 0 #FBF7F3) drop-shadow(${4 * u}px ${4 * u}px 0 rgba(58,37,18,.55))}
.vekt{position:absolute;left:${614 * u}px;bottom:${44 * u}px;font:500 ${27 * u}px/1 "DM Mono";letter-spacing:.04em;background:#FBF7F3;
  border:${1.8 * u}px solid ${INK};border-radius:${30 * u}px;padding:${8 * u}px ${20 * u}px;box-shadow:${4 * u}px ${4 * u}px 0 ${p.key}}
.ean{position:absolute;right:${36 * u}px;bottom:${30 * u}px;width:${162 * u}px;height:${112 * u}px;background:#fff;border:${1.6 * u}px solid ${INK};
  border-radius:${7 * u}px;padding:${8 * u}px ${12 * u}px}
.ean svg{width:100%;height:100%}
</style></head><body>
<div class="scene"></div>
<div class="kort info">
  <span class="pill">Ingredienser</span>
  <p>${p.ingredienser} ${p.spor}</p>
  <span class="pill">Næringsinnhold · per 100 g</span>
  <div class="tabell">${rows}</div>
  <div>${OPPBEVARING}</div>
  <div class="opphav"><img src="${url(path.join(SRC, p.nut))}" alt=""><span>${p.opphav}</span></div>
</div>
<div class="stempel">${stempel(p.accent)}</div>
<div class="midt">
  <img class="mark" src="${url(path.join(ROOT, "art/nye-glass/src/logo-mark.png"))}" alt="">
  <img class="ord" src="${url(path.join(ROOT, "art/nye-glass/src/logo-wordmark.png"))}" alt="Nøttanrop">
  <div class="navn">${p.navn}</div>
  <div class="bet">${p.betegnelse}</div>
  <span class="pill tid">${p.tid}</span>
</div>
<div class="kort tlf">
  <div class="tape"></div>
  <div class="bar"><span>TELEFONBESKJED</span><span>HASTER</span></div>
  <img class="heltnotta" src="${url(path.join(SRC, "heltnotta-telefon.png"))}" alt="">
  <h4>Ved nøtt-nød<br>ring oss:</h4>
  <div class="nr">${PRODUSENT.tlf}</div>
  <ul>
    <li>${ikon.web}nottanrop.no</li>
    <li>${ikon.pin(p.accent)}${PRODUSENT.adresse}</li>
    <li>${ikon.hus}${PRODUSENT.navn} · org.nr. ${PRODUSENT.orgnr}</li>
    <li>${ikon.lokk}Batch og best før: se lokket</li>
  </ul>
</div>
<img class="nott" src="${url(path.join(SRC, p.nut))}" alt="">
<div class="vekt">${gram} g</div>
<div class="ean">${ean13("2000000000008")}</div>
<div class="grain"></div>
</body></html>`;
}

(async () => {
  const [only, onlyGram] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const id of Object.keys(P)) {
    if (only && only !== id) continue;
    for (const gram of [700]) {
      if (onlyGram && +onlyGram !== gram) continue;
      const html = path.join(OUT, `_${id}-${gram}.html`);
      fs.writeFileSync(html, label(id, gram));
      const [w, h] = STR[gram];
      await page.setViewportSize({ width: w * 8, height: h * 8 });
      await page.goto(url(html));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const png = path.join(OUT, `nan-etikett-v8-${id}-${gram}g.png`); // proofs are committed as .webp
      await page.screenshot({ path: png });
      fs.unlinkSync(html);
      console.log(png);
    }
  }
  await browser.close();
})();
