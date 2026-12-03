/*
  «Skrapt 2026» – året vårt, skrapt helt ned til bunnen av glasset.
  En årsoppsummering i stil med de store strømmetjenestenes årsrapporter (fargeflater, kjempetall, topplister).
  Kjør: npm run carousel:skrapt  →  carousel/out/nan-car-skrapt-2026-NN.png

  Ærlighetsregel: alle tall regnes ut fra src/notter.json og src/butikker.json.
  Salgstall finnes ikke i repoet, så det lysbildet står med tomme felt og stempelet «Fyll inn».
  Ingenting gjettes.
*/
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { H, ROOT, data, HOME, art, ACCENT, fontCSS, BASE_CSS, exportSlides, hasRecoleta } = require("./lib");

const ING = data.ingredienser;
const SHOPS = JSON.parse(fs.readFileSync(path.join(ROOT, "src/butikker.json"), "utf8")).butikker;
const reise = (id) => data.reiser.find((r) => r.id === id);
const nb = (n) => Math.round(n).toLocaleString("nb-NO");

// great-circle km
const R = Math.PI / 180;
const dist = (a, b) => 6371 * Math.acos(Math.min(1, Math.sin(a.lat * R) * Math.sin(b.lat * R) +
  Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.cos((a.lon - b.lon) * R)));
const legs = (pts) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);

// ── the numbers ────────────────────────────────────────────────────────────
const withOrigin = ING.filter((x) => x.vaare);
const kmIng = withOrigin.reduce((s, x) => s + dist(x.vaare, HOME), 0);
const kmIngRounded = Math.round(kmIng / 1000) * 1000;
const laps = (kmIng / 40075).toFixed(1).replace(".", ",");
const farthest = withOrigin.reduce((a, b) => (dist(a.vaare, HOME) > dist(b.vaare, HOME) ? a : b));
const JARS = ["Mandelykke", "Sunntella", "Cashewdrøm", "Cashewdrøm med matcha", "Cashewdrøm med jordbær", "Pistasjel"];
const inAll = ING.filter((x) => x.i.length === JARS.length);
const runnerUp = ING.filter((x) => x.i.length === JARS.length - 1);
const glass = reise("glassene"), sp11 = reise("spectra11"), sp25 = reise("spectra25");
const kmGlass = Math.round(legs(glass.etapper) / 100) * 100;
const kmSp11 = Math.round(legs(sp11.etapper) / 100) * 100;
const shopList = Object.entries(SHOPS).map(([navn, v]) => ({ navn, ...v }));
const nye = shopList.filter((s) => s.status === "Ny").length;
const south = shopList.reduce((a, b) => (a.lat < b.lat ? a : b));
const north = shopList.reduce((a, b) => (a.lat > b.lat ? a : b));
const ekte = data.notter.filter((n) => n.stempel === "ekte" && ING.some((x) => x.id === n.id));

const TOTAL = 10;
const pad = (n) => String(n).padStart(2, "0");
const pager = (i, ghost = true) => `<span class="tag${ghost ? " ghost" : ""}">${pad(i)} / ${pad(TOTAL)}</span>`;
const brandTag = `<span class="tag">Skrapt 2026</span>`;
const top = (i) => `<div class="top">${brandTag}${pager(i)}</div>`;
const ill = (id) => art(`notter/nan-ill-${id}-512.webp`);
const stripes = (c1, c2) => `repeating-linear-gradient(-45deg, ${c1} 0 34px, ${c2} 34px 68px)`;

// print-stack helpers (art direction §2): halftone dots at 45°, ink in brown-darkest, colour plate offset +5/+4
const halftone = (id, c = "#1b1108", pitch = 9, r = 2) => `<pattern id="${id}" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${pitch / 2}" cy="${pitch / 2}" r="${r}" fill="${c}"/></pattern>`;

// shop map: same projection and land path as the site's butikkart
const { geoTransverseMercator } = require("d3-geo");
const NORGE = JSON.parse(fs.readFileSync(path.join(ROOT, "src/norge.json"), "utf8"));
const proj = geoTransverseMercator().rotate([-15, 0]).scale(NORGE.scale).translate(NORGE.translate);
const shopPts = Object.entries(SHOPS).map(([navn, v]) => ({ navn, ny: v.status === "Ny", p: proj([v.lon, v.lat]) }));
const homeP = proj([HOME.lon, HOME.lat]);
const mapBox = (() => {
  // fixed frame over southern Norway, so the coast reads as a coast and the border is not cut flat
  const c = [[4.6, 61.4], [12.4, 61.4], [4.6, 57.8], [12.4, 57.8]].map((ll) => proj(ll));
  const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  return `${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
})();
const shopMap = `<svg class="map" viewBox="${mapBox}" aria-hidden="true">
  <defs>${halftone("ht-map", "#24170b", 4.5, 0.9)}</defs>
  <path d="${NORGE.land}" fill="#c49a6c" transform="translate(2.2 1.6)"/>
  <path d="${NORGE.land}" fill="#f5e0c6"/>
  <path d="${NORGE.land}" fill="url(#ht-map)" opacity=".28"/>
  <path d="${NORGE.land}" fill="none" stroke="#1b1108" stroke-width=".9" stroke-linejoin="round"/>
  ${shopPts.map((d) => `<g transform="translate(${d.p[0].toFixed(1)} ${d.p[1].toFixed(1)})"><circle r="6.5" fill="#1b1108" transform="translate(1.4 1.2)"/><circle r="6.5" fill="${d.ny ? "#e23c2e" : "#ff7a2a"}" stroke="#1b1108" stroke-width="1.4"/></g>`).join("")}
  <g transform="translate(${homeP[0].toFixed(1)} ${homeP[1].toFixed(1)})"><path d="M0-13 3.4-4 13-4 5.3 1.7 8.2 11 0 5.4-8.2 11-5.3 1.7-13-4-3.4-4z" fill="#fbf7f3" stroke="#1b1108" stroke-width="1.4"/></g>
</svg>`;

// spoon with a dollop, built as a print: almond plate (offset), halftone shade, ink contour
const SPOON = "M110 10C52 10 18 70 18 142c0 66 36 114 74 130l-7 440c0 19 10 30 25 30s25-11 25-30l-7-440c38-16 74-64 74-130C202 70 168 10 110 10z";
const DOLLOP = "M50 128c8-36 42-58 66-50 16-18 50-8 56 18 20 12 18 44-2 56-18 28-90 32-114 4-16-4-16-20-6-28z";
const spoonArt = `<svg class="spoon" viewBox="0 0 230 760" aria-hidden="true">
  <defs>${halftone("ht-spoon", "#1b1108", 10, 2.3)}
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2=".25"><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#fff"/></linearGradient>
    <mask id="shade-m"><rect width="230" height="760" fill="url(#shade)"/></mask></defs>
  <path d="${SPOON}" fill="#f5e0c6" transform="translate(7 5)"/>
  <path d="${SPOON}" fill="url(#ht-spoon)" mask="url(#shade-m)" opacity=".55"/>
  <path d="${DOLLOP}" fill="#ff7a2a" transform="translate(6 4)"/>
  <path d="${DOLLOP}" fill="url(#ht-spoon)" mask="url(#shade-m)" opacity=".5"/>
  <path d="${SPOON}" fill="none" stroke="#1b1108" stroke-width="5.5" stroke-linejoin="round"/>
  <path d="${DOLLOP}" fill="none" stroke="#1b1108" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M62 104c6-14 18-24 30-28" fill="none" stroke="#fbf7f3" stroke-width="6" stroke-linecap="round"/>
  <path d="M104 330l-2 330" fill="none" stroke="#fbf7f3" stroke-width="5" stroke-linecap="round" opacity=".7"/>
</svg>`;

const slides = [];

// 01 · cover
slides.push(`<section class="slide s-cover">
  ${top(1)}
  <div class="burst"></div>
  <img class="hero" src="${art("nan-ill-heltnotta-flyr-tom-1024.webp")}" alt="">
  <div class="cover-type">
    <p class="kicker mono">Nøttanrop presenterer</p>
    <h1 class="mega">Skrapt<br><span>2026</span></h1>
    <p class="lead">Året vårt, skrapt helt ned til bunnen av glasset.</p>
  </div>
  <p class="swipe mono">Sveip →</p>
</section>`);

// 02 · intro
slides.push(`<section class="slide s-intro">
  ${top(2)}
  <div class="intro-type">
    <p class="big">Du har hatt et år.</p>
    <p class="big o">Vi også.</p>
    <p class="big">La oss ta en titt i glasset.</p>
  </div>
  ${spoonArt}
</section>`);

// 04 · top artist: salt
const headliner = inAll[0];
slides.push(`<section class="slide s-artist">
  ${top(3)}
  <p class="kicker mono">Årets mest spilte ingrediens</p>
  <div class="disc"><img src="${ill(headliner.id)}" alt=""></div>
  <h2 class="name">${headliner.navn}.</h2>
  <p class="lead">I <b>alle ${JARS.length}</b> glassene. Ingen andre klarte det.<br>Ikke engang ${runnerUp.map((x) => x.navn.toLowerCase()).join(" og ")} (${JARS.length - 1}/${JARS.length}).</p>
  <div class="meter">${[ACCENT.orange, ACCENT.red, ACCENT.green, ACCENT.matcha, ACCENT.jordbaer, ACCENT.pistasj].map((c) => `<i style="--c:${c}"><b></b></i>`).join("")}<span class="mono">${JARS.length}/${JARS.length}</span></div>
  <p class="foot mono">«${headliner.overskrift}»</p>
</section>`);

// 05 · the album: tracklist
const TRACKS = [
  { n: "Mandelykke", c: ACCENT.orange, ing: "mandel", t: "100% mandelsmør, 0% tull" },
  { n: "Sunntella", c: ACCENT.red, ing: "hasselnott", t: "Hasselnøtt pålegg uten drama" },
  { n: "Cashewdrøm", c: ACCENT.green, ing: "cashew", t: "Originalversjonen" },
  { n: "Cashewdrøm <em>(feat. Matcha)</em>", c: ACCENT.matcha, ing: "matcha", t: "Zen-remiks" },
  { n: "Cashewdrøm <em>(feat. Jordbær)</em>", c: ACCENT.jordbaer, ing: "jordbaer", t: "Sommer-remiks" },
  { n: "Pistasjel", c: ACCENT.pistasj, ing: "pistasj", t: "Pistasjstorm (extended mix)" },
];
slides.push(`<section class="slide s-album">
  ${top(4)}
  <p class="kicker mono">Årets album</p>
  <h2 class="title">Ved nøtt-nød<br><span>(Deluxe)</span></h2>
  <ol class="tracks">${TRACKS.map((t, i) => `<li style="--c:${t.c}"><span class="no mono">${i + 1}</span><span class="dot"><img src="${ill(t.ing)}" alt=""></span><span class="tn">${t.n}<small>${t.t}</small></span><span class="len mono">230 g</span></li>`).join("")}</ol>
</section>`);

// 06 · plot twist
slides.push(`<section class="slide s-twist">
  ${top(5)}
  <p class="kicker mono">Årets plot twist</p>
  <h2 class="say">Bare <span>${ekte.length === 1 ? "én" : ekte.length}</span> av nøttene våre er en ekte nøtt.</h2>
  <div class="lineup">
    ${["mandel", "cashew", "pistasj", "kokos"].map((id) => `<figure class="fake"><img src="${ill(id)}" alt=""><figcaption class="mono">Bedrager</figcaption></figure>`).join("")}
    <figure class="real"><img src="${ill(ekte[0].id)}" alt=""><figcaption class="mono">Ekte nøtt</figcaption></figure>
  </div>
  <p class="lead">${ekte[0].navn ? data.notter.find((n) => n.id === ekte[0].id).navn : ""}. Resten er frø og steinfrukter i forkledning. Vi elsker dem likevel.</p>
</section>`);

// 07 · top genre
slides.push(`<section class="slide s-genre">
  ${top(6)}
  <p class="kicker mono">Din toppsjanger</p>
  <h2 class="genre">Akutt<br>nøtt-nød</h2>
  <p class="mono sub">Undersjangre du hørte mest på</p>
  <ul class="subs">
    ${[["Søndagsmorgen uten pålegg", "2:47"], ["Skje rett i glasset, stående ved benken", "0:58"],
       ["«Bare én skje til» (lo-fi)", "14:00"], ["Gjemt bak havregrynet så ingen finner det", "∞"]]
      .map(([t, d], i) => `<li><span class="mono n">${pad(i + 1)}</span><span>${t}</span><span class="mono d">${d}</span></li>`).join("")}
  </ul>
  <p class="foot mono">Sjangeren er oppdiktet. Følelsen er ekte.</p>
</section>`);

// 10 · shops
slides.push(`<section class="slide s-shops">
  ${top(7)}
  <p class="kicker mono">Du fant oss i</p>
  <h2 class="number">${shopList.length}<small>butikker</small></h2>
  <p class="lead">Fra ${south.navn} i sør til ${north.navn} i nord. ${nye} av dem er helt nye.</p>
  <div class="shops-body">${shopMap}<ul class="shoplist">${shopList.map((s) => `<li class="${s.status === "Ny" ? "new" : ""}">${s.navn}</li>`).join("")}</ul></div>
  <p class="legend mono"><i class="o"></i>Butikk <i class="r"></i>Ny i 2026 <i class="s">★</i>Kjøkkenet</p>
  <p class="foot mono">Takk til hver eneste hylle som ga oss plass.</p>
</section>`);

// 11 · personality
const TYPE_ING = ["mandel", "hasselnott", "cashew", "matcha", "jordbaer", "pistasj"];
const TYPES = [
  ["Mandelykke", ACCENT.orange, "Den ærlige", "To ingredienser. Null forklaring."],
  ["Sunntella", ACCENT.red, "Den dramafrie", "Sjokolade uten følelsesmessig bagasje."],
  ["Cashewdrøm", ACCENT.green, "Drømmeren", "Har kokos i håret og ingen planer."],
  ["Med matcha", ACCENT.matcha, "Zen-munken", "Puster inn. Smører ut."],
  ["Med jordbær", ACCENT.jordbaer, "Den søte", "Sommer i glasset, også i desember."],
  ["Pistasjel", ACCENT.pistasj, "Den hete", "Grønn, glad og litt farlig."],
];
slides.push(`<section class="slide s-types">
  ${top(8)}
  <p class="kicker mono">Din nøtte-personlighet</p>
  <h2 class="title">Hvem er du?</h2>
  <div class="grid">${TYPES.map(([p, c, t, d], i) => `<div class="type" style="--c:${c}"><img class="stk" src="${ill(TYPE_ING[i])}" alt=""><span class="mono">${p}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
  <p class="cta-line">Skriv typen din i kommentarfeltet <span class="arrow">↓</span></p>
</section>`);

// 12 · word of the year
slides.push(`<section class="slide s-word">
  ${top(9)}
  <p class="kicker mono">Årets ord</p>
  <figure class="fig"><div><img src="${ill("mandel")}" alt=""></div><figcaption class="mono">Fig. 1 · mandel, rett før lykken</figcaption></figure>
  <div class="dict">
    <h2>å mandelykke</h2>
    <p class="mono pos">verb · man·del·yk·ke</p>
    <p class="mono forms">mandelykker · mandelykket · har mandelykket</p>
    <p class="def"><b>1.</b> å sitte i ro og spise mandelsmør rett fra glasset, gjerne uten å si noe.</p>
    <p class="ex">«Hun satt og mandelykket hele kvelden.»</p>
  </div>
  <p class="foot mono">Ikke i Bokmålsordboka. Ennå.</p>
</section>`);

// 13 · outro
slides.push(`<section class="slide s-outro">
  ${top(10)}
  <h2 class="mega">Ses i<br>2027.</h2>
  <p class="lead">Takk for at du skrapte glasset helt rent i år.</p>
  <img class="phone" src="${art("nan-ill-heltnotta-telefon-800.webp")}" alt="">
  <div class="bottom">
    <p class="tagline">Ved nøtt-nød – ring oss.</p>
    <span class="pill-link">nøttanrop.no</span>
  </div>
</section>`);

const html = `<!doctype html><html lang="no"><meta charset="utf-8"><style>${fontCSS()}${BASE_CSS}
.slide::before{content:"Utkast · ikke publiser";white-space:nowrap;position:absolute;z-index:8;bottom:26px;right:72px;
  font:500 18px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;background:var(--red);color:#fff;padding:9px 14px;border-radius:999px}
.tag{font-size:26px;padding:15px 22px}
.kicker{margin:56px 0 0;font-size:32px;opacity:.9}
.lead{font-size:36px;max-width:900px}
.lead b{font-weight:700}
.foot{margin-top:auto;font-size:27px;line-height:1.35;opacity:.8;max-width:820px;margin-bottom:24px}
.number{font:600 230px/.9 var(--display);letter-spacing:-.04em;margin:10px 0 18px}
.number small{font-size:.3em;letter-spacing:0;margin-left:16px}
.number.small{font-size:150px;margin:24px 0 8px}
.name{font:600 140px/.92 var(--display);letter-spacing:-.03em;margin:18px 0 22px}
.title{font:600 110px/.92 var(--display);letter-spacing:-.02em;margin:14px 0 30px}
.mega{font:600 250px/.82 var(--display);letter-spacing:-.045em;margin:0}

/* 01 cover – orange energy, siren burst */
.s-cover{background:var(--orange);color:var(--key)}
.s-cover .burst{position:absolute;width:1500px;height:1500px;left:50%;top:44%;transform:translate(-50%,-50%);
  background:repeating-conic-gradient(from 0deg, #ffa169 0 7.5deg, transparent 7.5deg 15deg);border-radius:50%;opacity:.75}
.s-cover .hero{position:absolute;width:720px;right:-60px;top:170px;transform:rotate(8deg);z-index:2;filter:drop-shadow(16px 16px 0 rgba(27,17,8,.25))}
.s-cover .cover-type{margin-top:auto;position:relative;z-index:3}
.s-cover .kicker{margin:0 0 10px}
.s-cover .mega{color:var(--key)}
.s-cover .mega span{display:inline-block;background:var(--key);color:var(--orange);padding:0 26px 22px;border-radius:24px;transform:rotate(-3deg);margin-top:18px}
.s-cover .lead{margin-top:30px;font-size:38px;font-weight:500}
.s-cover .swipe{position:absolute;right:72px;top:130px;z-index:3;font-size:30px}
.s-cover .tag.ghost{box-shadow:inset 0 0 0 2.5px var(--key);color:var(--key)}

/* 02 intro – dark brown, stacked */
.s-intro{background:var(--brown);color:var(--cream)}
.s-intro .tag{background:var(--cream);color:var(--brown)} .s-intro .tag.ghost{background:transparent;color:var(--cream);box-shadow:inset 0 0 0 2.5px var(--cream)}
.intro-type{margin-top:auto;margin-bottom:auto}
.intro-type .big{font:600 112px/.98 var(--display);letter-spacing:-.025em;margin:0 0 26px}
.intro-type .big.o{color:var(--orange);transform:rotate(-2deg);transform-origin:left}
.s-intro .spoon{position:absolute;right:90px;bottom:-330px;width:250px;transform:rotate(16deg)}


/* 03 km – almond, giant number */
.s-km{background:var(--almond)}
.s-km .number{color:var(--brown)}
.s-km .row-chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:40px}
.chip{display:inline-flex;align-items:center;gap:10px;font:500 22px/1 var(--body);background:var(--cream);border:2.5px solid var(--key);border-radius:999px;padding:7px 16px 7px 8px}
.chip img{width:40px;height:40px;object-fit:contain}
.s-km .punch{font:600 80px/1 var(--display);color:var(--orange);margin:48px 0 0;transform:rotate(-3deg);text-shadow:4px 4px 0 var(--key)}

/* 04 top artist – camel, record */
.s-artist{background:${ACCENT.camel};color:var(--key)}
.s-artist .disc{width:520px;height:520px;border-radius:50%;margin:40px auto 10px;
  background:radial-gradient(circle, var(--cream) 0 40%, var(--key) 40.5% 41.5%, #2a1a0c 42% 100%);
  box-shadow:0 0 0 10px var(--key), 18px 18px 0 10px var(--brown);display:grid;place-items:center;position:relative}
.s-artist .disc::after{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle, transparent 0 7px, rgba(255,255,255,.05) 7px 8px)}
.s-artist .disc img{width:200px;height:200px;object-fit:contain;position:relative;z-index:1}
.s-artist .name{text-align:center;margin:30px 0 14px}
.s-artist .lead{text-align:center;margin:0 auto;font-size:32px}
.meter{display:flex;gap:18px;justify-content:center;align-items:center;margin-top:30px}
.meter i{position:relative;width:62px;height:78px;border:3.5px solid var(--key);border-radius:10px 10px 16px 16px;background:var(--cream);margin-top:14px;
  box-shadow:4px 3px 0 color-mix(in srgb, var(--c) 80%, var(--key))}
.meter i::before{content:"";position:absolute;left:-6px;right:-6px;top:-17px;height:14px;background:var(--key);border-radius:5px}
.meter i b{position:absolute;left:0;right:0;top:22px;height:26px;background:var(--c);border-top:3px solid var(--key);border-bottom:3px solid var(--key)}
.meter i b::after{content:"";position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4.5px;background:var(--cream);transform:rotate(45deg);box-shadow:0 0 0 2px var(--key)}
.meter span{margin-left:12px;font-size:28px}
.s-artist .foot{text-align:center;margin-left:auto;margin-right:auto}

/* 05 album – cream, tracklist */
.s-album{background:var(--cream)}
.s-album .title span{color:var(--orange);font-size:.55em}
.tracks{list-style:none;padding:0;margin:0;border-top:3px solid var(--key)}
.tracks li{display:grid;grid-template-columns:40px 92px 1fr auto;align-items:center;gap:16px;padding:22px 0;border-bottom:3px solid var(--key)}
.tracks .no{font-size:28px;opacity:.6}
.tracks .dot{width:78px;height:78px;border-radius:50%;background:var(--c);border:3px solid var(--key);box-shadow:4px 3px 0 var(--key);display:grid;place-items:center}
.tracks .dot img{width:62px;height:62px;object-fit:contain;filter:drop-shadow(1px 1px 0 rgba(27,17,8,.35))}
.tracks .tn{font:600 46px/1.02 var(--display)}
.tracks .tn em{font-style:normal;color:color-mix(in srgb, var(--c) 70%, var(--key))}
.tracks small{display:block;font:400 28px/1.3 var(--body);margin-top:6px;opacity:.8}
.tracks .len{font-size:26px;opacity:.75}

/* 06 plot twist – Sunntella red (hazelnut is the real one) */
.s-twist{background:var(--red);color:var(--cream)}
.s-twist .tag{background:var(--cream);color:var(--red)} .s-twist .tag.ghost{background:transparent;color:var(--cream);box-shadow:inset 0 0 0 2.5px var(--cream)}
.s-twist .say{font:600 112px/.96 var(--display);letter-spacing:-.025em;margin:20px 0 0}
.s-twist .say span{display:inline-block;background:var(--cream);color:var(--red);padding:0 22px 12px;border-radius:20px;transform:rotate(-4deg)}
.lineup{display:flex;align-items:flex-end;justify-content:space-between;margin:auto 0 30px}
.lineup figure{margin:0;text-align:center;width:180px}
.lineup img{width:150px;height:150px;object-fit:contain}
.lineup .fake img{filter:grayscale(1) contrast(.8);opacity:.6}
.lineup .fake figcaption{text-decoration:line-through;opacity:.8;font-size:23px}
.lineup .real{width:250px}
.lineup .real img{width:230px;height:230px;background:var(--cream);border-radius:50%;padding:22px;box-shadow:0 0 0 6px var(--key), 12px 12px 0 6px var(--key)}
.lineup .real figcaption{background:var(--cream);color:var(--red);font-size:22px;padding:10px 12px;border-radius:999px;margin-top:22px}
.s-twist .lead{font-size:32px;margin-bottom:60px}

/* 07 genre – warning stripes */
.s-genre{background:var(--cream)}
.s-genre::after{opacity:.08}
.s-genre .genre{font:600 190px/.86 var(--display);letter-spacing:-.04em;margin:20px -72px 40px;padding:40px 72px 56px;
  background:var(--orange);color:var(--key);position:relative;border-top:28px solid transparent;border-bottom:28px solid transparent;
  border-image:${stripes("var(--key)", "var(--orange)")} 28 0 stretch}
.s-genre .sub{font-size:28px;margin:0 0 10px;opacity:.8}
.subs{margin:0;padding:0;list-style:none}
.subs li{display:grid;grid-template-columns:70px 1fr auto;gap:12px;align-items:baseline;font:500 36px/1.25 var(--body);padding:18px 0;border-bottom:2.5px solid var(--key)}
.subs .n{font-size:24px;color:#cc6121}
.subs .d{font-size:26px;opacity:.75}


/* 08 glass – Cashewdrøm aqua (glassene sin farge i datasettet) */
.s-glass{background:${ACCENT.green};color:var(--key)}
.passport{display:flex;gap:40px;align-items:center;background:var(--cream);border:3px solid var(--key);border-radius:30px;padding:34px 40px;box-shadow:14px 14px 0 var(--key)}
.passport img{width:190px;transform:rotate(-8deg)}
.passport ol{margin:0;padding:0 0 0 30px;font-size:24px;line-height:1.6}
.passport li::marker{color:#4c5c57}
.s-glass .lead{margin-top:auto;margin-bottom:60px;font-family:var(--display);font-weight:600;font-size:46px;line-height:1.12}

/* 09 machines – Mandelykke-orange is the grinder's colour in data; use almond paper + orange plates */
.s-machines{background:var(--almond)}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:20px}
.duo .m{background:var(--cream);border:3px solid var(--key);border-radius:30px;padding:34px;text-align:center;box-shadow:12px 12px 0 var(--orange)}
.duo img{width:200px;height:200px;object-fit:contain}
.duo h3{font:600 64px/1 var(--display);margin:10px 0 14px}
.duo p{margin:6px 0;font-size:20px}
.stat{margin-top:auto;margin-bottom:60px;display:flex;align-items:center;justify-content:space-between;background:var(--key);color:var(--cream);border-radius:30px;padding:30px 44px}
.stat span{font-size:26px}
.stat b{font:600 200px/.8 var(--display);color:var(--orange)}

/* 10 shops – brown */
.s-shops{background:var(--brown);color:var(--cream)}
.s-shops .tag{background:var(--cream);color:var(--brown)} .s-shops .tag.ghost{background:transparent;color:var(--cream);box-shadow:inset 0 0 0 2.5px var(--cream)}
.s-shops .number{color:var(--orange)}
.s-shops .number small{color:var(--cream)}
.shops-body{display:grid;grid-template-columns:560px 1fr;gap:30px;align-items:center;margin-top:30px}
.map{width:100%;height:auto;display:block;border:3px solid #c49a6c;border-radius:22px;background:#482e16}
.shoplist{list-style:none;padding:0;margin:0}
.legend{display:flex;gap:16px;align-items:center;font-size:21px;margin:22px 0 0}
.legend i{display:inline-block;width:18px;height:18px;border-radius:50%;border:2px solid var(--key);margin-right:-6px}
.legend .o{background:var(--orange)} .legend .r{background:var(--red)} .legend .s{border:0;width:auto;height:auto;font-style:normal;color:var(--cream);margin-right:-8px}
.shoplist li{font:500 23px/1.2 var(--body);padding:7px 0;border-bottom:1.5px solid rgba(251,247,243,.3);break-inside:avoid}
.shoplist li.new::after{content:"Ny";font:500 15px/1 var(--mono);text-transform:uppercase;background:var(--red);color:var(--cream);padding:5px 9px;border-radius:999px;margin-left:10px;vertical-align:middle}

/* 11 personality grid */
.s-types{background:var(--cream)}
.s-types .title{font-size:120px;margin-bottom:24px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.type{position:relative;background:color-mix(in srgb, var(--c) 30%, var(--cream));border:3px solid var(--key);border-radius:26px;padding:22px 26px 24px;box-shadow:8px 8px 0 var(--c)}
.type span{font-size:21px;opacity:.8}
.type .stk{position:absolute;right:-12px;top:-22px;width:92px;height:92px;object-fit:contain;transform:rotate(10deg);filter:drop-shadow(3px 3px 0 rgba(27,17,8,.3))}
.cta-line .arrow{display:inline-grid;place-items:center;width:58px;height:58px;border-radius:50%;background:var(--key);color:var(--cream);font:500 32px/1 var(--mono);vertical-align:middle;margin-left:10px;box-shadow:4px 3px 0 var(--orange)}
.type h3{font:600 48px/1 var(--display);margin:8px 0 8px}
.type p{margin:0;font:400 27px/1.3 var(--body)}
.cta-line{margin-top:auto;margin-bottom:60px;font:600 44px/1.1 var(--display);color:var(--orange)}

/* 12 blanks */
.s-blank{background:var(--almond)}
.ledger{margin-top:40px;border-top:3px solid var(--key)}
.ledger div{display:flex;align-items:baseline;gap:34px;padding:26px 0;border-bottom:3px solid var(--key)}
.ledger b{font:600 130px/.9 var(--display);min-width:330px;color:var(--brown)}
.ledger b.blank{color:var(--red);letter-spacing:-.05em}
.ledger span{font:500 34px/1.2 var(--body)}
.s-blank .stamp{align-self:flex-end;margin:auto 10px 80px 0;color:var(--red);z-index:4}

/* word of the year – dictionary */
.s-word{background:var(--cream)}
.dict{margin:auto 0;border-top:6px solid var(--orange);border-bottom:6px solid var(--orange);padding:50px 0}
.dict h2{font:600 140px/.95 var(--display);letter-spacing:-.03em;margin:0}
.dict .pos{font-size:28px;color:var(--orange);margin:24px 0 6px}
.dict .forms{font-size:26px;opacity:.75;margin:0 0 36px}
.dict .def{font:400 40px/1.3 var(--body);margin:0 0 26px}
.dict .ex{font:italic 400 38px/1.3 var(--body);margin:0;padding-left:26px;border-left:5px solid var(--camel)}
.s-word .foot{margin-top:0}
.fig{margin:40px 0 0 auto;text-align:center;width:300px}
.fig div{width:230px;height:230px;margin:0 auto;border-radius:50%;background:var(--almond);border:3px solid var(--key);box-shadow:6px 5px 0 var(--orange);display:grid;place-items:center}
.fig img{width:170px;transform:rotate(-12deg)}
.fig figcaption{font-size:19px;margin-top:16px;opacity:.8}
.s-word .dict{margin-top:30px}

/* 13 outro – fjord at dusk */
.s-outro{background:url(${art("nan-bg-oslofjorden-skumring-1080.webp")}) center/cover;color:var(--key)}
.s-outro .mega{margin-top:80px;color:var(--brown)}
.s-outro .lead{margin-top:30px;font-weight:500;max-width:560px}
.s-outro .phone{position:absolute;width:520px;right:-30px;bottom:240px;transform:rotate(6deg)}
.s-outro .bottom{margin-top:auto;margin-bottom:60px;position:relative;z-index:3;align-self:flex-start;background:var(--cream);border:3px solid var(--key);border-radius:30px;padding:30px 36px;box-shadow:12px 12px 0 var(--orange)}
.s-outro .tagline{font:600 64px/1 var(--display);margin:0 0 30px;color:var(--brown)}

${H < 1440 ? `.mega{font-size:220px}.number{font-size:200px}.name{font-size:120px}.s-artist .disc{width:440px;height:440px}
  .tracks li{padding:12px 0}.s-genre .genre{font-size:160px}.subs li{font-size:32px;padding:12px 0}
  .grid{gap:14px}.type h3{font-size:42px}.s-types .title{font-size:100px}.ledger b{font-size:110px}.s-outro .phone{width:440px}` : ""}
</style><body>${slides.join("\n")}</body></html>`;

(async () => {
  console.log(hasRecoleta() ? "Recoleta: fonts-local ✓" : "Recoleta missing in fonts-local/ – using Fraunces stand-in");
  console.log(`km ingredienser ≈ ${nb(kmIng)} (${laps} × jorda) · glass ≈ ${nb(kmGlass)} · Spectra 11 ≈ ${nb(kmSp11)} · butikker ${shopList.length} (${nye} nye)`);
  const browser = await chromium.launch();
  fs.mkdirSync(path.join(__dirname, "build"), { recursive: true });
  await exportSlides(browser, html, "nan-car-skrapt-2026");
  await browser.close();
})();
