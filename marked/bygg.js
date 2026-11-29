#!/usr/bin/env node
/* Bygger markedspresentasjonen for bruk uten nett.   node marked/bygg.js   (eller: npm run marked)

   marked/            kilden: index.html, deck.css, deck.js, foto/, art/, fonts/
   marked/sw.js       service worker for kilden (når marked/ ligger på en nettadresse, f.eks. GitHub Pages)
   marked/ut/         alt som skal med på markedet (git-ignorert: inneholder lisensiert Recoleta)
     nottanrop-marked.html      én fil, alt bakt inn. Dobbeltklikk på en Mac/PC, virker uten nett.
     nottanrop-marked/          mappe-versjon med service worker og manifest (for iPad: hjemskjerm)
     nottanrop-marked.zip       mappen, zippet
     nottanrop-marked.pdf       reserve: én side per lysbilde, åpnes hvor som helst

   Recoleta hentes fra marked/fonts/ hvis den ligger der, ellers fra Webflow-CDN-en (samme fil som nettsiden bruker). */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const SRC = __dirname;
const REPO = path.resolve(SRC, "..");
const OUT = path.join(SRC, "ut");
const NAME = "nottanrop-marked";
const DIR = path.join(OUT, NAME);
const RECOLETA_CDN = "https://cdn.prod.website-files.com/693eb2bc3e42b68a1bb20701/69aee82867fa33ca5ce604ce_Recoleta-SemiBold.otf";

// source path (relative to marked/) → path inside the package
const remap = (p) => p
  .replace(/^\.\.\/carousel\/art\/notter\//, "notter/")
  .replace(/^\.\.\/assets\//, "globe/")
  .replace(/^\.\.\/dist\/nottekart\.min\.js$/, "nottekart.min.js");
const rewrite = (txt) => txt
  .split("../carousel/art/notter/").join("notter/")
  .split("../assets/").join("globe/")
  .split("../dist/nottekart.min.js").join("nottekart.min.js");

const MIME = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".otf": "font/otf", ".ttf": "font/ttf" };

// ---- 1. what the deck uses ------------------------------------------------------------------------------
function sourceFiles() {
  const text = ["index.html", "deck.css", "deck.js"].map((f) => fs.readFileSync(path.join(SRC, f), "utf8")).join("\n");
  const found = new Set(["index.html", "deck.css", "deck.js", "manifest.webmanifest", "../dist/nottekart.min.js"]);
  for (const m of text.matchAll(/(?:\.\.\/)?[\w./-]+\.(?:webp|png|jpg|svg|otf|ttf)/g)) {
    if (fs.existsSync(path.join(SRC, m[0]))) found.add(m[0]);
  }
  // template-built paths: the quiz drawings and everything the globe may ask for
  const deckJs = fs.readFileSync(path.join(SRC, "deck.js"), "utf8");
  for (const m of deckJs.matchAll(/\{ id: "(\w+)", navn: "[^"]+", (?:latin|land):/g)) found.add(`../carousel/art/notter/nan-ill-${m[1]}-512.webp`);
  for (const f of fs.readdirSync(path.join(SRC, "art/kjokken"))) found.add(`art/kjokken/${f}`);
  for (const f of fs.readdirSync(path.join(REPO, "assets"))) found.add(`../assets/${f}`);
  for (const f of ["art/ikon-180.png", "art/ikon-192.png", "art/ikon-512.png"]) found.add(f);
  return [...found].sort();
}

function swSource(files, extra = []) {
  const hash = crypto.createHash("sha1");
  for (const f of files) { const p = path.join(SRC, f); if (fs.existsSync(p) && fs.statSync(p).isFile()) hash.update(fs.readFileSync(p)); }
  const v = hash.digest("hex").slice(0, 10);
  return `/* Generert av bygg.js. Holder hele presentasjonen på enheten, så den virker uten nett. */
const V = "nan-marked-${v}";
const FILES = ${JSON.stringify([...files, ...extra], null, 0)};
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(FILES.map((f) => c.add(new Request(f, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("nan-marked-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === "navigate" && await c.match("index.html"));
    if (hit) return hit;
    try { const res = await fetch(r); if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }
    catch (err) { return (await c.match("index.html")) || Response.error(); }
  })());
});
`;
}

async function recoleta() {
  const local = path.join(SRC, "fonts/Recoleta-SemiBold.otf");
  if (fs.existsSync(local)) return fs.readFileSync(local);
  const res = await fetch(RECOLETA_CDN);
  if (!res.ok) throw new Error(`Fant ikke Recoleta (${res.status}). Legg Recoleta-SemiBold.otf i marked/fonts/.`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(local, buf);
  return buf;
}

// ---- 2. folder version ----------------------------------------------------------------------------------
async function buildFolder(files) {
  fs.rmSync(DIR, { recursive: true, force: true });
  fs.mkdirSync(DIR, { recursive: true });
  const font = await recoleta();
  const out = [];
  for (const f of files) {
    const to = remap(f);
    const dst = path.join(DIR, to);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const src = path.join(SRC, f);
    if (/\.(html|css|js)$/.test(f) && !f.startsWith("..")) fs.writeFileSync(dst, rewrite(fs.readFileSync(src, "utf8")));
    else fs.copyFileSync(src, dst);
    out.push(to);
  }
  fs.mkdirSync(path.join(DIR, "fonts"), { recursive: true });
  fs.writeFileSync(path.join(DIR, "fonts/Recoleta-SemiBold.otf"), font);
  out.push("fonts/Recoleta-SemiBold.otf");
  fs.writeFileSync(path.join(DIR, "sw.js"), swSource(out.filter((f) => f !== "index.html").concat("index.html", "./")));
  fs.writeFileSync(path.join(DIR, "SLIK-BRUKER-DU-DEN.txt"), BRUK);
  return out;
}

// ---- 3. single file ---------------------------------------------------------------------------------------
function dataUri(file) {
  const ext = path.extname(file);
  return `data:${MIME[ext]};base64,${fs.readFileSync(file).toString("base64")}`;
}
function buildSingle(files) {
  const fileOf = (p) => path.join(DIR, p);
  const all = {};                       // every asset, for src/href/url() in the markup and CSS
  for (const f of files) { const p = remap(f); if (MIME[path.extname(p)]) all[p] = dataUri(fileOf(p)); }
  all["fonts/Recoleta-SemiBold.otf"] = dataUri(fileOf("fonts/Recoleta-SemiBold.otf"));
  const map = {};                       // only what scripts ask for at runtime: jars, quiz drawings, the globe's art
  for (const k of Object.keys(all)) if (/^(globe|notter)\/|^art\/(stk-|kjokken\/|sor-norge)/.test(k)) map[k] = all[k];
  let html = fs.readFileSync(fileOf("index.html"), "utf8");
  let css = fs.readFileSync(fileOf("deck.css"), "utf8").replace(/url\(([^)"']+)\)/g, (m, u) => (all[u] ? `url(${all[u]})` : m));
  const safe = (js) => js.replace(/<\/script/gi, "<\\/script");
  html = html
    .replace(/<link rel="manifest"[^>]*>\n?/, "")
    .replace(/<link rel="stylesheet" href="deck.css">/, () => `<style>\n${css}\n</style>`)
    .replace(/(src|href)="([^"]+)"/g, (m, a, u) => (all[u] ? `${a}="${all[u]}"` : m))
    .replace(/<script src="deck.js"><\/script>/, () =>
      `<script>window.__NAN=${JSON.stringify(map)};\n` +
      // the globe sets its image paths with setAttribute: hand it the inlined copies
      `(()=>{const M=window.__NAN,sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){if((k==="src"||k==="href")&&typeof v==="string"&&M[v])v=M[v];return sa.call(this,k,v)}})();</script>\n` +
      `<script>${safe(fs.readFileSync(fileOf("deck.js"), "utf8"))}</script>`)
    .replace(/<script src="nottekart.min.js"><\/script>/, () => `<script>${safe(fs.readFileSync(fileOf("nottekart.min.js"), "utf8"))}</script>`);
  const dst = path.join(OUT, `${NAME}.html`);
  fs.writeFileSync(dst, html);
  return dst;
}

// ---- 4. PDF (one page per slide) -------------------------------------------------------------------------
async function buildPdf() {
  let chromium;
  try { ({ chromium } = require("playwright")); } catch (e) { console.warn("  (hopper over PDF: playwright mangler)"); return null; }
  const W = 1600, H = 1000;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto("file://" + path.join(OUT, `${NAME}.html`));
  await p.evaluate(() => document.body.classList.add("snapshot"));
  await p.waitForTimeout(800);
  const n = await p.evaluate(() => window.deck.n);
  const shots = [];
  for (let i = 0; i < n; i++) {
    await p.evaluate((i) => window.deck.go(i), i);
    const kind = await p.evaluate(() => { const s = document.querySelector(".slide.is-active"); return s.hasAttribute("data-globe") ? "globe" : s.classList.contains("s-quiz") ? "quiz" : ""; });
    if (kind === "quiz") await p.evaluate(() => window.deck.revealAll());
    if (kind === "globe") await p.evaluate(() => window.Nottekart.instances[0].goTo("hasselnott"));
    await p.waitForTimeout(kind === "globe" ? 1800 : 700);
    const shot = async () => shots.push((await p.screenshot({ type: "jpeg", quality: 86 })).toString("base64"));
    await shot();
    // a PDF can't be tapped: add a page for everything that opens on tap
    const extra = await p.evaluate(() => { const s = document.querySelector(".slide.is-active");
      return s.classList.contains("s-glass") ? "jars" : s.classList.contains("s-kjokken") ? "recipes" : s.classList.contains("s-ingr") ? "ingr" : ""; });
    if (extra === "jars") for (let j = 0; j < 6; j++) { await p.evaluate((j) => window.deck.openSheet(j), j); await p.waitForTimeout(500); await shot(); }
    if (extra === "recipes") for (let r = 0; r < 8; r++) { await p.evaluate((r) => window.deck.openRecipe(r), r); await p.waitForTimeout(500); await shot(); }
    if (extra === "ingr") { await p.evaluate(() => window.deck.flipAll()); await p.waitForTimeout(500); await shot(); }
    await p.evaluate(() => window.deck.closeSheet());
  }
  const doc = await ctx.newPage();
  await doc.setContent(`<style>@page{size:${W}px ${H}px;margin:0}body{margin:0}img{display:block;width:${W}px;height:${H}px;page-break-after:always}</style>` +
    shots.map((s) => `<img src="data:image/jpeg;base64,${s}">`).join(""));
  const dst = path.join(OUT, `${NAME}.pdf`);
  await doc.pdf({ path: dst, width: `${W}px`, height: `${H}px`, printBackground: true });
  await b.close();
  return dst;
}

const BRUK = `NØTTANROP · MARKEDSPRESENTASJON
================================

PÅ MAC/PC (uten nett)
  Åpne nottanrop-marked.html (dobbeltklikk). Trykk F for fullskjerm.
  Bla: piltaster, mellomrom, en presentasjons-klikker, eller trykk på kantene.

PÅ iPAD (uten nett)
  Mappen må ligge på en nettadresse én gang (f.eks. GitHub Pages).
  Åpne adressen i Safari MENS du har nett, bla gjennom alle lysbildene én gang,
  og velg Del → Legg til på Hjem-skjerm. Etter det åpner den fra hjemskjermen
  i fullskjerm, også i flymodus. Reserve: nottanrop-marked.pdf i Filer-appen.

UNDERVEIS
  Trykk på klokka nederst (eller M): innhold, hopp til et lysbilde.
  ▶-knappen (eller A): utstillingsmodus. Den blar selv, flyr Helt Nøtta rundt kloden
  og stempler nøttene. Når noen trykker, venter den 45 sekunder før den fortsetter.
  Skjermen holdes våken så lenge presentasjonen er åpen (der nettleseren tillater det).

TIPS FOR iPAD
  Innstillinger → Tilgjengelighet → Guidet tilgang: låser iPaden til presentasjonen.
  Innstillinger → Skjerm og lysstyrke → Automatisk lås: Aldri (på markedsdagen).
`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const files = sourceFiles();
  // the source's own service worker (marked/ hosted as-is, next to ../dist and ../assets)
  fs.writeFileSync(path.join(SRC, "sw.js"), swSource(files.filter((f) => f !== "index.html").concat("index.html", "./"), [RECOLETA_CDN]));
  const pack = await buildFolder(files);
  console.log(`✓ mappe      ${path.relative(REPO, DIR)}/  (${pack.length} filer)`);
  const single = buildSingle(files);
  console.log(`✓ én fil     ${path.relative(REPO, single)}  (${(fs.statSync(single).size / 1e6).toFixed(1)} MB)`);
  fs.rmSync(path.join(OUT, `${NAME}.zip`), { force: true });
  execFileSync("zip", ["-qr", `${NAME}.zip`, NAME], { cwd: OUT });
  console.log(`✓ zip        ${path.relative(REPO, path.join(OUT, NAME + ".zip"))}`);
  const pdf = await buildPdf();
  if (pdf) console.log(`✓ pdf        ${path.relative(REPO, pdf)}  (${(fs.statSync(pdf).size / 1e6).toFixed(1)} MB)`);
})().catch((e) => { console.error(e); process.exit(1); });
