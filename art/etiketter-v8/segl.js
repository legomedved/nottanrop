/* Forseglingsstripe v8 — «Riso»: one seal strip for every jar, 12 × 60 mm (+2 mm bleed).
   It sits in the 16 mm gap the jar label leaves at the back (SEGL in etiketter.js: 12 mm strip + 2 mm air
   each side), runs up over the lid's skirt and ends on the lid's rim, outside the round lid label.
   Lengths are inference, to confirm with a ruler: 37 mm on the glass + up to 15 mm skirt (T.O. … Deep)
   + 8 mm onto the rim (Ø68 lid − Ø50 label leaves 9 mm; Ø85 − Ø64 leaves 10.5 mm). One length fits both lids.
   Read from the lid end: flavour-colour bands (the lid ring's colours) · FORSEGLET on the skirt ·
   tear line at the lid's edge · the brand and the phone on the glass.
   Run:  node art/etiketter-v8/segl.js   → out/nan-segl-v8-12x60.png (+ .webp) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = require("./produkter");

const DIR = __dirname, ROOT = path.join(DIR, "..", "..");
const OUT = path.join(DIR, "out");
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
const recoletaFile = path.join(ROOT, "fonts-local", "Recoleta-SemiBold.otf"); // licensed, git-ignored

const L = 60, B = 12, BLEED = 2;
const TOPP = 8, SKJORT = 15; // rim, skirt (mm from the lid end)

function segl() {
  const W = L + 2 * BLEED, H = B + 2 * BLEED;
  const farger = Object.values(P).map((p) => p.aksent);
  const band = (TOPP + BLEED) / farger.length;
  const baand = farger.map((c, i) => `<i style="left:${i * band}mm;width:${band + 0.05}mm;background:${c}"></i>`).join("");
  const recoleta = fs.existsSync(recoletaFile) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(recoletaFile)})}` : "";
  return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>
${recoleta}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("dm-mono", "dm-mono-latin-500-normal.woff2")})}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3a2512;--paper:#fbf7f3}
html,body{width:${W}mm;height:${H}mm;overflow:hidden;background:var(--paper)}
body{position:relative;color:var(--ink)}
.baand i{position:absolute;top:0;height:${H}mm}
.skjort{position:absolute;left:${BLEED + TOPP}mm;top:0;width:${SKJORT}mm;height:${H}mm;background:#e0661c;color:var(--paper);
  display:flex;align-items:center;justify-content:center;border-left:.35mm solid var(--ink)}
.skjort b{font:500 2.3mm/1 "DM Mono";letter-spacing:.16em}
.riv{position:absolute;left:${BLEED + TOPP + SKJORT}mm;top:0;height:${H}mm;border-left:.35mm dashed var(--ink)}
.riv span{position:absolute;left:.7mm;top:${BLEED + 0.7}mm;font:500 1.25mm/1 "DM Mono";letter-spacing:.08em;white-space:nowrap}
.glass{position:absolute;left:${BLEED + TOPP + SKJORT + 0.6}mm;top:${BLEED}mm;width:${L - TOPP - SKJORT - 0.6}mm;height:${B}mm;
  display:flex;align-items:center;gap:1.6mm;padding:0 1.2mm 0 2.6mm}
.glass img{height:6.4mm}
.tekst{display:flex;flex-direction:column;gap:1.1mm}
.tekst .a{font:600 2.6mm/1 "Recoleta",serif;color:#8a3c12;white-space:nowrap}
.tekst .b{font:500 1.55mm/1.15 "DM Mono";letter-spacing:.03em;white-space:nowrap}
.kant{position:absolute;left:${BLEED}mm;top:${BLEED}mm;width:${L}mm;height:${B}mm;border:.3mm solid var(--ink);border-left:0;pointer-events:none}
.grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.5;pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");background-size:30mm 30mm}
</style></head><body>
<div class="baand">${baand}</div>
<div class="skjort"><b>FORSEGLET</b></div>
<div class="riv"><span>RIV HER</span></div>
<div class="glass"><img src="${url(path.join(ROOT, "art/nye-glass/src/logo-mark.png"))}" alt="">
<div class="tekst"><span class="a">Åpnes ved nøtt-nød.</span><span class="b">BRUTT? RING 929 70 305</span></div></div>
<div class="kant"></div>
<div class="grain"></div>
</body></html>`;
}

(async () => {
  const PX = 96 / 25.4, W = L + 2 * BLEED, H = B + 2 * BLEED;
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: Math.round(W * PX), height: Math.round(H * PX) }, deviceScaleFactor: 300 / 96 });
  const f = path.join(OUT, "_segl.html");
  fs.writeFileSync(f, segl());
  await pg.goto(url(f), { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => { const g = document.querySelector(".glass"), t = document.querySelector(".tekst").getBoundingClientRect(); return t.right > g.getBoundingClientRect().right; });
  const png = path.join(OUT, `nan-segl-v8-${B}x${L}.png`);
  await pg.screenshot({ path: png });
  await b.close();
  fs.unlinkSync(f);
  console.log(`segl ${B} × ${L} mm (+${BLEED} mm utfall)${over ? "  !! tekst utenfor" : ""}`);
})();
