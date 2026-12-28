/* Etiketter v8 — «Riso»: labels in the website's 1960s print look, from Lego's prototype on the
   Emballasjesystem 2027 canvas (v8 · Cashewdrøm jordbær, see ref/).
   Run:  node art/etiketter-v8/etiketter.js [produkt …] [--str 700,400]   → art/etiketter-v8/out/
   One script, seven jar sizes, ten flavours. Per flavour only these change: scene, key/plate/accent colour,
   sticker, texts and GTIN. Everything is drawn in mm and rendered at 300 dpi. */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = require("./produkter");
const GTIN = require("./gtin"); // gtin.csv er kilden for alle strekkoder

const DIR = __dirname, ROOT = path.join(DIR, "..", "..");
// UTKAST=1: the front-budget draft for the shelf sizes (Lego 16 Dec: 250/400 g lead with clean, reliable, really good product)
const UTKAST = process.env.UTKAST === "1";
const OUT = path.join(DIR, UTKAST ? "out/utkast" : "out");
fs.mkdirSync(OUT, { recursive: true });
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
const recoletaFile = path.join(ROOT, "fonts-local", "Recoleta-SemiBold.otf"); // licensed, git-ignored

/* Sizes in mm, from Bricol's technical drawings (bricol.sk product images, read 15 Dec 2026).
   Width = circumference of the glass BODY − 16 mm: a 12 mm seal strip plus 2 mm air each side (Lego, 15 Dec).
   Height = the straight label panel − 3 mm (1.5 mm air top and bottom). Panel values marked ≈ are measured
   off the drawing's scale (Kaviár, Sturz 0.435) or inferred from the sibling jars (Organic 0.41); the rest are
   dimensioned on the drawing. The Sturz jars' bodies are narrower than their finish: Ø63.2 (0.277), Ø77.3 (0.435). */
const SEGL = 16, LUFT = 3;
const omkrets = (d) => Math.round((Math.PI * d - SEGL) * 2) / 2;
const STR = {
  700: { d: 85.4, H: 154.8, panel: 126.5, serie: "ny", glass: "Organic 0.72 T.O. 82 Deep · Ø85,4 × 154,8" },
  400: { d: 85.4, H: 94.5, panel: 66, anslag: true, serie: "ny", glass: "Organic 0.41 T.O. 82 Deep · Ø85,4 × 94,5" },
  250: { d: 85.4, H: 68.9, panel: 42.9, serie: "ny", glass: "Organic 0.29 T.O. 82 Deep · Ø85,4 × 68,9" },
  120: { d: 69.3, H: 53.2, panel: 28.8, serie: "ny", glass: "Organic 0.136 T.O. 66 Deep · Ø69,3 × 53,2" },
  350: { d: 77.3, H: 114.5, panel: 93, anslag: true, serie: "gammel", glass: "Sturz Vysoký Rovný 0.435 T.O. 82 · Ø77,3 × 114,5" },
  230: { d: 63.2, H: 113, panel: 87.4, serie: "gammel", glass: "Sturz Rovný 0.277 T.O. 66 · Ø63,2 × 113" },
  85: { d: 59.8, H: 60, panel: 40.6, anslag: true, serie: "gammel", glass: "Kaviár 0.125 T.O. 66 · Ø59,8 × 60" },
};
for (const s of Object.values(STR)) { s.b = omkrets(s.d); s.h = Math.floor((s.panel - LUFT) * 2) / 2; }
// layout class by label height
/* EU 1169/2011 art. 13(2) + Annex I(10): for a cylinder the "largest surface" is 40 % of height × circumference.
   Under 80 cm² the mandatory text needs x-height ≥ 0.9 mm, else ≥ 1.2 mm. */
const xMin = (s) => (0.4 * s.H * Math.PI * s.d >= 8000 ? 1.2 : 0.9);
const klasse = (h) => (h >= 100 ? "hoy" : h >= 60 ? "mid" : h >= 40 ? "lav" : "stripe");

const NUT = ["Energi", "Fett", "– hvorav mettede fettsyrer", "Karbohydrat", "– hvorav sukkerarter", "Kostfiber", "Protein", "Salt"];
const NUTK = ["energi", "fett", "mettede", "karbohydrat", "sukkerarter", "fiber", "protein", "salt"];
const OPPB = "Oppbevares i romtemperatur, helst 18–22 °C, unna direkte sol."; // Lego 15 Dec
const HOLDBAR = "Holdbar 12 mnd. uåpnet.";
const ADR = { web: "nottanrop.no", adr: "Nessetveien 75, 1407&nbsp;Vinterbro", firma: "Ramen&nbsp;&amp;&nbsp;Pho&nbsp;AS", org: "org.nr. 827 387 932", tlf: "929 70 305" };

function ean13(code) {
  if (!/^\d{13}$/.test(code || "")) return "";
  const L = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
  const R = L.map((s) => s.split("").map((b) => (b === "0" ? "1" : "0")).join(""));
  const G = R.map((s) => s.split("").reverse().join(""));
  const PAR = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
  const d = code.split("").map(Number), par = PAR[d[0]];
  let bits = "101";
  for (let i = 1; i <= 6; i++) bits += (par[i - 1] === "L" ? L : G)[d[i]];
  bits += "01010";
  for (let i = 7; i <= 12; i++) bits += R[d[i]];
  bits += "101";
  const rects = [...bits].map((b, i) => (b === "1" ? `<rect x="${i}" y="0" width="1" height="${[0,1,2,45,46,47,48,49,92,93,94].includes(i) ? 100 : 88}"/>` : "")).join("");
  // bars stretch to the box (a strip label can lower the bars, not narrow them); digits sit under them as text
  return `<svg viewBox="0 0 95 100" preserveAspectRatio="none">${rects}</svg><div class="sifre"><span>${code[0]}</span><span>${code.slice(1, 7)}</span><span>${code.slice(7)}</span></div>`;
}

// postmark: place over the top, «LAGET FOR HÅND · EST. 2025» upright along the bottom (Lego 28.12.2026: «C year below»), fjord waves, printed in brown
const stempel = (id) => `<svg class="stempel" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="t${id}" d="M12 50 a38 38 0 0 1 76 0"/><path id="b${id}" d="M7.6 50 a42.4 42.4 0 0 0 84.8 0"/></defs>
<circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" stroke-width="1.4"/>
<text font-family="DM Mono" font-size="6.3" letter-spacing="-0.07" text-anchor="middle" fill="currentColor"><textPath href="#t${id}" startOffset="50%">VED OSLOFJORDEN · VINTERBRO</textPath></text>
<text font-family="DM Mono" font-size="6.3" letter-spacing="0.53" text-anchor="middle" fill="currentColor"><textPath href="#b${id}" startOffset="50%">LAGET FOR HÅND · EST. 2025</textPath></text>
<path d="M8 49 l3.4 2 l3.4-2 M85.2 49 l3.4 2 l3.4-2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<path d="M30 58 q5 -4 10 0 t10 0 t10 0 t10 0 M28 64 q5 -4 10 0 t10 0 t10 0 t10 0 M33 70 q5 -3 9 0 t9 0 t9 0" fill="none" stroke="currentColor" stroke-width="1.6"/>
<path d="M36 52 l8 -14 l5 7 l4 -5 l9 12 z" fill="currentColor"/><circle cx="62" cy="37" r="3.4" fill="currentColor"/></svg>`;

const ikon = {
  web: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`,
  pin: `<svg viewBox="0 0 24 24"><path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z" fill="#c8385a"/><circle cx="12" cy="10" r="2.6" fill="#fbf7f3"/></svg>`,
  hus: `<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v10H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 21v-6h4v6" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  boks: `<svg viewBox="0 0 24 24"><path d="M3 7h18v4H3zM5 11h14v9H5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 14h4" stroke="currentColor" stroke-width="2"/></svg>`,
};

function etikett(id, p, gram, HC) {
  const s = STR[gram], k = klasse(s.h);
  const scene = path.join(DIR, "scener", `${id}.webp`);
  const sticker = path.join(ROOT, "carousel/art/notter", `nan-ill-${p.sticker}-512.webp`);
  const gtin = GTIN.hent(`${id}:${gram}`);
  // type sizes in mm (EU 1169/2011: x-height ≥ 1.2 mm on labels ≥ 80 cm², ≥ 0.9 mm below; DM Sans x-height ≈ 0.5 em)
  const T = { hoy: { body: 2.75, navn: 18, smak: 10, mono: 2.0 }, mid: { body: 2.5, navn: 12.5, smak: 7, mono: 1.8 },
              lav: { body: 2.3, navn: 7.6, smak: 4.8, mono: 1.6 }, stripe: { body: 1.95, navn: 5.6, smak: 3.6, mono: 1.4 } }[k];
  const S250 = k === "stripe" && gram === 250; // Lego 16 Dec: 250 g should read like the 400 g – big name, pill, sticker, weight to the side
  if (S250) Object.assign(T, { navn: 10.5, smak: 5.4 });
  // front budget: logo, name, product truth, weight, scene. No pill, sticker or postmarks; Helt Nøtta stays on the phone card at the seam
  const FB = UTKAST && (gram === 250 || gram === 400);
  if (FB) Object.assign(T, gram === 400 ? { navn: 16, smak: 8.4 } : { navn: 12, smak: 6 });
  const sceneH = { hoy: 64, mid: 60, lav: 36, stripe: 34 }[k]; // Lego 16 Dec: more picture // % of height
  const kol = k === "lav" ? 3 : s.b * .38 > 62 ? 3 : 2; // small-size table columns
  const naering = p.naering
    ? (k === "hoy"
        ? `<div class="pill">Næringsinnhold · per 100 g</div><div class="tab">${NUT.map((n, i) => `<div><span>${n}</span><span>${p.naering[i]}</span></div>`).join("")}</div>`
        : k === "mid"
        ? `<div class="pill">Næringsinnhold · per 100 g</div><div class="tab2">${NUTK.map((n, i) => `<div><span>${n}</span><span>${p.naering[i].replace(" / ", " / ")}</span></div>`).join("")}</div>`
        : (() => {
            const cell = (j, cls) => `<div${cls ? ` class="${cls}"` : ""}><span>${NUTK[j]}</span><span>${p.naering[j]}</span></div>`;
            const rest = [1, 2, 3, 4, 5, 6].map((j, i) => cell(j, i % kol === 0 ? "f" : "")).join("");
            return `<div class="pill">Næring · per 100 g</div><div class="tab3">${kol === 3 ? `${cell(0, "e e2")}${cell(7, "")}${rest}` : `${cell(0, "e")}${rest}${cell(7, "f s")}`}</div>`;
          })())
    : `<span class="utkast">NÆRINGSINNHOLD MANGLER – analyse</span> `;
  const oppb = `${p.oppbevaring || OPPB} ${HOLDBAR}`;
  const info = (k === "hoy" || k === "mid")
    ? `<div class="panel info"><div class="pill">Ingredienser</div><p>${p.ingredienser} ${p.allergener}</p>${naering}
       <p class="oppb">${oppb}</p>${p.opprinnelse ? `<p class="opp"><img src="${url(sticker)}">${p.opprinnelse}</p>` : ""}${FB ? "" : stempel(id + gram)}</div>`
    : `<div class="panel info liten"><p><b>Ingredienser:</b> ${p.ingredienser} ${p.allergener}</p>${naering}
       ${s.h >= 30 ? `<p class="oppb">${oppb}${p.opprinnelse ? " " + p.opprinnelse + "." : ""}</p>` : ""}${stempel(id + gram + "l").replace('class="stempel"', 'class="stempel s4"')}</div>`;
  const M = { hoy: 4, mid: 3.5, lav: 3, stripe: 2.5 }[k]; // one margin for every edge
  /* «Rundt glasset» grid: the jar is read from four sides. Front = the label's centre, opposite the seam.
     Two columns mirror each other round the seam: same width, same distance from the strip, same top line,
     same bottom line. Left column = what is in the jar, right column = who to call + barcode at the seam.
     HC (card band height) is measured over every flavour of the size, so a size reads the same in all ten. */
  const RB = { hoy: 2.4, mid: 2, lav: 1.6, stripe: 1.3 }[k]; // metallic frame in the flavour colour (own spot plate)
  const Mt = k === "stripe" ? RB + .9 : M;
  // column width, the same on both sides of the seam (Lego 16 Dec: give the room back to the picture and the name)
  const Wc = k === "hoy" ? 66 : k === "mid" ? Math.max(s.b * .25, 58) + 2 : /* Lego 18.12.2026: body 2.5 mm on medium labels; card 2 mm wider so matcha 400 g fits */ s.h < 30 ? 76 : gram === 250 ? 70 : 62;
  // 120 g is the one label too short for a turned barcode: its right column is wider, and the front centres between the columns
  const Wr = s.h < 30 ? 80 : Wc;
  const band = k === "stripe" ? s.h - 2 * Mt : 0; // only the strips fill the height; on taller labels cards keep their natural height
  // barcode: EAN-13 at 80 % (90 % on 700 g), turned 90° (bars horizontal, GS1's choice for curved packs) wherever it fits
  const ES = k === "hoy" ? 0.9 : 0.8, EW = 37.29 * ES, EH = 25.93 * ES, rot = s.h >= 30;
  const xL = M + Wc, xR = s.b - M - Wr, c = s.h < 30 ? (xL + xR) / 2 : s.b / 2, dd = (xR - xL) / 4; // front zone and its two halves
  const ekorn = `<img class="ekorn" src="${url(path.join(ROOT, "carousel/art/nan-ill-heltnotta-telefon-800.webp"))}">`;
  const stempel2 = !FB && (k === "hoy" || k === "mid") ? stempel(id + gram + "b").replace('class="stempel"', 'class="stempel s2"') : "";
  const head = `<div class="tape"></div><div class="tlfhead"><span>Telefonbeskjed</span><span>Haster</span></div>`;
  const kontakt = k === "stripe"
    ? (s.h >= 30
      ? `<div class="panel tlf">${head}<div class="tlfbody">${ekorn}<div class="nod">Ved nøtt&#8209;nød<br>ring oss:</div><div class="nr">${ADR.tlf}</div><p>${ADR.web} · ${ADR.firma}<br>${ADR.adr}</p><p class="batch"><b>Batch og best før: se lokket.</b></p></div></div>`
      : `<div class="panel tlf">${head}<div class="tlfbody">${ekorn}<p><b>Ved nøtt-nød ${ADR.tlf}</b> · ${ADR.web}<br>${ADR.firma} · ${ADR.adr}${s.h < 30 ? `<br>${oppb}${p.opprinnelse ? " " + p.opprinnelse + "." : ""}` : ""}</p><p class="batch"><b>Batch og best før: se lokket.</b></p></div></div>`)
    : `<div class="panel tlf">${head}<div class="tlfbody">${ekorn}${k === "lav" ? `<div class="nod">Ved nøtt-nød ring oss: <span class="nr">${ADR.tlf}</span></div>` : `<div class="nod">Ved nøtt&#8209;nød<br>ring oss:</div><div class="nr">${ADR.tlf}</div>`}
       ${k === "hoy"
         ? `<ul><li>${ikon.web}${ADR.web}</li><li>${ikon.pin}${ADR.adr}</li><li>${ikon.hus}${ADR.firma} · ${ADR.org}</li><li>${ikon.boks}Batch og best før: se lokket</li></ul>`
         : k === "mid"
         ? `<ul><li>${ikon.web}${ADR.web} · ${ADR.firma}</li><li>${ikon.pin}${ADR.adr}</li><li>${ikon.boks}Batch og best før: se lokket</li></ul>`
         : `<p>${ADR.web} · ${ADR.firma} · ${ADR.adr}<br>${oppb}${p.opprinnelse ? " " + p.opprinnelse + "." : ""} <b>Batch og best før: se lokket.</b></p>`}</div>${stempel2}</div>`;
  // no GTIN yet: faint placeholder bars under a stamp, so the layout reads as it will print
  const ean = `<div class="ean">${gtin ? ean13(gtin) : `<div class="dummy">${ean13("7090071000000")}</div><span class="mangler">GTIN mangler</span>`}</div>`;
  const recoleta = fs.existsSync(recoletaFile) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(recoletaFile)})}` : "";

  return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>
${recoleta}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:500;src:url(${font("dm-sans", "dm-sans-latin-500-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:400;src:url(${font("dm-mono", "dm-mono-latin-400-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("dm-mono", "dm-mono-latin-500-normal.woff2")})}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3a2512;--paper:#fbf7f3;--key:${p.key};--plate:${p.plate};--aks:${p.aksent};--b:${T.body}mm;
  --met:linear-gradient(100deg,color-mix(in srgb,var(--aks) 62%,#1a0d05) 0%,color-mix(in srgb,var(--aks) 55%,#fff) 20%,var(--aks) 38%,color-mix(in srgb,var(--aks) 70%,#1a0d05) 56%,color-mix(in srgb,var(--aks) 58%,#fff) 76%,var(--aks) 100%)}
.ramme{position:absolute;inset:0;z-index:8;pointer-events:none;border:${RB}mm solid transparent;border-image:var(--met) 1}
.ramme::after{content:"";position:absolute;inset:0;border:.25mm solid rgba(58,37,18,.6)}
html,body{width:${s.b}mm;height:${s.h}mm;overflow:hidden}
body{position:relative;background:var(--paper);color:var(--ink);font:400 var(--b)/1.32 "DM Sans",sans-serif;-webkit-font-smoothing:antialiased}
b{font-weight:700}
.scene{position:absolute;left:0;right:0;bottom:0;height:${sceneH}%;background:url(${url(scene)}) 50% 100%/cover no-repeat;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 38%);mask-image:linear-gradient(to bottom,transparent 0,#000 38%)}
.grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.55;pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");background-size:30mm 30mm}
.pill{display:inline-block;font:500 ${Math.max(T.mono, xMin(s) / 0.49)}mm/1 "DM Mono",monospace;letter-spacing:.08em;text-transform:uppercase;padding:.55mm 1.8mm .45mm;
  border:.28mm solid var(--ink);border-radius:9mm;background:var(--paper);box-shadow:.45mm .45mm 0 var(--aks);margin:0 0 1.1mm}
.panel{position:absolute;z-index:1}
.panel::before{content:"";position:absolute;inset:0;transform:translate(1.1mm,1.1mm);z-index:-2;border-radius:2mm;
  background:radial-gradient(circle,var(--ink) 30%,transparent 38%) 0 0/.62mm .62mm;opacity:.6}
.panel::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:2mm;background:var(--paper);border:.32mm solid var(--ink)}
.info{left:3.5mm;top:3mm;padding:2.2mm 2.6mm}
.info p{margin:0 0 1.2mm}
.tab div,.tab2 div{display:flex;justify-content:space-between;gap:3mm;border-bottom:.15mm solid rgba(58,37,18,.35);padding:.25mm 0}
.tab{margin-bottom:1.4mm}
.tab2{display:grid;grid-template-columns:1fr 1fr;column-gap:4mm;margin-bottom:1.2mm}
.tab2 div{border:0;padding:0}
.tab2 div:first-child{grid-column:1/-1}
.liten{padding:1.5mm 2mm 1.6mm}.liten p{margin:0 0 .9mm;line-height:1.22}.liten .pill{margin-bottom:.6mm}
.tab3{display:grid;grid-template-columns:repeat(var(--kol),1fr);margin-bottom:.9mm;border-top:.2mm solid var(--ink)}
.tab3 div{display:flex;justify-content:space-between;gap:1.2mm;padding:.2mm 1.1mm;border-bottom:.15mm solid rgba(58,37,18,.4);line-height:1.2}
.tab3 div:not(.e):not(.f){border-left:.15mm solid rgba(58,37,18,.4)}
.tab3 .e{grid-column:1/-1;padding-left:0;font-weight:700}.tab3 .e2{grid-column:span 2}.tab3 .s{grid-column:1/-1}
.tab3 .f{padding-left:0}
.tab3 span:last-child{white-space:nowrap}
.opp{display:flex;align-items:center;gap:1.4mm;margin:0!important}
.opp img{width:${T.body * 1.6}mm;height:${T.body * 1.6}mm;object-fit:contain}
.utkast{font:500 ${T.mono}mm/1.2 "DM Mono";color:#fff;background:#c8385a;padding:.3mm 1mm;letter-spacing:.06em}
.tlfhead span:first-child{margin-left:${k === "hoy" || k === "mid" ? (k === "hoy" ? 6 : 4.2) : 0}mm}
.stempel.s2{right:auto;bottom:auto;left:-${k === "hoy" ? 9.5 : 5.5}mm;top:-${k === "hoy" ? 7.5 : 4.5}mm;width:${k === "hoy" ? 15 : 10.5}mm;transform:rotate(12deg);z-index:3;opacity:.7}
.stempel{position:absolute;width:${k === "hoy" ? 17 : 12}mm;right:-${k === "hoy" ? 4 : k === "mid" ? 7 : 5}mm;bottom:-${k === "hoy" ? 15 : k === "mid" ? 7 : 5}mm;color:#7a4a26;opacity:.78;transform:rotate(-14deg);mix-blend-mode:multiply}
.flat{position:absolute;left:3mm;top:2.2mm;font-size:var(--b);line-height:1.28}
.mitte{position:absolute;left:50%;transform:translateX(-50%);text-align:center;display:flex;flex-direction:column;align-items:center}
.logo{display:flex;flex-direction:column;align-items:center}
.logo .m{height:${{ hoy: 12, mid: 7.5, lav: 5.2, stripe: 3.6 }[k]}mm}
.logo .w{height:${{ hoy: 3.6, mid: 2.4, lav: 1.8, stripe: 1.3 }[k]}mm;margin-top:${k === "hoy" ? 1.6 : .8}mm}
.navn{font:600 ${T.navn}mm/0.95 "Recoleta",Georgia,serif;color:transparent;background:var(--met);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(${T.navn * .02}mm ${T.navn * .02}mm 0 rgba(58,37,18,.78));padding:0 .4mm;margin-top:${k === "hoy" ? 2.4 : 1.2}mm;letter-spacing:-.01em;white-space:nowrap}
.smak{font:600 ${T.smak}mm/1 "Recoleta",Georgia,serif;color:var(--key);margin-top:.2mm}
.bet{font:500 ${T.body * 1.05}mm/1.2 "DM Sans";text-wrap:balance;margin-top:${k === "hoy" ? 1.6 : .8}mm}
.mitte .pill{margin:${k === "hoy" ? 1.8 : 1}mm 0 0;font-size:${T.mono * .85}mm}
.info{left:${M}mm;top:${Mt}mm;width:${Wc}mm;${band ? `height:${band}mm;` : ""}display:flex;flex-direction:column}
.info .oppb{margin-top:auto}
.kh{position:absolute;right:${M}mm;top:${Mt}mm;width:${Wr}mm;${band ? `height:${band}mm;` : ""}display:flex;flex-direction:row;align-items:${band ? "stretch" : "flex-start"};gap:${k === "stripe" ? 1.6 : 2.2}mm;z-index:1}
.eanr{position:relative;flex:none;width:${EH}mm;min-height:${EW}mm;align-self:stretch}
.kh .eanr .ean{position:absolute;left:50%;top:50%;width:${EW}mm;height:${EH}mm;transform:translate(-50%,-50%) rotate(-90deg)}
.kh .tlf{position:relative;flex:1 1 auto;display:flex;flex-direction:column;overflow:visible}
.tlfbody{flex:1;display:flex;flex-direction:column}.tlf ul,.tlf .batch{margin-top:auto}
.stempel.s4{width:${s.h < 30 ? 8.5 : 11}mm;right:-${s.h < 30 ? 9.5 : 12.5}mm;bottom:${s.h < 30 ? .4 : 1}mm;transform:rotate(-12deg);opacity:.8;z-index:3}
.stempel.s3{right:9.5mm;left:auto;top:.8mm;bottom:auto;width:11mm;transform:rotate(10deg);z-index:4;opacity:.72}
.kh > .ean{position:relative;flex:none;width:${EW}mm;align-self:stretch}
.mitte{left:${c}mm}
.tlfhead{display:flex;justify-content:space-between;background:var(--met);color:#fff;font:500 ${T.mono * .85}mm/1 "DM Mono";letter-spacing:.1em;text-transform:uppercase;padding:.8mm 2.2mm;border-radius:1.6mm 1.6mm 0 0}
.tlfbody{position:relative;padding:1.8mm 2.4mm 2.2mm}
.tape{position:absolute;left:38%;top:-${k === "hoy" ? 1.8 : 1.3}mm;width:${k === "hoy" ? 13 : 9}mm;height:${k === "hoy" ? 3.4 : 2.4}mm;background:rgba(222,206,176,.82);transform:rotate(-5deg);z-index:2;box-shadow:0 .2mm .4mm rgba(58,37,18,.15)}
.nod{font:600 ${T.body * (k === "lav" ? 1.3 : 1.55)}mm/1.05 "Recoleta",serif}
.nr{font:500 ${T.body * (k === "lav" ? 1.35 : 1.6)}mm/1.1 "DM Mono";color:var(--ink);text-shadow:.35mm .35mm 0 #e48aa0;letter-spacing:.04em;white-space:nowrap;margin:.6mm 0 1.4mm}
.tlf ul{list-style:none}.tlf li{display:flex;align-items:center;gap:1.4mm;margin:.35mm 0}
.tlf li svg{width:${T.body * 1.15}mm;height:${T.body * 1.15}mm;flex:none}
.ekorn{position:absolute;right:${{ hoy: 2.4, mid: 1.8, lav: 1.2, stripe: 1 }[k]}mm;top:${{ hoy: 1.4, mid: 1, lav: .4, stripe: .3 }[k]}mm;width:${{ hoy: 9, mid: 7.5, lav: 7.6, stripe: 6.2 }[k]}mm}
${k === "hoy" || k === "mid" ? `.tlf .nod{white-space:nowrap}.tlf .nr{font-size:${T.body * 1.45}mm}.ekorn{top:${1.2 + T.body * 1.55 * 1.05}mm!important}` : ""}
.tlfbody{padding-right:${{ hoy: 2.4, mid: 2.4, lav: 9.6, stripe: 7.8 }[k]}mm!important}
.tlf ul,.tlf .nr,.tlf .nod{position:relative}
.ean{position:absolute;background:#fff;border:.3mm solid var(--ink);border-radius:1.6mm;padding:${M * .3}mm ${M * .4}mm;z-index:3}
.ean{display:flex;flex-direction:column;align-items:stretch;justify-content:stretch}
.ean svg{flex:1;width:100%;min-height:0;fill:var(--ink)}
.ean .sifre{display:grid;grid-template-columns:7% 46.5% 46.5%;font:500 ${T.mono * 1.05}mm/1 "DM Mono";letter-spacing:.12em;text-align:center;margin-top:.4mm}
.ean .sifre span:first-child{text-align:left}
.ean{overflow:hidden}.ean .dummy{position:absolute;inset:${M * .3}mm ${M * .4}mm;opacity:.16}.ean .dummy{display:flex;flex-direction:column}
.ean .mangler{position:absolute;left:50%;top:42%;translate:-50% -50%;font:500 ${T.mono * 1.05}mm/1 "DM Mono";letter-spacing:.08em;text-transform:uppercase;color:#c8385a;border:.3mm solid #c8385a;border-radius:.8mm;padding:.6mm 1.2mm;background:rgba(255,255,255,.85);transform:rotate(-6deg)}
.tlf p{line-height:1.22}.tlf li{line-height:1.2}
.vekt{position:absolute;z-index:3;font:500 ${{ hoy: 8, mid: 6, lav: 5, stripe: 3.6 }[k]}mm/1 "DM Mono";letter-spacing:.04em;background:var(--paper);border:.35mm solid var(--ink);border-radius:20mm;
  padding:${{ hoy: 1.6, mid: 1.2, lav: 1, stripe: .7 }[k]}mm ${{ hoy: 4.4, mid: 3.4, lav: 2.8, stripe: 2 }[k]}mm;box-shadow:.9mm .9mm 0 var(--aks)}
.sticker{position:absolute;z-index:2;filter:drop-shadow(0 0 0 var(--paper)) drop-shadow(.35mm 0 0 #fff) drop-shadow(-.35mm 0 0 #fff) drop-shadow(0 .35mm 0 #fff) drop-shadow(0 -.35mm 0 #fff) drop-shadow(.6mm .6mm 0 rgba(58,37,18,.55))}
${k === "hoy" || k === "mid" ? `
.mitte{top:${k === "hoy" ? 5 : 3.6}mm}
.vekt{left:${c + dd}mm;transform:translateX(-50%);bottom:${M + 1}mm}
.sticker{width:${k === "hoy" ? 24 : s.h * .27}mm;left:${c - dd}mm;transform:translateX(-50%);bottom:${M}mm}` : ""}
${k === "stripe" ? `
.info{--kol:${kol}}.mitte{top:1.4mm}
${s.h < 30 ? `.logo .m{display:none}.liten{padding:1.1mm 1.8mm 1mm}.liten p{margin:0 0 .5mm;line-height:1.16}.liten .pill{margin-bottom:.4mm;padding:.4mm 1.6mm .3mm}` : ""}
.tlf{font-size:${T.body * .92}mm;z-index:3}.tlfbody{padding:.7mm 1.4mm .8mm}.tlfhead{padding:.45mm 1.4mm;font-size:${T.mono * .8}mm}
${S250 ? `.mitte{top:2mm}.logo .m{height:4.6mm}.logo .w{height:1.7mm}.navn{margin-top:.9mm}.bet{font-size:${T.body * 1.12}mm}
.vekt{left:${c + dd * 1.25}mm;transform:translateX(-50%);bottom:${Mt + .8}mm;font-size:4.4mm}
.sticker{width:12.5mm;left:${c - dd * 1.25}mm;transform:translateX(-50%);bottom:${Mt}mm}` : `.vekt{left:${c}mm;transform:translateX(-50%);bottom:${s.h * .14}mm}
.sticker{display:none}`}` : ""}
${FB ? `.sticker{display:none!important}.vekt{left:${c}mm!important;transform:translateX(-50%)!important;bottom:${gram === 400 ? M + 1.2 : Mt + .9}mm!important}
.bet{font-size:${T.body * (gram === 400 ? 1.25 : 1.15)}mm;font-weight:500;margin-top:${gram === 400 ? 1.6 : 1}mm;text-shadow:0 0 .6mm var(--paper),0 0 1.2mm var(--paper),0 0 1.8mm var(--paper)}
.mitte{top:${gram === 400 ? 4.2 : 2.2}mm!important}` : ""}
</style></head><body data-k="${k}" data-xmin="${xMin(s)}">
<div class="scene"></div>
${info}
<div class="mitte"><div class="logo"><img class="m" src="${url(path.join(ROOT, "art/nye-glass/src/logo-mark.png"))}"><img class="w" src="${url(path.join(ROOT, "art/nye-glass/src/logo-wordmark.png"))}"></div>
<div class="navn">${p.navn}</div>${p.smak ? `<div class="smak">${p.smak}</div>` : ""}<div class="bet">${p.betegnelse}</div>
${(k === "stripe" && !S250) || FB ? "" : `<div class="pill">${p.tid.join(" · ")}</div>`}</div>
<div class="kh">${kontakt}${rot ? `<div class="eanr">${ean}</div>` : ean}</div>
<img class="sticker" src="${url(sticker)}">
<div class="vekt">${(p.vekt && p.vekt[gram]) || gram} g</div>
<div class="ramme"></div>
<div class="grain"></div>
</body></html>`;
}

(async () => {
  const args = process.argv.slice(2);
  const si = args.indexOf("--str");
  const sizes = si >= 0 ? args[si + 1].split(",").map(Number) : Object.keys(STR).map(Number);
  const only = args.filter((a, i) => !a.startsWith("--") && !(si >= 0 && i === si + 1));
  const PX = 96 / 25.4, made = [];
  const b = await chromium.launch();
  const HC = {}; // no card band any more: taller labels let the cards keep their natural height
  for (const [id, p] of Object.entries(P)) {
    if (only.length && !only.includes(id)) continue;
    if (!fs.existsSync(path.join(DIR, "scener", `${id}.webp`))) { made.push(`${id}: scene mangler (scener/${id}.webp; hent fra Drive, se scener.json)`); continue; }
    for (const gram of sizes) {
      const s = STR[gram];
      const pg = await b.newPage({ viewport: { width: Math.round(s.b * PX), height: Math.round(s.h * PX) }, deviceScaleFactor: 300 / 96 });
      const f = path.join(OUT, `_${id}-${gram}.html`);
      fs.writeFileSync(f, etikett(id, p, gram, HC[gram]));
      await pg.goto(url(f), { waitUntil: "load" });
      await pg.evaluate(() => document.fonts.ready);
      // fit: the name shrinks until the centre column clears the side panels (long names: Cashewdrøm, Chillimangaro)
      await pg.evaluate(() => {
        const W = innerWidth, m = document.querySelector(".mitte"), n = document.querySelector(".navn"), sm = document.querySelector(".smak");
        const info = document.querySelector(".info").getBoundingClientRect();
        const right = [".kh"].map((q) => document.querySelector(q).getBoundingClientRect()).filter((r) => r.top < innerHeight * .6).sort((x, y) => x.left - y.left)[0];
        const c = parseFloat(getComputedStyle(m).left), room = 2 * Math.min(c - info.right, right.left - c) - 12; // ≈ 3 mm air on each side
        m.style.maxWidth = room + "px";
        for (let i = 0; i < 40 && Math.max(n.scrollWidth, sm ? sm.scrollWidth : 0) > room; i++) {
          for (const e of [n, sm]) if (e) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * 0.97 + "px";
        }
        // and the whole block (name, flavour, tagline) shrinks until it clears the weight pill below
        // the tagline is the legal name: it never shrinks below the EU x-height floor
        const v = document.querySelector(".vekt"), bt = document.querySelector(".bet");
        const btMin = (+document.body.dataset.xmin / 0.504) * 96 / 25.4;
        const under = () => { const mr = m.getBoundingClientRect(); return [v, document.querySelector(".sticker")].filter((e) => { const r = e && e.getBoundingClientRect(); return r && r.width && r.left < mr.right && r.right > mr.left; }).map((e) => e.getBoundingClientRect().top); };
        for (let i = 0; i < 30 && under().length && m.getBoundingClientRect().bottom > Math.min(...under()) - 4; i++) {
          for (const e of [n, sm]) if (e) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * 0.96 + "px";
          bt.style.fontSize = Math.max(btMin, parseFloat(getComputedStyle(bt).fontSize) * 0.96) + "px";
        }
      });
      // barcode: runs the full height of its column
      await pg.evaluate(() => {
        const er = document.querySelector(".eanr"); if (!er) return;
        const e = er.querySelector(".ean"), w0 = e.offsetWidth, h0 = e.offsetHeight;
        // stretched along the code only: modules widen to fill the column, bar length stays, so the phone card keeps its width
        const f = Math.min(er.getBoundingClientRect().height / w0, 2.2);
        e.style.transform = `translate(-50%,-50%) rotate(-90deg) scale(${f},1)`;
      });
      // guard: panels and text must stay inside the label and must not collide
      const feil = await pg.evaluate(() => {
        const W = innerWidth, H = innerHeight, out = [];
        const box = (q) => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); };
        for (const q of [".info", ".kh", ".tlf", ".mitte", ".ean", ".vekt", ".sticker"]) {
          const r = box(q); if (!r || !r.width) continue;
          if (r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5) out.push(`${q} utenfor`);
        }
        // no text under a postmark: the stamp's ring (inner 80 %) must not cover a line of text
        for (const st of document.querySelectorAll(".stempel")) {
          const a = st.getBoundingClientRect(), cx = (a.left + a.right) / 2, cy = (a.top + a.bottom) / 2, rr = parseFloat(getComputedStyle(st).width) * 0.4;
          const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n; (n = w.nextNode()); ) {
            if (!n.textContent.trim() || n.parentElement.closest(".stempel, .tlfhead")) continue;
            const rg = document.createRange(); rg.selectNodeContents(n);
            for (const r of rg.getClientRects()) {
              const dx = Math.max(r.left - cx, 0, cx - r.right), dy = Math.max(r.top - cy, 0, cy - r.bottom);
              if (dx * dx + dy * dy < rr * rr) { out.push("stempel×tekst «" + n.textContent.trim().slice(0, 18) + "»"); break; }
            }
          }
        }
        // nothing may spill out of a fixed-height card
        for (const q of [".info", ".tlfbody"]) {
          const e = document.querySelector(q), r = e.getBoundingClientRect(), bunn = r.bottom - parseFloat(getComputedStyle(e).paddingBottom);
          const low = Math.max(...[...e.children].filter((c) => !c.matches(".stempel, .ekorn")).map((c) => c.getBoundingClientRect().bottom));
          if (low > bunn + 1) out.push(`${q} renner over ${((low - bunn) * 25.4 / 96).toFixed(1)} mm`);
        }
        const kh = box(".kh"), t = box(".tlf"), ea = box(".ean");
        if (t.bottom > kh.bottom + 1 || ea.bottom > kh.bottom + 1) out.push("kh renner over");
        const sp = (x) => x.right > x.left; // mirror check: same top and bottom, same air to the seam
        const inf = box(".info");
        if (Math.abs(inf.top - kh.top) > 1 || (document.body.dataset.k === "stripe" && Math.abs(inf.bottom - kh.bottom) > 1) || Math.abs(inf.left - (W - kh.right)) > 1) out.push("speil skjevt");
        const hit = (a, c) => { const x = box(a), y = box(c); return x && y && x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom; };
        for (const [a, c] of [[".mitte", ".info"], [".mitte", ".kh"], [".tlf", ".ean"], [".kh", ".vekt"], [".info", ".vekt"], [".kh", ".sticker"], [".info", ".sticker"], [".mitte", ".vekt"], [".mitte", ".sticker"]]) if (hit(a, c)) out.push(`${a}×${c}`);
        // x-height of every mandatory text element (DM Sans x = 0.504 em, DM Mono ≈ 0.5, Recoleta ≈ 0.5)
        const mm = 25.4 / 96, min = +document.body.dataset.xmin, lav = {};
        for (const e of document.querySelectorAll(".bet, .bet *, .info, .info *, .tlfbody, .tlfbody *")) {
          if (e.closest(".stempel, .ekorn, .utkast")) continue;
          const xr = getComputedStyle(e).fontFamily.includes("Mono") ? 0.496 : 0.504;
          if (![...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim())) continue;
          const x = parseFloat(getComputedStyle(e).fontSize) * mm * xr;
          if (x < min - 0.005) { const c = (e.className || e.tagName).toString().split(" ")[0]; lav[c] = Math.min(lav[c] || 9, x); }
        }
        for (const [c, x] of Object.entries(lav)) out.push(`x ${x.toFixed(2)}<${min} ${c}`);
        return out;
      });
      const png = path.join(OUT, `nan-etikett-v8-${id}-${gram}g.png`);
      await pg.screenshot({ path: png });
      await pg.close();
      fs.unlinkSync(f);
      made.push(`${id} ${gram} g · ${s.b} × ${s.h} mm${HC[gram] ? ` · kortbånd ${HC[gram]} mm` : ""}${s.anslag ? " (panel ≈, fra tegning)" : ""}${feil.length ? "  !! " + feil.join(", ") : ""}`);
    }
  }
  await b.close();
  console.log(made.join("\n"));
})();
