/* Skisse 250 g — three broken, picture-first layouts for the best seller (252.5 × 39.5 mm, Organic 0.29).
   Shared: the mandatory text is squeezed into two tabs flush in the corners at the seam (EU x-height 0.9 mm),
   so ~124 mm of the label is picture and name.
     A «Vindu»   full-bleed scene, huge name set off-centre to the left of the front, weight and nut breaking out
     B «Plate»   a flat riso plate in the flavour colour with the name knocked out, the scene as a tilted print
     C «Kant»    the name runs edge to edge in the front, the scene seen through the letters
   Run:  node art/etiketter-v8/skisse-250.js [ids]  → out/skisse/skisse-250-{A,B,C}-{id}.png */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = require("./produkter");

const DIR = __dirname, ROOT = path.join(DIR, "..", "..");
const OUT = path.join(DIR, "out", "skisse");
fs.mkdirSync(OUT, { recursive: true });
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
const recoletaFile = path.join(ROOT, "fonts-local", "Recoleta-SemiBold.otf"); // licensed, git-ignored

const B = 252.5, H = 39.5, TAB = 64; // label, corner tab width
const F = 1.85; // body size: DM Sans x-height 0.504 em → 0.93 mm (≥ 0.9 mm, largest surface < 80 cm²)
const NUTK = ["energi", "fett", "mettede", "karbohydrat", "sukkerarter", "fiber", "protein", "salt"];
const OPPB = "Oppbevares i romtemperatur, helst 18–22 °C, unna direkte sol.";
const ADR = { web: "nottanrop.no", adr: "Nessetveien 75, 1407&nbsp;Vinterbro", firma: "Ramen&nbsp;&amp;&nbsp;Pho&nbsp;AS", tlf: "929 70 305" };

function ean() {
  const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  const bits = "101" + "0011001".repeat(6) + "01010" + "1110010".repeat(6) + "101"; // placeholder pattern
  let r = "";
  for (let i = 0; i < bits.length; i++) if (bits[i] === "1") r += `<rect x="${i}" y="0" width="1" height="100"/>`;
  return `<svg viewBox="0 0 95 100" preserveAspectRatio="none">${r}</svg>`;
}

function skisse(v, id, p) {
  const scene = url(path.join(DIR, "scener", `${id}.webp`));
  const sticker = url(path.join(ROOT, "carousel/art/notter", `nan-ill-${p.sticker}-512.webp`));
  const logoM = url(path.join(ROOT, "art/nye-glass/src/logo-mark.png")), logoW = url(path.join(ROOT, "art/nye-glass/src/logo-wordmark.png"));
  const ekorn = url(path.join(ROOT, "carousel/art/nan-ill-heltnotta-telefon-800.webp"));
  const cell = (j, c) => `<div${c ? ` class="${c}"` : ""}><span>${NUTK[j]}</span><span>${p.naering[j]}</span></div>`;
  const tab = p.naering
    ? `<div class="tab">${cell(0, "e")}${[1, 2, 3, 4, 5, 6, 7].map((j) => cell(j)).join("")}</div>`
    : `<div class="utkast">NÆRINGSINNHOLD MANGLER – analyse</div>`;
  const info = `<div class="hj v"><p><b>Ingredienser:</b> ${p.ingredienser} ${p.allergener}</p>${tab}
    <p class="ned">${p.oppbevaring || OPPB} Holdbar 12 mnd. uåpnet.${p.opprinnelse ? " " + p.opprinnelse + "." : ""}</p></div>`;
  const kontakt = `<div class="hj h"><div class="tlf"><div class="hd">TELEFONBESKJED</div><img class="ek" src="${ekorn}" alt="">
    <div class="nod">Ved nøtt-nød<br>ring oss:</div><div class="nr">${ADR.tlf}</div><p>${ADR.web} · ${ADR.firma} · ${ADR.adr}</p><p class="ned"><b>Batch og best før: se lokket.</b></p></div>
    <div class="ean">${ean()}<span>GTIN MANGLER</span></div></div>`;
  const navn = p.navn + (p.smak ? ` <i>${p.smak}</i>` : "");
  const vekt = `<div class="vekt">${(p.vekt && p.vekt[250]) || 250} g</div>`;
  const recoleta = fs.existsSync(recoletaFile) ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(recoletaFile)})}` : "";
  const front = {
    A: `<div class="scene"></div><div class="fade"></div>
      <div class="blokk"><div class="logo"><img class="m" src="${logoM}" alt=""><img class="w" src="${logoW}" alt=""></div>
      <div class="navn">${navn}</div><div class="bet">${p.betegnelse}</div></div>
      <img class="nott" src="${sticker}" alt="">${vekt}`,
    B: `<div class="plate"></div><div class="print"><div class="scene"></div></div>
      <div class="blokk"><div class="logo"><img class="w" src="${logoW}" alt=""></div><div class="navn">${navn}</div><div class="bet">${p.betegnelse}</div></div>
      <img class="nott" src="${sticker}" alt="">${vekt}`,
    C: `<div class="scene dim"></div><div class="stor">${p.navn}</div>
      <div class="band"><img class="m" src="${logoM}" alt=""><span class="bet">${p.betegnelse}${p.smak ? " · " + p.smak : ""}</span>${vekt}</div>
      <img class="nott" src="${sticker}" alt="">`,
  }[v];
  const css = {
    A: `.scene{position:absolute;inset:0;background:url(${scene}) 50% 72%/cover}
      .fade{position:absolute;left:${TAB}mm;right:${TAB}mm;top:0;height:60%;background:linear-gradient(to bottom,rgba(251,247,243,.92),rgba(251,247,243,0))}
      .blokk{position:absolute;left:${TAB + 8}mm;top:2.6mm;display:flex;flex-direction:column;align-items:flex-start}
      .logo{display:flex;align-items:center;gap:1.4mm}.logo .m{height:5.6mm}.logo .w{height:2.1mm}
      .navn{font:600 15.5mm/.9 "Recoleta",serif;color:var(--key);text-shadow:.45mm .45mm 0 var(--plate),-.25mm -.25mm 0 var(--paper),.25mm -.25mm 0 var(--paper);letter-spacing:-.015em;margin-top:.8mm;white-space:nowrap}
      .navn i{font-style:normal;font-size:.5em;color:var(--aks);margin-left:1mm}
      .bet{margin-top:1.4mm;font:500 2.3mm/1 "DM Sans";background:var(--paper);border:.3mm solid var(--ink);border-radius:9mm;padding:.8mm 2.2mm;box-shadow:.5mm .5mm 0 var(--aks)}
      .nott{position:absolute;width:24mm;left:${B - TAB - 30}mm;bottom:-5mm;transform:rotate(-12deg)}
      .vekt{left:${B - TAB - 48}mm;top:3mm;transform:rotate(5deg)}`,
    B: `.plate{position:absolute;left:${TAB}mm;width:76mm;top:0;bottom:0;background:var(--key);
        background-image:radial-gradient(circle,rgba(255,255,255,.14) 28%,transparent 32%);background-size:.9mm .9mm}
      .print{position:absolute;left:${TAB + 66}mm;width:${B - 2 * TAB - 66 - 3}mm;top:3.2mm;bottom:2.6mm;background:var(--paper);padding:1.2mm;transform:rotate(-2.2deg);box-shadow:.8mm .8mm 0 rgba(58,37,18,.55);z-index:1}
      .print .scene{position:absolute;inset:1.2mm;background:url(${scene}) 50% 75%/cover}
      .blokk{position:absolute;left:${TAB + 4}mm;top:3.4mm;width:68mm;display:flex;flex-direction:column;align-items:flex-start;z-index:2}
      .logo .w{height:2.4mm;filter:brightness(0) invert(1)}
      .navn{font:600 14mm/.9 "Recoleta",serif;color:var(--paper);text-shadow:.6mm .6mm 0 var(--aks);margin-top:1.4mm;white-space:nowrap}
      .navn i{display:block;font-style:normal;font-size:.55em;color:var(--plate);margin-top:.6mm}
      .bet{margin-top:2mm;font:500 2.3mm/1.2 "DM Sans";color:var(--paper)}
      .nott{position:absolute;width:21mm;left:${TAB + 56}mm;bottom:-3mm;transform:rotate(14deg);z-index:3}
      .vekt{right:${TAB + 6}mm;bottom:3.4mm;z-index:3;transform:rotate(-3deg)}`,
    C: `.scene{position:absolute;inset:0;background:url(${scene}) 50% 70%/cover}.scene.dim{filter:saturate(1.05)}
      .stor{position:absolute;left:${TAB + 1}mm;right:${TAB + 1}mm;top:.6mm;text-align:center;font:600 25mm/1 "Recoleta",serif;letter-spacing:-.03em;white-space:nowrap;
        color:var(--paper);-webkit-text-stroke:.5mm var(--key);paint-order:stroke fill;text-shadow:1mm 1mm 0 var(--key)}
      .band{position:absolute;left:${TAB + 6}mm;right:${TAB + 6}mm;bottom:2.4mm;display:flex;align-items:center;gap:2mm;background:var(--paper);border:.3mm solid var(--ink);border-radius:9mm;padding:.9mm 1.2mm .9mm 2mm;box-shadow:.6mm .6mm 0 var(--aks)}
      .band .m{height:4.6mm}.band .bet{flex:1;font:500 2.4mm/1.1 "DM Sans"}
      .band .vekt{position:static;box-shadow:none;font-size:3.6mm;padding:.5mm 2mm}
      .nott{position:absolute;width:15mm;left:${TAB - 6}mm;top:1mm;transform:rotate(-14deg);z-index:4}`,
  }[v];
  return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>
${recoleta}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:500;src:url(${font("dm-sans", "dm-sans-latin-500-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("dm-mono", "dm-mono-latin-500-normal.woff2")})}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3a2512;--paper:#fbf7f3;--key:${p.key};--plate:${p.plate};--aks:${p.aksent}}
html,body{width:${B}mm;height:${H}mm;overflow:hidden}
body{position:relative;background:var(--paper);color:var(--ink);font:400 ${F}mm/1.2 "DM Sans",sans-serif}
b{font-weight:700}
${css}
.vekt{position:absolute;z-index:3;font:500 5.2mm/1 "DM Mono";background:var(--paper);border:.35mm solid var(--ink);border-radius:20mm;padding:1mm 3mm;box-shadow:.9mm .9mm 0 #e48aa0}
.nott{filter:drop-shadow(.35mm 0 0 #fff) drop-shadow(-.35mm 0 0 #fff) drop-shadow(0 .35mm 0 #fff) drop-shadow(0 -.35mm 0 #fff) drop-shadow(.6mm .6mm 0 rgba(58,37,18,.55))}
/* the corner tabs: flush to the label edge (the seam side), soft inner corners */
.hj{position:absolute;top:0;bottom:0;width:${TAB}mm;background:var(--paper);z-index:5;padding:1.6mm 2mm}
.hj.v{left:0;border-right:.35mm solid var(--ink);border-radius:0 2.4mm 2.4mm 0;display:flex;flex-direction:column}
.hj.h{right:0;border-left:.35mm solid var(--ink);border-radius:2.4mm 0 0 2.4mm;display:flex;gap:1.6mm;padding-right:1.6mm}
.hj::after{content:"";position:absolute;top:0;bottom:0;width:1.2mm;background:radial-gradient(circle,var(--ink) 30%,transparent 38%) 0 0/.62mm .62mm;opacity:.55}
.hj.v::after{left:100%}.hj.h::after{right:100%}
.hj p{line-height:1.18;margin-bottom:.6mm}.ned{margin-top:auto!important;margin-bottom:0!important}
.tab{display:grid;grid-template-columns:repeat(3,1fr);border-top:.2mm solid var(--ink);margin:.4mm 0 .6mm}
.tab div{display:flex;justify-content:space-between;gap:1mm;padding:.12mm .9mm;border-bottom:.15mm solid rgba(58,37,18,.4);line-height:1.18}
.tab div:not(.e):nth-child(3n+2),.tab .e{padding-left:0}.tab .e{grid-column:1/-1;font-weight:700}
.tab div:not(.e):not(:nth-child(3n+2)){border-left:.15mm solid rgba(58,37,18,.4)}
.utkast{font:500 ${F}mm/1.2 "DM Mono";color:#fff;background:#c8385a;padding:.3mm 1mm;margin:.6mm 0}
.tlf{position:relative;flex:1;display:flex;flex-direction:column}
.hd{font:500 1.85mm/1 "DM Mono";letter-spacing:.08em;color:#fff;background:var(--aks);padding:.5mm 1.2mm;border-radius:1mm;align-self:flex-start;margin-bottom:.9mm}
.ek{position:absolute;right:-.4mm;top:-.6mm;width:8.4mm}
.nod{font:600 2.9mm/1.02 "Recoleta",serif}.nr{font:500 3.3mm/1.15 "DM Mono";text-shadow:.3mm .3mm 0 #e48aa0;white-space:nowrap;margin:.3mm 0 .7mm}
.ean{position:relative;width:29mm;align-self:stretch;background:#fff;border:.3mm solid var(--ink);border-radius:1.4mm;padding:1.4mm 1.8mm}
.ean svg{width:100%;height:100%;fill:var(--ink);opacity:.16}
.ean span{position:absolute;left:50%;top:50%;translate:-50% -50%;rotate:-6deg;font:500 2mm/1 "DM Mono";color:#c8385a;border:.3mm solid #c8385a;border-radius:.8mm;padding:.6mm 1mm;background:rgba(255,255,255,.9);white-space:nowrap}
.grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.5;pointer-events:none;z-index:9;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");background-size:30mm 30mm}
</style></head><body>${front}${info}${kontakt}<div class="grain"></div></body></html>`;
}

(async () => {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : ["mandelykke", "chillimangaro", "jordbaer"];
  const PX = 96 / 25.4;
  const b = await chromium.launch();
  for (const id of ids) for (const v of ["A", "B", "C"]) {
    const pg = await b.newPage({ viewport: { width: Math.round(B * PX), height: Math.round(H * PX) }, deviceScaleFactor: 300 / 96 });
    const f = path.join(OUT, `_s.html`);
    fs.writeFileSync(f, skisse(v, id, P[id]));
    await pg.goto(url(f), { waitUntil: "load" });
    await pg.evaluate(() => document.fonts.ready);
    // the name shrinks until it fits between the two corner tabs (long names)
    const feil = await pg.evaluate((TABpx) => {
      const out = [], W = innerWidth;
      for (const q of [".navn", ".stor"]) {
        const e = document.querySelector(q); if (!e) continue;
        for (let i = 0; i < 40; i++) {
          const r = e.getBoundingClientRect(), lim = q === ".stor" ? e.clientWidth : W - TABpx - 4 - r.left;
          if ((q === ".stor" ? e.scrollWidth : r.width) <= lim) break;
          e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * 0.96 + "px";
        }
      }
      for (const q of [".hj.v", ".tlf"]) { const e = document.querySelector(q), last = [...e.children].pop().getBoundingClientRect(); if (last.bottom > e.getBoundingClientRect().bottom + 1) out.push(`${q} renner over`); }
      return out;
    }, TAB * PX);
    await pg.screenshot({ path: path.join(OUT, `skisse-250-${v}-${id}.png`) });
    await pg.close();
    fs.unlinkSync(f);
    require("child_process").execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],'WEBP',quality=88)", path.join(OUT, `skisse-250-${v}-${id}.png`), path.join(OUT, `skisse-250-${v}-${id}.webp`)]);
    console.log(`${v} ${id}${feil.length ? "  !! " + feil.join(", ") : ""}`);
  }
  await b.close();
})();
