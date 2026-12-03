/* Delekort (share cards): the og:image for every page on nøttanrop.no, 1200 × 630.
 *
 *   node art/og/render.js            → art/og/out/nan-og-<side>.jpg (+ contact sheet)
 *   node art/og/render.js hjem faq   → only those
 *
 * Each card is a printed comic panel: cream paper, the page's illustration in a brown-black
 * ink frame, its colour plate slipped a few px (misregistration), and a caption box built like
 * the jar label: cream, an accent band top and bottom, the real logotype (never AI lettering).
 * Fonts come from the git-ignored fonts-local/ (Recoleta is licensed), see README.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = __dirname;
const ROOT = path.resolve(DIR, "../..");
const OUT = path.join(DIR, "out");
const url = (p) => "file://" + p;
const src = (f) => url(path.join(DIR, "src", f));
const font = (f) => url(path.join(ROOT, "fonts-local", f));

// Ink tokens (nottanrop-brand). Accent = the colour plate and the label bands.
const C = { cream: "#fbf7f3", almond: "#f5e0c6", brown: "#5a3a1c", key: "#1b1108", orange: "#ff7a2a",
  red: "#e23c2e", aqua: "#98b8af", matcha: "#7fa233", camel: "#c49a6c" };

// One card per page. art: file in src/, pos: object-position of the crop, side: where the label sits
// (over the calm part of the picture). kicker → Space-Mono-style label, title → Recoleta, line → DM Sans.
const KORT = {
  hjem:           { art: "hjem", pos: "62% 50%", accent: C.orange, kicker: "Ved nøtt-nød – ring oss", title: "Håndlaget nøttepålegg fra Oslofjorden", line: "Redd dagen – med en skje." },
  produkter:      { art: "produkter", pos: "50% 50%", accent: C.orange, kicker: "Produkter", title: "Mandelykke, Sunntella og Cashewdrøm", line: "Null palmeolje. Null stress. Bare gode nøtter." },
  "om-oss":       { art: "om-oss", pos: "50% 50%", accent: C.orange, kicker: "Om oss", title: "Historien bak glasset", line: "Det begynte med et mandelsmør gitt bort som gave." },
  forhandlere:    { art: "forhandlere", pos: "50% 55%", side: "right", accent: C.matcha, kicker: "Forhandlere", title: "Her får du kjøpt Nøttanrop", line: "Gårdsbutikker, bakerier og delikatesser." },
  notteverden:    { art: "notteverden", pos: "50% 50%", accent: C.aqua, kicker: "Nøtteverden", title: "Et lite leksikon over nøtter og frø", line: "Fra mandel til johannesbrød." },
  nottekjokkenet: { art: "nottekjokkenet", pos: "50% 50%", accent: C.orange, kicker: "Nøttekjøkkenet", title: "Oppskrifter der nøttepålegget gjør jobben", line: "Frokost, baking og dessert." },
  fjordnotater:   { art: "fjordnotater", pos: "50% 50%", accent: C.aqua, kicker: "Fjordnotater", title: "En uhøytidelig guide til Oslofjorden", line: "Steder, mennesker og netter ved fjorden." },
  faq:            { art: "faq", pos: "50% 50%", accent: C.aqua, kicker: "Spørsmål og svar", title: "Svar på det du lurer på", line: "Ingredienser, holdbarhet, allergener og mer." },
  kontakt:        { art: "kontakt", pos: "50% 50%", accent: C.red, kicker: "Kontakt oss", title: "Ved nøtt-nød – ring oss.", line: "Bestilling, forhandleravtale eller samarbeid." },
  samarbeid:      { art: "samarbeid", pos: "50% 50%", accent: C.matcha, kicker: "Samarbeid", title: "Kafé, bakeri eller gaveeske?", line: "Vi samarbeider gjerne med folk som bryr seg om ekte råvarer." },
  presse:         { art: "presse", pos: "50% 50%", accent: C.orange, kicker: "Presse", title: "Pressemateriell, bilder og fakta", line: "Intervju eller smaksprøver? Ta kontakt." },
  allergener:     { art: "allergen", pos: "50% 50%", accent: C.red, kicker: "Allergeninformasjon", title: "Alle glassene våre inneholder nøtter", line: "Se allergener og mulige spor før du kjøper." },
  "investor-b2b": { art: "investor", pos: "50% 50%", accent: C.camel, kicker: "Investor og B2B", title: "Fra Oslofjorden til norske butikkhyller", line: "For forhandlere, engroskunder og investorer." },
  kjopsvilkar:    { art: "praktisk", pos: "50% 50%", accent: C.camel, kicker: "Det praktiske", title: "Kjøpsvilkår", line: "Betaling, levering, frakt, retur og reklamasjon." },
  angrerett:      { art: "praktisk", pos: "50% 50%", accent: C.camel, kicker: "Det praktiske", title: "Angrerett", line: "Hva som gjelder, og hvordan du går frem." },
  personvern:     { art: "praktisk", pos: "50% 50%", accent: C.camel, kicker: "Det praktiske", title: "Personvernerklæring", line: "Slik behandler vi personopplysninger." },
  cookies:        { art: "praktisk", pos: "50% 50%", accent: C.camel, kicker: "Det praktiske", title: "Informasjonskapsler", line: "Hvordan vi bruker dem, og hvordan du styrer dem." },
  404:            { art: "404", pos: "50% 50%", accent: C.red, kicker: "404 · Savnet", title: "Denne siden finnes ikke", line: "Men nøttepålegget finnes – og det er ganske bra." },
};

const CSS = `
@font-face{font-family:"Recoleta";font-weight:600;src:url(${font("Recoleta-SemiBold.otf")})}
@font-face{font-family:"DM Sans";font-weight:100 1000;src:url(${font("DMSans-Variable.ttf")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("DMMono-Medium.ttf")})}
*{box-sizing:border-box;margin:0}
body{background:#999}
.kort{position:relative;width:1200px;height:630px;overflow:hidden;background:${C.cream};color:${C.brown};font-family:"DM Sans",sans-serif}
/* the colour plate: slipped 5 px right, 4 px down against the ink frame */
.plate{position:absolute;left:23px;top:22px;width:1164px;height:594px;background:var(--accent)}
.panel{position:absolute;left:18px;top:18px;width:1164px;height:594px;border:3px solid ${C.key};overflow:hidden;background:${C.almond}}
.panel img{width:100%;height:100%;object-fit:cover;display:block}
.label{position:absolute;top:50px;width:486px;background:${C.cream};border:3px solid ${C.key};
  box-shadow:9px 9px 0 var(--accent);padding:0}
.label.left{left:50px} .label.right{right:56px}
.band{height:12px;background:var(--accent)}
.inner{padding:24px 30px 22px}
.kicker{font:500 17px/1 "DM Mono",monospace;letter-spacing:.12em;text-transform:uppercase;display:flex;align-items:center;gap:11px}
.kicker::before{content:"";width:12px;height:12px;border-radius:50%;background:${C.red};box-shadow:0 0 0 3px ${C.cream},0 0 0 4.5px ${C.key}}
h1{font:600 50px/1.04 "Recoleta",Georgia,serif;letter-spacing:-.012em;margin-top:16px;color:${C.brown};overflow-wrap:normal;hyphens:none}
p{font:400 21px/1.35 "DM Sans",sans-serif;margin-top:12px;color:${C.brown}}
.sign{display:flex;align-items:center;gap:12px;border-top:1.5px solid ${C.brown};margin-top:20px;padding-top:16px;color:${C.brown}}
.sign img.mark{height:40px}
.sign svg{height:25px;width:auto}
.sign .url{margin-left:auto;font:500 14px/1 "DM Mono",monospace;letter-spacing:.08em;color:${C.brown}}
/* risograph grain over everything */
.kort::after{content:"";position:absolute;inset:0;background:url(${url(path.join(DIR, "grain.png"))});opacity:.09;mix-blend-mode:multiply;pointer-events:none}
`;

const WORDMARK = fs.readFileSync(path.join(DIR, "src/nan-logo-ordmerke.svg"), "utf8").replace(/width="\d+" height="\d+"/, "");

function card(id, k) {
  return `<div class="kort" id="k-${id}" style="--accent:${k.accent}">
    <div class="plate"></div>
    <div class="panel"><img src="${src(`nan-og-${k.art}.webp`)}" style="object-position:${k.pos}"></div>
    <div class="label ${k.side || "left"}">
      <div class="band"></div>
      <div class="inner">
        <div class="kicker">${k.kicker}</div>
        <h1>${k.title}</h1>
        ${k.line ? `<p>${k.line}</p>` : ""}
        <div class="sign"><img class="mark" src="${src("logo-mark.png")}" alt="">${WORDMARK}<span class="url">nøttanrop.no</span></div>
      </div>
      <div class="band"></div>
    </div>
  </div>`;
}

(async () => {
  const only = process.argv.slice(2);
  const ids = Object.keys(KORT).filter((id) => !only.length || only.includes(id));
  fs.mkdirSync(OUT, { recursive: true });
  // grain tile: monochrome noise, the same on every card
  const grain = path.join(DIR, "grain.png");
  const html = path.join(OUT, "_kort.html");
  fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${ids.map((id) => card(id, KORT[id])).join("\n")}</body>`);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  if (!fs.existsSync(grain)) {
    await page.setContent(`<canvas id=c width=256 height=256></canvas>`);
    const b64 = await page.evaluate(() => {
      const c = document.getElementById("c"), x = c.getContext("2d"), d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const v = 70 + Math.random() * 185; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); return c.toDataURL("image/png").split(",")[1];
    });
    fs.writeFileSync(grain, Buffer.from(b64, "base64"));
  }
  await page.goto(url(html));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  // a single long word (Personvernerklæring) cannot wrap: step the title down until it fits the label
  await page.evaluate(() => document.querySelectorAll("h1").forEach((h) => {
    for (let s = 50; s > 30 && h.scrollWidth > h.clientWidth; s -= 2) h.style.fontSize = s + "px";
  }));
  for (const id of ids) {
    const el = await page.$(`#k-${id}`);
    const file = path.join(OUT, `nan-og-${id}.jpg`);
    await el.screenshot({ path: file, type: "jpeg", quality: 86 });
    // a title that wraps past the label would silently overflow: fail loudly instead
    const h = await el.evaluate((e) => e.querySelector(".label").getBoundingClientRect().bottom);
    if (h > 600) console.warn(`! ${id}: label is too tall (${Math.round(h)} px), shorten the title or line`);
    console.log(`${file}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
  await browser.close();
  fs.unlinkSync(html);
})();
