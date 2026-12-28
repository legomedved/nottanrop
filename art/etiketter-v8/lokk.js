/* Lokketikett v8 — «Riso»: one round lid label for every flavour and jar, in the jar labels' print look.
   The v8 concept from the Emballasjesystem canvas (board «Lokk-Rund», Ø50): the lid carries what the jar
   label points to («Batch og best før: se lokket») plus Helt Nøtta on the phone. The ring of ten flavour
   colours works as a seal on black and copper lids alike.
   Run:  node art/etiketter-v8/lokk.js   → art/etiketter-v8/out/nan-lokk-v8-ø55.png (+ .webp)
   Die sizes (inference, to confirm on a lid with a ruler): Bricol's lids are Ø68/69 (T.O. 66) and Ø85
   (T.O. 82); the flat top inside the pressed ring is ≈ 83 % of that, so Ø50 and Ø64 leave a few mm of air.
   The PNG has 2 mm bleed round the die line; the ring runs into the bleed so a loose die still hits colour. */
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

// one size for every lid (Lego 22.12.2026: «make them unified size for all, rework into 55mm if possible»).
// Ø55 on the T.O. 66 lid leaves ≈ 1 mm to the pressed ring (flat top ≈ 83 % of Ø68 ≈ 56 mm, inference, measure with a ruler).
const LOKK = {
  55: { lokk: "alle lokk · T.O. 66 (Ø68–69) og T.O. 82 (Ø85)" },
};
const BLEED = 2;

// postmark C, same as the jar labels (Lego 28.12.2026: «C year below»)
const stempelC = (id) => `<svg class="stempel" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="t${id}" d="M12 50 a38 38 0 0 1 76 0"/><path id="b${id}" d="M7.6 50 a42.4 42.4 0 0 0 84.8 0"/></defs>
<circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" stroke-width="1.4"/>
<text font-family="DM Mono" font-size="6.3" letter-spacing="-0.07" text-anchor="middle" fill="currentColor"><textPath href="#t${id}" startOffset="50%">VED OSLOFJORDEN · VINTERBRO</textPath></text>
<text font-family="DM Mono" font-size="6.3" letter-spacing="0.53" text-anchor="middle" fill="currentColor"><textPath href="#b${id}" startOffset="50%">LAGET FOR HÅND · EST. 2025</textPath></text>
<path d="M8 49 l3.4 2 l3.4-2 M85.2 49 l3.4 2 l3.4-2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<path d="M30 58 q5 -4 10 0 t10 0 t10 0 t10 0 M28 64 q5 -4 10 0 t10 0 t10 0 t10 0 M33 70 q5 -3 9 0 t9 0 t9 0" fill="none" stroke="currentColor" stroke-width="1.6"/>
<path d="M36 52 l8 -14 l5 7 l4 -5 l9 12 z" fill="currentColor"/><circle cx="62" cy="37" r="3.4" fill="currentColor"/></svg>`;
const stempel = stempelC("lk");

// the seal ring: one segment per flavour, in the flavour's accent colour, repeated twice round the lid
function ring(D) {
  const farger = Object.values(P).map((p) => p.aksent);
  const n = farger.length * 2, R = D / 2 + BLEED, c = D / 2 + BLEED;
  let seg = "";
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    seg += `<path d="M${c} ${c} L${c + R * Math.cos(a0)} ${c + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${c + R * Math.cos(a1)} ${c + R * Math.sin(a1)} Z" fill="${farger[i % farger.length]}"/>`;
  }
  return `<svg class="ring" viewBox="0 0 ${2 * c} ${2 * c}">${seg}</svg>`;
}

function lokk(D) {
  const k = D / 50; // everything is drawn for Ø50 and scaled
  const W = D + 2 * BLEED, ringB = 4.2 * k;
  const recoleta = fs.existsSync(recoletaFile) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(recoletaFile)})}` : "";
  return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>
${recoleta}
@font-face{font-family:"DM Sans";font-weight:500;src:url(${font("dm-sans", "dm-sans-latin-500-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("dm-mono", "dm-mono-latin-500-normal.woff2")})}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3a2512;--paper:#fbf7f3}
html,body{width:${W}mm;height:${W}mm;overflow:hidden;background:var(--paper)}
body{position:relative;color:var(--ink);font:500 ${2.2 * k}mm/1.2 "DM Sans",sans-serif}
.ring{position:absolute;inset:0;width:100%;height:100%}
.flate{position:absolute;left:${BLEED + ringB}mm;top:${BLEED + ringB}mm;width:${D - 2 * ringB}mm;height:${D - 2 * ringB}mm;border-radius:50%;
  background:var(--paper);border:${0.4 * k}mm solid var(--ink);overflow:hidden}
.grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.55;pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");background-size:${30 * k}mm ${30 * k}mm}
.logo{position:absolute;left:50%;top:${2.4 * k}mm;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center}
.logo .m{height:${4.6 * k}mm}.logo .w{height:${1.7 * k}mm;margin-top:${0.4 * k}mm}
.ekorn{position:absolute;left:50%;top:${10.2 * k}mm;width:${15 * k}mm;transform:translateX(-50%);z-index:1}
.panel{position:absolute;left:50%;top:${19.8 * k}mm;width:${30.5 * k}mm;transform:translateX(-50%);z-index:2}
.panel::before{content:"";position:absolute;inset:0;transform:translate(${0.8 * k}mm,${0.8 * k}mm);z-index:-2;border-radius:${1.6 * k}mm;
  background:radial-gradient(circle,var(--ink) 28%,transparent 31%) 0 0/${0.75 * k}mm ${0.75 * k}mm;opacity:.75}
.panel::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:${1.6 * k}mm;background:var(--paper);border:${0.32 * k}mm solid var(--ink)}
.head{display:flex;justify-content:space-between;background:#e0661c;color:var(--paper);font:500 ${1.25 * k}mm/1 "DM Mono";letter-spacing:.1em;
  padding:${0.55 * k}mm ${1.5 * k}mm;border-radius:${1.6 * k}mm ${1.6 * k}mm 0 0;margin:${0.32 * k}mm ${0.32 * k}mm 0}
.tape{position:absolute;left:64%;top:-${1.3 * k}mm;width:${8 * k}mm;height:${2.6 * k}mm;background:rgba(214,196,160,.78);transform:rotate(-4deg);z-index:3}
.felt{padding:${1.5 * k}mm ${1.7 * k}mm ${1.3 * k}mm;display:flex;flex-direction:column;gap:${1.35 * k}mm}
.linje{display:flex;align-items:flex-end;gap:${1 * k}mm;font:500 ${2.4 * k}mm/1 "DM Mono";letter-spacing:.06em}
.linje i{flex:1;border-bottom:${0.3 * k}mm dashed var(--ink);height:${2 * k}mm}
.nod{position:absolute;left:50%;top:${32.6 * k}mm;transform:translateX(-50%);white-space:nowrap;font:600 ${1.9 * k}mm/1 "Recoleta",serif;color:#8a3c12}
.nr{font:500 ${1.9 * k}mm/1 "DM Mono";color:var(--ink);letter-spacing:.04em}
.stempel{position:absolute;width:${10.5 * k}mm;left:${3.4 * k}mm;top:${8.6 * k}mm;color:#7a4a26;opacity:.72;transform:rotate(12deg);mix-blend-mode:multiply;z-index:3}
</style></head><body>
${ring(D)}
<div class="flate">
<div class="logo"><img class="m" src="${url(path.join(ROOT, "art/nye-glass/src/logo-mark.png"))}"><img class="w" src="${url(path.join(ROOT, "art/nye-glass/src/logo-wordmark.png"))}"></div>
<img class="ekorn" src="${url(path.join(ROOT, "carousel/art/nan-ill-heltnotta-telefon-800.webp"))}">
<div class="panel"><span class="tape"></span><div class="head"><span style="margin-left:${4.2 * k}mm">TELEFONBESKJED</span><span>HASTER</span></div>
<div class="felt"><div class="linje">BATCH<i></i></div><div class="linje">BEST FØR<i></i></div></div></div>
${stempel}
<div class="nod">Ved nøtt-nød: <span class="nr">929 70 305</span></div>
<div class="grain"></div>
</div>
</body></html>`;
}

(async () => {
  const PX = 96 / 25.4;
  const b = await chromium.launch();
  for (const D of Object.keys(LOKK).map(Number)) {
    const W = D + 2 * BLEED;
    const pg = await b.newPage({ viewport: { width: Math.round(W * PX), height: Math.round(W * PX) }, deviceScaleFactor: 300 / 96 });
    const f = path.join(OUT, `_lokk-${D}.html`);
    fs.writeFileSync(f, lokk(D));
    await pg.goto(url(f), { waitUntil: "load" });
    await pg.evaluate(() => document.fonts.ready);
    // guard: every element stays inside the flat top's circle (ring excluded)
    const feil = await pg.evaluate(() => {
      const fl = document.querySelector(".flate").getBoundingClientRect(), cx = fl.left + fl.width / 2, cy = fl.top + fl.height / 2, r = fl.width / 2;
      const out = [];
      for (const q of [".logo", ".panel", ".nod"]) {
        const e = document.querySelector(q).getBoundingClientRect();
        for (const [x, y] of [[e.left, e.top], [e.right, e.top], [e.left, e.bottom], [e.right, e.bottom]]) if (Math.hypot(x - cx, y - cy) > r - 2) { out.push(`${q} utenfor`); break; }
      }
      return out;
    });
    const png = path.join(OUT, `nan-lokk-v8-ø${D}.png`);
    await pg.screenshot({ path: png });
    await pg.close();
    fs.unlinkSync(f);
    console.log(`lokk Ø${D} mm (+${BLEED} mm utfall) · ${LOKK[D].lokk}${feil.length ? "  !! " + feil.join(", ") : ""}`);
  }
  await b.close();
})();
