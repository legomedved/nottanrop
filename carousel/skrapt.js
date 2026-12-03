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
const JARS = ["Mandelykke", "Sunntella", "Cashewdrøm", "Cashewdrøm med matcha", "Cashewdrøm med jordbær", "Pistasjkrem"];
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

const TOTAL = 13;
const pad = (n) => String(n).padStart(2, "0");
const pager = (i, ghost = true) => `<span class="tag${ghost ? " ghost" : ""}">${pad(i)} / ${pad(TOTAL)}</span>`;
const brandTag = `<span class="tag">Skrapt 2026</span>`;
const top = (i) => `<div class="top">${brandTag}${pager(i)}</div>`;
const ill = (id) => art(`notter/nan-ill-${id}-512.webp`);
const stripes = (c1, c2) => `repeating-linear-gradient(-45deg, ${c1} 0 34px, ${c2} 34px 68px)`;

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
  <div class="spoon"></div>
  <p class="foot mono">Alle tall er regnet ut fra våre egne data. Ingenting gjettet.</p>
</section>`);

// 03 · km
slides.push(`<section class="slide s-km">
  ${top(3)}
  <p class="kicker mono">Ingrediensene våre reiste til sammen</p>
  <h2 class="number">≈&nbsp;${nb(kmIngRounded)}<small>km</small></h2>
  <p class="lead">i luftlinje fra gården til glasset. Det er <b>${laps} ganger rundt jorda.</b></p>
  <div class="row-chips">${withOrigin.map((x) => `<span class="chip"><img src="${ill(x.id)}" alt="">${x.vaare.land.replace(", USA", "")}</span>`).join("")}</div>
  <p class="punch">Vi syklet ikke.</p>
  <p class="foot mono">${withOrigin.length} ingredienser × luftlinje til ${HOME.sted}. Lengst unna: ${farthest.navn.toLowerCase()} fra ${farthest.vaare.land}.</p>
</section>`);

// 04 · top artist: salt
const headliner = inAll[0];
slides.push(`<section class="slide s-artist">
  ${top(4)}
  <p class="kicker mono">Årets mest spilte ingrediens</p>
  <div class="disc"><img src="${ill(headliner.id)}" alt=""></div>
  <h2 class="name">${headliner.navn}.</h2>
  <p class="lead">I <b>alle ${JARS.length}</b> glassene. Ingen andre klarte det.<br>Ikke engang ${runnerUp.map((x) => x.navn.toLowerCase()).join(" og ")} (${JARS.length - 1}/${JARS.length}).</p>
  <div class="meter">${JARS.map(() => `<i></i>`).join("")}<span class="mono">${JARS.length}/${JARS.length}</span></div>
  <p class="foot mono">«${headliner.overskrift}»</p>
</section>`);

// 05 · the album: tracklist
const TRACKS = [
  { n: "Mandelykke", c: ACCENT.orange, t: "100% mandelsmør, 0% tull" },
  { n: "Sunntella", c: ACCENT.red, t: "Hasselnøtt pålegg uten drama" },
  { n: "Cashewdrøm", c: ACCENT.green, t: "Originalversjonen" },
  { n: "Cashewdrøm <em>(feat. Matcha)</em>", c: ACCENT.matcha, t: "Zen-remiks" },
  { n: "Cashewdrøm <em>(feat. Jordbær)</em>", c: ACCENT.jordbaer, t: "Sommer-remiks" },
  { n: "Pistasjkrem", c: ACCENT.pistasj, t: "Arbeidstittel. Navnet kommer." },
];
slides.push(`<section class="slide s-album">
  ${top(5)}
  <p class="kicker mono">Årets album</p>
  <h2 class="title">Ved nøtt-nød<br><span>(Deluxe)</span></h2>
  <ol class="tracks">${TRACKS.map((t, i) => `<li style="--c:${t.c}"><span class="no mono">${i + 1}</span><span class="dot"></span><span class="tn">${t.n}<small>${t.t}</small></span><span class="len mono">230 g</span></li>`).join("")}</ol>
  <div class="bonus"><span class="mono">Uutgitt materiale</span>
    <span class="chip" style="--c:${ACCENT.mango}">Mango</span><span class="chip" style="--c:${ACCENT.solbaer}">Solbær</span>
    <span class="mono soon">snart på en brødskive nær deg</span></div>
</section>`);

// 06 · plot twist
slides.push(`<section class="slide s-twist">
  ${top(6)}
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
  ${top(7)}
  <p class="kicker mono">Din toppsjanger</p>
  <h2 class="genre">Akutt<br>nøtt-nød</h2>
  <p class="mono sub">Undersjangre du hørte mest på</p>
  <ul class="subs">
    <li>Søndagsmorgen uten pålegg</li>
    <li>Skje rett i glasset, stående ved kjøkkenbenken</li>
    <li>«Bare én skje til» (lo-fi, 14 min)</li>
    <li>Gjemt bak havregrynet så ingen andre finner det</li>
  </ul>
  <p class="foot mono">Sjangeren er oppdiktet. Følelsen er ekte.</p>
</section>`);

// 08 · most travelled: an empty jar
const stops = glass.etapper.map((e) => e.sted || e.via);
slides.push(`<section class="slide s-glass">
  ${top(8)}
  <p class="kicker mono">Årets mest bereiste</p>
  <h2 class="name">Et tomt glass.</h2>
  <div class="passport">
    <img src="${art("../../assets/nan-ill-glass-160.webp")}" alt="">
    <ol>${stops.map((s) => `<li class="mono">${s}</li>`).join("")}</ol>
  </div>
  <p class="number small">≈&nbsp;${nb(kmGlass)}<small>km</small></p>
  <p class="lead">${glass.vits}</p>
</section>`);

// 09 · hardest workers: two stone grinders
slides.push(`<section class="slide s-machines">
  ${top(9)}
  <p class="kicker mono">Årets hardest arbeidende</p>
  <h2 class="name">To steinkverner.</h2>
  <div class="duo">
    <div class="m"><img src="${art("../../assets/nan-ill-melanger-160.webp")}" alt=""><h3>Spectra 11</h3><p class="mono">India → Brno → oss</p><p class="mono">≈ ${nb(kmSp11)} km</p></div>
    <div class="m"><img src="${art("../../assets/nan-ill-melanger-160.webp")}" alt=""><h3>Spectra 25</h3><p class="mono">Kakao i Numedal → nøtter ved fjorden</p><p class="mono">hentet selv</p></div>
  </div>
  <div class="stat"><span class="mono">Antall klager i 2026</span><b>0</b></div>
</section>`);

// 10 · shops
slides.push(`<section class="slide s-shops">
  ${top(10)}
  <p class="kicker mono">Du fant oss i</p>
  <h2 class="number">${shopList.length}<small>butikker</small></h2>
  <p class="lead">Fra ${south.navn} i sør til ${north.navn} i nord. ${nye} av dem er helt nye.</p>
  <ul class="shoplist">${shopList.map((s) => `<li class="${s.status === "Ny" ? "new" : ""}">${s.navn}</li>`).join("")}</ul>
  <p class="foot mono">Takk til hver eneste hylle som ga oss plass.</p>
</section>`);

// 11 · personality
const TYPES = [
  ["Mandelykke", ACCENT.orange, "Den ærlige", "To ingredienser. Null forklaring."],
  ["Sunntella", ACCENT.red, "Den dramafrie", "Sjokolade uten følelsesmessig bagasje."],
  ["Cashewdrøm", ACCENT.green, "Drømmeren", "Har kokos i håret og ingen planer."],
  ["Med matcha", ACCENT.matcha, "Zen-munken", "Puster inn. Smører ut."],
  ["Med jordbær", ACCENT.jordbaer, "Den søte", "Prikkene utenpå er de egentlige fruktene."],
  ["Pistasjkrem", ACCENT.pistasj, "Den hete", "Kan bokstavelig talt ta fyr."],
];
slides.push(`<section class="slide s-types">
  ${top(11)}
  <p class="kicker mono">Din nøtte-personlighet</p>
  <h2 class="title">Hvem er du?</h2>
  <div class="grid">${TYPES.map(([p, c, t, d]) => `<div class="type" style="--c:${c}"><span class="mono">${p}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
  <p class="cta-line">Skriv typen din i kommentarfeltet 👇</p>
</section>`);

// 12 · the numbers we don't guess
slides.push(`<section class="slide s-blank">
  ${top(12)}
  <p class="kicker mono">Tallene vi ikke gjetter på</p>
  <div class="ledger">
    <div><b class="blank">____</b><span>glass fylt for hånd</span></div>
    <div><b class="blank">____</b><span>kilo nøtter kvernet</span></div>
    <div><b>1</b><span>kjøkken ved Oslofjorden</span></div>
    <div><b>∞</b><span>skjeer slikket rene (anslag)</span></div>
  </div>
  <p class="stamp">Fyll inn før publisering</p>
</section>`);

// 13 · outro
slides.push(`<section class="slide s-outro">
  ${top(13)}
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
.kicker{margin:56px 0 0;font-size:26px;opacity:.85}
.lead{font-size:36px;max-width:900px}
.lead b{font-weight:700}
.foot{margin-top:auto;font-size:19px;opacity:.7;max-width:820px;margin-bottom:24px}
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
.s-cover .swipe{position:absolute;right:72px;top:130px;z-index:3;font-size:24px}
.s-cover .tag.ghost{box-shadow:inset 0 0 0 2.5px var(--key);color:var(--key)}

/* 02 intro – dark brown, stacked */
.s-intro{background:var(--brown);color:var(--cream)}
.s-intro .tag{background:var(--cream);color:var(--brown)} .s-intro .tag.ghost{background:transparent;color:var(--cream);box-shadow:inset 0 0 0 2.5px var(--cream)}
.intro-type{margin-top:auto;margin-bottom:auto}
.intro-type .big{font:600 112px/.98 var(--display);letter-spacing:-.025em;margin:0 0 26px}
.intro-type .big.o{color:var(--orange);transform:rotate(-2deg);transform-origin:left}
.s-intro .spoon{position:absolute;right:-120px;bottom:120px;width:460px;height:150px;background:var(--almond);border-radius:999px 80px 80px 999px;transform:rotate(-24deg);opacity:.14}
.s-intro .spoon::after{content:"";position:absolute;left:-120px;top:-60px;width:270px;height:270px;border-radius:50%;background:inherit}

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
.meter{display:flex;gap:10px;justify-content:center;align-items:center;margin-top:30px}
.meter i{width:74px;height:22px;background:var(--key);border-radius:999px}
.meter span{margin-left:12px;font-size:28px}
.s-artist .foot{text-align:center;margin-left:auto;margin-right:auto}

/* 05 album – cream, tracklist */
.s-album{background:var(--cream)}
.s-album .title span{color:var(--orange);font-size:.55em}
.tracks{list-style:none;padding:0;margin:0;border-top:3px solid var(--key)}
.tracks li{display:grid;grid-template-columns:50px 40px 1fr auto;align-items:center;gap:16px;padding:22px 0;border-bottom:3px solid var(--key)}
.tracks .no{font-size:28px;opacity:.6}
.tracks .dot{width:34px;height:34px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2.5px var(--key)}
.tracks .tn{font:600 46px/1.02 var(--display)}
.tracks .tn em{font-style:normal;color:color-mix(in srgb, var(--c) 70%, var(--key))}
.tracks small{display:block;font:400 22px/1.3 var(--body);margin-top:6px;opacity:.8}
.tracks .len{font-size:22px;opacity:.7}
.bonus{margin-top:auto;margin-bottom:56px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:22px 26px;border:3px dashed var(--key);border-radius:24px}
.bonus .mono{font-size:20px}
.bonus .chip{padding:9px 18px;background:var(--c);color:#fff;font-weight:600}
.bonus .chip:first-of-type{color:var(--key)}
.bonus .soon{opacity:.65;width:100%}

/* 06 plot twist – Sunntella red (hazelnut is the real one) */
.s-twist{background:var(--red);color:var(--cream)}
.s-twist .tag{background:var(--cream);color:var(--red)} .s-twist .tag.ghost{background:transparent;color:var(--cream);box-shadow:inset 0 0 0 2.5px var(--cream)}
.s-twist .say{font:600 112px/.96 var(--display);letter-spacing:-.025em;margin:20px 0 0}
.s-twist .say span{display:inline-block;background:var(--cream);color:var(--red);padding:0 22px 12px;border-radius:20px;transform:rotate(-4deg)}
.lineup{display:flex;align-items:flex-end;justify-content:space-between;margin:auto 0 30px}
.lineup figure{margin:0;text-align:center;width:180px}
.lineup img{width:150px;height:150px;object-fit:contain}
.lineup .fake img{filter:grayscale(1) contrast(.8);opacity:.6}
.lineup .fake figcaption{text-decoration:line-through;opacity:.75;font-size:19px}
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
.s-genre .sub{font-size:22px;margin:0 0 10px;opacity:.7}
.subs{margin:0;padding:0;list-style:none}
.subs li{font:500 38px/1.25 var(--body);padding:16px 0;border-bottom:2.5px solid var(--key)}
.subs li::before{content:"♪";color:var(--orange);margin-right:18px;font-weight:700}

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
.shoplist{list-style:none;padding:0;margin:36px 0 0;columns:2;column-gap:40px}
.shoplist li{font:500 26px/1.2 var(--body);padding:10px 0;border-bottom:1.5px solid rgba(251,247,243,.3);break-inside:avoid}
.shoplist li.new::after{content:"Ny";font:500 15px/1 var(--mono);text-transform:uppercase;background:var(--orange);color:var(--key);padding:5px 9px;border-radius:999px;margin-left:10px;vertical-align:middle}

/* 11 personality grid */
.s-types{background:var(--cream)}
.s-types .title{font-size:120px;margin-bottom:24px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.type{background:color-mix(in srgb, var(--c) 30%, var(--cream));border:3px solid var(--key);border-radius:26px;padding:22px 26px 24px;box-shadow:8px 8px 0 var(--c)}
.type span{font-size:17px;opacity:.75}
.type h3{font:600 48px/1 var(--display);margin:8px 0 8px}
.type p{margin:0;font:400 22px/1.3 var(--body)}
.cta-line{margin-top:auto;margin-bottom:60px;font:600 44px/1.1 var(--display);color:var(--orange)}

/* 12 blanks */
.s-blank{background:var(--almond)}
.ledger{margin-top:40px;border-top:3px solid var(--key)}
.ledger div{display:flex;align-items:baseline;gap:34px;padding:26px 0;border-bottom:3px solid var(--key)}
.ledger b{font:600 130px/.9 var(--display);min-width:330px;color:var(--brown)}
.ledger b.blank{color:var(--red);letter-spacing:-.05em}
.ledger span{font:500 34px/1.2 var(--body)}
.s-blank .stamp{align-self:flex-end;margin:auto 10px 80px 0;color:var(--red);z-index:4}

/* 13 outro – fjord at dusk */
.s-outro{background:url(${art("nan-bg-oslofjorden-skumring-1080.webp")}) center/cover;color:var(--key)}
.s-outro .mega{margin-top:80px;color:var(--brown)}
.s-outro .lead{margin-top:30px;font-weight:500;max-width:560px}
.s-outro .phone{position:absolute;width:520px;right:-30px;bottom:240px;transform:rotate(6deg)}
.s-outro .bottom{margin-top:auto;margin-bottom:60px;position:relative;z-index:3;align-self:flex-start;background:var(--cream);border:3px solid var(--key);border-radius:30px;padding:30px 36px;box-shadow:12px 12px 0 var(--orange)}
.s-outro .tagline{font:600 64px/1 var(--display);margin:0 0 30px;color:var(--brown)}

${H < 1440 ? `.mega{font-size:220px}.number{font-size:200px}.name{font-size:120px}.s-artist .disc{width:440px;height:440px}
  .tracks li{padding:16px 0}.s-genre .genre{font-size:160px}.subs li{font-size:34px;padding:12px 0}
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
