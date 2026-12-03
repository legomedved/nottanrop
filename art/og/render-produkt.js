/* Delekort per produkt: og:image for every product page, 1200 × 630.
 *
 *   node art/og/render-produkt.js              → art/og/out/produkt/nan-og-<slug>.jpg (copy to art/og/produkt-kort/ to publish)
 *   node art/og/render-produkt.js mandelykke   → only that one
 *
 * A 60s product poster: the product's own colour world as the plate (sunburst, halftone,
 * risograph grain), the real drip sticker as the hero (real label, never AI lettering),
 * and the same jar-label caption box as the page cards. Helt Nøtta stays off product
 * pages on purpose: there, the product is the hero.
 * Stickers in src/produkt/ are the CMS «hovedbilde» (drip sticker), resized to 900 px tall.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = __dirname;
const ROOT = path.resolve(DIR, "../..");
const OUT = path.join(DIR, "out", "produkt");
const url = (p) => "file://" + p;
const src = (f) => url(path.join(DIR, "src", f));
const font = (f) => url(path.join(ROOT, "fonts-local", f));

const C = { cream: "#fbf7f3", brown: "#5a3a1c", key: "#1b1108", red: "#e23c2e" };

// Ramp maths from nottanrop-brand: light = base mixed with 30 % white, dark = base × 0.8.
const hex = (h) => h.match(/\w\w/g).map((x) => parseInt(x, 16));
const css = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mix = (h, w) => css(hex(h).map((v) => v + (255 - v) * w));
const mul = (h, k) => css(hex(h).map((v) => v * k));

// accent: product colour token. kicker/line: caption. wide: the sticker is a group shot (gift box).
const PRODUKT = {
  mandelykke:                { accent: "#ff7a2a", kicker: "Håndlaget ved Oslofjorden", title: "Mandelykke", line: "100% mandelsmør, 0% tull." },
  sunntella:                 { accent: "#e23c2e", kicker: "Håndlaget ved Oslofjorden", title: "Sunntella", line: "Hasselnøtt pålegg uten drama." },
  cashewdrom:                { accent: "#bee6db", kicker: "Håndlaget ved Oslofjorden", title: "Cashewdrøm", line: "Cashew-kokos pålegg som redder dagen." },
  "cashewdrom-med-jordbaer": { accent: "#e2506e", kicker: "Håndlaget ved Oslofjorden", title: "Cashewdrøm med jordbær", line: "Cashewdrøm, med sommer i." },
  "cashewdrom-med-matcha":   { accent: "#7fa233", kicker: "Håndlaget ved Oslofjorden", title: "Cashewdrøm med matcha", line: "Grønn te møter kokos." },
  pistasjel:                 { accent: "#b8be6e", kicker: "Håndlaget ved Oslofjorden", title: "Pistasjel", line: "Pistasjkrem med sjel." },
  gledespakke:               { accent: "#ff7a2a", kicker: "Gledespakke", title: "Gledespakke Klassisk", line: "Tre glass, én gave. Klassikerne fra kiosken.", wide: true },
  "gledespakke-cashew":      { accent: "#bee6db", kicker: "Gledespakke", title: "Gledespakke Cashew", line: "Tre cashewdrømmer i én pakke.", wide: true },
  // kommer snart (drafts in the CMS): ready for launch day
  solbaer:                   { accent: "#7a2e68", kicker: "Kommer snart", title: "Solbær", line: "Syrlig sommernatt på hvit mandel." },
  chillimangaro:             { accent: "#ffb02e", kicker: "Kommer snart", title: "Chillimangaro", line: "Mango med glød." },
  hjernetrim:                { accent: "#2f4b6e", kicker: "Kommer snart", title: "Hjernetrim", line: "Valnøttsmør for lange tanker." },
  kastanjetta:               { accent: "#9a4a2c", kicker: "Kommer snart", title: "Kastanjetta", line: "Kastanjekrem som holder takten." },
};

const CSS = `
@font-face{font-family:"Recoleta";font-weight:600;src:url(${font("Recoleta-SemiBold.otf")})}
@font-face{font-family:"DM Sans";font-weight:100 1000;src:url(${font("DMSans-Variable.ttf")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("DMMono-Medium.ttf")})}
*{box-sizing:border-box;margin:0}
body{background:#999}
.kort{position:relative;width:1200px;height:630px;overflow:hidden;background:${C.cream};color:${C.brown}}
.plate{position:absolute;left:23px;top:22px;width:1164px;height:594px;background:var(--dark)}
.panel{position:absolute;left:18px;top:18px;width:1164px;height:594px;border:3px solid ${C.key};overflow:hidden;
  background:linear-gradient(180deg,var(--light) 0%,var(--accent) 100%)}
/* 60s sunburst behind the jar, centred where the jar stands */
.rays{position:absolute;left:870px;top:330px;width:2400px;height:2400px;margin:-1200px 0 0 -1200px;
  background:repeating-conic-gradient(from 0deg,rgba(251,247,243,.20) 0deg 7.5deg,transparent 7.5deg 15deg);
  -webkit-mask:radial-gradient(circle,#000 0,#000 30%,transparent 62%);mask:radial-gradient(circle,#000 0,#000 30%,transparent 62%)}
/* halftone dots: shadow side, lower right */
.dots{position:absolute;inset:0;background-image:radial-gradient(circle,var(--ink) 1.6px,transparent 1.9px);background-size:9px 9px;
  opacity:.22;-webkit-mask:linear-gradient(160deg,transparent 45%,#000 100%);mask:linear-gradient(160deg,transparent 45%,#000 100%)}
.floor{position:absolute;left:0;right:0;bottom:0;height:92px;background:var(--dark);border-top:3px solid ${C.key}}
.jar{position:absolute;bottom:34px;left:870px;transform:translateX(-50%) rotate(-3deg);height:520px;
  filter:drop-shadow(10px 10px 0 rgba(27,17,8,.38))}
.jar.wide{height:auto;width:600px;left:850px;bottom:52px;transform:translateX(-50%) rotate(-2deg)}
.label{position:absolute;top:50px;left:50px;width:470px;background:${C.cream};border:3px solid ${C.key};box-shadow:9px 9px 0 var(--dark)}
.band{height:12px;background:var(--accent);border-bottom:0}
.band+.inner{border-top:0}
.inner{padding:24px 30px 22px}
.kicker{font:500 17px/1 "DM Mono",monospace;letter-spacing:.12em;text-transform:uppercase;display:flex;align-items:center;gap:11px;color:${C.brown}}
.kicker::before{content:"";width:12px;height:12px;border-radius:50%;background:${C.red};box-shadow:0 0 0 3px ${C.cream},0 0 0 4.5px ${C.key}}
h1{font:600 58px/1.02 "Recoleta",Georgia,serif;letter-spacing:-.015em;margin-top:16px;color:${C.brown};hyphens:none}
p{font:400 22px/1.35 "DM Sans",sans-serif;margin-top:12px;color:${C.brown}}
.sign{display:flex;align-items:center;gap:12px;border-top:1.5px solid ${C.brown};margin-top:20px;padding-top:16px;color:${C.brown}}
.sign img.mark{height:40px}
.sign svg{height:25px;width:auto}
.sign .url{margin-left:auto;font:500 14px/1 "DM Mono",monospace;letter-spacing:.08em}
.kort::after{content:"";position:absolute;inset:0;background:url(${url(path.join(DIR, "grain.png"))});opacity:.09;mix-blend-mode:multiply;pointer-events:none}
`;

const WORDMARK = fs.readFileSync(path.join(DIR, "src/nan-logo-ordmerke.svg"), "utf8").replace(/width="\d+" height="\d+"/, "");

function card(id, k) {
  const vars = `--accent:${k.accent};--light:${mix(k.accent, 0.3)};--dark:${mul(k.accent, 0.8)};--ink:${mul(k.accent, 0.3)}`;
  return `<div class="kort" id="k-${id}" style="${vars}">
    <div class="plate"></div>
    <div class="panel"><div class="rays"></div><div class="dots"></div><div class="floor"></div>
      <img class="jar${k.wide ? " wide" : ""}" src="${src(`produkt/${id}.webp`)}" alt=""></div>
    <div class="label"><div class="band"></div><div class="inner">
      <div class="kicker">${k.kicker}</div><h1>${k.title}</h1><p>${k.line}</p>
      <div class="sign"><img class="mark" src="${src("logo-mark.png")}" alt="">${WORDMARK}<span class="url">nøttanrop.no</span></div>
    </div><div class="band"></div></div>
  </div>`;
}

(async () => {
  const only = process.argv.slice(2);
  const ids = Object.keys(PRODUKT).filter((id) => !only.length || only.includes(id));
  fs.mkdirSync(OUT, { recursive: true });
  if (!fs.existsSync(path.join(DIR, "grain.png"))) throw new Error("run render.js once first: it makes grain.png");
  const html = path.join(OUT, "_kort.html");
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${ids.map((id) => card(id, PRODUKT[id])).join("\n")}</body>`);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(url(html));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
  // long names (Cashewdrøm med jordbær) step down until the longest word fits
  await page.evaluate(() => document.querySelectorAll("h1").forEach((h) => {
    for (let s = 58; s > 34 && (h.scrollWidth > h.clientWidth || h.getBoundingClientRect().height > 130); s -= 2) h.style.fontSize = s + "px";
  }));
  for (const id of ids) {
    const el = await page.$(`#k-${id}`);
    const file = path.join(OUT, `nan-og-${id}.jpg`);
    await el.screenshot({ path: file, type: "jpeg", quality: 86 });
    const h = await el.evaluate((e) => e.querySelector(".label").getBoundingClientRect().bottom);
    if (h > 600) console.warn(`! ${id}: label is too tall (${Math.round(h)} px)`);
    console.log(`${file}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
  await browser.close();
  fs.unlinkSync(html);
})();
