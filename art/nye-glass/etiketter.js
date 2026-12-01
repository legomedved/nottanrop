/* Labels for the new jars (Kastanjetta, Hjernetrim), drawn in HTML and exported as PNG.
   Run: node art/nye-glass/etiketter.js   → art/nye-glass/out/  (one label per product per jar in GLASS, 300 dpi)
   Layout follows the existing 230 g label (Pistasjel): colour frame, cream panel, producer column left,
   facts column right. New: the middle is an illustrated scene (Magnific, project "& nan - Nøttanrop"). */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = __dirname;
const ROOT = path.join(DIR, "..", "..");
const OUT = path.join(DIR, "out");
fs.mkdirSync(OUT, { recursive: true });
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
const local = (f) => path.join(ROOT, "fonts-local", f);
const recoleta = fs.existsSync(local("Recoleta-SemiBold.otf"))
  ? `@font-face{font-family:"Recoleta";font-weight:600;src:url(${url(local("Recoleta-SemiBold.otf"))})}` : "";

const FONTS = `${recoleta}
@font-face{font-family:"Fraunces";font-weight:700;src:url(${font("fraunces", "fraunces-latin-700-normal.woff2")})}
@font-face{font-family:"Fraunces";font-weight:600;src:url(${font("fraunces", "fraunces-latin-600-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:500;src:url(${font("dm-sans", "dm-sans-latin-500-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
@font-face{font-family:"Space Mono";font-weight:400;src:url(${font("space-mono", "space-mono-latin-400-normal.woff2")})}
@font-face{font-family:"Space Mono";font-weight:700;src:url(${font("space-mono", "space-mono-latin-700-normal.woff2")})}`;

// Products. Ramps follow the brand maths (white 97 %, lightest 89 %, lighter 79 %, light 30 % white; dark ×0.8 …).
const P = {
  kastanjetta: {
    navn: "Kastanjetta",
    tagline: "Kastanjekrem som holder takten",
    art: "src/kast-a-bred.webp", lidArt: "src/kast-a.webp", artPos: "50% 50%", artSize: "100% auto", paper: "#fbebd6", dark: false,
    c: { base: "#9a4a2c", light: "#b8806b", lighter: "#ead9d3", lightest: "#f4ebe8", dark: "#7b3b23", darkest: "#2e160d" },
    tid: ["Kveld", "Vinter"],
    ingredienser: "<b>Ristede kastanjer</b> (55 %), rørsukker, norsk rapsolje, kakaosmør, bourbonvanilje, havsalt.",
    allergener: "Ingen av de 14 allergenene i oppskriften. <b>Kan inneholde spor av nøtter</b>, peanøtter og sesam.",
    oppbevaring: "Romtemperatur, tørt og mørkt. Rør før bruk.",
  },
  hjernetrim: {
    navn: "Hjernetrim",
    tagline: "Valnøttsmør for lange tanker",
    art: "src/valn-b.webp", artPos: "0% 62%", artSize: "auto 118%", paper: "#24384f", dark: true, left: true,
    c: { base: "#2f4b6e", light: "#6d819a", lighter: "#d3d9e1", lightest: "#e8ebef", dark: "#263c58", darkest: "#0e1621" },
    tid: ["Kveld", "Hele året"],
    ingredienser: "<b>Lett ristede valnøtter</b> fra Slovakia (95 %), rørsukker, havsalt.",
    allergener: "<b>Valnøtter.</b> Kan inneholde spor av andre nøtter.",
    oppbevaring: "Kjølig og mørkt. Åpnet: i kjøleskap.",
  },
  chillimangaro: {
    navn: "Chillimangaro",
    tagline: "Mango med glød",
    art: "src/chilli-a.webp", lidArt: "src/chilli-a-orig.webp", artPos: "50% 50%", artSize: "100% auto", paper: "#fae3c7", dark: false, nameSize: 112, lidSize: 76, pill2: "#9c6410",
    // mango gold is too light for type: the name is printed in mango-dark with a brown-black key plate offset under it
    nameCol: "#e08a12", nameShadow: "4px 4px 0 #4c350e", ui: "#9c6410",
    c: { base: "#ffb02e", light: "#ffc86d", lighter: "#ffeed3", lightest: "#fff6e8", dark: "#cc8d25", darkest: "#4c350e" },
    tid: ["Dag", "Sommer", "Litt sterk"],
    ingredienser: "<b>Hvite mandler</b> (45 %), kakaosmør, frysetørket mango (15 %), rørsukker, frysetørket ananas (5 %), bourbonvanilje, cayennepepper, havsalt.",
    allergener: "<b>Mandler.</b> Kan inneholde spor av andre nøtter.",
    oppbevaring: "Romtemperatur, tørt og mørkt. Rør før bruk.",
  },
  solbaer: {
    navn: "Solbær",
    tagline: "Syrlig sommernatt på hvit mandel",
    art: "src/solbaer-a.webp", artPos: "0% 55%", artSize: "auto 112%", paper: "#3b1d36", dark: true, left: true,
    c: { base: "#7a2e68", light: "#a26d95", lighter: "#e3d3df", lightest: "#f0e8ee", dark: "#622553", darkest: "#250e1f" },
    tid: ["Kveld", "Sensommer"],
    ingredienser: "<b>Hvite mandler</b> (45 %), kakaosmør, rørsukker, frysetørket solbær (12 %), bourbonvanilje, havsalt.",
    allergener: "<b>Mandler.</b> Kan inneholde spor av andre nøtter.",
    oppbevaring: "Romtemperatur, tørt og mørkt. Rør før bruk.",
  },
};

/* Jars (Bricol, invoice FV-2-12093/2026 and FV-2-15582/2026) and what goes in them.
   Label size = the wrap on the straight wall: bredde = circumference minus a small gap, hoyde = straight wall
   minus ~4 mm top and bottom. Measure one real jar and fill in the millimetres; until then this jar is skipped
   (a guessed size would print a label that doesn't fit). */
const GLASS = {
  "sturz-277": { navn: "Sturz Rovný 0.277 · T.O. 66", ml: 277, gram: 250, bredde_mm: null, hoyde_mm: null },
  "sturz-435": { navn: "Sturz Vysoký Rovný 0.435 · T.O. 82", ml: 435, gram: 400, bredde_mm: null, hoyde_mm: null },
  "kaviar-125": { navn: "Kaviár 0.125 · T.O. 66", ml: 125, gram: 100, bredde_mm: null, hoyde_mm: null },
};
const DPI = 300;

const NUT = ["Energi", "Fett", "hvorav mettede fettsyrer", "Karbohydrat", "hvorav sukkerarter", "Kostfiber", "Protein", "Salt"];

function label(p, gram, W, H) {
  const ink = p.dark ? "#fbf7f3" : p.c.darkest;
  const nameCol = p.nameCol || (p.dark ? "#fbf7f3" : p.c.base);
  const ui = p.ui || p.c.base; // headings in the facts column: light accents (mango) need a darker step
  const rows = NUT.map((n, i) => `<div class="row${n.startsWith("hvorav") ? " sub" : ""}"><span>${n}</span><span>–</span></div>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px}
body{background:${p.c.base};padding:28px;font-family:"DM Sans",system-ui,sans-serif;color:#3d2a17}
.panel{position:relative;width:100%;height:100%;background:#fbf9f5;border-radius:44px;overflow:hidden;display:grid;grid-template-columns:330px 1fr 380px}
/* producer column */
.left{position:relative;border-right:3px solid ${p.c.base}}
.drip{position:absolute;left:150px;top:0;width:120px;height:330px}
.prod{position:absolute;left:40px;top:40px;writing-mode:vertical-rl;transform:rotate(180deg);font-size:21px;line-height:1.35;color:#3d2a17;height:560px}
.prod b{font-family:"Fraunces",Georgia,serif;font-size:28px;font-weight:700;display:block;margin-left:6px}
.recycle{position:absolute;left:236px;bottom:34px;display:flex;align-items:flex-end;gap:14px}
.recycle i{display:block;width:62px;height:62px;background:${p.c.base}}
.recycle span{font:400 15px/1.1 "Space Mono";writing-mode:vertical-rl;transform:rotate(180deg)}
/* the scene */
.mid{position:relative;background:${p.paper} url(${url(path.join(DIR, p.art))}) ${p.artPos}/${p.artSize} no-repeat;display:flex;flex-direction:column;align-items:${p.left ? "flex-start" : "center"};justify-content:center;text-align:${p.left ? "left" : "center"};padding-left:${p.left ? 76 : 0}px;color:${ink}}
.mid::after{content:"";position:absolute;inset:0;pointer-events:none;${p.dark ? "background:radial-gradient(ellipse 44% 62% at 30% 50%,rgba(14,22,33,.5),transparent 70%)" : "background:radial-gradient(ellipse 40% 55% at 50% 50%,rgba(251,249,245,.85),transparent 75%)"}}
.mid>*{position:relative;z-index:1}
.mark{width:84px}
.word{width:290px;margin-top:14px;${p.dark ? "filter:brightness(0) invert(.97) sepia(.15)" : ""}}
.name{font:700 ${p.nameSize || (p.left ? 138 : 150)}px/0.95 "Recoleta","Fraunces",Georgia,serif;letter-spacing:-.02em;color:${nameCol};margin-top:26px;${p.nameShadow ? "text-shadow:" + p.nameShadow : p.dark ? "text-shadow:0 2px 0 rgba(14,22,33,.4)" : ""}}
.tag{font:500 32px/1.2 "DM Sans";margin-top:14px}
.gram{font:700 64px/1 "Fraunces",Georgia,serif;margin-top:34px}
.web{font:400 26px/1 "Space Mono";letter-spacing:.04em;margin-top:12px}
.tid{position:absolute;z-index:2;top:30px;left:30px;display:flex;gap:8px}
.tid span{font:700 17px/1 "Space Mono";letter-spacing:.12em;text-transform:uppercase;padding:11px 16px;border-radius:999px;background:${p.c.darkest};color:#fbf7f3}
.tid span+span{background:${p.pill2 || p.c.base}}
.tid span:nth-child(3){background:#e23c2e}
.seal{position:absolute;z-index:2;right:34px;bottom:34px;width:150px;height:150px}
.heart{position:absolute;z-index:2;left:30px;bottom:26px;width:190px}
/* facts column */
.right{padding:22px 34px 0 36px;border-left:3px solid ${p.c.base};font-size:19px;line-height:1.32;color:#3d2a17}
.right h3{font:700 28px/1 "Fraunces",Georgia,serif;color:${ui};margin:0 0 8px}
.right h3 small{font:500 18px "DM Sans";color:${ui}}
.right p{margin-bottom:10px}
.row{display:flex;justify-content:space-between;font-weight:700;font-size:19px;line-height:1.34}
.row.sub{font-weight:400}
.best{font:700 23px/1.1 "Fraunces",Georgia,serif;color:${ui};margin-top:10px}
.draft{position:absolute;right:20px;top:14px;font:700 13px/1 "Space Mono";letter-spacing:.1em;color:#e23c2e;text-transform:uppercase}
</style></head><body><div class="panel">
  <div class="left">
    <svg class="drip" viewBox="0 0 120 330"><path fill="${p.c.base}" d="M0 0h120v120c0 30-14 40-22 40s-14-10-14-26 0-36-12-36-12 22-12 60v110c0 18-10 30-22 30S16 286 16 268V90C16 60 0 52 0 40Z"/></svg>
    <div class="prod"><b>Produsent:</b>Ramen &amp; Pho AS<br>Ved nøtt-nød, bare ring.<br><b style="display:inline;font:700 23px 'DM Sans'">Telefon:</b> 929 70 305<br><b style="display:inline;font:700 23px 'DM Sans'">E-post:</b> hei@nottanrop.no</div>
    <div class="recycle"><i></i><span>Sorteres som glass</span></div>
  </div>
  <div class="mid">
    <div class="tid">${p.tid.map((t) => `<span>${t}</span>`).join("")}</div>
    <img class="mark" src="${url(path.join(DIR, "src/logo-mark.png"))}">
    <img class="word" src="${url(path.join(DIR, "src/logo-wordmark.png"))}">
    <div class="name">${p.navn}</div>
    <div class="tag">${p.tagline}</div>
    <div class="gram">${gram} g</div>
    <div class="web">www.nøttanrop.no</div>
    <svg class="seal" viewBox="0 0 150 150"><path fill="${p.dark ? "#fbf7f3" : p.c.base}" d="${scallop(75, 75, 70, 62, 14)}"/><text x="75" y="84" text-anchor="middle" transform="rotate(14 75 75)" font-family="Fraunces" font-weight="700" font-size="30" fill="${p.dark ? p.c.base : "#fbf7f3"}">vegansk</text></svg>
  </div>
  <div class="right">
    <h3>Ingredienser</h3><p>${p.ingredienser}</p>
    <h3>Allergener</h3><p>${p.allergener}</p>
    <h3>Næringsinnhold <small>/ pr. 100 g</small></h3>${rows}
    <h3 style="margin-top:14px">Oppbevaring</h3><p>${p.oppbevaring}</p>
    <div class="best">Best før (ofte god etter)</div>
  </div>
  <div class="draft">Utkast · oppskrift ikke endelig</div>
</div></body></html>`;
}

function scallop(cx, cy, R, r, n) {
  let d = "";
  for (let i = 0; i <= n * 2; i++) {
    const a = (Math.PI * i) / n, rad = i % 2 ? r : R;
    d += (i ? "L" : "M") + (cx + rad * Math.cos(a)).toFixed(1) + " " + (cy + rad * Math.sin(a)).toFixed(1);
  }
  return d + "Z";
}

// Round lid sticker: batch info, like the existing lid labels.
function lid(p) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:800px;height:800px;background:transparent}
.c{width:800px;height:800px;border-radius:50%;background:${p.c.base};padding:30px}
.i{width:100%;height:100%;border-radius:50%;background:#fbf9f5 url(${url(path.join(DIR, p.lidArt || p.art))}) ${p.artPos}/auto 125% no-repeat;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;overflow:hidden;color:${p.dark ? "#fbf7f3" : p.c.darkest}}
.i::after{content:"";position:absolute;inset:0;background:${p.dark ? "rgba(14,22,33,.5)" : "rgba(251,249,245,.72)"}}
.i>*{position:relative;z-index:1}
.n{font:700 ${p.lidSize || 92}px/1 "Recoleta","Fraunces",Georgia,serif;color:${p.nameCol || (p.dark ? "#fbf7f3" : p.c.base)};${p.nameShadow ? "text-shadow:" + p.nameShadow : ""}}
.t{font:400 30px/1.25 "DM Sans";margin-top:18px}
.m{font:700 26px/1.5 "Space Mono";letter-spacing:.06em;margin-top:30px}
</style></head><body><div class="c"><div class="i">
<img src="${url(path.join(DIR, "src/logo-mark.png"))}" style="width:70px;margin-bottom:22px">
<div class="n">${p.navn}</div><div class="t">Ved nøtt-nød,<br>ring Nøttanrop!</div>
<div class="m">PROD. __.__.2027<br>BATCH NR. ___</div></div></div></body></html>`;
}

(async () => {
  const b = await chromium.launch();
  const only = process.argv.slice(2);
  for (const [id, p] of Object.entries(P)) {
    if (only.length && !only.includes(id)) continue;
    for (const [gid, g] of Object.entries(GLASS)) {
      if (!g.bredde_mm || !g.hoyde_mm) { console.warn(`skip ${gid}: mål glasset og fyll inn bredde_mm / hoyde_mm`); continue; }
      // the design is drawn 778 px tall (type and columns keep their size); the width follows the jar's
      // proportions, so only the illustrated middle stretches. Then it's scaled up to 300 dpi.
      const H = 778, W = Math.round((H * g.bredde_mm) / g.hoyde_mm), scale = (g.hoyde_mm / 25.4) * DPI / H;
      const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
      const f = path.join(OUT, `_${id}-${gid}.html`); fs.writeFileSync(f, label(p, g.gram, W, H));
      await pg.goto(url(f), { waitUntil: "load" });
      await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(OUT, `nan-etikett-${id}-${g.gram}g-${gid}.png`) });
      await pg.close();
    }
    const pg = await b.newPage({ viewport: { width: 800, height: 800 } });
    const f = path.join(OUT, `_${id}-lokk.html`); fs.writeFileSync(f, lid(p));
    await pg.goto(url(f), { waitUntil: "load" });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, `nan-lokk-${id}.png`), omitBackground: true });
    await pg.close();
  }
  await b.close();
  for (const f of fs.readdirSync(OUT)) if (f.startsWith("_")) fs.unlinkSync(path.join(OUT, f));
  // web copies (committed); the full PNGs stay local (git-ignored) to keep the repo under jsDelivr's 50 MB
  const { execFileSync } = require("child_process");
  for (const f of fs.readdirSync(OUT)) if (f.endsWith(".png"))
    execFileSync("python3", ["-c", `from PIL import Image;Image.open("${path.join(OUT, f)}").save("${path.join(OUT, f.replace(".png", ".webp"))}",quality=88)`]);
  console.log("ok", fs.readdirSync(OUT));
})();
