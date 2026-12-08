/*
  Oslos Supermarked · julemarked på VIPPA, 12.–13. desember 2026 → tre SoMe-poster (1080 × 1440, 3:4)
  Kjør:  node social/oslos-supermarked/render.js     (SLIDE_H=1350 gir 4:5)
  Resultat: social/oslos-supermarked/out/nan-osm-<post>-NN.png

  Post A · Utrykning til Vippa        – kunngjøring, Helt Nøtta med pakke over vinterfjorden
  Post B · Hele gjengen               – én kort per produkt, samme kortdesign som nettsiden
  Post C · Siste helg / julegaven     – juleferja + gavepakkene
*/
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { H, url, fontCSS, BASE_CSS, hasRecoleta } = require("../../carousel/lib");

const DIR = __dirname;
const OUT = path.join(DIR, "out", H === 1440 ? "" : `${H}`);
const BUILD = path.join(DIR, "build");
const a = (f) => url(path.join(DIR, "art", f));
const ROOT_ART = (f) => url(path.resolve(DIR, "../../art/nye-glass/src", f));

// Webflow ramps (nottanrop-brand): topp → midt → bunn, tekst
const WORLD = {
  mandelykke: { topp: "#ffa169", midt: "#ff7a2a", bunn: "#cc6121", tekst: "#fffcfb", pill: "#fff1e9", ink: "#663010", line: "#ffa169" },
  sunntella:  { topp: "#ea766c", midt: "#e23c2e", bunn: "#b43024", tekst: "#fcf7f7", pill: "#fcebea", ink: "#5a1812", line: "#ea766c" },
  cashewdrom: { topp: "#f2faf7", midt: "#d1ede5", bunn: "#bee6db", tekst: "#394541", pill: "#f8fcfb", ink: "#394541", line: "#98b8af" },
  jordbaer:   { topp: "#eb849a", midt: "#e2506e", bunn: "#b54058", tekst: "#fefafb", pill: "#fcecef", ink: "#5a202c", line: "#eb849a" },
  pistasj:    { topp: "#f0f1e1", midt: "#cdd29a", bunn: "#b8be6e", tekst: "#373921", pill: "#f7f8ef", ink: "#4a4c2c", line: "#cdd29a" },
  matcha:     { topp: "#e4ebd4", midt: "#a5be70", bunn: "#7fa233", tekst: "#26310f", pill: "#f1f5e9", ink: "#334114", line: "#a5be70" },
};

const MARKED = {
  navn: "Oslos Supermarked",
  sted: "VIPPA · Vippetangen",
  dager: "Lør 12. & søn 13. desember",
  tid: "Kl. 12–18",
  inngang: "Gratis inngang første og siste time",
};

const TAGS = ["Vegansk", "Håndlaget", "Kvernet på stein", "Uten palmeolje", "Laget ved Oslofjorden"];

// The site's drip edge: cream paper eating up into the colour, with a few long drops.
// The world's colour dripping DOWN into the cream (same direction as the jar sticker drips).
function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let x = Math.imul(t ^ (t >>> 15), 1 | t); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
// Hand-poured edge: a slightly sagging line with a few drops of uneven spacing, width and length, each ending in a heavier bulb.
function dripDown(fill, { W = 1080, n = 6, seed = 1, maxLen = 100, cls = "drip" } = {}) {
  const R = rng(seed * 7919), yb = 20, k = W / 1080 < .5 ? .62 : 1;
  const drops = [];
  for (let i = 0; i < n; i++) {
    const slot = W / n, x = slot * (i + .2 + R() * .6);
    const big = R() > .45, len = (big ? .55 + R() * .45 : .22 + R() * .2) * maxLen;
    const neck = (big ? 11 + R() * 7 : 7 + R() * 4) * k, bulb = neck + (big ? 5 + R() * 5 : 2 + R() * 2) * k;
    drops.push({ x, len: Math.max(len, bulb * 2.2), neck, bulb });
  }
  let d = `M0,0 L${W},0 L${W},${yb} `, cx = W;
  drops.slice().reverse().forEach(({ x, len, neck, bulb }) => {
    const sh = 16 * k, sag = (R() * 14 - 3) * k, y = yb + len;
    d += `Q${(cx + x + neck + sh) / 2},${yb + sag} ${x + neck + sh},${yb} `
       + `C${x + neck + 3},${yb} ${x + neck},${yb + 9} ${x + neck},${yb + len * .5} `
       + `C${x + neck},${yb + len * .8} ${x + bulb},${y - bulb * .7} ${x + bulb},${y} `
       + `A${bulb},${bulb} 0 0 1 ${x - bulb},${y} `
       + `C${x - bulb},${y - bulb * .7} ${x - neck},${yb + len * .8} ${x - neck},${yb + len * .5} `
       + `C${x - neck},${yb + 9} ${x - neck - 3},${yb} ${x - neck - sh},${yb} `;
    cx = x - neck - sh;
  });
  d += `Q${cx / 2},${yb + 8 * k} 0,${yb} Z`;
  const H = Math.ceil(yb + maxLen + 20);
  return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path d="${d}" fill="${fill}"/></svg>`;
}

// What the world is made of: pale ingredient silhouettes scattered over the colour, halftone gathering toward the bottom.
const RAVARE = { mandelykke: ["mandel"], sunntella: ["hasselnott", "kakao"], cashewdrom: ["cashew", "kokos"],
  jordbaer: ["jordbaer", "cashew"], pistasj: ["pistasj"], matcha: ["matcha", "cashew"] };
const SIL = { mandelykke: "#ffe4d4", sunntella: "#f9d8d5", jordbaer: "#f9dae1", cashewdrom: "#98b8af", pistasj: "#939858", matcha: "#668229" };
const SPOTS = [[8, 9, 20, -18], [80, 6, 17, 22], [50, 24, 14, 160], [3, 48, 18, 35], [88, 40, 21, -30], [22, 78, 17, 200], [70, 80, 19, 12], [45, 92, 15, -50], [94, 74, 14, 80], [30, 30, 12, 95]];
function worldBg(key, count = SPOTS.length) {
  const ing = RAVARE[key], w = WORLD[key];
  return `<div class="wbg">${SPOTS.slice(0, count).map(([x, y, sz, rot], i) =>
    `<img src="${url(path.join(__dirname, "build", `sil-${ing[i % ing.length]}-${SIL[key].slice(1)}.png`))}" alt="" style="left:${x}%;top:${y}%;width:${sz}%;transform:translate(-50%,-50%) rotate(${rot}deg)">`).join("")}
    <i class="tone" style="--ink:${w.ink}"></i></div>`;
}

function drip(fill) {
  const w = 1080, base = 120, drops = [[90, 40], [210, 92], [330, 30], [450, 70], [560, 120], [690, 46], [800, 84], [930, 36], [1020, 64]];
  let d = `M0,${base} `;
  drops.forEach(([x, len]) => {
    d += `L${x - 34},${base} C${x - 22},${base} ${x - 18},${base - len * .25} ${x - 16},${base - len} `
       + `C${x - 14},${base - len - 22} ${x + 14},${base - len - 22} ${x + 16},${base - len} `
       + `C${x + 18},${base - len * .25} ${x + 22},${base} ${x + 34},${base} `;
  });
  d += `L${w},${base} L${w},200 L0,200 Z`;
  return `<svg class="drip" viewBox="0 0 1080 200" preserveAspectRatio="none"><path d="${d}" fill="${fill}"/></svg>`;
}

const chips = (w) => TAGS.map((t) => `<span class="chip" style="background:${w.pill};color:${w.ink};box-shadow:0 0 0 2px ${w.line}, 3px 4px 0 ${w.line}">${t}</span>`).join("");

const pad = (n) => String(n).padStart(2, "0");

function productSlide({ key, navn, linje, bilde, foto, vekt, i, total, nyhet, bred }) {
  const w = WORLD[key];
  const img = foto
    ? `<div class="foto${bred ? " bred" : ""}" style="--c:${w.midt}"><img src="${bilde}" alt=""></div>`
    : `<img class="sticker" src="${bilde}" alt="">`;
  return `<section class="slide prod" style="--topp:${w.topp};--midt:${w.midt};--bunn:${w.bunn};--tekst:${w.tekst};--line:${w.line};--ink:${w.ink}">
    <div class="world">
      ${worldBg(key)}
      <div class="top"><span class="tag" style="background:${w.ink};color:${w.pill}">${vekt}</span><span class="tag ghost" style="color:${w.tekst};box-shadow:inset 0 0 0 2.5px ${w.tekst}">${pad(i)} / ${pad(total)}</span></div>
      ${img}
      ${nyhet ? `<p class="nyhet">Nyhet!</p>` : ""}
    </div>
    ${dripDown(w.bunn, { seed: i })}
    <div class="body">
      <h2>${navn}</h2>
      <p class="linje">${linje}</p>
      <div class="chips">${chips(w)}</div>
      <p class="foot"><span>${MARKED.sted}</span><span>12.–13. des</span></p>
    </div>
  </section>`;
}

(async () => {
  console.log(hasRecoleta() ? "Recoleta ✓" : "Recoleta mangler i fonts-local/ – Fraunces brukes som stand-in");
  fs.mkdirSync(BUILD, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });

  // Crop the two fruit Cashewdrøm jars out of the gift box photo (2000 × 1333).
  const { execFileSync } = require("child_process");
  const photo = path.join(DIR, "art", "nan-foto-gavepakke-cashewdrom.jpg");
  execFileSync("python3", ["-I", "-c", `
import sys
from PIL import Image
im = Image.open(sys.argv[1])
im.crop((300, 600, 660, 1250)).save(sys.argv[2], quality=90)
im.crop((1300, 625, 1660, 1275)).save(sys.argv[3], quality=90)
im.crop((800, 610, 1165, 1260)).save(sys.argv[4], quality=90)
`, photo, path.join(BUILD, "jar-jordbaer.jpg"), path.join(BUILD, "jar-matcha.jpg"), path.join(BUILD, "jar-original.jpg")]);
  const b = (f) => url(path.join(BUILD, f));
  const sil = [];
  Object.keys(RAVARE).forEach((k) => RAVARE[k].forEach((ing) => sil.push(`${ing}:${SIL[k].slice(1)}`)));
  execFileSync("python3", ["-I", "-c", `
import sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
for item in sys.argv[3:]:
    ing, hx = item.split(":")
    im = Image.open(f"{src}/nan-ill-{ing}-512.webp").convert("RGBA")
    flat = Image.new("RGBA", im.size, tuple(int(hx[i:i+2], 16) for i in (0, 2, 4)) + (0,))
    flat.putalpha(im.getchannel("A"))
    flat.save(f"{out}/sil-{ing}-{hx}.png")
`, path.resolve(DIR, "../../carousel/art/notter"), BUILD, ...sil]);

  const info = (dark) => `<div class="info ${dark ? "dark" : ""}">
      <p class="i-navn">${MARKED.navn}</p>
      <p class="i-big">${MARKED.dager}</p>
      <p class="i-row"><span>${MARKED.tid}</span><span>${MARKED.sted}</span></p>
      <p class="i-small">${MARKED.inngang}</p>
    </div>`;

  // Oslos Supermarked's own visuals (Sandra Blikås): never recoloured or cropped into our art,
  // only placed whole, with a thin Nøttanrop band in the image's own edge colour.
  const OSM = { gronn: "#14342f", rosa: "#f2c6d7", korall: "#f296a5" };
  const credit = `<span>Nøttanrop er med</span><span>${MARKED.dager.replace("desember", "des")} · VIPPA</span>`;
  const osm = (file, bg, ink, cover = false) => `<section class="slide osm" style="--bg:${bg};--ink:${ink}">
      <img class="${cover ? "cover" : "fit"}" src="${a("osm/" + file)}" alt="">
      <p class="credit">${credit}</p>
    </section>`;

  // Their visual + the practical facts, our logo and Helt Nøtta flying through.
  const oinfo = `<div class="oinfo">
      <p class="o-date">12.–13.12.</p>
      <p class="o-row"><span>Kl. 12–18</span><span>VIPPA<span class="long"> · Vippetangen</span></span></p>
      <p class="o-fee">Gratis inngang første og siste time, ellers 49 kr</p>
    </div>`;
  const plakat = (file, squirrel) => `<section class="slide osm plakat" style="--bg:${OSM.rosa};--ink:${OSM.gronn}">
      <img class="pl" src="${a("osm/" + file)}" alt="">
      <img class="hn hn-pl" src="${squirrel}" alt="">
      <div class="band">${oinfo}<img class="logo" src="${a("nan-logo-full.webp")}" alt="Nøttanrop"></div>
    </section>`;

  // ── Post A · Utrykning til Vippa ───────────────────────────────────────────
  const A = [`<section class="slide fjord">
    <img class="bg" src="${a("nan-bg-oslofjorden-vinter-1433.webp")}" alt="">
    <div class="sky"></div>
    <div class="top"><span class="tag light">Utrykning · desember</span><img class="mark" src="${ROOT_ART("logo-mark.png")}" alt=""></div>
    <h1>Nøtt-nød<br>på Vippa?</h1>
    <p class="lead l-light">Vi rykker ut. Fra Nesodden, over fjorden,<br>rett til julemarkedet.</p>
    <img class="flyer" src="${a("nan-ill-heltnotta-pakke-1024.webp")}" alt="">
    ${info(false)}
  </section>`,
    `<section class="slide intro rosa">
      <div class="top"><span class="tag">Hvem er Nøttanrop?</span><img class="logo-s" src="${a("nan-logo-full.webp")}" alt="Nøttanrop"></div>
      <div class="two">
        <div>
          <h2 class="dark">Vi er Lego<br>og Barbora.</h2>
          <p class="lead">Vi lager nøttepålegg for hånd på Vinterbro. Steinkvernet, ristet av oss selv, og med en ingrediensliste så kort at den får plass på en julekortsnipp.</p>
        </div>
        <div class="arch"><img src="${a("nan-foto-lego-barbora.jpg")}" alt=""></div>
      </div>
      <ul class="sortiment">
        <li style="--c:#ff7a2a"><b>Mandelykke</b><span>ristede mandler og salt</span></li>
        <li style="--c:#e23c2e"><b>Sunntella</b><span>ristede hasselnøtter, rørsukker, kakao og salt</span></li>
        <li style="--c:#bee6db"><b>Cashewdrøm</b><span>cashew, kokos, rørsukker og salt</span></li>
        <li style="--c:#e2506e"><b>+ Jordbær og Matcha</b><span>Cashewdrøm med frukt og te. Nytt i år.</span></li>
        <li style="--c:#b8be6e"><b>+ Pistasjel</b><span>pistasjkrem med 85&nbsp;% ristet pistasj. Helt ny.</span></li>
      </ul>
      <p class="foot2">Uten palmeolje · uten tull · ${MARKED.sted} 12.–13.12.</p>
    </section>`,
    `<section class="slide pakke rosa">
      <img class="hero-foto" src="${a("nan-foto-gavepakke-cashewdrom.jpg")}" alt="">
      <div class="pakke-body">
        <div class="top"><span class="tag">Julegaven er løst</span><span class="tag ghost">3 × 230 g</span></div>
        <h2 class="dark">Cashewdrøm-<br>gledespakken</h2>
        <p class="lead">Original, Jordbær og Matcha i bærekartong med sløyfe. Klar til å legges under treet.</p>
        <p class="foot2">Kjøp den på ${MARKED.sted} · ${MARKED.dager} · ${MARKED.tid}</p>
      </div>
    </section>`,
    osm("osm-foto-neon.webp", "#22080a", "#fbf7f3", true),
    plakat("osm-80-utstillere.webp", a("nan-ill-heltnotta-flyr-knekker-794.webp"))];

  // ── Post B · Hele gjengen ─────────────────────────────────────────────────
  const P = [
    { key: "mandelykke", navn: "Mandelykke", linje: "100&nbsp;% mandelsmør, 0&nbsp;% tull.", bilde: a("nan-mandelykke-glass-ren-651.webp"), vekt: "Mandler · salt" },
    { key: "sunntella", navn: "Sunntella", linje: "Hasselnøttpålegg uten drama.", bilde: a("nan-sunntella-glass-ren-653.webp"), vekt: "Hasselnøtt · kakao" },
    { key: "cashewdrom", navn: "Cashewdrøm", linje: "Cashew-kokos pålegg som redder dagen.", bilde: a("nan-cashewdrom-glass-ren-652.webp"), vekt: "Cashew · kokos" },
    { key: "jordbaer", navn: "Cashewdrøm<br>Jordbær", linje: "Cashewdrøm med frysetørkede jordbær.", bilde: a("nan-foto-jordbaer-glass.jpg"), foto: true, nyhet: true, vekt: "Cashew · jordbær" },
    { key: "pistasj", navn: "Pistasjel", linje: "Pistasjkrem med 85&nbsp;% ristet pistasj.", bilde: a("nan-foto-pistasjel-glass.jpg"), foto: true, bred: true, nyhet: true, vekt: "Pistasj · 100 g" },
    { key: "matcha", navn: "Cashewdrøm<br>Matcha", linje: "Cashewdrøm med japansk matcha.", bilde: b("jar-matcha.jpg"), foto: true, vekt: "Cashew · matcha" },
  ];
  const totalB = P.length + 3;
  const B = [`<section class="slide gjeng">
      <div class="top"><span class="tag">${MARKED.navn} · VIPPA</span><span class="tag ghost">01 / ${pad(totalB)}</span></div>
      <h1 class="dark">Hele gjengen<br>kommer.</h1>
      <p class="lead">Seks glass, ett bord, to dager.<br>Sveip og velg din nøtt-nød.</p>
      <div class="row">
        <img src="${a("nan-mandelykke-klistremerke-820.webp")}" alt="" style="--r:-7deg">
        <img src="${a("nan-sunntella-klistremerke-820.webp")}" alt="" style="--r:3deg">
        <img src="${a("nan-cashewdrom-klistremerke-820.webp")}" alt="" style="--r:9deg">
      </div>
      <p class="swipe">Sveip →</p>
    </section>`,
    ...P.map((p, i) => productSlide({ ...p, i: i + 2, total: totalB })),
    `<section class="slide gave">
      <div class="top"><span class="tag">Julegaven er løst</span><span class="tag ghost">${pad(totalB - 1)} / ${pad(totalB)}</span></div>
      <h2 class="dark">Gavepakker</h2>
      <p class="lead">Tre glass i bærekartong. Ferdig innpakket nøtt-nød.</p>
      <div class="duo">
        <figure><img src="${a("nan-foto-gavepakke-cashewdrom.jpg")}" alt=""><figcaption>Cashewdrøm-pakken<br><small>Original · Jordbær · Matcha</small></figcaption></figure>
        <figure class="tbd"><div class="ph">Foto kommer</div><figcaption>Helt nøtta-pakken<br><small>Mandelykke · Sunntella · Cashewdrøm</small></figcaption></figure>
      </div>
      <p class="foot2">${MARKED.dager} · ${MARKED.tid} · ${MARKED.sted}</p>
    </section>`,
    `<section class="slide osm square" style="--bg:${OSM.rosa};--ink:${OSM.gronn}">
      <img class="sq" src="${a("osm/osm-julemarked-kvadrat.webp")}" alt="">
      <img class="hn hn-sq" src="${a("nan-ill-heltnotta-pakke-1024.webp")}" alt="">
      <p class="kommer">Nøtta<br>kommer!</p>
      <div class="band">${oinfo}<img class="logo" src="${a("nan-logo-full.webp")}" alt="Nøttanrop"></div>
    </section>`];

  // ── Alternativ: produktkortene slik de står på nettsiden ─────────────────
  const KORT = [
    { key: "mandelykke", navn: "Mandelykke", linje: "100&nbsp;% mandelsmør, 0&nbsp;% tull.", bilde: "nan-mandelykke-glass-ren-651.webp", skygge: "#663010" },
    { key: "sunntella", navn: "Sunntella", linje: "Hasselnøttpålegg uten drama.", bilde: "nan-sunntella-glass-ren-653.webp", skygge: "#5a1812" },
    { key: "cashewdrom", navn: "Cashewdrøm", linje: "Cashew-kokos pålegg som redder dagen.", bilde: "nan-cashewdrom-glass-ren-652.webp", skygge: "#4c5c57" },
  ];
  const NYE = [
    { key: "matcha", navn: "Cashewdrøm<br>Matcha", linje: "Med japansk matcha.", bilde: "nan-matcha-glass-ren-552.webp", skygge: "#334114" },
    { key: "jordbaer", navn: "Cashewdrøm<br>Jordbær", linje: "Med frysetørkede jordbær.", bilde: "nan-jordbaer-glass-ren-560.webp", skygge: "#5a202c" },
    { key: "pistasj", navn: "Pistasjel", linje: "Pistasjkrem med 85&nbsp;% pistasj.", bilde: "nan-pistasj-glass-ren-573.webp", skygge: "#4a4c2c" },
  ];
  const kortSlide = ({ tag, h2, kort, cls = "", pakke }) => `<section class="slide kortside rosa ${cls}">
      <div class="top"><span class="tag">${tag}</span><img class="logo-s" src="${a("nan-logo-full.webp")}" alt="Nøttanrop"></div>
      <h2 class="dark">${h2}</h2>
      <div class="kort-rad">${kort.map((k) => { const w = WORLD[k.key]; return `<div class="kort" style="--skygge:${k.skygge}">
          <div class="k-world" style="--ink:${w.ink};background:linear-gradient(180deg,${w.topp},${w.midt} 55%,${w.bunn})">${worldBg(k.key, 7)}<img class="glass" src="${a(k.bilde)}" alt=""></div>${dripDown(w.bunn, { W: 290, n: 3, seed: k.navn.length + k.key.length, maxLen: 40, cls: "k-drip" })}
          <div class="k-body"><h3>${k.navn}</h3><p>${k.linje}</p>
            <div class="k-chips">${["Vegansk", "Håndlaget", "Kvernet på stein"].map((t) => `<span style="background:${w.pill};color:${w.ink};box-shadow:0 0 0 2px ${w.line}">${t}</span>`).join("")}</div></div>
        </div>`; }).join("")}</div>
      <div class="gp"><img src="${a(pakke.img)}" alt=""><div><p class="gp-t">${pakke.tittel}</p><p class="gp-x">${pakke.tekst}</p></div></div>
      <p class="foot2">${MARKED.dager} · ${MARKED.tid} · ${MARKED.sted}</p>
    </section>`;
  const KLASSIKERE = kortSlide({ tag: "Dette tar vi med til VIPPA", h2: "Klassikere som<br>redder dagen.", kort: KORT,
    pakke: { img: "nan-gledespakke-klassisk-utklipp.webp", tittel: "Fås også som gledespakke", tekst: "Alle tre i én bærekartong, med 230&nbsp;g eller 350&nbsp;g glass." } });
  const NYHETER = kortSlide({ tag: "Nytt i år", h2: "Nyheter for dager som<br>trenger ekstra smak.", kort: NYE, cls: "nye-s",
    pakke: { img: "nan-gledespakke-cashew-utklipp.webp", tittel: "Gledespakke Cashew", tekst: "Cashewdrøm Original, Jordbær og Matcha. 3&nbsp;×&nbsp;230&nbsp;g." } });
  const ALT = [KLASSIKERE, NYHETER];

  // ── Post C · Siste helg ───────────────────────────────────────────────────
  const C = [`<section class="slide natt">
      <div class="top"><span class="tag light">I dag og i morgen</span><img class="mark" src="${ROOT_ART("logo-mark.png")}" alt=""></div>
      <h1 class="cream">Julegaven<br>som redder<br>dagen.</h1>
      <img class="ferje" src="${a("nan-ill-ferje-jul-1072.webp")}" alt="">
      <img class="henger" src="${a("nan-ill-heltnotta-glass-800.webp")}" alt="">
      ${info(true)}
    </section>`,
    osm("osm-tidenes-hyggeligste.webp", OSM.gronn, "#fbf7f3"),
    osm("osm-annerledes-edgy.webp", OSM.korall, OSM.gronn)];

  const css = `${fontCSS()}${BASE_CSS}
  h1{font:600 150px/.9 var(--display);letter-spacing:-.02em;margin:70px 0 0;position:relative;z-index:3}
  h2{font:600 112px/.92 var(--display);letter-spacing:-.015em;margin:0}
  .dark{color:var(--brown)} .cream{color:#fbf7f3}
  .tag.light{background:#fbf7f3;color:var(--brown)}
  .mark{height:96px}
  .lead{margin-top:34px;position:relative;z-index:3}
  .l-light{color:#fbf7f3;text-shadow:0 2px 14px rgba(27,17,8,.35)}

  /* info card, the "utrykningsseddel" */
  .info{position:absolute;left:72px;right:72px;bottom:72px;z-index:4;background:#fbf7f3;border:3px solid var(--key);border-radius:30px;
        box-shadow:14px 14px 0 var(--orange);padding:34px 44px 36px}
  .info.dark{box-shadow:14px 14px 0 var(--red)}
  .info p{margin:0}
  .i-navn{font:500 24px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--red)}
  .i-big{font:600 64px/1.05 var(--display);color:var(--brown);margin:14px 0 18px!important}
  .i-row{display:flex;gap:16px;flex-wrap:wrap}
  .i-row span{font:500 26px/1 var(--mono);letter-spacing:.05em;text-transform:uppercase;background:var(--brown);color:#fbf7f3;padding:14px 20px;border-radius:999px}
  .i-small{font:400 28px/1.3 var(--body);margin-top:18px!important}

  /* A */
  .fjord{padding-top:72px}
  .fjord .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:34% 50%}
  .fjord .sky{position:absolute;inset:0;background:linear-gradient(180deg,rgba(36,23,11,.8) 0%,rgba(36,23,11,.72) 38%,rgba(36,23,11,0) 56%)}
  .fjord h1{color:#fbf7f3;text-shadow:0 4px 24px rgba(27,17,8,.35)}
  .fjord .flyer{position:absolute;width:700px;right:-40px;top:620px;z-index:3;transform:rotate(-6deg);filter:drop-shadow(8px 12px 0 rgba(27,17,8,.18))}

  /* B */
  .gjeng{background:var(--almond)}
  .gjeng .row{position:relative;flex:1;display:flex;align-items:center;justify-content:center;gap:0;margin-top:20px}
  .gjeng .row img{width:400px;margin:0 -50px;transform:rotate(var(--r))}
  .gjeng .row img:nth-child(2){width:440px;z-index:2}
  .swipe{margin:0;font:500 24px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase}
  .prod{padding:0;background:#fbf7f3}
  .prod .world{position:relative;overflow:hidden;flex:none;height:810px;padding:72px 72px 0;background:linear-gradient(180deg,var(--topp),var(--midt) 55%,var(--bunn))}
  .prod .sticker{position:absolute;left:50%;top:136px;width:424px;transform:translateX(-50%) rotate(-3deg);z-index:2;filter:drop-shadow(14px 16px 0 var(--ink))}
  .prod .foto{position:absolute;left:50%;top:150px;width:400px;height:590px;transform:translateX(-50%) rotate(-3deg);z-index:2;
        background:#fff;padding:16px;border-radius:44px;box-shadow:14px 16px 0 var(--ink)}
  .prod .foto img{width:100%;height:100%;object-fit:cover;border-radius:30px;display:block}
  .prod .drip{position:absolute;left:0;top:808px;z-index:3}
  .prod .body{padding:0 72px 72px;flex:1;display:flex;flex-direction:column;position:relative;z-index:4;margin-top:112px}
  .prod h2{color:var(--brown)}
  .linje{font:400 38px/1.3 var(--body);margin:22px 0 32px}
  .chips{display:flex;flex-wrap:wrap;gap:16px 14px}
  .chip{font:500 22px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;padding:14px 20px;border-radius:999px}
  .foot{margin:auto 0 0;padding-top:24px;border-top:2.5px dashed var(--line);display:flex;justify-content:space-between;font:500 24px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase}
  .gave{background:#fbf7f3}
  .gave h2{margin-top:56px}
  .duo{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:44px;flex:1}
  .duo figure{margin:0;display:flex;flex-direction:column}
  .duo img,.duo .ph{width:100%;height:560px;object-fit:cover;object-position:50% 60%;border-radius:28px;border:3px solid var(--key);box-shadow:10px 10px 0 var(--orange)}
  .duo .ph{display:grid;place-items:center;background:repeating-linear-gradient(-45deg,#f5e0c6 0 22px,#fbf7f3 22px 44px);font:500 26px/1 var(--mono);text-transform:uppercase;letter-spacing:.08em;box-shadow:10px 10px 0 var(--red)}
  figcaption{font:600 40px/1.1 var(--display);margin-top:30px}
  figcaption small{font:400 26px/1.4 var(--body)}
  .foot2{margin:0;font:500 22px/1.3 var(--mono);letter-spacing:.06em;text-transform:uppercase}

  /* Oslos Supermarked slides */
  .osm{padding:0;background:var(--bg);color:var(--ink)}
  .osm::after{display:none}
  .osm .fit{width:1080px;height:1350px;display:block;flex:none}
  .osm .cover{width:1080px;flex:1;min-height:0;object-fit:cover;object-position:50% 45%;display:block}
  .osm .credit{flex:1;margin:0;display:flex;justify-content:space-between;align-items:center;padding:0 48px;
    font:500 22px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ink);min-height:0;overflow:hidden}
  .osm .cover + .credit{flex:none;height:90px;background:var(--bg)}
  .osm.square .sq{width:1080px;height:1080px;display:block;flex:none}
  .osm.square .band{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 0 10px}
  .osm .band{position:relative;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:0 56px}
  .osm .logo{width:270px;flex:none}
  .osm.square .logo{width:300px}
  .osm.square .o-date{font-size:84px;white-space:nowrap}
  .osm.square .oinfo{width:440px}
  .osm.square .o-row .long{display:none}
  .oinfo p{margin:0;color:var(--ink)}
  .o-date{font:600 104px/1 var(--display);letter-spacing:-.01em}
  .o-row{display:flex;gap:12px;margin:18px 0 16px!important}
  .o-row > span{font:500 24px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;background:var(--ink);color:#fbf7f3;padding:13px 18px;border-radius:999px}
  .o-fee{font:500 27px/1.3 var(--body)}
  .hn{position:absolute;z-index:4;filter:drop-shadow(6px 10px 0 rgba(20,52,47,.18))}
  .osm.plakat .pl{position:absolute;left:97px;top:0;width:886px;height:1107px}
  .osm.plakat .band{position:absolute;left:0;right:0;bottom:0;height:${H - 1080}px}
  .osm.plakat .hn-pl{width:440px;left:0;top:30px;transform:rotate(-6deg)}
  .osm.square .band{flex:1;flex-direction:row;align-items:center;justify-content:flex-end;gap:36px;padding:0 44px 0 260px}
  .osm.square .hn-sq{width:900px;left:-370px;top:620px;transform:rotate(-38deg);filter:drop-shadow(10px 16px 0 rgba(20,52,47,.28))}
  .osm.square .see{margin:0 48px 20px;font:600 96px/1 var(--display);color:var(--ink)}
  .osm.square .credit{flex:none}

  .kommer{position:absolute;z-index:5;left:470px;top:560px;margin:0;font:600 92px/.92 var(--display);color:#fbf7f3;text-transform:uppercase;letter-spacing:-.01em;
    background:#e23c2e;border:4px solid var(--key);border-radius:28px;padding:26px 36px 30px;transform:rotate(-7deg);box-shadow:12px 12px 0 var(--key)}
  .logo-s{height:110px}
  .intro{background:#fbf7f3}
  .intro .two{display:grid;grid-template-columns:1fr 360px;gap:36px;margin-top:44px;align-items:start}
  .intro h2{font-size:96px}
  .intro .lead{font-size:33px;margin-top:26px}
  .arch{width:360px;height:470px;border-radius:180px 180px 26px 26px;overflow:hidden;border:3px solid var(--key);box-shadow:12px 12px 0 var(--orange)}
  .arch img{width:100%;height:100%;object-fit:cover;object-position:50% 70%;display:block;transform:scale(1.06)}
  .sortiment{list-style:none;margin:40px 0 0;padding:0;display:flex;flex-direction:column;gap:12px}
  .sortiment li{display:flex;flex-direction:column;gap:5px;padding:14px 26px;border-radius:20px;background:#f5e0c6;box-shadow:inset 10px 0 0 var(--c)}
  .sortiment b{font:600 35px/1 var(--display);color:var(--brown)}
  .sortiment span{font:400 25px/1.3 var(--body)}
  .intro .foot2,.pakke .foot2,.kortside .foot2{margin-top:auto}
  .pakke{padding:0;background:#fbf7f3}
  .hero-foto{width:1080px;height:760px;object-fit:cover;object-position:50% 62%;display:block}
  .pakke-body{flex:1;display:flex;flex-direction:column;padding:48px 72px 64px}
  .pakke h2{font-size:100px;margin-top:44px}
  .pakke .lead{font-size:34px;margin-top:44px}
  .kortside{background:#f5e0c6}
  .kortside h2{margin-top:30px;font-size:84px}
  .nye-s h2{font-size:70px}
  .nye-s .k-world{height:316px}
  .nye-s .k-world .glass{height:256px;top:28px}
  .nye-s .k-body p{min-height:0}
  .nye-s .gp{margin-top:26px}
  .nye-s .gp img{width:250px}
  .kort-rad{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin-top:34px}
  .kort{position:relative;background:#fbf7f3;border:3px solid var(--key);border-radius:26px;overflow:hidden;box-shadow:8px 10px 0 var(--skygge);display:flex;flex-direction:column}
  .k-world{position:relative;height:350px;overflow:hidden;flex:none}
  .k-world .glass{position:absolute;left:50%;top:34px;height:280px;width:auto;transform:translateX(-50%) rotate(-3deg);z-index:2;filter:drop-shadow(7px 8px 0 var(--ink))}
  .k-drip{display:block;width:100%;height:auto;margin:-1px 0 -8px;position:relative;z-index:2}
  .k-body{position:relative;z-index:3}
  .k-body{padding:4px 20px 24px}
  .k-body h3{margin:6px 0 0;font:600 36px/1 var(--display);color:var(--brown)}
  .k-body p{margin:10px 0 14px;font:400 22px/1.3 var(--body);min-height:57px}
  .k-chips{display:flex;flex-wrap:wrap;gap:8px}
  .k-chips span{font:500 15px/1 var(--mono);letter-spacing:.05em;text-transform:uppercase;padding:9px 11px;border-radius:999px}
  .gp{display:flex;align-items:center;gap:30px;margin-top:38px}
  .gp img{width:300px;flex:none;transform:rotate(-3deg);filter:drop-shadow(8px 10px 0 rgba(20,52,47,.22))}
  .gp p{margin:0;color:#14342f}
  .gp-t{font:600 44px/1.05 var(--display)}
  .gp-x{font:400 28px/1.3 var(--body);margin-top:12px!important}
  .pluss{margin:40px 0 0;font:600 36px/1.2 var(--display);color:var(--brown)}

  /* their pink + pine green on our extra slides */
  .rosa{background:#f2c6d7!important;color:#14342f}
  .rosa > h2,.rosa .two h2,.rosa .pakke-body h2,.rosa .lead,.rosa .foot2,.rosa .pluss{color:#14342f}
  .rosa .tag{background:#14342f;color:#fbf7f3}
  .rosa .tag.ghost{background:transparent;color:#14342f;box-shadow:inset 0 0 0 2.5px #14342f}
  .rosa .sortiment li{background:#fbf7f3}
  .rosa .sortiment b{color:#14342f}
  .rosa .arch{box-shadow:12px 12px 0 #14342f}
  .nye{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:30px}
  .ny{display:flex;gap:20px;align-items:center;background:#fbf7f3;border:3px solid var(--key);border-radius:26px;padding:16px 20px 16px 16px;box-shadow:8px 10px 0 #14342f}
  .ny-bilde{flex:none;width:150px;height:190px;border-radius:18px;background:var(--bg);display:grid;place-items:center;overflow:hidden}
  .ny-foto{width:124px;height:170px;object-fit:cover;object-position:50% 55%;border-radius:12px;border:4px solid #fff}
  .ny-ill{width:140px}
  .ny h3{margin:12px 0 8px;font:600 36px/1 var(--display);color:var(--brown)}
  .ny p{margin:0;font:400 21px/1.3 var(--body)}
  .badge{display:inline-block;font:500 16px/1 var(--mono);letter-spacing:.07em;text-transform:uppercase;background:#e23c2e;color:#fbf7f3;padding:9px 12px;border-radius:999px;transform:rotate(-3deg)}

  .prod .foto.bred{width:540px;height:540px;top:170px}
  .wbg{position:absolute;inset:0;overflow:hidden}
  .wbg img{position:absolute;opacity:.34;filter:none}
  .wbg .tone{position:absolute;inset:0;background-image:radial-gradient(var(--ink) 1.7px,transparent 2.1px),radial-gradient(var(--ink) 1.7px,transparent 2.1px);background-size:13px 13px;background-position:0 0,6.5px 6.5px;
    opacity:.2;-webkit-mask-image:linear-gradient(180deg,transparent 38%,#000 100%);mask-image:linear-gradient(180deg,transparent 38%,#000 100%)}
  .k-world .wbg .tone{background-size:9px 9px;background-position:0 0,4.5px 4.5px}
  .nyhet{position:absolute;z-index:4;right:56px;top:150px;margin:0;font:600 104px/1 var(--display);text-transform:uppercase;letter-spacing:-.01em;
    color:#e23c2e;background:#fbf7f3;border:5px solid var(--key);border-radius:30px;padding:22px 34px 28px;transform:rotate(8deg);box-shadow:12px 12px 0 var(--key)}

  /* C */
  .natt{background:linear-gradient(180deg,#31122a 0%,#7a2e68 20%,#b43024 52%,#ea766c 80%,#ffa169 100%)}
  .natt .ferje{position:absolute;width:620px;left:-40px;top:740px;transform:rotate(-4deg);z-index:2}
  .natt .henger{position:absolute;width:330px;right:30px;top:150px;z-index:3}
  .natt h1{margin-top:110px;font-size:124px;max-width:800px;position:relative;z-index:4}
  `;

  const html = (slides) => `<!doctype html><html lang="no"><meta charset="utf-8"><style>${css}</style><body>${slides.join("\n")}</body></html>`;

  const browser = await chromium.launch();
  const POST = [B[B.length - 1], A[1], KLASSIKERE, NYHETER, A[A.length - 1]];
  for (const [name, slides] of [["post", POST], ["a-utrykning", A], ["a-alt-sortiment", ALT], ["b-gjengen", B], ["c-siste-helg", C]]) {
    const f = path.join(BUILD, `${name}.html`);
    fs.writeFileSync(f, html(slides));
    const p = await browser.newPage({ viewport: { width: 1080, height: H }, deviceScaleFactor: 1 });
    await p.goto(url(f));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    const els = await p.locator(".slide").all();
    for (let i = 0; i < els.length; i++) {
      const out = path.join(OUT, `nan-osm-${name}-${pad(i + 1)}.png`);
      await els[i].screenshot({ path: out });
      console.log("✓", path.relative(DIR, out));
    }
    await p.close();
  }
  await browser.close();
})();
