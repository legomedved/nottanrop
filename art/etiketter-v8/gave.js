/* Gledespakke v8 — «Riso»: the gift box's back label in the jar labels' print look.
   Concept from the Emballasjesystem canvas (v7.4 «Helt Nøtta er gaven», 200 × 100 mm): two editions, one
   artwork per edition, only the weight pill changes between sizes. Texts kept from v7.4 where Lego wrote them;
   storage line follows the jar labels (Lego, 15 Dec). No EAN, as in v7.4.
   Run:  node art/etiketter-v8/gave.js [--vekt 230,250]   → art/etiketter-v8/out/nan-gave-v8-{utgave}-3x{g}g.png */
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
const ill = (s) => url(path.join(ROOT, "carousel/art/notter", `nan-ill-${s}-512.webp`));

const GTIN = require("./gtin"); // gtin.csv er kilden for alle strekkoder
const B = 200, H = 100, RAMME = 3;
const UTGAVER = {
  klassikere: { ramme: "#e0661c", key: "#8a3c12", plate: "#ffb07a", aks: "#e0661c", utgave: "",
    tag: ["Hjemme, på tur og etter midnatt.", "Én for hver krise."], glass: ["mandelykke", "sunntella", "cashewdrom"] },
  cashew: { ramme: "#4f8f80", key: "#3e5a4f", plate: "#b9d6cc", aks: "#4f8f80", utgave: "Cashew &amp; Kokos",
    tag: ["Natt, sommer og morgen.", "Tre drømmer på cashew og kokos."], glass: ["cashewdrom", "jordbaer", "matcha"] },
};
const VEKT = [85, 120, 230, 250, 350, 400];
// second sticker per jar, as in v7.4
const ILL2 = { sunntella: "kakao", cashewdrom: "kokos", jordbaer: "jordbaer", matcha: "matcha" };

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

// postmark
const stempel = `<svg class="stempel" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="r" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0"/></defs>
<circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" stroke-width="1.4"/>
<text font-family="DM Mono" font-size="8.4" fill="currentColor"><textPath href="#r" textLength="236" lengthAdjust="spacing">VED OSLOFJORDEN · VINTERBRO · LAGET FOR HÅND ·</textPath></text>
<path d="M30 58 q5 -4 10 0 t10 0 t10 0 t10 0 M28 64 q5 -4 10 0 t10 0 t10 0 t10 0 M33 70 q5 -3 9 0 t9 0 t9 0" fill="none" stroke="currentColor" stroke-width="1.6"/>
<path d="M36 52 l8 -14 l5 7 l4 -5 l9 12 z" fill="currentColor"/><circle cx="62" cy="37" r="3.4" fill="currentColor"/></svg>`;

function gave(id, g) {
  const u = UTGAVER[id];
  const scene = path.join(DIR, "scener", `gave-${id}.webp`);
  const recoleta = fs.existsSync(recoletaFile) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(recoletaFile)})}` : "";
  const rader = u.glass.map((gid) => {
    const p = P[gid];
    return `<div class="rad"><div class="ill"><img src="${ill(p.sticker === "jordbaer" || p.sticker === "matcha" ? "cashew" : p.sticker)}">${ILL2[gid] ? `<img class="to" src="${ill(ILL2[gid])}">` : ""}</div>
<div><b style="color:${p.smak ? p.aksent : p.key}">${p.navn}${p.smak ? " " + p.smak : ""}</b><span class="tid" style="--a:${p.aksent}">${p.tid.join(" · ")}</span><br>${p.betegnelse}</div></div>`;
  }).join("");
  return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>
${recoleta}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("dm-mono", "dm-mono-latin-500-normal.woff2")})}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3a2512;--paper:#fbf7f3;--key:${u.key};--plate:${u.plate};--aks:${u.aks}}
html,body{width:${B}mm;height:${H}mm;overflow:hidden;background:${u.ramme}}
body{position:relative;color:var(--ink);font:400 2.45mm/1.3 "DM Sans",sans-serif}
b{font-weight:700}
.flate{position:absolute;inset:${RAMME}mm;background:var(--paper);border:.4mm solid var(--ink);overflow:hidden}
.scene{position:absolute;left:0;right:0;bottom:0;height:52%;background:url(${url(scene)}) 50% 100%/cover no-repeat;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 40%);mask-image:linear-gradient(to bottom,transparent 0,#000 40%)}
.grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.55;pointer-events:none;z-index:9;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");background-size:30mm 30mm}
.panel{position:absolute;z-index:2}
.panel::before{content:"";position:absolute;inset:0;transform:translate(1.1mm,1.1mm);z-index:-2;border-radius:2mm;
  background:radial-gradient(circle,var(--ink) 28%,transparent 31%) 0 0/1mm 1mm;opacity:.75}
.panel::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:2mm;background:var(--paper);border:.32mm solid var(--ink)}
.head{display:flex;justify-content:space-between;background:var(--aks);color:var(--paper);font:500 1.6mm/1 "DM Mono";letter-spacing:.1em;
  padding:.7mm 2mm;border-radius:2mm 2mm 0 0;margin:.32mm .32mm 0}
.tape{position:absolute;left:38%;top:-1.6mm;width:10mm;height:3.2mm;background:rgba(214,196,160,.78);transform:rotate(-4deg);z-index:3}
.body{padding:2mm 2.4mm 2.2mm}.body p+p{margin-top:1.3mm}
.tlf{left:5mm;top:5mm;width:55mm}
.nod{font:600 3.5mm/1.05 "Recoleta",serif}
.nr{display:block;font:500 3.9mm/1.1 "DM Mono";letter-spacing:.04em;text-shadow:.35mm .35mm 0 #e48aa0;margin:.6mm 0 .4mm}
.mild{color:#7a5a3c}
.glass{right:5mm;top:5mm;width:62mm}
.rad{display:flex;gap:2mm;align-items:flex-start;line-height:1.2}.rad+.rad{margin-top:1.6mm}
.rad b{font:600 3.1mm/1.1 "Recoleta",serif}
.ill{position:relative;width:10.5mm;height:8.5mm;flex:none}.ill img{position:absolute;left:0;top:0;width:8mm}.ill img.to{left:4mm;top:2.2mm;width:6.4mm}
.tid{display:inline-block;margin-left:1.2mm;font:500 1.55mm/1 "DM Mono";letter-spacing:.08em;padding:.35mm 1.1mm .25mm;border:.22mm solid var(--ink);border-radius:9mm;box-shadow:.3mm .3mm 0 var(--a);vertical-align:.4mm}
.adr{margin-top:2mm;padding-top:1.4mm;border-top:.25mm dashed var(--ink);font-size:2.4mm}
.mitte{position:absolute;left:50%;top:5mm;transform:translateX(-50%);text-align:center;display:flex;flex-direction:column;align-items:center;z-index:2}
.logo .m{height:9mm}.logo .w{height:2.6mm;margin-top:.8mm;display:block}
.navn{font:600 11.6mm/.95 "Recoleta",serif;color:var(--key);text-shadow:.3mm .3mm 0 var(--plate);letter-spacing:-.01em;white-space:nowrap;margin-top:1.6mm}
.utg{font:600 5.6mm/1 "Recoleta",serif;color:var(--aks);text-shadow:.15mm .15mm 0 var(--plate);margin-top:.6mm}
.tag{font-size:2.6mm;line-height:1.3;margin-top:1.6mm}
.ekorn{position:absolute;left:79.5%;bottom:-1mm;width:32mm;transform:translateX(-50%);z-index:3}
.vekt{position:absolute;left:44mm;bottom:5mm;z-index:4;font:500 5.4mm/1 "DM Mono";letter-spacing:.04em;background:var(--paper);border:.35mm solid var(--ink);border-radius:20mm;padding:1.1mm 3mm;box-shadow:.9mm .9mm 0 #e48aa0}
.ean{position:absolute;left:6mm;bottom:5mm;width:34mm;height:21mm;background:#fff;border:.3mm solid var(--ink);border-radius:1.6mm;z-index:4;overflow:hidden}
.ean .dummy{position:absolute;inset:1.4mm 1.8mm;opacity:.16;display:flex;flex-direction:column}.ean svg{flex:1;width:100%;min-height:0;fill:var(--ink)}
.ean .sifre{display:grid;grid-template-columns:7% 46.5% 46.5%;font:500 1.9mm/1 "DM Mono";letter-spacing:.12em;text-align:center;margin-top:.4mm}
.ean .mangler{position:absolute;left:50%;top:42%;translate:-50% -50%;font:500 1.9mm/1 "DM Mono";letter-spacing:.08em;text-transform:uppercase;color:#c8385a;border:.3mm solid #c8385a;border-radius:.8mm;padding:.6mm 1.2mm;background:rgba(255,255,255,.85);transform:rotate(-6deg)}
.stempel{position:absolute;left:43mm;bottom:17mm;width:14mm;color:#7a4a26;opacity:.8;transform:rotate(-14deg);mix-blend-mode:multiply;z-index:4}
</style></head><body><div class="flate">
<div class="scene"></div>
<div class="panel tlf"><span class="tape"></span><div class="head"><span>TELEFONBESKJED</span><span>HASTER</span></div><div class="body">
<p><span class="nod">Ved nøtt-nød – ring oss</span><span class="nr">929 70 305</span></p>
<p>Inneholder <b>nøtter</b>. Ingredienser, allergener og næring står på hvert glass.</p>
<p>Oppbevares i romtemperatur, helst <span style="white-space:nowrap">18–22 °C</span>, unna direkte sol. Glassene kan komme fra ulike batcher: <b>batch og best før står på lokket til hvert glass.</b></p>
<p class="mild">Pakket for hånd ved Oslofjorden. Ingen skjeer ble skadet.</p>
<p class="mild">Åpnes ved nøtt-nød. Eller nå.</p></div></div>
<div class="mitte"><div class="logo"><img class="m" src="${url(path.join(ROOT, "art/nye-glass/src/logo-mark.png"))}"><img class="w" src="${url(path.join(ROOT, "art/nye-glass/src/logo-wordmark.png"))}"></div>
<div class="navn">Helt Nøtta</div>${u.utgave ? `<div class="utg">${u.utgave}</div>` : ""}<div class="tag">${u.tag.join("<br>")}</div></div>
<div class="panel glass"><div class="head"><span>TRE GLASS I PAKKEN</span><span>3 × ${g} G</span></div><div class="body">${rader}
<div class="adr">nottanrop.no · Nessetveien 75, 1407 Vinterbro<br>Ramen &amp; Pho AS · org.nr. 827 387 932</div></div></div>
<img class="ekorn" src="${url(path.join(ROOT, "carousel/art/nan-ill-heltnotta-telefon-800.webp"))}">
<div class="ean">${GTIN.hent(`gave-${id}:${g}`) ? ean13(GTIN.hent(`gave-${id}:${g}`)) : `<div class="dummy">${ean13("7090071000000")}</div><span class="mangler">GTIN mangler</span>`}</div>
<div class="vekt">3 × ${g} g</div>
${stempel}
<div class="grain"></div>
</div></body></html>`;
}

(async () => {
  const vi = process.argv.indexOf("--vekt");
  const vekter = vi >= 0 ? process.argv[vi + 1].split(",").map(Number) : VEKT;
  const PX = 96 / 25.4;
  const b = await chromium.launch();
  for (const id of Object.keys(UTGAVER)) {
    if (!fs.existsSync(path.join(DIR, "scener", `gave-${id}.webp`))) { console.log(`${id}: scene mangler`); continue; }
    for (const g of vekter) {
      const pg = await b.newPage({ viewport: { width: Math.round(B * PX), height: Math.round(H * PX) }, deviceScaleFactor: 300 / 96 });
      const f = path.join(OUT, `_gave-${id}-${g}.html`);
      fs.writeFileSync(f, gave(id, g));
      await pg.goto(url(f), { waitUntil: "load" });
      await pg.evaluate(() => document.fonts.ready);
      const feil = await pg.evaluate(() => {
        const box = (q) => document.querySelector(q).getBoundingClientRect(), out = [], fl = box(".flate");
        for (const q of [".tlf", ".glass", ".mitte", ".vekt"]) { const r = box(q); if (r.left < fl.left || r.right > fl.right || r.top < fl.top || r.bottom > fl.bottom) out.push(`${q} utenfor`); }
        const hit = (a, c) => { const x = box(a), y = box(c); return x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom; };
        for (const [a, c] of [[".mitte", ".tlf"], [".mitte", ".glass"], [".vekt", ".tlf"], [".ean", ".tlf"], [".ean", ".vekt"], [".mitte", ".ekorn"]]) if (hit(a, c)) out.push(`${a}×${c}`);
        return out;
      });
      const png = path.join(OUT, `nan-gave-v8-${id}-3x${g}g.png`);
      await pg.screenshot({ path: png });
      await pg.close();
      fs.unlinkSync(f);
      console.log(`${id} 3 × ${g} g · ${B} × ${H} mm${feil.length ? "  !! " + feil.join(", ") : ""}`);
    }
  }
  await b.close();
})();
