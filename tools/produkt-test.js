/* Checks for the product universe (src/produktunivers.js) on the local prototype page.
   Run: node tools/produkt-test.js <out-dir> [--url <live page>]
   Exits 1 if any check fails. Screenshots go to <out-dir>. */
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const out = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : ".";
// --slug <jar> tests another jar's world (default mandelykke); on the prototype the page is ?p=<jar>
const SLUG = process.argv.indexOf("--slug") > 0 ? process.argv[process.argv.indexOf("--slug") + 1] : "mandelykke";
const urlArg = process.argv.indexOf("--url") > 0 ? process.argv[process.argv.indexOf("--url") + 1] : null;
fs.mkdirSync(out, { recursive: true });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };
function serve() {
  return new Promise((res) => {
    const s = http.createServer((req, rsp) => {
      const f = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, () => res(s));
  });
}

let fails = 0;
function check(name, ok, detail) {
  console.log((ok ? "ok   " : "FAIL ") + name + (ok || detail === undefined ? "" : "  → " + JSON.stringify(detail)));
  if (!ok) fails++;
}

(async () => {
  const srv = await serve();
  const base = urlArg || "http://localhost:" + srv.address().port + "/prototype/produktunivers.html";
  const page = (p) => (urlArg ? base : base + "?p=" + p);
  const b = await chromium.launch();
  const nyCtx = b.newContext.bind(b);
  // Webflow's core needs jQuery from d3e54v103j8qbb.cloudfront.net, which sandboxed runners often can't reach
  // ("l is not a function"). NAN_JQUERY=/path/to/jquery.min.js (3.5.1) serves it locally so interactions run.
  const JQ = process.env.NAN_JQUERY ? require("fs").readFileSync(process.env.NAN_JQUERY, "utf8") : null;
  b.newContext = async (o) => { const c = await nyCtx(o); await c.addInitScript("window.__SLUG = " + JSON.stringify(SLUG));
    if (JQ) await c.route(/d3e54v103j8qbb\.cloudfront\.net\/js\/jquery/, (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: JQ }));
    return c; };

  for (const [crop, vp] of [["desktop", { width: 1440, height: 900 }], ["mobil", { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport: vp });
    const p = await ctx.newPage();
    // Webflow's own bundle throws "l is not a function" on every page of the site (production too, 3 Dec 2026): noted, not ours
    p.on("pageerror", (e) => { if (/website-files\.com\/[^ ]*\/js\/|webflow\.[a-z0-9.]*\.js/.test(e.stack || "")) console.log("note " + crop + ": Webflow bundle error: " + e.message); else check(crop + ": no page errors", false, e.message); });
    await p.goto(page(SLUG), { waitUntil: "load" });
    await p.waitForTimeout(3000);
    const r = await p.evaluate(() => {
      const hero = document.querySelector(".section-produkt-hero");
      const stage = hero.querySelector(".nan-pu-stage");
      const sticker = hero.querySelector(".section-produkt-hero_media img");
      // the buy button: the shop's own (live template, handlekurv.js) or the prototype's; the first one that is shown
      const btn = [...hero.querySelectorAll(".nan-kjop_add, .section-produkt-hero_button")].find((b) => b.getBoundingClientRect().height > 0);
      const text = hero.querySelector(".section-produkt-hero_text").getBoundingClientRect();
      const jar = stage && stage.querySelector('[data-lag="glass"]');
      const jr = jar && jar.getBoundingClientRect();
      // the real ink extent of the text (a heading can run past its box), against every scene layer except the full-width room
      const ink = (() => { const rg = document.createRange(); rg.selectNodeContents(hero.querySelector(".section-produkt-hero_text")); const q = rg.getBoundingClientRect(); return q; })();
      const hit = stage ? [...stage.querySelectorAll("[data-lag]")].filter((n) => !/rom|agner/.test(n.dataset.lag)).map((n) => [n.dataset.lag, n.getBoundingClientRect()])
        .filter(([, q]) => !(ink.right <= q.left || q.right <= ink.left || ink.bottom <= q.top || q.bottom <= ink.top)).map(([id]) => id) : [];
      const P = window.NanProduktunivers && window.NanProduktunivers.produkter[window.__SLUG];
      return {
        stage: !!stage, layers: stage ? stage.querySelectorAll("[data-lag]").length : 0,
        expected: P ? P.lag[innerWidth < 768 ? "mobil" : "desktop"].length : -1,
        stickerHidden: sticker ? getComputedStyle(sticker).display === "none" || sticker.closest("[hidden]") !== null || getComputedStyle(sticker.parentElement).display === "none" : true,
        sw: document.documentElement.scrollWidth, iw: innerWidth, btnH: btn ? btn.getBoundingClientRect().height : 0,
        hit,
        heroH: hero.getBoundingClientRect().height, vh: innerHeight,
        // the hero's own height without our min-height (its padding, drip and the shop block): it may be taller than the screen
        innhold: (() => { const was = hero.style.minHeight; hero.style.minHeight = "0px"; const h = hero.getBoundingClientRect().height; hero.style.minHeight = was; return h; })(),
        navn: hero.querySelector("h1").getBoundingClientRect().bottom,
        band: stage ? [stage.getBoundingClientRect().height, stage.getBoundingClientRect().bottom, text.top] : null,
        blends: P ? P.lag[innerWidth < 768 ? "mobil" : "desktop"].filter((l) => l.blend).map((l) => { const n = stage && stage.querySelector('[data-lag="' + l.id + '"]'); return [l.id, l.blend, n ? getComputedStyle(n).mixBlendMode : null]; }) : [],
        plate: (() => { const pl = stage && stage.querySelector(".nan-pu-plate"); if (!pl) return null; const a = pl.getBoundingClientRect(), b = stage.getBoundingClientRect();
          return { ratio: a.width / a.height, want: P ? P.format[innerWidth < 768 ? "mobil" : "desktop"] : 0, covers: a.left <= b.left + 0.5 && a.top <= b.top + 0.5 && a.right >= b.right - 0.5 && a.bottom >= b.bottom - 0.5 }; })(),
        overlap: jr ? !(text.right <= jr.left || jr.right <= text.left || text.bottom <= jr.top || jr.bottom <= text.top) : null,
        // on a night sky (heroBlekk set the hero cream) every shown line of text holds 4.5:1 against the sky's colours
        // a dark sky: every shown line of text holds 4.5:1 against what is really behind it, whether or not heroBlekk
        // set the flag: the sky where the scene covers the text (desktop), else the section's own colour (on the live
        // site the jar's Webflow world paints the section; the phone's text sits below the band, on that)
        natt: (() => { const NP = window.NanProduktunivers;
          const rgb = (h) => "rgb(" + [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)).join(",") + ")";
          const himmel = (String(P.himmel).match(/#[0-9a-f]{6}\b/gi) || []).map((h) => NP.lysstyrke(rgb(h)));
          if (!himmel.length || himmel.reduce((x, y) => x + y, 0) / himmel.length >= 0.185) return null;
          const sky = NP.himmelBak(hero, P) ? himmel : [NP.lysstyrke(getComputedStyle(hero).backgroundColor)];
          const k = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          return [...hero.querySelectorAll(".section-produkt-hero_text *")].filter((e) => e.getBoundingClientRect().height > 0 && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && !e.closest(".nan-kjop_add"))
            .map((e) => { const l = NP.lysstyrke(getComputedStyle(e).color);
              // a line on its own fill inside the text (the shop's chosen size chip) reads on that fill, not the sky
              let eget = null; for (let n = e; n && n !== hero; n = n.parentElement) { const bc = getComputedStyle(n).backgroundColor, a = bc.match(/(?:rgba\([^)]*,|\/)\s*([\d.]+)\)$/); if (bc !== "transparent" && (!a || +a[1] >= 0.9)) { eget = NP.lysstyrke(bc); break; } }
              return [e.textContent.trim().slice(0, 24), Math.round(Math.min.apply(null, (eget !== null ? [eget] : sky).map((b) => k(b, l))) * 10) / 10]; }); })(),
        blekkTo: (() => { const NP = window.NanProduktunivers, d = document.createElement("section");
          const a = NP.heroBlekk(d, { himmel: "linear-gradient(180deg, #1f2a44, #44557a)" }) !== null && d.getAttribute("data-nan-blekk");
          NP.heroBlekk(d, { himmel: "linear-gradient(180deg, #f6c3ad, #ffb48a)" }); return [a, d.getAttribute("data-nan-blekk")]; })(),
      };
    });
    check(crop + ": stage mounted", r.stage, r);
    check(crop + ": one node per layer in the config", r.layers > 0 && r.layers === r.expected, r);
    check(crop + ": sticker image hidden when the scene is mounted", r.stickerHidden, r);
    check(crop + ": no sideways scroll", r.sw <= r.iw, r);
    check(crop + ": buy button at least 44 px tall", r.btnH >= 44, r);
    check(crop + ": art plate keeps its format and covers the stage", !!r.plate && Math.abs(r.plate.ratio / r.plate.want - 1) < 0.01 && r.plate.covers, r.plate);
    check(crop + ": overprinted plates blend as configured", r.blends.length > 0 && r.blends.every(([, want, got]) => want === got), r.blends);
    if (crop === "desktop") check("desktop: hero fills the screen, taller only for its own content", r.heroH >= Math.min(r.vh, 980) - 1 && r.heroH <= Math.max(Math.min(r.vh, 980), r.innhold) + 1, [r.heroH, r.vh, r.innhold]);
    else check("mobil: the jar's name shows on the first screen", r.navn < r.vh, [r.navn, r.vh]);
    if (crop === "mobil") check("mobil: the scene is a band on top and the text starts below it", !!r.band && Math.abs(r.band[0] - Math.min(r.vh * 0.56, 500)) <= 1 && r.band[2] >= r.band[1] - 1, r.band);
    check(crop + ": text ink clear of window and jar", r.hit.length === 0, r.hit);
    check(crop + ": heroBlekk turns a night sky cream and leaves dusk alone", r.blekkTo[0] === "lys" && r.blekkTo[1] === null, r.blekkTo);
    if (r.natt) check(crop + ": on a night sky every line of hero text holds 4.5:1", r.natt.length > 0 && r.natt.every(([, k]) => k >= 4.5), r.natt.filter(([, k]) => k < 4.5));
    if (crop === "mobil") check("mobil: text does not sit on the jar", r.overlap === false, r);
    await p.screenshot({ path: path.join(out, "pu-" + crop + ".png") });
    await ctx.close();
  }

  // art fails to load: text, button and the sky gradient are still there
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.route(/assets\/produktunivers\//, (r) => r.abort());
    await p.goto(page(SLUG), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(2600);
    const r = await p.evaluate(() => {
      const hero = document.querySelector(".section-produkt-hero");
      const vis = (el) => { if (!el) return false; const b = el.getBoundingClientRect(), s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && +s.opacity > 0.5; };
      return { name: vis(hero.querySelector("h1")), btn: [...hero.querySelectorAll(".nan-kjop_add, .section-produkt-hero_button")].some(vis), bg: getComputedStyle(hero).backgroundImage };
    });
    check("no art: name visible", r.name, r);
    check("no art: buy button visible", r.btn, r);
    check("no art: sky gradient behind the text", /gradient/.test(r.bg), r);
    await p.screenshot({ path: path.join(out, "pu-uten-kunst.png") });
    await ctx.close();
  }

  // a jar with no config keeps the template's own hero
  if (!urlArg) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(page("finnesikke"), { waitUntil: "load" });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const hero = document.querySelector(".section-produkt-hero"), img = hero.querySelector(".section-produkt-hero_media img");
      return { stage: !!hero.querySelector(".nan-pu-stage"), sticker: img.getBoundingClientRect().width > 0 && getComputedStyle(img).display !== "none" };
    });
    check("unknown slug: no stage", !r.stage, r);
    check("unknown slug: sticker visible", r.sticker, r);
    await ctx.close();
  }

  // the opening (agner): state read from the page
  const restState = () => {
    const st = document.querySelector(".nan-pu-stage"); const q = (id) => st && st.querySelector('[data-lag="' + id + '"]');
    const m = (n) => { if (!n) return null; const t = new DOMMatrixReadOnly(getComputedStyle(n).transform); return [t.e, t.f, t.a]; };
    return { fjord: m(q("fjordplate")), helt: m(q("heltnotta")), glass: m(q("glass")), rest: (window.NanProduktunivers.hvile || {}).fjordplate || null,
      loose: st ? st.querySelectorAll(".nan-pu-agn, .nan-pu-mandel").length : -1, layers: st ? st.querySelectorAll("[data-lag]").length : 0 };
  };
  const atRest = (r) => r.fjord && r.rest && Math.abs(r.fjord[0] - r.rest[0]) <= 3 && Math.abs(r.fjord[1] - r.rest[1]) <= 3
    && r.helt && Math.abs(r.helt[0]) < 0.5 && Math.abs(r.helt[1]) < 0.5 && r.glass && Math.abs(r.glass[2] - 1) < 0.01;
  if (!urlArg) {
    // reduced motion: the final frame at once
    let ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    let p = await ctx.newPage(); await p.goto(page(SLUG), { waitUntil: "load" }); await p.waitForTimeout(100);
    let r = await p.evaluate(restState);
    check("reduced motion: final frame at once", atRest(r), r);
    check("reduced motion: no chaff or almonds", r.loose === 0, r);
    await ctx.close();
    // full motion: everything in register by 4 s, nothing loose
    ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    p = await ctx.newPage(); await p.goto(page(SLUG), { waitUntil: "load" });
    await p.waitForTimeout(900);
    const mid = await p.evaluate(restState);
    const harAapning = await p.evaluate(() => !!window.NanProduktunivers.produkter[window.__SLUG].aapning);
    if (harAapning) check("opening: something is moving at 0.9 s", mid.loose > 0 || !atRest(mid), mid);
    else check("opening: none yet, so the final frame at once", atRest(mid) && mid.loose === 0, mid);
    await p.screenshot({ path: path.join(out, "pu-aapning-0900.png") });
    await p.waitForTimeout(3100);
    r = await p.evaluate(restState);
    check("opening: plates in register by 4 s", atRest(r), r);
    check("opening: chaff gone by 4 s", r.loose === 0, r);
    await ctx.close();
    // resize mid-animation: snap to the mobile final frame
    ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    p = await ctx.newPage(); await p.goto(page(SLUG), { waitUntil: "load" });
    await p.waitForTimeout(800); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
    r = await p.evaluate(restState);
    const want = await p.evaluate(() => window.NanProduktunivers.produkter[window.__SLUG].lag.mobil.length);
    check("resize mid-opening: mobile layers", r.layers === want, [r.layers, want]);
    check("resize mid-opening: final frame, nothing loose", atRest(r) && r.loose === 0, r);
    await ctx.close();
  }

  // the spine: which slots show, the source gate (Task 5)
  for (const [crop, vp] of [["desktop", { width: 1440, height: 900 }], ["mobil", { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport: vp });
    const p = await ctx.newPage();
    await p.goto(page(SLUG), { waitUntil: "load" });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      const slot = (n) => document.querySelector('[data-nan-slot="' + n + '"]');
      const gone = (n) => { const e = slot(n); return !!e && e.hidden && e.getBoundingClientRect().height === 0; };
      return {
        outside: !!slot("historie") && gone("historie"),
        uten: (() => { const t = [...document.querySelectorAll("[data-nan-slot][data-nan-kilde]")].filter((n) => !n.getAttribute("data-nan-kilde").trim()); return t.length ? t.every((n) => n.hidden && n.getBoundingClientRect().height === 0) : null; })(),
        med: !!slot("felt") && !slot("felt").hidden,
        shown: !!slot("oppskrift") && !slot("oppskrift").hidden && !!slot("gave") && !slot("gave").hidden,
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        gaveButton: slot("gave") ? slot("gave").querySelectorAll("a, button").length : -1,
      };
    });
    const u = await p.evaluate(() => {
      const hero = document.querySelector(".section-produkt-hero");
      const vis = [...hero.parentElement.children].filter((n) => !n.hidden && getComputedStyle(n).display !== "none" && n.getBoundingClientRect().height > 0)
        .map((n) => n.getAttribute("data-nan-slot") || n.id || n.className.split(" ")[0]);
      // the clock (time) leaves the spine for the bottom of the page (Dagklokka), so the spine runs without it
      const ventet = window.NanProduktunivers.produkter[window.__SLUG].slots.filter((n) => n !== "hero" && n !== "time").filter((n) => { const e = document.querySelector('[data-nan-slot="' + n + '"]'); return e && !e.hidden; });
      const felt = document.querySelector('[data-nan-slot="felt"] .nan-pu-kilde a');
      const P = window.NanProduktunivers;
      return {
        vis, ventet, others: document.querySelectorAll('[data-nan-univers]:not([data-nan-univers="' + window.__SLUG + '"])').length,
        nyShown: [...document.querySelectorAll("[data-nan-slot]")].filter((n) => !n.hidden && n.classList.contains("nan-pu-ny")).length,
        kilde: felt ? [felt.getAttribute("href"), felt.textContent, felt.target] : null,
        kildeOnHidden: document.querySelectorAll('[data-nan-slot][hidden] .nan-pu-kilde').length,
        gate: [P.aktiv({ hostname: "www.nottanrop.no", protocol: "https:" }, {}), P.aktiv({ hostname: "nottanrop.no", protocol: "https:" }, {}),
          P.aktiv({ hostname: "nottanrop-staging.webflow.io", protocol: "https:" }, {}), P.aktiv({ hostname: "www.nottanrop.no", protocol: "https:" }, { NAN_PU_PAA: true })],
        ph: window.NAN_PH_ONLY ? [window.NAN_PH_ONLY.indexOf("mandelykke"), window.NAN_PH_ONLY.indexOf("sunntella"), window.NAN_PH_ONLY.indexOf("cashewdrom"), window.NAN_PH_ONLY.indexOf("pistasjel")] : null,
        // rhythm: each shown spine section's paper, and the contrast of its heading and text on it
        ark: [...document.querySelectorAll(".nan-pu-seksjon[data-nan-slot]")].filter((n) => !n.hidden).map((n) => {
          const bg = getComputedStyle(n).backgroundColor, L = P.lysstyrke(bg);
          // measured against the line's own opaque fill when it has one (a stamped label), else the sheet's paper
          const kon = (e) => { if (!e) return null; let B = L; for (let m = e; m && m !== n; m = m.parentElement) { const bc = getComputedStyle(m).backgroundColor, a = bc.match(/(?:rgba\([^)]*,|\/)\s*([\d.]+)\)$/); if (bc !== "transparent" && (!a || +a[1] >= 0.9)) { B = P.lysstyrke(bc); break; } } const l = P.lysstyrke(getComputedStyle(e).color); return Math.round((Math.max(B, l) + 0.05) / (Math.min(B, l) + 0.05) * 10) / 10; };
          return [n.getAttribute("data-nan-slot"), bg, kon(n.querySelector(".section-produkt_heading")), kon(n.querySelector(".section-produkt_big-text, p:not(.nan-pu-kilde)")), kon(n.querySelector(".section-produkt_label"))];
        }),
        body: getComputedStyle(document.body).backgroundColor,
        // every colour change along the spine is a drip: the upper sheet of each differing pair carries .nan-drips and paints
        // a colour (drops cut from a see-through section are invisible). Staging only: drips.js is a site script.
        soem: (() => { if (!document.getElementById("nan-drips")) return null; const hero = document.querySelector(".section-produkt-hero");
          const ark = [...hero.parentElement.children].filter((n) => !n.hidden && getComputedStyle(n).display !== "none" && n.getBoundingClientRect().height > 0);
          // a see-through section shows the body, so that is its colour
          const farge = (n) => { const c = getComputedStyle(n).backgroundColor; return /rgba\(0, 0, 0, 0\)/.test(c) ? getComputedStyle(document.body).backgroundColor : c; };
          return ark.slice(0, -1).map((n, i) => [n.getAttribute("data-nan-slot") || n.className.split(" ")[0], farge(n), farge(ark[i + 1]), n.classList.contains("nan-drips") && !/rgba\(0, 0, 0, 0\)/.test(getComputedStyle(n).backgroundColor)])
            .filter(([, a, b, d]) => a !== b && !d); })(),
        moerk: (() => { const n = document.querySelector('[data-nan-slot="prosess"]'); if (!n) return null; const f = n.style.background;
          n.style.background = "#7a2e68"; P.blekk(document); const a = n.getAttribute("data-nan-blekk");
          n.style.background = "#ff7a2a"; P.blekk(document); const b = n.getAttribute("data-nan-blekk"); n.style.background = f; P.blekk(document); return [a, b]; })(),
      };
    });
    // a jar whose Produktunivers CMS item is not published yet (staging before Lego approves the copy): the hero runs,
    // the template keeps its own sections, and the spine checks do not apply
    const egen = await p.evaluate(() => !!document.querySelector('[data-nan-univers="' + window.__SLUG + '"]'));
    if (!egen) {
      if (crop === "desktop") {
        const f = await p.evaluate(() => {
          const vis = (n) => { const e = document.querySelector('[data-nan-slot="' + n + '"]'); return !!e && !e.hidden && e.getBoundingClientRect().height > 0; };
          return { stage: !!document.querySelector(".nan-pu-stage"), historie: vis("historie"), ingredienser: vis("ingredienser"), time: vis("time"), felt: vis("felt"), items: document.querySelectorAll("[data-nan-univers]").length };
        });
        console.log("note: no Produktunivers item for " + SLUG + " on this page; checking the fallback instead of the spine");
        check("no CMS item yet: the hero still runs", f.stage, f);
        check("no CMS item yet: the template's own sections stay (ingredienser, historie)", f.historie && f.ingredienser, f);
        check("no CMS item yet: no other jar's sections show", !f.time && !f.felt && f.items === 0, f);
        check("gate: off on the live domains, on for staging and when switched on", JSON.stringify(u.gate) === "[false,false,true,true]", u.gate);
        check("gate: produkt-hero.js steps aside for the jars with a world (Mandelykke, Sunntella, Cashewdrøm), not the others", JSON.stringify(u.ph) === "[-1,-1,-1,0]", u.ph);
      }
      await ctx.close();
      continue;
    }
    if (crop === "desktop") {
      check("univers: only this jar's CMS item is kept", u.others === 0, u.others);
      check("univers: spine order after the hero, Kort sagt after the spine", u.vis[0] === "hero" && JSON.stringify(u.vis.slice(1, 1 + u.ventet.length)) === JSON.stringify(u.ventet) && /^(kortsagt|section-produkt-smak)$/.test(u.vis[1 + u.ventet.length]), [u.vis, u.ventet]);
      check("univers: shown slots lose the hidden-by-default class", u.nyShown === 0, u.nyShown);
      check("univers: a slot with a source links to it", !!u.kilde && (SLUG !== "mandelykke" || u.kilde[0] === "https://snl.no/mandel") && u.kilde[1] === "Kilde: " + new URL(u.kilde[0]).hostname.replace(/^www\./, "") && u.kilde[2] === "_blank", u.kilde);
      check("univers: hidden slots get no source link", u.kildeOnHidden === 0, u.kildeOnHidden);
      check("gate: off on the live domains, on for staging and when switched on", JSON.stringify(u.gate) === "[false,false,true,true]", u.gate);
      check("gate: produkt-hero.js steps aside for the jars with a world (Mandelykke, Sunntella, Cashewdrøm), not the others", JSON.stringify(u.ph) === "[-1,-1,-1,0]", u.ph);
      check("rhythm: heading, text and label on every spine sheet reach 4.5:1", u.ark.every((a) => a.slice(2).every((k) => k === null || k >= 4.5)), u.ark);
      // a neighbouring sheet is either the same colour or clearly another one: no near-match that makes a hairline seam
      const rgb = (c) => (String(c).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
      const naer = u.ark.slice(1).map((a, i) => [u.ark[i][0] + ">" + a[0], Math.max(...rgb(a[1]).map((v, j) => Math.abs(v - rgb(u.ark[i][1])[j])))]).filter(([, d]) => d > 0 && d < 12);
      check("rhythm: no near-match colours between neighbouring sheets", naer.length === 0, naer);
      check("rhythm: the spine is not one long cream scroll (at least four papers)", new Set(u.ark.map((a) => a[1])).size >= 4, u.ark.map((a) => a[0] + " " + a[1]));
      if (u.soem !== null) check("rhythm: every colour change along the spine drips", u.soem.length === 0, u.soem);
      check("rhythm: the world band switches to cream ink on a dark world, brown on orange", JSON.stringify(u.moerk) === '["lys",null]', u.moerk);
    }
    if (crop === "desktop") {
      check("slots: a slot outside the jar's list is hidden (not just transparent)", r.outside, r);
      if (r.uten !== null) check("slots: a slot with an empty source (data-nan-kilde=\"\") is hidden", r.uten, r);
      check("slots: a slot with a source is shown", r.med, r);
      check("slots: listed slots without a source gate stay", r.shown, r);
      check("gift: text only, no button", r.gaveButton === 0, r.gaveButton);
      // the source gate is live: give skapning a source and run the gate again
      const r2 = await p.evaluate(() => {
        const e = document.querySelector('[data-nan-slot="skapning"]');
        e.setAttribute("data-nan-kilde", "https://example.org/kilde");
        const res = window.NanProduktunivers.applySlots(document, window.NanProduktunivers.produkter[window.__SLUG]);
        return { hidden: e.hidden, res };
      });
      check("slots: skapning with a source URL is shown", r2.hidden === false && r2.res.shown.includes("skapning") && r2.res.hidden.includes("historie"), r2);
    } else {
      check("mobil: spine adds no sideways page scroll", r.sw <= r.iw, [r.sw, r.iw]);
    }
    await ctx.close();
  }

  // Dagklokka: the clock (spec 2026-12-05-dagklokka-design.md). Time pinned to 21:40 in Oslo (20:40 UTC, winter), on a
  // device in Tokyo: the clock must still show Oslo time.
  const vinkelNaa = (p) => p.evaluate(() => { const v = document.querySelector(".nan-klokke_viser"); return v ? +v.dataset.vinkel : null; });
  const skjul = (p, on) => p.evaluate((on) => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (on ? "hidden" : "visible") });
    Object.defineProperty(document, "hidden", { configurable: true, get: () => on });
    document.dispatchEvent(new Event("visibilitychange"));
  }, on);
  const naer = (a, b) => a !== null && Math.abs(a - b) < 0.01;
  // px between the lowest intro text above the clock and its topmost name (text touching or just overlapping counts as above)
  const LUFT = () => { const k = document.querySelector(".nan-klokke"), s = k.closest("section"), names = [...k.querySelectorAll(".nan-klokke_glass")];
    const topp = Math.min(...names.map((n) => n.getBoundingClientRect().top));
    const over = [...s.querySelectorAll("*")].filter((n) => !k.contains(n) && !n.contains(k) && n.childElementCount === 0 && n.textContent.trim())
      .filter((n) => n.getBoundingClientRect().top < topp).map((n) => n.getBoundingClientRect().bottom);
    return Math.round(topp - Math.max(...over)); };
  for (const [crop, vp] of [["desktop", { width: 1440, height: 900 }], ["mobil", { width: 390, height: 844 }], ["mobil-320", { width: 320, height: 640 }]]) {
    const ctx = await b.newContext({ viewport: vp, timezoneId: "Asia/Tokyo" });
    const p = await ctx.newPage();
    await p.clock.install({ time: new Date("2026-12-05T20:40:00Z") });
    await p.goto(page(SLUG), { waitUntil: "load" });
    await p.waitForTimeout(400);
    const egen = await p.evaluate(() => !!document.querySelector('[data-nan-univers="' + window.__SLUG + '"]'));
    if (!egen) {
      if (crop === "desktop") check("clock: no clock on a jar without its Produktunivers item", await p.evaluate(() => !document.querySelector(".nan-klokke")));
      await ctx.close(); continue;
    }
    // the cards arrive late on the live page (produktside.js, when the reader nears the facts): until then the clock waits
    // where they will land, after the last section-produkt, so it never jumps over content when they come
    if (urlArg && crop === "desktop") {
      const venter = await p.evaluate(() => { const t = document.querySelector('[data-nan-slot="time"]'), s = document.querySelectorAll('.page_wrapper > section[class*="section-produkt"]');
        return { rel: !!document.querySelector("section.nan-relatert"), forrige: t && t.previousElementSibling === s[s.length - 1], navn: t && t.previousElementSibling && t.previousElementSibling.className }; });
      if (!venter.rel) check("place: before the cards come, the clock waits where they will land", venter.forrige, venter);
    }
    const r = await p.evaluate(() => {
      const k = document.querySelector(".nan-klokke"), ur = k && k.querySelector(".nan-klokke_ur");
      const as = k ? [...k.querySelectorAll(".nan-klokke_navn a[href]")] : [];
      const lin = k && k.querySelector(".nan-klokke_linje"), la = lin && lin.querySelector("a[href]");
      let tall = 0; if (ur) { const w = document.createTreeWalker(ur, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (/\d/.test(w.currentNode.nodeValue)) tall++; }
      return {
        links: as.length, cur: as.filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.getAttribute("href")),
        others: as.filter((a) => !a.hasAttribute("aria-current")).map((a) => a.getAttribute("href")),
        linje: lin ? lin.textContent.replace(/\s+/g, " ").trim() : "", linjeLenke: la ? la.getAttribute("href") : null,
        // the hand paints nothing but the hand: its box must stay see-through (no background copied from the window)
        // on the wall round the clock, no name may sit on the case (wide screens)
        paaKassa: (() => { if (!ur || innerWidth < 1100) return []; const u = ur.getBoundingClientRect();
          return as.filter((a) => { const q = a.getBoundingClientRect(); return q.right > u.left && q.left < u.right && q.bottom > u.top && q.top < u.bottom; }).map((a) => a.textContent); })(),
        viserBak: k ? getComputedStyle(k.querySelector(".nan-klokke_viser")).backgroundImage : null,
        alt: ur ? ur.getAttribute("aria-label") || "" : "", rolle: ur ? ur.getAttribute("role") : null, tallPaaUr: tall,
        minTap: as.length ? Math.min(...as.map((a) => a.getBoundingClientRect().height)) : 0,
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        // where the clock sits: directly above the related cards, painted with their paper
        nesteErRelatert: (() => { const t = document.querySelector('[data-nan-slot="time"]'), n = t && t.nextElementSibling; return !!n && n.matches("section.nan-relatert"); })(),
        etterHero: (() => { const h = document.querySelector(".section-produkt-hero"); let n = h.nextElementSibling; while (n && (n.hidden || n.getBoundingClientRect().height === 0)) n = n.nextElementSibling; return n ? n.getAttribute("data-nan-slot") || n.className : null; })(),
        farge: getComputedStyle(document.querySelector('[data-nan-slot="time"]')).backgroundColor,
        relatertFarge: (() => { for (let m = document.querySelector("section.nan-relatert"); m; m = m.parentElement) { const c = getComputedStyle(m).backgroundColor; if (c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c; } return null; })(),
        // what sticks out, if anything (named in the check's detail)
        bred: [...document.querySelectorAll("body *")].filter((n) => n.getBoundingClientRect().right > innerWidth + 1).slice(0, 6).map((n) => n.tagName + "." + String(n.className.baseVal ?? n.className).split(" ")[0] + " " + Math.round(n.getBoundingClientRect().right)),
      };
    });
    r.vinkel = await vinkelNaa(p);
    if (crop === "desktop") {
      check("clock: six names, one current (this jar), five link to /produkt/<slug>", r.links === 6 && r.cur.length === 1 && r.cur[0] === "/produkt/" + SLUG && r.others.length === 5 && r.others.every((h) => /^\/produkt\/[a-z-]+$/.test(h)) && !r.others.includes("/produkt/" + SLUG), r);
      check("clock: hand shows Oslo 21:40 on a Tokyo device", naer(r.vinkel, 145), r.vinkel);
      check("clock: live line", r.linje.startsWith("Klokka er 21:40 ved Oslofjorden. Nå er det skumring") && /^\/produkt\/[a-z-]+$/.test(r.linjeLenke || ""), r.linje);
      check("clock: the live line never links to this page", r.linjeLenke !== "/produkt/" + SLUG, r.linjeLenke);
      if (SLUG === "mandelykke") check("clock: own light points on to the next", r.linje.endsWith("Nå er det skumring, Mandelykkes time. Neste: natt, Cashewdrøm."), r.linje);
      check("clock: one image with alt text naming the light", r.rolle === "img" && /^En keramikk-kjøkkenklokke med Oslofjorden i alle døgnets lys; viseren står på skumring\.$/.test(r.alt), r.alt);
      check("clock: no lettering or numerals over the art", r.tallPaaUr === 0, r.tallPaaUr);
      check("clock: the hand's box is see-through (the round window shows)", r.viserBak === "none", r.viserBak);
      check("clock: no name sits on the case", r.paaKassa.length === 0, r.paaKassa);
      // Lego, 5 Dec: «you can make it bigger on desktop». At 1440 the clock is at least 600 px, and every name stays on screen
      const stor = await p.evaluate(() => ({ w: Math.round(document.querySelector(".nan-klokke_ur").getBoundingClientRect().width),
        ute: [...document.querySelectorAll(".nan-klokke_navn a")].filter((a) => { const q = a.getBoundingClientRect(); return q.left < 0 || q.right > innerWidth; }).map((a) => a.textContent) }));
      check("clock: bigger on desktop (≥ 600 px at 1440), every name on screen", stor.w >= 600 && stor.ute.length === 0, stor);
      // the top name (midday) keeps clear air under the section's intro text
      const luft = await p.evaluate(LUFT);
      check("clock: at least 56 px of air between the intro and the top name", luft >= 56, luft);
      for (const bredde of [1100, 1280]) {
        await p.setViewportSize({ width: bredde, height: 900 });
        const u = await p.evaluate(() => [...document.querySelectorAll(".nan-klokke_navn a")].filter((a) => { const q = a.getBoundingClientRect(); return q.left < 8 || q.right > innerWidth - 8; }).map((a) => a.textContent));
        check("clock: every name on screen at " + bredde + " px", u.length === 0, u);
      }
      await p.setViewportSize(vp);
      check("place: the spine goes hero → felt", r.etterHero === "felt", r.etterHero);
      // on staging the cards load only as the reader nears them, which the fake clock stalls: checked below in real time
      if (!urlArg) {
        check("place: the clock sits directly above the related cards", r.nesteErRelatert === true, r.nesteErRelatert);
        check("place: same colour as the cards, no seam between", r.farge === r.relatertFarge, [r.farge, r.relatertFarge]);
      }
      // the paint follows the cards: give them a paper of their own (as the cards session may) and place the clock again
      if (!urlArg) {
        const mal = await p.evaluate(() => { const rel = document.querySelector("section.nan-relatert"); rel.style.background = "#f5e0c6";
          window.NanProduktunivers.flyttKlokke(document); const c = getComputedStyle(document.querySelector('[data-nan-slot="time"]')).backgroundColor; rel.style.background = ""; return c; });
        check("place: the clock takes the cards' own paper when they have one", mal === "rgb(245, 224, 198)", mal);
      }
      // a minute later the hand moves a quarter degree
      await p.focus(".nan-klokke_linjelenke");
      await p.clock.fastForward(60000);
      check("clock: ticks once a minute", naer(await vinkelNaa(p), 145.25), await vinkelNaa(p));
      // the tick must not rebuild the line under a keyboard user (focus would fall to <body>)
      check("clock: a focused link in the live line keeps focus across a tick", await p.evaluate(() => document.activeElement && document.activeElement.matches(".nan-klokke_linjelenke")), await p.evaluate(() => document.activeElement && document.activeElement.className));
      // hidden for three hours: still while hidden; on return it is right at once
      await skjul(p, true); await p.clock.fastForward(3 * 3600e3);
      check("clock: still while the tab is hidden", naer(await vinkelNaa(p), 145.25), await vinkelNaa(p));
      await skjul(p, false);
      check("clock: jumps to now when the tab comes back", naer(await vinkelNaa(p), 190.25), await vinkelNaa(p));
      // 00:41: the hand is in Cashewdrøm's night; this page's own jar must not wear the same mark as the light that is now
      // (Chrome paints text-shadow on decorations too, even a transparent underline)
      await p.mouse.move(0, 0);
      const merket = await p.evaluate(() => [...document.querySelectorAll(".nan-klokke_glassnavn")].filter((n) => { n.style.transition = "none"; const c = getComputedStyle(n); // the settled state, not mid-fade
        return c.textDecorationLine.includes("underline") && (c.textDecorationColor !== "rgba(0, 0, 0, 0)" || c.textShadow !== "none"); }).map((n) => n.textContent));
      check("clock: only the light that is now is underlined", JSON.stringify(merket) === JSON.stringify(["Cashewdrøm"]), merket);
    } else {
      check(crop + ": clock adds no sideways page scroll", r.sw <= r.iw, [r.sw, r.iw, r.bred]);
      check(crop + ": every name is a 44 px tap target", r.minTap >= 44, r.minTap);
    }
    await p.evaluate(() => { const s = document.querySelector(".nan-klokke"); if (s) s.scrollIntoView({ block: "center" }); });
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, "pu-klokke-" + crop + ".png") });
    await ctx.close();
  }

  // staging: the real cards (produktside.js) arrive as the reader nears them; the clock must then sit right above them
  if (urlArg) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(page(SLUG), { waitUntil: "load" });
    await p.waitForTimeout(800);
    if (await p.evaluate(() => !!document.querySelector(".nan-klokke"))) {
      // scroll down as a reader does (a jump straight to the end skips the facts, which the cards script watches)
      for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.querySelector("section.nan-relatert"))); i++) {
        await p.evaluate(() => window.scrollBy(0, 500)); await p.waitForTimeout(250);
      }
      await p.waitForTimeout(400);
      const r = await p.evaluate(() => {
        const t = document.querySelector('[data-nan-slot="time"]'), rel = document.querySelector("section.nan-relatert");
        const mal = (n) => { for (let m = n; m; m = m.parentElement) { const c = getComputedStyle(m).backgroundColor; if (c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c; } return null; };
        return { rel: !!rel, over: !!rel && t.nextElementSibling === rel, farge: getComputedStyle(t).backgroundColor, relFarge: rel && mal(rel) };
      });
      check("place (staging): the real cards came, and the clock sits directly above them", r.rel && r.over, r);
      check("place (staging): same colour as the cards, no seam between", r.farge === r.relFarge, r);
      const luft = await p.evaluate(LUFT);
      check("clock (staging, real fonts): at least 56 px of air between the intro and the top name", luft >= 56, luft);
      await p.evaluate(() => { const t = document.querySelector('[data-nan-slot="time"]'); window.scrollTo(0, t.getBoundingClientRect().bottom + scrollY - 450); });
      await p.waitForTimeout(600);
      await p.screenshot({ path: path.join(out, "pu-klokke-kort.png") });
    }
    await ctx.close();
  }

  // a page without the related-products section: the clock still shows, at the end of the spine, with no error
  if (!urlArg) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => feil.push(String(e)));
    await p.goto(page(SLUG) + "&utenrelatert=1", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const r2 = await p.evaluate(() => {
      const t = document.querySelector('[data-nan-slot="time"]'); let f = t && t.previousElementSibling;
      while (f && (f.hidden || f.getBoundingClientRect().height === 0)) f = f.previousElementSibling;
      const P = window.NanProduktunivers;
      return { plass: P.flyttKlokke ? P.flyttKlokke(document) : "mangler", forrige: f ? f.getAttribute("data-nan-slot") || f.className : null, klokke: !!document.querySelector(".nan-klokke_viser") };
    });
    r2.feil = feil.filter((e) => !/l is not a function/.test(e));
    check("place: no cards yet → the clock waits where they will land (after the facts), no error", r2.plass === "slutt" && r2.forrige === "section-produkt-fakta" && r2.klokke && r2.feil.length === 0, r2);
    // the cards arrive late (produktside.js builds section.nan-relatert when the reader nears the facts): the clock follows
    const sen = await p.evaluate(async () => {
      const rel = document.createElement("section"); rel.className = "nan-relatert"; rel.style.background = "#f5e0c6"; rel.innerHTML = "<h2>Passer godt med</h2>";
      document.querySelector(".page_wrapper").appendChild(rel);
      await new Promise((r) => setTimeout(r, 50));
      const t = document.querySelector('[data-nan-slot="time"]');
      return { foran: t.nextElementSibling === rel, farge: getComputedStyle(t).backgroundColor };
    });
    check("place: cards that arrive late → the clock moves above them, in their paper", sen.foran && sen.farge === "rgb(245, 224, 198)", sen);
    await ctx.close();
  }

  // a jar whose Produktunivers CMS item is not there yet: the new hero, and the template's own sections as they were
  if (!urlArg) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(page(SLUG) + "&uten=1", { waitUntil: "load" });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const vis = (n) => { const e = document.querySelector('[data-nan-slot="' + n + '"]'); return !!e && !e.hidden && e.getBoundingClientRect().height > 0; };
      return { stage: !!document.querySelector(".nan-pu-stage"), historie: vis("historie"), ingredienser: vis("ingredienser"), time: vis("time"), items: document.querySelectorAll("[data-nan-univers]").length };
    });
    check("no CMS item yet: the hero still runs", r.stage, r);
    check("no CMS item yet: the template's own sections stay (ingredienser, historie)", r.historie && r.ingredienser, r);
    check("no CMS item yet: no other jar's sections show", !r.time && r.items === 0, r);
    await ctx.close();
  }

  await b.close(); srv.close();
  console.log(fails ? fails + " check(s) failed" : "all checks passed");
  process.exit(fails ? 1 : 0);
})();
