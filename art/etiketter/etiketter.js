/* Nøttanrop · etiketter for glassene vi selger (1 Dec 2026)
 *
 *   node art/etiketter/etiketter.js            → alle produkter × alle glass
 *   node art/etiketter/etiketter.js mandelykke → ett produkt
 *
 * Out: art/etiketter/out/nan-etikett-<produkt>-<gram>g.png at 300 dpi (+ .webp preview, committed).
 *
 * Layout follows the classic label (Mandelykke 230 g): colour frame with drips, cream panel,
 * producer column left, name in the middle, facts column right. Everything is in millimetres,
 * so type keeps a legal size on every jar (EU 1169/2011: x-height ≥ 1.2 mm, or ≥ 0.9 mm when
 * the largest surface is under 80 cm²).
 *
 * The label wraps the jar. The two short ends meet at the BACK, where SEGL_MM is left free for
 * the seal strip that runs over the lid. The front (centre of the label) carries the name.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = __dirname, ROOT = path.join(DIR, "..", "..");
const OUT = path.join(DIR, "out");
fs.mkdirSync(OUT, { recursive: true });
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
const local = (f) => path.join(ROOT, "fonts-local", f);
const SRC = path.join(ROOT, "art/nye-glass/src");

/* ---------- jars (Bricol product pages, read 1 Dec 2026) ----------
   diameter/hoyde: Bricol's outer dimensions. etikett_h: the straight band of the wall a label can sit on
   (outer height minus thread finish and heel). That band is OUR estimate from the jar shape. Check it on one
   jar with a ruler before a print run. bredde = circumference minus the seal gap. */
const SEGL_MM = 20; // seal strip ~15 mm + air either side
const GLASS = {
  "kaviar-125":  { bricol: "Pohár Kaviár 0.125 T.O. 66",            diameter: 59.8, hoyde: 60,    etikett_h: 34, gram: 100 },
  "sturz-277":   { bricol: "Pohár Sturz Rovný 0.277 T.O. 66 VE",     diameter: 70,   hoyde: 113,   etikett_h: 78, gram: 250 },
  "sturz-435":   { bricol: "Pohár Sturz Vysoký Rovný 0.435 T.O. 82", diameter: 82,   hoyde: 114.5, etikett_h: 78, gram: 400 },
  "organic-720": { bricol: "Pohár Organic 0.72 T.O. 82 Deep",        diameter: 85.4, hoyde: 154.8, etikett_h: 96, gram: 700 },
};
for (const g of Object.values(GLASS)) g.bredde = Math.round((Math.PI * g.diameter - SEGL_MM) * 10) / 10;

/* ---------- producer ---------- */
const PRODUSENT = {
  navn: "Ramen &amp; Pho AS",
  adresse: "Ytre Hallangspollen 43, 1448 Drøbak", // legal: name AND postal address of the food business
  linjer: ["Ved nøtt-nød, bare ring.", "<b>Telefon:</b> 929 70 305", "<b>E-post:</b> hei@nottanrop.no"],
};

/* ---------- products we sell (text and nutrition from the Webflow CMS «Produkter», 1 Dec 2026) ----------
   betegnelse = the legal name of the food (EU 1169/2011 art. 17); the brand name alone is not enough. */
const P = {
  mandelykke: {
    navn: "Mandelykke", tagline: "100% mandelsmør, 0% tull", betegnelse: "Mandelsmør",
    c: { base: "#ff7a2a", dark: "#cc6121", darkest: "#4c240c" }, glass: ["kaviar-125", "sturz-277", "sturz-435", "organic-720"],
    hjerte: "Laget ved Oslofjorden", segl: ["uten", "tilsatt sukker"],
    ingredienser: "Ristede <b>mandler</b>, salt.", // old printed label said havsalt: confirm and change here, in Webflow and in Shopify
    allergener: "<b>Mandler.</b> Kan inneholde spor av andre nøtter.",
    naering: ["2494 kJ / 596 kcal", "52,3 g", "4,1 g", "20,9 g", "4,9 g", "10,9 g", "20,9 g", "0,34 g"],
  },
  sunntella: {
    navn: "Sunntella", tagline: "Hasselnøttpålegg uten drama", betegnelse: "Hasselnøttkrem med kakao",
    c: { base: "#e23c2e", dark: "#b43024", darkest: "#43120d" }, glass: ["kaviar-125", "sturz-277", "sturz-435", "organic-720"],
    hjerte: "Laget ved Oslofjorden", segl: ["uten", "palmeolje"],
    ingredienser: "<b>Hasselnøtter</b>, kakao, rørsukker, salt.",
    allergener: "<b>Hasselnøtter.</b> Kan inneholde spor av andre nøtter.",
    naering: ["2656 kJ / 643 kcal", "56,8 g", "4,8 g", "12,7 g", "10,3 g", "9,7 g", "14,9 g", "0,22 g"],
  },
  cashewdrom: {
    navn: "Cashewdrøm", tagline: "Cashew-kokos pålegg som redder dagen", betegnelse: "Cashew- og kokoskrem",
    c: { base: "#6fa99a", dark: "#4c7d71", darkest: "#394541" }, glass: ["kaviar-125", "sturz-277", "sturz-435"],
    hjerte: "Laget ved Oslofjorden", segl: ["vegansk"],
    ingredienser: "<b>Cashewnøtter</b>, kokosnøtt, rørsukker, salt.",
    allergener: "<b>Cashewnøtter.</b> Kan inneholde spor av andre nøtter.",
    naering: ["2537 kJ / 613 kcal", "50,7 g", "28,9 g", "22,9 g", "11,2 g", "8,8 g", "11,8 g", "0,19 g"],
  },
  "cashewdrom-med-jordbaer": {
    navn: "Jordbær", over: "Cashewdrøm", tagline: "Cashewdrøm, med sommer i", betegnelse: "Cashew- og kokoskrem med jordbær",
    c: { base: "#e2506e", dark: "#b54058", darkest: "#441821" }, glass: ["kaviar-125", "sturz-277"],
    hjerte: "Lokalt fra Oslofjord", segl: ["vegansk"],
    ingredienser: "Tørristede <b>cashewnøtter</b>, kokos, frysetørkede jordbær (10 %), rørsukker, havsalt.",
    allergener: "<b>Cashewnøtter.</b> Kan inneholde spor av andre nøtter, peanøtter og sesam.",
    naering: ["2409 kJ / 581 kcal", "46 g", "26 g", "25,7 g", "15,1 g", "9,4 g", "11,4 g", "0,30 g"],
  },
  "cashewdrom-med-matcha": {
    navn: "Matcha", over: "Cashewdrøm", tagline: "Grønn te møter kokos", betegnelse: "Cashew- og kokoskrem med matcha",
    c: { base: "#7fa233", dark: "#668229", darkest: "#26310f" }, glass: ["kaviar-125", "sturz-277"],
    hjerte: "Lokalt fra Oslofjord", segl: ["vegansk"],
    ingredienser: "Tørristede <b>cashewnøtter</b>, kokos, rørsukker, matcha (2 %), havsalt.",
    allergener: "<b>Cashewnøtter.</b> Kan inneholde spor av andre nøtter, peanøtter og sesam. Inneholder litt koffein.",
    naering: ["2508 kJ / 606 kcal", "49,8 g", "28,3 g", "22,5 g", "11,0 g", "9,4 g", "12,2 g", "0,30 g"],
  },
  pistasjel: {
    navn: "Pistasjel", tagline: "Pistasjkrem med sjel", betegnelse: "Pistasjkrem",
    c: { base: "#93a04a", dark: "#6f7a35", darkest: "#373921" }, glass: ["kaviar-125", "sturz-277"],
    hjerte: "Laget ved Oslofjorden", segl: ["vegansk"],
    /* Recipe (2 kg batch, decided 1 Dec 2026): ristet pistasj 1709 g, kakaosmør 140, jaggery 65, rørsukker 65,
       olivenolje 15, havsalt 6. Pistachio 85.45 %. The 20 g of extra cocoa butter (vs 120) came out of the sugar.
       Nutrition is CALCULATED from reference values (USDA FoodData Central: dry-roasted pistachio, cocoa butter, sugar,
       olive oil; typical jaggery; sea salt 97 % NaCl), EU energy factors. Swap in the pistachio supplier's spec sheet
       when you have it: pistachio is 85 % of the jar, so its numbers decide the table. */
    ingredienser: "Ristede <b>pistasjnøtter</b> (85 %), kakaosmør, rørsukker, jaggery, olivenolje, havsalt.",
    allergener: "<b>Pistasjnøtter.</b> Kan inneholde spor av andre nøtter.",
    naering: ["2480 kJ / 598 kcal", "46,9 g", "9,1 g", "21,7 g", "12,8 g", "8,8 g", "18,0 g", "0,31 g"],
  },
};

const NUT = ["Energi", "Fett", "hvorav mettede fettsyrer", "Karbohydrat", "hvorav sukkerarter", "Kostfiber", "Protein", "Salt"];

/* ---------- EAN-13 as SVG bars (when a variant has a GTIN) ---------- */
function ean13(code) {
  if (!/^\d{13}$/.test(code)) return "";
  const L = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
  const R = L.map((s) => s.split("").map((b) => (b === "0" ? "1" : "0")).join(""));
  const G = R.map((s) => s.split("").reverse().join(""));
  const P = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
  const d = code.split("").map(Number), par = P[d[0]];
  let bits = "101";
  for (let i = 1; i <= 6; i++) bits += (par[i - 1] === "L" ? L : G)[d[i]];
  bits += "01010";
  for (let i = 7; i <= 12; i++) bits += R[d[i]];
  bits += "101";
  const rects = [...bits].map((b, i) => (b === "1" ? `<rect x="${i}" y="0" width="1" height="60"/>` : "")).join("");
  return `<svg viewBox="0 0 95 70" preserveAspectRatio="none">${rects}<text x="47.5" y="69" font-size="9" text-anchor="middle" font-family="Space Mono">${code}</text></svg>`;
}

function label(p, g, ean) {
  const W = g.bredde, H = g.etikett_h, small = W * H < 8000; // mm²: under 80 cm²
  // type sizes in mm: body x-height ≥ 1.2 mm (DM Sans x-height ≈ 0.5 em → 2.4 mm), small labels ≥ 0.9 mm (1.8 mm)
  const body = small ? 1.8 : 2.4, s = H / 78; // s scales display type to the band height
  const kort = H < 50; // a short band: facts side by side in three columns, no heart
  const ink = p.c.darkest, frame = Math.max(1.6, 2.4 * s);
  const colL = kort ? 17 : Math.min(30, W * 0.15), colR = kort ? W * 0.53 : Math.max(48, W * 0.22);
  const eanBox = ean ? `<div class="ean">${ean13(ean)}</div>` : `<div class="ean mangler">EAN<br>mangler</div>`;
  const midL = colL, midW = W - 2 * frame - colL - colR; // the name area, in mm from the panel's left edge
  const rows = NUT.map((n, i) => `<div class="row${n.startsWith("hvorav") ? " sub" : ""}"><span>${n}</span><span>${p.naering ? p.naering[i] : "–"}</span></div>`).join("");
  const fakta1 = `<h3>Ingredienser</h3><p>${p.ingredienser}</p><h3>Allergener</h3><p>${p.allergener}</p>`;
  const fakta2 = `<h3>Næringsinnhold <small>/ pr. 100 g</small></h3>${rows}`;
  const fakta3 = `<h3>Oppbevaring</h3><p>Romtemperatur, tørt og mørkt. Rør før bruk.</p><h3>Best før <small>(ofte god etter)</small></h3><p>Se lokket.</p>`;
  const recoleta = fs.existsSync(local("Recoleta-SemiBold.otf")) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(local("Recoleta-SemiBold.otf"))})}` : "";
  const drip = (x, w, h, flip) => `<svg class="drip" style="left:${x}mm;width:${w}mm;height:${h}mm;${flip ? "bottom:0;transform:scaleY(-1)" : "top:0"}" viewBox="0 0 120 200" preserveAspectRatio="none"><path fill="${p.c.base}" d="M0 0h120v40c0 22-10 30-17 30s-11-8-11-20-8-16-14-6-4 28-4 70v40c0 16-8 26-16 26s-16-10-16-26V60C42 40 30 34 20 44S10 60 0 52Z"/></svg>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${recoleta}
@font-face{font-family:"Fraunces";font-weight:700;src:url(${font("fraunces", "fraunces-latin-700-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
@font-face{font-family:"Space Mono";font-weight:400;src:url(${font("space-mono", "space-mono-latin-400-normal.woff2")})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}mm;height:${H}mm;overflow:hidden}
body{background:${p.c.base};padding:${frame}mm;font:400 ${body}mm/1.22 "DM Sans",sans-serif;color:${ink}}
.panel{position:relative;width:100%;height:100%;background:#fffcf8;border-radius:${3.4 * s}mm;overflow:hidden;display:grid;grid-template-columns:${colL}mm 1fr ${colR}mm}
.drip{position:absolute;z-index:0}
.left{position:relative;padding:${2.6 * s}mm ${1.8 * s}mm;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start}
.prod{writing-mode:vertical-rl;transform:rotate(180deg);font-size:${body * (kort ? 0.95 : 0.92)}mm;line-height:1.22;max-height:${H * (kort ? 0.96 : 0.66)}mm}
.prod b{font-weight:700}
.prod .h{font:700 ${body * 1.15}mm/1.1 "Fraunces",Georgia,serif;color:${p.c.dark}}
.ean{width:${kort ? 15 : Math.min(22, W * 0.11)}mm;height:${kort ? 9 : Math.min(15, H * 0.2)}mm;flex:none}
.ean svg{width:100%;height:100%;fill:${ink}}
.ean.mangler{border:0.3mm dashed ${p.c.dark};font:400 ${body * 0.7}mm/1.2 "Space Mono";display:grid;place-items:center;text-align:center;color:${p.c.dark}}
.glass{display:flex;align-items:center;gap:1mm;font:400 ${body * 0.62}mm/1.1 "Space Mono"}
.glass i{display:block;width:${4.4 * s}mm;height:${4.4 * s}mm;background:${p.c.base};border-radius:0.6mm}
.mid{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 3mm}
.mark{height:${12 * s}mm}
.word{height:${4.2 * s}mm;margin-top:${1.4 * s}mm}
.over{font:700 ${5.4 * s}mm/1 "Recoleta","Fraunces",Georgia,serif;letter-spacing:.02em;text-transform:uppercase;color:${p.c.dark};opacity:.8;margin-top:${2.2 * s}mm}
.name{font:700 ${(p.over ? 11 : 9.4) * s}mm/0.95 "Recoleta","Fraunces",Georgia,serif;letter-spacing:${p.over ? "-.01em" : ".01em"};${p.over ? "" : "text-transform:uppercase;"}color:${p.c.base};text-shadow:${0.5 * s}mm ${0.45 * s}mm 0 ${p.c.darkest}33;margin-top:${(p.over ? 0.6 : 2.4) * s}mm}
.tag{font:700 ${Math.max(body, 2.9 * s)}mm/1.2 "DM Sans";margin-top:${1.4 * s}mm}
.bet{font:400 ${Math.max(body, 2.4 * s)}mm/1.2 "DM Sans";margin-top:${0.6 * s}mm;opacity:.85}
.gram{font:700 ${6.4 * s}mm/1 "Fraunces",Georgia,serif;margin-top:${2.6 * s}mm}
.web{font:400 ${Math.max(body * 0.9, 2.2 * s)}mm/1 "Space Mono";margin-top:${1.2 * s}mm;letter-spacing:.04em}
.heart{position:absolute;left:${midL + 4 * s}mm;top:${8 * s}mm;width:${17 * s}mm;z-index:2}
.heart span{position:absolute;inset:${3.2 * s}mm 0 auto;font:700 ${2.3 * s}mm/1.15 "Fraunces",Georgia,serif;color:#fffcf8;text-align:center}
.seal{position:absolute;left:${midL + midW - (kort ? 11 : 20 * s)}mm;bottom:${kort ? 1.2 : 6 * s}mm;width:${kort ? 9.5 : 15 * s}mm;height:${kort ? 9.5 : 15 * s}mm;z-index:2;transform:rotate(-10deg)}
.right{position:relative;z-index:1;padding:${2.4 * s}mm ${2.6 * s}mm ${1.6 * s}mm ${2.4 * s}mm;border-left:0.35mm solid ${p.c.base};${kort ? "display:grid;grid-template-columns:1.15fr 1.25fr .8fr;gap:0 2mm;align-content:start;padding-top:1.4mm" : ""}}
.right h3{font:700 ${body * 1.18}mm/1.05 "Fraunces",Georgia,serif;color:${p.c.dark};margin:${body * 0.55}mm 0 ${body * 0.2}mm}
.right h3:first-child{margin-top:0}
.right h3 small{font:400 ${body * 0.8}mm "DM Sans"}
.right p{margin:0}
.row{display:flex;justify-content:space-between;gap:1mm;font-weight:700;line-height:1.2}
.row.sub{font-weight:400}
.draft{position:absolute;z-index:3;right:${2 * s}mm;top:${1.2 * s}mm;font:700 ${body * 0.75}mm/1 "Space Mono";letter-spacing:.08em;color:#e23c2e;text-transform:uppercase}
</style></head><body><div class="panel">
  ${drip(midL + midW * 0.08, 10 * s, H * (kort ? 0.3 : 0.4))}${drip(midL + midW * 0.82, 13 * s, H * 0.2)}${drip(midL + midW * 0.03, 9 * s, H * 0.22, true)}${drip(midL + midW * 0.62, 11 * s, H * (kort ? 0.18 : 0.3), true)}
  <div class="left">
    <div class="prod"><span class="h">Produsent:</span><br><b>${PRODUSENT.navn}</b><br>${PRODUSENT.adresse}<br>${PRODUSENT.linjer.join("<br>")}</div>
    ${kort ? "" : `<div>${eanBox}<div class="glass" style="margin-top:1.4mm"><i></i><span>Sorteres<br>som glass</span></div></div>`}
  </div>
  <div class="mid">
    <img class="mark" src="${url(path.join(SRC, "logo-mark.png"))}">
    <img class="word" src="${url(path.join(SRC, "logo-wordmark.png"))}">
    ${p.over ? `<div class="over">${p.over}</div>` : ""}
    <div class="name">${p.navn}</div>
    ${kort ? "" : `<div class="tag">${p.tagline}</div>`}
    <div class="bet">${p.betegnelse}</div>
    <div class="gram">${g.gram} g</div>
    <div class="web">www.nøttanrop.no</div>
  </div>
  <div class="right">${kort ? `<div>${fakta1}</div><div>${fakta2}</div><div>${fakta3}<div style="margin-top:1.2mm;display:flex;gap:1.4mm;align-items:end">${eanBox}<div class="glass"><i></i><span>Sorteres<br>som glass</span></div></div></div>` : fakta1 + fakta2 + fakta3}</div>
  ${H >= 50 ? `<svg class="heart" viewBox="0 0 100 120"><path fill="${p.c.darkest}" d="M50 30C40 8 0 10 0 40c0 26 30 40 46 60 2 3 2 12 0 18h4c2-6 1-15 4-18C70 80 100 66 100 40 100 10 60 8 50 30Z"/></svg><div class="heart" style="height:0"><span>${p.hjerte.replace(" ", "<br>")}</span></div>` : ""}
  ${kort ? "" : `<svg class="seal" viewBox="0 0 150 150"><path fill="${p.c.darkest}" d="${scallop(75, 75, 72, 64, 14)}"/>${p.segl.length > 1
    ? `<text x="75" y="70" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="34" fill="#fffcf8">${p.segl[0]}</text><text x="75" y="98" text-anchor="middle" font-family="DM Sans" font-size="17" fill="#fffcf8">${p.segl[1]}</text>`
    : `<text x="75" y="84" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="30" fill="#fffcf8">${p.segl[0]}</text>`}</svg>`}
  ${p.utkast ? `<div class="draft">${p.utkast}</div>` : ""}
</div></body></html>`;
}

function scallop(cx, cy, R, r, n) {
  let d = "";
  for (let i = 0; i <= n * 2; i++) { const a = (Math.PI * i) / n, rad = i % 2 ? r : R; d += (i ? "L" : "M") + (cx + rad * Math.cos(a)).toFixed(1) + " " + (cy + rad * Math.sin(a)).toFixed(1); }
  return d + "Z";
}

// GTINs per product and weight, when you have them from GS1: { "mandelykke-250": "7090071940001", … }
const EAN = {};

(async () => {
  const only = process.argv.slice(2), b = await chromium.launch(), made = [];
  const PX = 96 / 25.4; // CSS px per mm
  for (const [id, p] of Object.entries(P)) {
    if (only.length && !only.includes(id)) continue;
    for (const gid of p.glass) {
      const g = GLASS[gid];
      const pg = await b.newPage({ viewport: { width: Math.round(g.bredde * PX), height: Math.round(g.etikett_h * PX) }, deviceScaleFactor: 300 / 96 });
      const f = path.join(OUT, `_${id}-${g.gram}.html`); fs.writeFileSync(f, label(p, g, EAN[`${id}-${g.gram}`]));
      await pg.goto(url(f), { waitUntil: "load" }); await pg.evaluate(() => document.fonts.ready);
      // guard: nothing may spill out of the facts column
      const spill = await pg.evaluate(() => {
        const pb = document.querySelector(".panel").getBoundingClientRect(); let worst = 0;
        document.querySelectorAll(".right *, .mid > *, .prod").forEach((e) => { const r = e.getBoundingClientRect(); worst = Math.max(worst, r.bottom - pb.bottom, pb.top - r.top); });
        return worst;
      });
      const png = path.join(OUT, `nan-etikett-${id}-${g.gram}g.png`);
      await pg.screenshot({ path: png }); await pg.close(); fs.unlinkSync(f);
      made.push(`${id} ${g.gram} g · ${g.bredde} × ${g.etikett_h} mm${spill > 1 ? `  !! faktakolonnen er ${Math.round(spill / PX * 10) / 10} mm for lang` : ""}`);
    }
  }
  await b.close();
  const { execFileSync } = require("child_process");
  for (const f of fs.readdirSync(OUT)) if (f.endsWith(".png"))
    execFileSync("python3", ["-c", `from PIL import Image;im=Image.open("${path.join(OUT, f)}");im.thumbnail((1600,1600));im.save("${path.join(OUT, f.replace(".png", ".webp"))}",quality=85)`]);
  console.log(made.join("\n"));
})();
