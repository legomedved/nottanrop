/* Delekort per glass, with the jar's own hero world behind the label (1200 × 630).
 *   node art/og/render-verden.mjs   → art/og/produkt-kort/nan-og-<slug>.jpg for the six jars
 * The scene is composed from src/produkter.js, the same layers as the page's hero, so card and page always show the same
 * jar, light and Helt Nøtta. The label box is the one from render.js. Titles and lines are the CMS's own.
 * Needs fonts-local/ (git-ignored: Recoleta is licensed), DM Sans and DM Mono too: without them the line falls back to Arial.
 */
import fs from "fs"; import path from "path"; import { createRequire } from "module"; import { fileURLToPath } from "url";
import { PRODUKTER } from "../../src/produkter.js";
const { chromium } = createRequire(import.meta.url)("playwright");
const DIR = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(DIR, "../.."), url = (p) => "file://" + p;
// zoom: plate width as a share of the panel; x, y: which part shows (like object-position)
const KORT = {
  mandelykke:                { line: "100% mandelsmør, 0% tull.", zoom: 1.08, x: 60, y: 62 },
  sunntella:                 { line: "Hasselnøttpålegg uten drama.", zoom: 1, x: 100, y: 30 },
  cashewdrom:                { line: "Cashew-kokoskrem som redder dagen.", zoom: 1, x: 100, y: 72 },
  "cashewdrom-med-jordbaer": { line: "Cashew-kokoskrem med jordbær som smaker juli.", zoom: 1, x: 100, y: 50 },
  "cashewdrom-med-matcha":   { line: "Cashew-kokoskrem med matcha for stille morgener.", zoom: 1, x: 100, y: 50 },
  pistasjel:                 { line: "Pistasjkrem, grønn av glede.", zoom: 1, x: 100, y: 55 },
};
const css = fs.readFileSync(path.join(DIR, "render.js"), "utf8").match(/const CSS = `([\s\S]*?)`;/)[1];
const C = { cream: "#fbf7f3", almond: "#f5e0c6", brown: "#5a3a1c", key: "#1b1108", red: "#e23c2e" };
const font = (f) => url(path.join(ROOT, "fonts-local", f));
const CSS = new Function("C", "font", "url", "path", "DIR", "return `" + css + "`")(C, font, url, path, DIR) +
  ".panel{isolation:isolate}.scene{position:absolute}.scene div{position:absolute}.panel .scene img{position:absolute;inset:0;width:100%;height:100%}";
const ORD = fs.readFileSync(path.join(DIR, "src/nan-logo-ordmerke.svg"), "utf8").replace(/width="\d+" height="\d+"/, "");
const W = 1158, H = 588;
function kort(id, k) {
  const p = PRODUKTER[id], w = W * k.zoom, h = w / p.format.desktop;
  const lag = p.lag.desktop.map((l) => `<div style="left:${l.box[0]}%;top:${l.box[1]}%;width:${l.box[2]}%;height:${l.box[3]}%;z-index:${l.z};${l.blend ? "mix-blend-mode:" + l.blend : ""}"><img src="${url(path.join(ROOT, l.src))}" style="object-fit:${l.fit || "contain"}"></div>`).join("");
  return `<div class="kort" id="k-${id}" style="--accent:${p.aksent}"><div class="plate"></div>
  <div class="panel" style="background:${p.himmel || C.almond}"><div class="scene" style="width:${w}px;height:${h}px;left:${(W - w) * k.x / 100}px;top:${(H - h) * k.y / 100}px">${lag}</div></div>
  <div class="label left"><div class="band"></div><div class="inner"><div class="kicker">Håndlaget ved Oslofjorden</div><h1>${p.navn}</h1><p>${k.line}</p>
  <div class="sign"><img class="mark" src="${url(path.join(DIR, "src/logo-mark.png"))}">${ORD}<span class="url">nøttanrop.no</span></div></div><div class="band"></div></div></div>`;
}
// pages that have no picture of their own size: /produkter (the six worlds as a comic page, cut round each jar) and /klaer
const etikett = (kicker, tittel, linje) => `<div class="label left"><div class="band"></div><div class="inner"><div class="kicker">${kicker}</div><h1>${tittel}</h1><p>${linje}</p>
  <div class="sign"><img class="mark" src="${url(path.join(DIR, "src/logo-mark.png"))}">${ORD}<span class="url">nøttanrop.no</span></div></div><div class="band"></div></div>`;
const RUTER = { mandelykke: [875, 385], sunntella: [934, 318], cashewdrom: [784, 420], pistasjel: [690, 215], "cashewdrom-med-jordbaer": [812, 316], "cashewdrom-med-matcha": [924, 344] }; // the jar's middle on its own card
function ruter() {
  return Object.entries(RUTER).map(([id, [x, y]], i) => {
    const w = 206, h = 288, z = 1.12;
    return `<div class="rute" style="left:${520 + (i % 3) * 211}px;top:${(i / 3 | 0) * 294}px;width:${w}px;height:${h}px;"><div style="position:absolute;left:0;top:0;transform-origin:0 0;transform:translate(${w / 2 - x * z}px,${h / 2 - y * z}px) scale(${z})">${kort(id, KORT[id]).replace(/id="k-[^"]*"/, "").replace(/<div class="label[\s\S]*$/, "</div>")}</div></div>`;
  }).join("");
}
const SIDER = {
  produkter: `<div class="kort" id="k-produkter" style="--accent:#ff7a2a"><div class="plate"></div><div class="panel" style="background:#1b1108"><div style="position:absolute;inset:0 638px 0 0;background:#ffa169"></div>${ruter()}</div>${etikett("Produkter", "Nøttesmør og nøttepålegg", "Null palmeolje. Null stress. Bare gode nøtter.")}</div>`,
  klaer: `<div class="kort" id="k-klaer" style="--accent:#98b8af"><div class="plate"></div><div class="panel" style="background:#d1ede5">${["c", "a", "b"].map((t, i) => `<div style="position:absolute;left:${[470, 790, 610][i]}px;top:${[40, 40, 120][i]}px;width:${[380, 380, 440][i]}px;height:${[380, 380, 440][i]}px;transform:rotate(${[-6, 6, 0][i]}deg);border:3px solid #1b1108;background:#fbf7f3;box-shadow:7px 7px 0 #98b8af"><img src="${url(path.join(DIR, "src/klaer-" + t + ".webp"))}"></div>`).join("")}</div>${etikett("Klær", "T-skjorter for nøtt-nød", "Med tegneserier, nøttebokstaver og rene ord.")}</div>`,
  tilgjengelighet: `<div class="kort" id="k-tilgjengelighet" style="--accent:#c49a6c"><div class="plate"></div><div class="panel"><img src="${url(path.join(DIR, "src/nan-og-praktisk.webp"))}"></div>${etikett("Det praktiske", "Tilgjengelighet", "Hva vi har sjekket og rettet, og hva som ikke er godt nok ennå.")}</div>`,
};
const html = path.join(DIR, "_kort.html");
fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${CSS}.rute{position:absolute;overflow:hidden;isolation:isolate}#k-klaer .label{width:430px}</style><body>${Object.entries(KORT).map(([i, k]) => kort(i, k)).join("")}${Object.values(SIDER).join("")}</body>`);
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(url(html)); await page.evaluate(() => document.fonts.ready);
const mangler = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
if (mangler.length) throw new Error("missing: " + mangler);
// long names step down until the longest word fits
await page.evaluate(() => document.querySelectorAll(".label h1").forEach((h) => { for (let z = 50; z > 30 && h.scrollWidth > h.clientWidth; z -= 2) h.style.fontSize = z + "px"; }));
fs.mkdirSync(path.join(DIR, "sider"), { recursive: true });
for (const id of [...Object.keys(KORT), ...Object.keys(SIDER)]) {
  const f = path.join(DIR, KORT[id] ? "produkt-kort" : "sider", `nan-og-${id}.jpg`);
  await (await page.$("#k-" + id)).screenshot({ path: f, type: "jpeg", quality: 84 }); console.log(id, Math.round(fs.statSync(f).size / 1024) + " KB");
}
await b.close(); fs.unlinkSync(html);
