/* Etiketter v8 — «Riso»: labels in the website's 1960s print look, from Lego's prototype on the
   Emballasjesystem 2027 canvas (v8 · Cashewdrøm jordbær, see ref/).
   Run:  node art/etiketter-v8/etiketter.js [produkt …] [--str 700,400]   → art/etiketter-v8/out/
   One script, seven jar sizes, ten flavours. Per flavour only these change: scene, key/plate/accent colour,
   sticker, texts and GTIN. Everything is drawn in mm and rendered at 300 dpi. */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = require("./produkter");

const DIR = __dirname, ROOT = path.join(DIR, "..", "..");
const OUT = path.join(DIR, "out");
fs.mkdirSync(OUT, { recursive: true });
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
const recoletaFile = path.join(ROOT, "fonts-local", "Recoleta-SemiBold.otf"); // licensed, git-ignored

/* Sizes in mm. New series (Bricol) from v8; the old series (85/230/350 g) is estimated (`anslag`) until Lego sends the real label sizes. */
const STR = {
  700: { b: 240, h: 127, serie: "ny" },
  400: { b: 240, h: 67, serie: "ny" },
  250: { b: 240, h: 44, serie: "ny" },
  120: { b: 189, h: 31, serie: "ny" },
  350: { b: 215, h: 80, serie: "gammel", anslag: true },
  230: { b: 200, h: 70, serie: "gammel", anslag: true },
  85: { b: 160, h: 38, serie: "gammel", anslag: true },
};
// layout class by label height
const klasse = (h) => (h >= 100 ? "hoy" : h >= 60 ? "mid" : h >= 40 ? "lav" : "stripe");

const NUT = ["Energi", "Fett", "– hvorav mettede fettsyrer", "Karbohydrat", "– hvorav sukkerarter", "Kostfiber", "Protein", "Salt"];
const NUTK = ["energi", "fett", "mettede", "karbohydrat", "sukkerarter", "fiber", "protein", "salt"];
const OPPB = "Oppbevares i romtemperatur, ikke i kjøleskap. Holdbar 12 mnd. uåpnet, ca. 3 mnd. etter åpning.";
const ADR = { web: "nottanrop.no", adr: "Nessetveien 75, 1407 Vinterbro", firma: "Ramen &amp; Pho AS", org: "org.nr. 827 387 932", tlf: "929 70 305" };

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
  const rects = [...bits].map((b, i) => (b === "1" ? `<rect x="${i + 9}" y="0" width="1" height="${[0,1,2,45,46,47,48,49,92,93,94].includes(i) ? 66 : 60}"/>` : "")).join("");
  const t = (s, x) => `<text x="${x}" y="72" font-size="9" font-family="DM Mono" text-anchor="middle">${s}</text>`;
  return `<svg viewBox="0 0 113 74" preserveAspectRatio="xMidYMid meet">${rects}${t(code[0], 4)}${t(code.slice(1, 7), 34)}${t(code.slice(7), 80)}</svg>`;
}

// postmark: ring text + fjord waves, printed in brown, skewed over the panel corner
const stempel = (id) => `<svg class="stempel" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="r${id}" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0"/></defs>
<circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" stroke-width="1.4"/>
<text font-family="DM Mono" font-size="8.4" letter-spacing="1.6" fill="currentColor"><textPath href="#r${id}">VED OSLOFJORDEN · VINTERBRO · LAGET FOR HÅND ·</textPath></text>
<path d="M30 58 q5 -4 10 0 t10 0 t10 0 t10 0 M28 64 q5 -4 10 0 t10 0 t10 0 t10 0 M33 70 q5 -3 9 0 t9 0 t9 0" fill="none" stroke="currentColor" stroke-width="1.6"/>
<path d="M36 52 l8 -14 l5 7 l4 -5 l9 12 z" fill="currentColor"/><circle cx="62" cy="37" r="3.4" fill="currentColor"/></svg>`;

const ikon = {
  web: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`,
  pin: `<svg viewBox="0 0 24 24"><path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z" fill="#c8385a"/><circle cx="12" cy="10" r="2.6" fill="#fbf7f3"/></svg>`,
  hus: `<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v10H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 21v-6h4v6" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  boks: `<svg viewBox="0 0 24 24"><path d="M3 7h18v4H3zM5 11h14v9H5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 14h4" stroke="currentColor" stroke-width="2"/></svg>`,
};

function etikett(id, p, gram) {
  const s = STR[gram], k = klasse(s.h);
  const scene = path.join(DIR, "scener", `${id}.webp`);
  const sticker = path.join(ROOT, "carousel/art/notter", `nan-ill-${p.sticker}-512.webp`);
  const gtin = p.gtin && p.gtin[gram];
  // type sizes in mm (EU 1169/2011: x-height ≥ 1.2 mm on labels ≥ 80 cm², ≥ 0.9 mm below; DM Sans x-height ≈ 0.5 em)
  const T = { hoy: { body: 2.75, navn: 15, smak: 9.5, mono: 2.0 }, mid: { body: 2.45, navn: 10.5, smak: 6.6, mono: 1.8 },
              lav: { body: 2.3, navn: 7.6, smak: 4.8, mono: 1.6 }, stripe: { body: 1.95, navn: 5.6, smak: 3.6, mono: 1.4 } }[k];
  const sceneH = { hoy: 47, mid: 44, lav: 36, stripe: 34 }[k]; // % of height
  const kol = k === "lav" ? 3 : s.b * .36 > 62 ? 3 : 2; // small-size table columns
  const naering = p.naering
    ? (k === "hoy"
        ? `<div class="pill">Næringsinnhold · per 100 g</div><div class="tab">${NUT.map((n, i) => `<div><span>${n}</span><span>${p.naering[i]}</span></div>`).join("")}</div>`
        : k === "mid"
        ? `<div class="pill">Næringsinnhold · per 100 g</div><div class="tab2">${NUTK.map((n, i) => `<div><span>${n}</span><span>${p.naering[i].replace(" / ", " / ")}</span></div>`).join("")}</div>`
        : `<div class="pill">Næring · per 100 g</div><div class="tab3"><div class="e"><span>energi</span><span>${p.naering[0]}</span></div>${NUTK.slice(1).map((n, i) => `<div${i % kol === 0 ? ' class="f"' : ""}><span>${n}</span><span>${p.naering[i + 1]}</span></div>`).join("")}</div>`)
    : `<span class="utkast">NÆRINGSINNHOLD MANGLER – analyse</span> `;
  const oppb = p.oppbevaring || OPPB;
  const info = (k === "hoy" || k === "mid")
    ? `<div class="panel info"><div class="pill">Ingredienser</div><p>${p.ingredienser} ${p.allergener}</p>${naering}
       <p class="oppb">${oppb}</p>${p.opprinnelse ? `<p class="opp"><img src="${url(sticker)}">${p.opprinnelse}</p>` : ""}${stempel(id + gram)}</div>`
    : `<div class="panel info liten"><p><b>Ingredienser:</b> ${p.ingredienser} ${p.allergener}</p>${naering}
       ${k === "lav" ? `<p class="oppb">${oppb}</p>` : ""}${p.opprinnelse ? `<p class="opp"><img src="${url(sticker)}">${p.opprinnelse}</p>` : ""}</div>`;
  const kontakt = k === "hoy" || k === "mid"
    ? `<div class="panel tlf"><div class="tape"></div><div class="tlfhead"><span>Telefonbeskjed</span><span>Haster</span></div>
       <div class="tlfbody"><div class="nod">Ved nøtt-nød<br>ring oss:</div><div class="nr">${ADR.tlf}</div>
       ${k === "hoy"
         ? `<ul><li>${ikon.web}${ADR.web}</li><li>${ikon.pin}${ADR.adr}</li><li>${ikon.hus}${ADR.firma} · ${ADR.org}</li><li>${ikon.boks}Batch og best før: se lokket</li></ul>`
         : `<p>${ADR.web} · ${ADR.firma}<br>${ADR.adr}<br>Batch og best før: se lokket</p>`}
       <img class="ekorn" src="${url(path.join(ROOT, "carousel/art/nan-ill-heltnotta-telefon-800.webp"))}"></div></div>`
    : k === "lav"
    ? `<div class="kontakt"><div class="nod">Ved nøtt-nød<br>ring oss:</div><div class="nr">${ADR.tlf}</div><p>${ADR.web}<br>${ADR.firma}<br>Nessetveien 75<br>1407 Vinterbro<br>Batch og best før:<br>se lokket</p></div>`
    : `<div class="kontakt"><p><b>Ved nøtt-nød ${ADR.tlf}</b> · ${ADR.web}<br>${ADR.firma} · ${ADR.adr}<br>${oppb} <b>Batch og best før: se lokket.</b></p></div>`;
  const ean = `<div class="ean">${gtin ? ean13(gtin) : `<span>GTIN<br>mangler</span>`}</div>`;
  const recoleta = fs.existsSync(recoletaFile) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(recoletaFile)})}` : "";

  return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>
${recoleta}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:500;src:url(${font("dm-sans", "dm-sans-latin-500-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:400;src:url(${font("dm-mono", "dm-mono-latin-400-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("dm-mono", "dm-mono-latin-500-normal.woff2")})}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3a2512;--paper:#fbf7f3;--key:${p.key};--plate:${p.plate};--aks:${p.aksent};--b:${T.body}mm}
html,body{width:${s.b}mm;height:${s.h}mm;overflow:hidden}
body{position:relative;background:var(--paper);color:var(--ink);font:400 var(--b)/1.32 "DM Sans",sans-serif;-webkit-font-smoothing:antialiased}
b{font-weight:700}
.scene{position:absolute;left:0;right:0;bottom:0;height:${sceneH}%;background:url(${url(scene)}) 50% 100%/cover no-repeat;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 38%);mask-image:linear-gradient(to bottom,transparent 0,#000 38%)}
.grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.55;pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");background-size:30mm 30mm}
.pill{display:inline-block;font:500 ${T.mono}mm/1 "DM Mono",monospace;letter-spacing:.08em;text-transform:uppercase;padding:.55mm 1.8mm .45mm;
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
.tab3 .e{grid-column:1/-1;padding-left:0;font-weight:700}
.tab3 .f{padding-left:0}
.tab3 span:last-child{white-space:nowrap}
.opp{display:flex;align-items:center;gap:1.4mm;margin:0!important}
.opp img{width:${T.body * 1.6}mm;height:${T.body * 1.6}mm;object-fit:contain}
.utkast{font:500 ${T.mono}mm/1.2 "DM Mono";color:#fff;background:#c8385a;padding:.3mm 1mm;letter-spacing:.06em}
.stempel{position:absolute;width:${k === "hoy" ? 17 : 12}mm;right:-${k === "hoy" ? 7 : 5}mm;bottom:-${k === "hoy" ? 8 : 5}mm;color:#7a4a26;opacity:.78;transform:rotate(-14deg);mix-blend-mode:multiply}
.flat{position:absolute;left:3mm;top:2.2mm;font-size:var(--b);line-height:1.28}
.mitte{position:absolute;left:50%;transform:translateX(-50%);text-align:center;display:flex;flex-direction:column;align-items:center}
.logo{display:flex;flex-direction:column;align-items:center}
.logo .m{height:${{ hoy: 12, mid: 7.5, lav: 5.2, stripe: 3.6 }[k]}mm}
.logo .w{height:${{ hoy: 3.6, mid: 2.4, lav: 1.8, stripe: 1.3 }[k]}mm;margin-top:${k === "hoy" ? 1.6 : .8}mm}
.navn{font:600 ${T.navn}mm/0.95 "Recoleta",Georgia,serif;color:var(--key);text-shadow:${T.navn * .022}mm ${T.navn * .022}mm 0 var(--plate);margin-top:${k === "hoy" ? 2.4 : 1.2}mm;letter-spacing:-.01em;white-space:nowrap}
.smak{font:600 ${T.smak}mm/1 "Recoleta",Georgia,serif;color:var(--aks);text-shadow:${T.smak * .025}mm ${T.smak * .025}mm 0 var(--plate);margin-top:.2mm}
.bet{font:500 ${T.body * 1.05}mm/1.2 "DM Sans";margin-top:${k === "hoy" ? 1.6 : .8}mm}
.mitte .pill{margin:${k === "hoy" ? 1.8 : 1}mm 0 0;font-size:${T.mono * .85}mm}
.tlf{right:3.5mm;top:3mm;overflow:visible}
.tlfhead{display:flex;justify-content:space-between;background:var(--aks);color:#fff;font:500 ${T.mono * .85}mm/1 "DM Mono";letter-spacing:.1em;text-transform:uppercase;padding:.8mm 2.2mm;border-radius:1.6mm 1.6mm 0 0}
.tlfbody{position:relative;padding:1.8mm 2.4mm 2.2mm}
.tape{position:absolute;right:16%;top:-1.6mm;width:13mm;height:3.2mm;background:rgba(222,206,176,.85);transform:rotate(-4deg);z-index:2}
.nod{font:600 ${T.body * 1.55}mm/1.05 "Recoleta",serif}
.nr{font:500 ${T.body * 1.6}mm/1.1 "DM Mono";color:var(--ink);text-shadow:.35mm .35mm 0 #e48aa0;letter-spacing:.04em;margin:.6mm 0 1.4mm}
.tlf ul{list-style:none}.tlf li{display:flex;align-items:center;gap:1.4mm;margin:.35mm 0}
.tlf li svg{width:${T.body * 1.15}mm;height:${T.body * 1.15}mm;flex:none}
.ekorn{position:absolute;right:1.5mm;top:${k === "hoy" ? -1 : 0}mm;width:${k === "hoy" ? 17 : 11}mm}
.kontakt{position:absolute;right:${k === "stripe" ? 3 : 54}mm;top:${k === "stripe" ? "auto" : "2.2mm"};bottom:${k === "stripe" ? "1.4mm" : "auto"};font-size:var(--b);line-height:1.25;${k === "stripe" ? "text-align:right;z-index:3" : ""}}
.kontakt .nod{font-size:${T.body * 1.4}mm}.kontakt p{line-height:1.15}.kontakt .nr{font-size:${T.body * 1.45}mm;margin:.4mm 0 .8mm}
.ean{position:absolute;background:#fff;border:.3mm solid var(--ink);border-radius:1.6mm;padding:1.2mm 1.4mm;display:grid;place-items:center;z-index:3}
.ean svg{width:100%;height:100%;fill:var(--ink)}
.ean span{font:500 ${T.mono}mm/1.2 "DM Mono";text-align:center;color:#c8385a}
.vekt{position:absolute;z-index:3;font:500 ${{ hoy: 8, mid: 6, lav: 5, stripe: 3.6 }[k]}mm/1 "DM Mono";letter-spacing:.04em;background:var(--paper);border:.35mm solid var(--ink);border-radius:20mm;
  padding:${{ hoy: 1.6, mid: 1.2, lav: 1, stripe: .7 }[k]}mm ${{ hoy: 4.4, mid: 3.4, lav: 2.8, stripe: 2 }[k]}mm;box-shadow:.9mm .9mm 0 #e48aa0}
.sticker{position:absolute;z-index:2;filter:drop-shadow(0 0 0 var(--paper)) drop-shadow(.35mm 0 0 #fff) drop-shadow(-.35mm 0 0 #fff) drop-shadow(0 .35mm 0 #fff) drop-shadow(0 -.35mm 0 #fff) drop-shadow(.6mm .6mm 0 rgba(58,37,18,.55))}
${k === "hoy" ? `
.info{width:72mm}.tlf{width:72mm}.mitte{top:5mm}
.ean{right:5mm;bottom:5mm;width:40mm;height:22mm}
.vekt{left:${s.b * .56}mm;bottom:9mm}
.sticker{width:24mm;left:${s.b * .31}mm;bottom:5mm}` : ""}
${k === "mid" ? `
.info{width:${s.b * .29}mm}.tlf{width:${s.b * .25}mm}.mitte{top:3.6mm}
.ean{right:4mm;bottom:3mm;width:${s.b * .14}mm;height:${s.h * .3}mm}
.vekt{left:${s.b * .55}mm;bottom:3.2mm}
.sticker{width:${s.h * .27}mm;left:${s.b * .3}mm;bottom:3mm}` : ""}
${k === "lav" ? `
.info{left:3mm;top:2.2mm;width:${s.b * .34}mm;--kol:${kol}}.mitte{top:1.6mm}
.ean{right:4mm;top:2.6mm;width:${s.b * .14}mm;height:${s.h * .5}mm}
.kontakt{right:${s.b * .14 + 8}mm;width:${s.b * .14}mm}
.vekt{left:${s.b * .56}mm;bottom:2.6mm}
.sticker{width:${s.h * .3}mm;left:${s.b * .37}mm;bottom:2mm}` : ""}
${k === "stripe" ? `
.info{left:2.5mm;top:1.5mm;width:${s.b * .36}mm;--kol:${kol}}.mitte{top:1.4mm}
.ean{right:3mm;top:1.8mm;width:${s.b * .2}mm;height:${s.h * .38}mm}
.kontakt{width:${s.b * .36}mm;font-size:${T.body * .92}mm;background:var(--paper);border:.25mm solid var(--ink);border-radius:1.2mm;padding:.5mm 1.2mm;box-shadow:.5mm .5mm 0 var(--aks)}
.vekt{left:${s.b * .5}mm;transform:translateX(-50%);bottom:${s.h * .14}mm}
.sticker{display:none}` : ""}
</style></head><body>
<div class="scene"></div>
${info}
<div class="mitte"><div class="logo"><img class="m" src="${url(path.join(ROOT, "art/nye-glass/src/logo-mark.png"))}"><img class="w" src="${url(path.join(ROOT, "art/nye-glass/src/logo-wordmark.png"))}"></div>
<div class="navn">${p.navn}</div>${p.smak ? `<div class="smak">${p.smak}</div>` : ""}<div class="bet">${p.betegnelse}</div>
${k === "stripe" ? "" : `<div class="pill">${p.tid.join(" · ")}</div>`}</div>
${kontakt}
<img class="sticker" src="${url(sticker)}">
<div class="vekt">${gram} g</div>
${ean}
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
  for (const [id, p] of Object.entries(P)) {
    if (only.length && !only.includes(id)) continue;
    if (!fs.existsSync(path.join(DIR, "scener", `${id}.webp`))) { made.push(`${id}: scene mangler (scener/${id}.webp)`); continue; }
    for (const gram of sizes) {
      const s = STR[gram];
      const pg = await b.newPage({ viewport: { width: Math.round(s.b * PX), height: Math.round(s.h * PX) }, deviceScaleFactor: 300 / 96 });
      const f = path.join(OUT, `_${id}-${gram}.html`);
      fs.writeFileSync(f, etikett(id, p, gram));
      await pg.goto(url(f), { waitUntil: "load" });
      await pg.evaluate(() => document.fonts.ready);
      // guard: panels and text must stay inside the label and must not collide
      const feil = await pg.evaluate(() => {
        const W = innerWidth, H = innerHeight, out = [];
        const box = (q) => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); };
        for (const q of [".info", ".tlf", ".mitte", ".kontakt", ".ean", ".vekt"]) {
          const r = box(q); if (!r) continue;
          if (r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5) out.push(`${q} utenfor`);
        }
        const hit = (a, c) => { const x = box(a), y = box(c); return x && y && x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom; };
        for (const [a, c] of [[".mitte", ".info"], [".mitte", ".tlf"], [".mitte", ".kontakt"], [".mitte", ".ean"], [".kontakt", ".ean"], [".vekt", ".ean"], [".mitte", ".vekt"]]) if (hit(a, c)) out.push(`${a}×${c}`);
        return out;
      });
      const png = path.join(OUT, `nan-etikett-v8-${id}-${gram}g.png`);
      await pg.screenshot({ path: png });
      await pg.close();
      fs.unlinkSync(f);
      made.push(`${id} ${gram} g · ${s.b} × ${s.h} mm${s.anslag ? " (mål anslått)" : ""}${feil.length ? "  !! " + feil.join(", ") : ""}`);
    }
  }
  await b.close();
  console.log(made.join("\n"));
})();
