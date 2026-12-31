/* Checks for the product universe (src/produktunivers.js) on the local prototype page.
   Run: node tools/produkt-test.js <out-dir> [--url <live page>] [--slug <jar>]   (NAN_VIS=1: print measured values)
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
  // NAN_VIS=1 prints the measured values of passing checks too
  else if (process.env.NAN_VIS && detail !== undefined) console.log("       " + JSON.stringify(detail));
}

(async () => {
  const srv = await serve();
  const base = urlArg || "http://localhost:" + srv.address().port + "/prototype/produktunivers.html";
  const page = (p) => (urlArg ? base : base + "?p=" + p);
  const b = await chromium.launch();
  // the site's cookie banner (Finsweet consent, in a shadow root; added on staging 15 Dec) covers the middle of a phone
  // for a first visit: every test page answers it as a visitor would, with «Avvis», before measuring anything
  const nyttCtx = b.newContext.bind(b);
  b.newContext = async (o) => { const c = await nyttCtx(o); await c.addInitScript(() => {
    const svar = () => { const r = document.querySelector('[fs-consent-element="root"]'), k = r && r.shadowRoot && r.shadowRoot.querySelector('[fs-consent-element="deny"]');
      if (k && k.getBoundingClientRect().height > 0) { k.click(); return true; } return false; };
    const t = setInterval(() => { if (svar()) clearInterval(t); }, 100); setTimeout(() => clearInterval(t), 15000); }); return c; };
  const nyCtx = b.newContext.bind(b);
  // Webflow's core needs jQuery from d3e54v103j8qbb.cloudfront.net, which sandboxed runners often can't reach
  // ("l is not a function"). NAN_JQUERY=/path/to/jquery.min.js (3.5.1) serves it locally so interactions run.
  const JQ = process.env.NAN_JQUERY ? require("fs").readFileSync(process.env.NAN_JQUERY, "utf8") : null;
  // The living clock is the default on staging; the static-clock checks run with NAN_KLOKKE_LEVENDE=false, except on a page
  // asking for ?klokke=levende (the living checks) or ?klokke=standard (no flag, no URL switch: the default itself).
  b.newContext = async (o) => { const c = await nyCtx(o); await c.addInitScript("window.__SLUG = " + JSON.stringify(SLUG));
    await c.addInitScript("if (!/[?&]klokke=(levende|standard)/.test(location.search)) window.NAN_KLOKKE_LEVENDE = false;");
    if (JQ) await c.route(/d3e54v103j8qbb\.cloudfront\.net\/js\/jquery/, (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: JQ }));
    // NAN_LOKAL_DIST=1 with --url: the live page runs this checkout's dist/*.min.js in place of the pinned CDN copy (a fix
    // tested on staging before it is pinned; the art still comes from the pinned commit). The page pins those scripts with
    // SRI, so the page itself is served without the integrity attribute on them.
    if (urlArg && process.env.NAN_LOKAL_DIST) {
      const DIST = /cdn\.jsdelivr\.net\/gh\/legomedved\/nottanrop@[^/]+\/dist\/[a-z]+\.min\.js/;
      await c.route(DIST, (r) => { const f = path.join(ROOT, "dist", new URL(r.request().url()).pathname.split("/").pop());
        return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: "text/javascript", body: fs.readFileSync(f) }) : r.continue(); });
      await c.route((u) => u.origin === new URL(urlArg).origin, async (r) => {
        if (r.request().resourceType() !== "document") return r.continue();
        const svar = await r.fetch();
        const html = (await svar.text()).replace(/<script\b[^>]*>/g, (tag) => (DIST.test(tag) ? tag.replace(/\s(integrity|crossorigin)="[^"]*"/g, "") : tag));
        return r.fulfill({ response: svar, body: html }); });
    }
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
              let eget = null; for (let n = e; n && n !== hero; n = n.parentElement) { const papir = getComputedStyle(n).backgroundImage.match(/^radial-gradient\(.*(rgb\([^)]*\)) [\d.]+px\)$/); if (papir) { eget = NP.lysstyrke(papir[1]); break; } // the price tag: paper drawn as a gradient, for its hole
                const bc = getComputedStyle(n).backgroundColor, a = bc.match(/(?:rgba\([^)]*,|\/)\s*([\d.]+)\)$/); if (bc !== "transparent" && (!a || +a[1] >= 0.9)) { eget = NP.lysstyrke(bc); break; } }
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
    check(crop + ": overprinted plates blend as configured (a jar may have none)", r.expected >= 0 && r.blends.every(([, want, got]) => want === got), r.blends);
    if (crop === "desktop") check("desktop: hero fills the screen, taller only for its own content", r.heroH >= Math.min(r.vh, 980) - 1 && r.heroH <= Math.max(Math.min(r.vh, 980), r.innhold) + 1, [r.heroH, r.vh, r.innhold]);
    else check("mobil: the jar's name shows on the first screen", r.navn < r.vh, [r.navn, r.vh]);
    if (crop === "mobil") check("mobil: the scene is a band on top and the text starts below it", !!r.band && Math.abs(r.band[0] - Math.min(r.vh * 0.56, 500)) <= 1 && r.band[2] >= r.band[1] - 1, r.band);
    check(crop + ": text ink clear of window and jar", r.hit.length === 0, r.hit);
    check(crop + ": heroBlekk turns a night sky cream and leaves dusk alone", r.blekkTo[0] === "lys" && r.blekkTo[1] === null, r.blekkTo);
    if (r.natt) check(crop + ": on a night sky every line of hero text holds 4.5:1", r.natt.length > 0 && r.natt.every(([, k]) => k >= 4.5), r.natt.filter(([, k]) => k < 4.5));
    // a jar baked into the scene (held by Helt Nøtta) has no layer of its own: then the text must clear the whole stage
    if (crop === "mobil") check("mobil: text does not sit on the jar", r.overlap === false || (r.overlap === null && r.band && r.band[2] >= r.band[1]), r);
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
    return { helt: m(q("heltnotta")), glass: m(q("glass")),
      loose: st ? st.querySelectorAll(".nan-pu-agn, .nan-pu-mandel").length : -1, knapp: !!document.querySelector(".nan-pu-rekk"),
      heltOp: q("heltnotta") ? +getComputedStyle(q("heltnotta")).opacity : null, skyggeOp: q("skygge") ? +getComputedStyle(q("skygge")).opacity : null, layers: st ? st.querySelectorAll("[data-lag]").length : 0 };
  };
  // at rest: Helt Nøtta's own layer (where the scene has one) stands untransformed and shown, his shadow under him, nothing loose
  const atRest = (r) => r.layers > 0 && r.loose === 0 && (r.helt === null || Math.abs(r.helt[0]) < 0.5 && Math.abs(r.helt[1]) < 0.5 && Math.abs(r.helt[2] - 1) < 0.01 && r.heltOp === 1 && r.skyggeOp === 1)
    && (r.glass === null || Math.abs(r.glass[2] - 1) < 0.01);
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
    await p.waitForTimeout(600);
    const mid = await p.evaluate(restState);
    const harAapning = await p.evaluate(() => !!window.NanProduktunivers.produkter[window.__SLUG].aapning);
    if (harAapning) check("opening: something is moving at 0.6 s", mid.loose > 0 || !atRest(mid), mid);
    if (harAapning) check("opening: Helt Nøtta not yet on his feet at 0.6 s, and no hand-over button before he is", (mid.heltOp === 0 || Math.abs(mid.helt[0]) > 1) && !mid.knapp, mid);
    else check("opening: none yet, so the final frame at once", atRest(mid) && mid.loose === 0, mid);
    await p.screenshot({ path: path.join(out, "pu-aapning-0900.png") });
    await p.waitForTimeout(3400);
    r = await p.evaluate(restState);
    check("opening: plates in register by 4 s", atRest(r), r);
    check("opening: chaff gone by 4 s", r.loose === 0, r);
    if (harAapning) check("opening: Helt Nøtta stands, with the hand-over ready, by 4 s", r.heltOp === 1 && r.skyggeOp === 1 && r.knapp, r);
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
        gaveBilde: slot("gave") ? [...slot("gave").querySelectorAll(".nan-pu-grafikk--bilde img")].map((i) => i.getAttribute("src").split("/").pop()) : null,
        gaveStro: slot("gave") ? slot("gave").querySelectorAll(".nan-pu-strø").length : -1,
        // the hours on stone (the number printed in the ring) and the loose nuts on the recipe sheet
        timer: slot("prosess") ? [...slot("prosess").querySelectorAll(".nan-pu-grafikk--timer text")].map((t) => t.textContent).join("|") : null,
        stro: slot("oppskrift") ? [...slot("oppskrift").querySelectorAll(".nan-pu-strø")].map((i) => i.getAttribute("src").split("/").pop()) : null,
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
        ph: window.NAN_PH_ONLY ? [window.NAN_PH_ONLY.indexOf("mandelykke"), window.NAN_PH_ONLY.indexOf("sunntella"), window.NAN_PH_ONLY.indexOf("cashewdrom"), window.NAN_PH_ONLY.indexOf("pistasjel"), window.NAN_PH_ONLY.indexOf("cashewdrom-med-matcha"), window.NAN_PH_ONLY.indexOf("cashewdrom-med-jordbaer"), window.NAN_PH_ONLY.indexOf("kastanjetta")] : null,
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
        // a world neither ink can read on at 4.5:1 (Sunntella red #E23C2E: brown 4.4, cream 3.9) prints the band in the
        // jar's darker step instead (cfg.verdenMoerk), with cream ink
        rod: (() => { const n = document.querySelector('[data-nan-slot="prosess"]'); if (!n) return null; const f = n.style.background;
          n.style.background = "#e23c2e"; P.blekk(document, { verdenMoerk: "#b43024" }); const a = [getComputedStyle(n).backgroundColor, n.getAttribute("data-nan-blekk")];
          n.style.background = "#ff7a2a"; P.blekk(document, { verdenMoerk: "#b43024" }); const b = [getComputedStyle(n).backgroundColor, n.getAttribute("data-nan-blekk")];
          n.style.background = f; P.blekk(document, {}); return [a, b]; })(),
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
        check("gate: produkt-hero.js steps aside for the jars with a world (Mandelykke, Sunntella, Cashewdrøm, Pistasjel, matcha, jordbær), not the others", JSON.stringify(u.ph) === "[-1,-1,-1,-1,-1,-1,0]", u.ph);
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
      check("gate: produkt-hero.js steps aside for the jars with a world (Mandelykke, Sunntella, Cashewdrøm, Pistasjel, matcha, jordbær), not the others", JSON.stringify(u.ph) === "[-1,-1,-1,-1,-1,-1,0]", u.ph);
      check("rhythm: heading, text and label on every spine sheet reach 4.5:1", u.ark.every((a) => a.slice(2).every((k) => k === null || k >= 4.5)), u.ark);
      // a neighbouring sheet is either the same colour or clearly another one: no near-match that makes a hairline seam
      const rgb = (c) => (String(c).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
      const naer = u.ark.slice(1).map((a, i) => [u.ark[i][0] + ">" + a[0], Math.max(...rgb(a[1]).map((v, j) => Math.abs(v - rgb(u.ark[i][1])[j])))]).filter(([, d]) => d > 0 && d < 12);
      check("rhythm: no near-match colours between neighbouring sheets", naer.length === 0, naer);
      check("rhythm: the spine is not one long cream scroll (at least four papers)", new Set(u.ark.map((a) => a[1])).size >= 4, u.ark.map((a) => a[0] + " " + a[1]));
      if (u.soem !== null) check("rhythm: every colour change along the spine drips", u.soem.length === 0, u.soem);
      check("rhythm: the world band switches to cream ink on a dark world, brown on orange", JSON.stringify(u.moerk) === '["lys",null]', u.moerk);
      check("rhythm: a world no ink reads on (red) prints the band in the jar's darker step with cream ink; orange stays", JSON.stringify(u.rod) === '[["rgb(180, 48, 36)","lys"],["rgb(255, 122, 42)",null]]', u.rod);
    }
    if (crop === "desktop") {
      check("slots: a slot outside the jar's list is hidden (not just transparent)", r.outside, r);
      if (r.uten !== null) check("slots: a slot with an empty source (data-nan-kilde=\"\") is hidden", r.uten, r);
      check("slots: a slot with a source is shown", r.med, r);
      check("slots: listed slots without a source gate stay", r.shown, r);
      check("gift: text only, no button", r.gaveButton === 0, r.gaveButton);
      // Lego and Jakob, 6 Dec: the guest slippers (B2) instead of the two almonds; the picture rides on the heading «Ta med et glass»
      const TIMER_VENT = { mandelykke: "11|TIMER|PÅ STEIN · OM NATTEN", sunntella: "24|TIMER|PÅ STEIN", cashewdrom: "14|TIMER|PÅ STEIN" };
      const NOTT_VENT = { mandelykke: "nan-ill-mandel-160.webp", sunntella: "nan-ill-hasselnott-160.webp", cashewdrom: "nan-ill-cashew-160.webp" };
      if (TIMER_VENT[SLUG]) check("ornaments: the hours on stone are the copy's own (" + TIMER_VENT[SLUG] + ")", r.timer === TIMER_VENT[SLUG], r.timer);
      if (NOTT_VENT[SLUG]) check("ornaments: a spill of eight at the recipe card's corners, the jar's own piece first", r.stro && r.stro.length === 8 && r.stro[0] === NOTT_VENT[SLUG], r.stro);
      if (SLUG === "mandelykke") check("gift: the guest slippers by the door, no loose almonds", JSON.stringify(r.gaveBilde) === '["nan-ill-gjestetofler-480.webp"]' && r.gaveStro === 0, [r.gaveBilde, r.gaveStro]);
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
  const vinkelNaa2 = (p) => p.evaluate(() => { const v = document.querySelector(".nan-nkl_viser"); return v ? +v.dataset.vinkel : null; });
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

  // Nøtteklokka, the living clock (spec 2026-12-05-notteklokka-levende-design.md), behind its own switch (?klokke=levende).
  // Time pinned to 23:45 in Oslo (22:45 UTC, winter), on a device in Tokyo: the hand must still show Oslo time.
  const VINDU = JSON.parse(fs.readFileSync(path.join(ROOT, "src/notteklokka-vindu.json"), "utf8"));
  const levende = (u) => u + (u.indexOf("?") >= 0 ? "&" : "?") + "klokke=levende";
  const NKL_TID = new Date("2026-12-05T22:45:00Z"), NKL_VINKEL = 356.25;
  const ikkeWebflow = (e) => !/website-files\.com\/[^ ]*\/js\/|webflow\.[a-z0-9.]*\.js/.test(e.stack || "");
  // px between each of face (canvas), dot ring and pivot and the case window's centre (notteklokka-vindu.json × case box)
  const ettSentrum = (p) => p.evaluate((V) => {
    const ur = document.querySelector(".nan-nkl_ur"); if (!ur) return { lerret: null, prikker: null, nav: null, piksler: null };
    const u = ur.getBoundingClientRect(), w = [u.left + V.x * u.width, u.top + V.y * u.height];
    const av = (sel) => { const n = document.querySelector(sel); if (!n) return null; const q = n.getBoundingClientRect(); return Math.round(Math.hypot(q.left + q.width / 2 - w[0], q.top + q.height / 2 - w[1]) * 100) / 100; };
    const c = document.querySelector(".nan-nkl_lerret"), dpr = Math.min(devicePixelRatio || 1, 2);
    // the canvas is the displayed size × devicePixelRatio, capped at 2
    return { lerret: av(".nan-nkl_lerret"), prikker: av(".nan-nkl_ring"), nav: av(".nan-nkl_viser circle.nan-nkl_nav"), piksler: c ? [c.width, Math.round(c.clientWidth * dpr)] : null };
  }, VINDU);
  const iSentrum = (s) => ["lerret", "prikker", "nav"].every((k) => s[k] !== null && s[k] <= 0.5) && !!s.piksler && Math.abs(s.piksler[0] - s.piksler[1]) <= 1;
  // the canvas pixel at angle a (degrees clockwise from the top), fraction f of the radius: its RGB distance (0-255) from the
  // line between the two inks #1b1108 and #fbf7f3. 0 = on the duotone (grey); the warm ink alone is far from grey by saturation,
  // so saturation can't tell them apart
  const farge = (p, a, f) => p.evaluate(([a, f]) => {
    const c = document.querySelector(".nan-nkl_lerret"), s = c.width / 2, v = ((a - 90) * Math.PI) / 180;
    const px = c.getContext("2d").getImageData(Math.round(s + f * s * Math.cos(v)), Math.round(s + f * s * Math.sin(v)), 1, 1).data;
    const I = [27, 17, 8], P = [251, 247, 243], d = P.map((x, i) => x - I[i]), n = Math.hypot(...d), U = d.map((x) => x / n);
    const w = [0, 1, 2].map((i) => px[i] - I[i]), k = w.reduce((sum, x, i) => sum + x * U[i], 0);
    return Math.round(Math.hypot(...w.map((x, i) => x - k * U[i])) * 100) / 100;
  }, [a, f]);
  // wait (real time) until the canvas has painted the face
  const malt = async (p) => {
    for (let i = 0; i < 80; i++) {
      if (await p.evaluate(() => { const c = document.querySelector(".nan-nkl_lerret"); return !!c && !c.hidden && c.width > 2 && c.getContext("2d").getImageData(c.width >> 1, c.width >> 1, 1, 1).data[3] > 0; })) return true;
      await p.waitForTimeout(100);
    }
    return false;
  };
  const tilKlokka = (p) => p.evaluate(() => { const k = document.querySelector(".nan-nkl"); if (k) k.scrollIntoView({ block: "center" }); });
  // the jar has its Produktunivers item (so a clock); then the living clock must be there
  const harKlokke = async (p) => { const r = await p.evaluate(() => ({ egen: !!document.querySelector('[data-nan-univers="' + window.__SLUG + '"]'), nkl: !!document.querySelector(".nan-nkl") }));
    if (r.egen && !r.nkl) check("nøtteklokka: mounted behind ?klokke=levende", false, r);
    return r.egen && r.nkl; };
  // the six zones (src/notteklokka-soner.js): slug, jar name, accent, nut
  const { SONER } = await import(require("url").pathToFileURL(path.join(ROOT, "src/notteklokka-soner.js")).href);
  const rgb = (hex) => "rgb(" + [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ") + ")";
  // the old spot the light checks read after the hand moves to 12: on the hand's ray at 23:45, 0.85 of the radius, above
  // the sun's arc (at 12 the sun stands at the top, about half the radius up, where the light would read the sun, not the trail)
  const SPOR_F = 0.85;
  // the text block: its words as rendered (the label in capitals by CSS)
  const blokken = (p) => p.evaluate(() => { const b = document.querySelector(".nan-nkl > .nan-nkl_blokk"); if (!b) return null;
    const t = (s) => { const n = b.querySelector(s); return n ? n.innerText.replace(/\s+/g, " ").trim() : null; };
    return { etikett: t("p.nan-nkl_etikett"), navn: t("p.nan-nkl_glassnavn"), linje: t("p.nan-nkl_linje") }; });
  // the ring's paths and the nut, in page px, against the case box (.nan-nkl_ur)
  const ringOgNott = (p) => p.evaluate(() => {
    const k = document.querySelector(".nan-nkl"), u = k.querySelector(".nan-nkl_ur").getBoundingClientRect();
    const ps = [...k.querySelectorAll("a.nan-nkl_bue path.nan-nkl_treff")].map((n) => n.getBoundingClientRect()), n = k.querySelector(".nan-nkl_nott img");
    const r = (q) => ({ l: Math.round(q.left), t: Math.round(q.top), r: Math.round(q.right), b: Math.round(q.bottom) });
    const ring = ps.length ? { left: Math.min(...ps.map((q) => q.left)), top: Math.min(...ps.map((q) => q.top)), right: Math.max(...ps.map((q) => q.right)), bottom: Math.max(...ps.map((q) => q.bottom)) } : null;
    const b = k.querySelector(".nan-nkl_blokk");
    // the scene inside the clock's own box (the mount's content box: its container's width, not the viewport's)
    const sc = k.querySelector(".nan-nkl_scene").getBoundingClientRect(), mk = k.getBoundingClientRect(), cs = getComputedStyle(k);
    const innhold = { l: mk.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth), r: mk.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth) };
    return { ur: r(u), ring: ring && r(ring), nott: n ? r(n.getBoundingClientRect()) : null, blokk: b ? r(b.getBoundingClientRect()) : null, iw: innerWidth,
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, scene: r(sc), innhold: { l: Math.round(innhold.l), r: Math.round(innhold.r) }, sceneInne: sc.left >= innhold.l - 0.5 && sc.right <= innhold.r + 0.5,
      seksjonB: (() => { const t = k.closest('[data-nan-slot="time"]'); return t ? Math.round(t.getBoundingClientRect().bottom) : null; })(),
      navn: (() => { const g = k.querySelector("p.nan-nkl_glassnavn"), c = g && getComputedStyle(g); return c ? { farge: c.color, skygge: c.textShadow } : null; })(),
      // the page headings' colour: Webflow's per-jar colour mode (--_color-schemes---heading) where the page has one
      overskrift: (() => { const v = getComputedStyle(k).getPropertyValue("--_color-schemes---heading").trim(); if (!v) return null;
        const h = document.createElement("span"); h.style.color = "var(--_color-schemes---heading)"; k.append(h); const f = getComputedStyle(h).color; h.remove(); return f; })() };
  });
  const blokkPlass = {};
  // the hit probe for an arc (window.__buetreff, added to the contexts that probe the ring): at the arc's middle and 11 px either side along its
  // normal, does elementFromPoint land on that arc's link?
  const BUETREFF = `window.__buetreff = (a) => { const hit = a.querySelector("path.nan-nkl_treff"), L = hit.getTotalLength(), m = hit.getScreenCTM();
    const pt = (l) => { const q = hit.getPointAtLength(l); return [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]; };
    const [x, y] = pt(L / 2), [x0, y0] = pt(L / 2 - 1), [x1, y1] = pt(L / 2 + 1), d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
    return [-11, 0, 11].map((o) => { const e = document.elementFromPoint(x + o * nx, y + o * ny); return !!e && e.closest("a.nan-nkl_bue") === a; }); };`;
  // on a phone: the scene, the ring and the nut between 0 and innerWidth, no sideways scroll, and the case at least `min` px
  const iSkjerm = (x, min) => !!x && !!x.ring && !!x.nott && x.sw <= x.cw && [x.scene, x.ring, x.nott].every((q) => q.l >= 0 && q.r <= x.iw) && x.ur.r - x.ur.l >= min;
  for (const [crop, vp] of [["desktop", { width: 1440, height: 900 }], ["mobil", { width: 390, height: 844 }], ["mobil-320", { width: 320, height: 640 }]]) {
    const ctx = await b.newContext({ viewport: vp, timezoneId: "Asia/Tokyo" });
    await ctx.addInitScript(BUETREFF);
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    const notter = new Set(); p.on("request", (q) => { const m = /assets\/nan-ill-([a-z-]+)-160\.webp$/.exec(new URL(q.url()).pathname); if (m) notter.add(m[1]); });
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(400);
    const egen = await p.evaluate(() => !!document.querySelector('[data-nan-univers="' + window.__SLUG + '"]'));
    if (!egen) {
      if (crop === "desktop") check("nøtteklokka: no clock on a jar without its Produktunivers item", await p.evaluate(() => !document.querySelector(".nan-nkl")));
      await ctx.close(); continue;
    }
    const r = await p.evaluate((V) => {
      const k = document.querySelector(".nan-nkl"), ur = k && k.querySelector(".nan-nkl_ur");
      const buer = k ? [...k.querySelectorAll(":scope > .nan-nkl_scene > svg.nan-nkl_buer > a.nan-nkl_bue")] : [];
      const lin = k && k.querySelector(":scope > .nan-nkl_blokk > p.nan-nkl_linje"), la = lin && lin.querySelector("a[href]");
      const grep = k && k.querySelector(".nan-nkl_grep"), bilde = ur && ur.querySelector(":scope > .nan-nkl_bilde");
      const typ = (sel) => { const n = k && k.querySelector(sel); if (!n) return null; const c = getComputedStyle(n); return { familie: c.fontFamily, vekt: +c.fontWeight }; };
      const u = ur && ur.getBoundingClientRect();
      const nott = k ? [...k.querySelectorAll(".nan-nkl_scene > .nan-nkl_nott > img")] : [];
      return {
        statisk: !!document.querySelector(".nan-klokke"), levende: !!k,
        vinkel: k ? +k.querySelector("svg.nan-nkl_viser").dataset.vinkel : null,
        // the picture (role=img) holds face, reserve, studs, case and hand; the grip (a slider) sits beside it, so a screen reader finds it
        deler: k ? ["canvas.nan-nkl_lerret", "img.nan-nkl_reserve", "svg.nan-nkl_prikker", "img.nan-nkl_kasse", "svg.nan-nkl_viser"].map((s) => ":scope > .nan-nkl_bilde > " + s)
          .concat([":scope > .nan-nkl_grep"]).filter((s) => !ur.querySelector(s)) : null,
        rolle: bilde ? bilde.getAttribute("role") : null, urRolle: ur ? ur.getAttribute("role") : null, alt: bilde ? bilde.getAttribute("aria-label") || "" : "",
        grep: grep ? [grep.getAttribute("role"), grep.getAttribute("tabindex")] : null,
        prikker: k ? k.querySelectorAll(".nan-nkl_ring circle").length : 0,
        // the hand as an enamel almond (Lego, 14 Dec: «c - 5% smaller so it does not touch the dots, let it breathe»): one almond
        // blade in a brown-edged orange glaze with its seam and a nut counterweight, a cream bead at the pivot, never the black
        // outline; scaled to 95 % round the pivot, so the tip stays clear of the top stud
        mandel: k ? (() => { const sv = k.querySelector("svg.nan-nkl_viser"), skala = sv.querySelector(".nan-nkl_blad > g.nan-nkl_skala"),
          form = sv.querySelector("path.nan-nkl_mandel"), som = sv.querySelector("path.nan-nkl_som"), nav = sv.querySelector("circle.nan-nkl_nav");
          if (!skala || !form) return { skala: !!skala, form: !!form };
          const m = skala.transform.baseVal.consolidate().matrix, bb = form.getBBox(), tipp = m.d * bb.y + m.f;
          const topp = k.querySelector(".nan-nkl_ring circle"), studBunn = +topp.getAttribute("cy") + +topp.getAttribute("r");
          const grad = (u) => { const id = (u || "").replace(/^url\(#(.+)\)$/, "$1"); return id && k.querySelector("#" + CSS.escape(id)); }; // in this clock (the bead shares the studs' glaze)
          return { skala: +m.a.toFixed(3), fyll: !!grad(form.getAttribute("fill")), kant: form.getAttribute("stroke"), som: !!som,
            navFyll: !!grad(nav.getAttribute("fill")), navKant: nav.getAttribute("stroke"), luft: +(tipp - studBunn).toFixed(2),
            svart: [...sv.querySelectorAll("[stroke]")].some((n) => n.getAttribute("stroke").toLowerCase() === "#1b1108") }; })() : null,
        // the studs as glazed enamel (Lego, 14 Dec: «lets go with B»): an almond gradient lit from the upper left, a brown edge, a
        // soft brown shadow, sizes a little uneven as if set by hand; never the flat cream disc with an ink outline
        perler: k ? (() => { const sv = k.querySelector("svg.nan-nkl_prikker"), cs = [...k.querySelectorAll(".nan-nkl_ring circle")];
          const fyll = cs.map((c) => c.getAttribute("fill")), id = (fyll[0] || "").replace(/^url\(#(.+)\)$/, "$1"), gr = id && sv.querySelector("radialGradient#" + CSS.escape(id));
          return { ettFyll: new Set(fyll).size === 1 && !!gr, stopp: gr ? [...gr.querySelectorAll("stop")].map((s) => s.getAttribute("stop-color").toLowerCase()) : [],
            kant: [...new Set(cs.map((c) => c.getAttribute("stroke").toLowerCase()))], radier: new Set(cs.map((c) => c.getAttribute("r"))).size,
            skygge: getComputedStyle(sv).filter }; })() : null,
        // the ring: each arc an unseen link with its jar's name (no coloured stripe since 30 Dec: the light took over)
        buer: buer.map((a) => { const synlig = [...a.querySelectorAll("path")].filter((n) => { const c = getComputedStyle(n); return c.display !== "none" && c.stroke !== "rgba(0, 0, 0, 0)" && c.stroke !== "none"; });
          return { slug: a.dataset.slug, href: a.getAttribute("href"), navn: a.getAttribute("aria-label"), cur: a.getAttribute("aria-current"), striper: synlig.length }; }),
        // the alarm light: behind the case, in the zone's accent, turned to the hand, inside the page's width
        lys: (() => { const l = k && k.querySelector(":scope > .nan-nkl_scene > .nan-nkl_lys"); if (!l) return null; const q = l.getBoundingClientRect();
          // the light 12 px outside the case, where the hand points (up, at 23:45) and on the far side: [r, g, b, mean alpha]
          const prove = (y) => { const d = l.getContext("2d").getImageData(l.width / 2 - 20, y, 40, 6).data, s = [0, 0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 60) { n++; for (const c of [0, 1, 2]) s[c] += d[i + c]; } s[3] += d[i + 3]; } return [s[0] / n, s[1] / n, s[2] / n, s[3] / (d.length / 4)].map(Math.round); };
          const ut = Math.round(u.left - q.left);
          return { sone: l.dataset.sone, mot: prove(ut - 15), fra: prove(l.height - ut + 9),
            bak: !!(l.compareDocumentPosition(k.querySelector(".nan-nkl_ur")) & 4), skjult: l.getAttribute("aria-hidden"), peker: getComputedStyle(l).pointerEvents, inne: q.left >= -0.5 && q.right <= innerWidth + 0.5, ut }; })(),
        // the nut: one sprite, outside the case box
        nott: nott.map((i) => { const q = i.getBoundingClientRect(); return { src: i.getAttribute("src"), alt: i.getAttribute("alt"),
          paaKassa: q.right > u.left && q.left < u.right && q.bottom > u.top && q.top < u.bottom, w: Math.round(q.width) }; }),
        typer: k ? { etikett: typ("p.nan-nkl_etikett"), navn: typ("p.nan-nkl_glassnavn"), tid: typ(".nan-nkl_tid") } : null,
        linje: lin ? lin.textContent.replace(/\s+/g, " ").trim() : "", linjeLenke: la ? la.getAttribute("href") : null,
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        bred: [...document.querySelectorAll("body *")].filter((n) => n.getBoundingClientRect().right > innerWidth + 1).slice(0, 6).map((n) => n.tagName + "." + String(n.className.baseVal ?? n.className).split(" ")[0] + " " + Math.round(n.getBoundingClientRect().right)),
        nesteErRelatert: (() => { const t = document.querySelector('[data-nan-slot="time"]'), n = t && t.nextElementSibling; return !!n && n.matches("section.nan-relatert"); })(),
        etterHero: (() => { const h = document.querySelector(".section-produkt-hero"); let n = h.nextElementSibling; while (n && (n.hidden || n.getBoundingClientRect().height === 0)) n = n.nextElementSibling; return n ? n.getAttribute("data-nan-slot") || n.className : null; })(),
        farge: getComputedStyle(document.querySelector('[data-nan-slot="time"]')).backgroundColor,
        relatertFarge: (() => { for (let m = document.querySelector("section.nan-relatert"); m; m = m.parentElement) { const c = getComputedStyle(m).backgroundColor; if (c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c; } return null; })(),
        klasser: (() => { const t = document.querySelector('[data-nan-slot="time"]'); return t ? t.className : ""; })(),
      };
    }, VINDU);
    if (!r.levende) { check("nøtteklokka " + crop + ": mounted behind ?klokke=levende", false, r); await ctx.close(); continue; }
    const s0 = await ettSentrum(p);
    check("nøtteklokka " + crop + ": the hand at Oslo 23:45 points at 356.25° (Tokyo device)", naer(r.vinkel, NKL_VINKEL), r.vinkel);
    check("nøtteklokka " + crop + ": the alarm light behind the case, in the zone's accent (cashewdrom at 23:45), only where the hand points, inside the page",
      !!r.lys && r.lys.sone === "cashewdrom" && [0x98, 0xb8, 0xaf].every((v, i) => Math.abs(v - r.lys.mot[i]) <= 4) && r.lys.mot[3] > 100 && r.lys.fra[3] === 0
      && r.lys.bak && r.lys.skjult === "true" && r.lys.peker === "none" && r.lys.inne && r.lys.ut >= 40, r.lys);
    check("nøtteklokka " + crop + ": one centre (face, dot ring, pivot within 0.5 px of the window centre; canvas = size × DPR)", iSentrum(s0), s0);
    if (crop === "desktop") {
      check("nøtteklokka: behind its switch the living clock replaces the static one", r.levende && !r.statisk, r);
      check("nøtteklokka: the parts (face canvas, reserve face, studs, case, hand, grip) in the case", JSON.stringify(r.deler) === "[]" && r.rolle === "img" && r.urRolle === null && JSON.stringify(r.grep) === '["slider","0"]', [r.deler, r.rolle, r.urRolle, r.grep]);
      check("nøtteklokka: 24 studs", r.prikker === 24, r.prikker);
      check("nøtteklokka hand: the enamel almond (seam, nut counterweight, brown edge, cream bead pivot) at 95 %, its tip clear of the studs",
        !!r.mandel && r.mandel.skala === 0.95 && r.mandel.fyll && r.mandel.kant === "#5a3a1c" && r.mandel.som && r.mandel.navFyll && r.mandel.navKant === "#5a3a1c"
          && !r.mandel.svart && r.mandel.luft >= 1.5, r.mandel);
      check("nøtteklokka studs: glazed enamel (almond gradient from the upper left, brown edge, soft brown shadow, hand-set sizes)",
        !!r.perler && r.perler.ettFyll && JSON.stringify(r.perler.stopp) === '["#fbf7f3","#f5e0c6","#c49a6c"]' && JSON.stringify(r.perler.kant) === '["#5a3a1c"]'
          && r.perler.radier > 2 && /rgba\(90, 58, 28/.test(r.perler.skygge) && !/rgb\(27, 17, 8\)/.test(r.perler.skygge), r.perler);
      check("nøtteklokka: alt text names the light the hand is in", /^En keramikk-kjøkkenklokke med Oslofjorden i alle døgnets lys; viseren står på natt\.$/.test(r.alt), r.alt);
      // the ring (spec 2d): six arcs, clockwise from midnight, each a link to its jar in its accent
      const ventet = SONER.map((s) => ({ slug: s.slug, href: "/produkt/" + s.slug, navn: s.navn, cur: s.slug === SLUG ? "page" : null, striper: 0 }));
      check("nøtteklokka ring: six arcs link to /produkt/<slug>, named, no visible stripes, own arc aria-current", JSON.stringify(r.buer) === JSON.stringify(ventet), [r.buer, ventet]);
      // each arc: a hit stroke ≥ 24 px wide, found 11 px either side of the arc's middle; Tab reaches it; focus shows its name
      await tilKlokka(p); await p.waitForTimeout(100);
      await p.focus(".nan-nkl_grep"); await p.keyboard.press("Tab");
      const forsteTab = await p.evaluate(() => { const a = document.activeElement; return a && a.matches("a.nan-nkl_bue") ? a.dataset.slug : (a && a.className && String(a.className.baseVal ?? a.className)); });
      const buerA11y = [];
      for (const s of r.buer.length === 6 ? SONER : []) {
        const sel = 'a.nan-nkl_bue[data-slug="' + s.slug + '"]';
        await p.focus(sel);
        buerA11y.push(await p.evaluate((sel) => {
          const a = document.querySelector(sel), hit = a.querySelector("path.nan-nkl_treff"), treff = window.__buetreff(a);
          const t = document.querySelector(".nan-nkl_tips"), vist = !!t && !t.hidden && getComputedStyle(t).display !== "none";
          return { slug: a.dataset.slug, bredde: parseFloat(getComputedStyle(hit).strokeWidth), treff, fokus: document.activeElement === a, tips: vist ? t.textContent : null,
            // the focus ring: an ink stroke round the arc (not orange)
            ring: (() => { const f = a.querySelector("path.nan-nkl_fokus"), c = f && getComputedStyle(f); return !!c && c.display !== "none" && c.stroke === "rgb(27, 17, 8)" && parseFloat(c.strokeWidth) >= 3; })() };
        }, sel));
      }
      await p.evaluate(() => document.activeElement && document.activeElement.blur());
      const tipsEtter = await p.evaluate(() => { const t = document.querySelector(".nan-nkl_tips"); return !!t && !t.hidden && getComputedStyle(t).display !== "none"; });
      check("nøtteklokka ring: each arc's hit area ≥ 24 px and its tooltip shows the jar's name on focus",
        forsteTab === SONER[0].slug && buerA11y.length === 6 && buerA11y.every((x, i) => x.bredde >= 24 && x.treff.every(Boolean) && x.fokus && x.ring && x.tips === SONER[i].navn) && !tipsEtter, [forsteTab, buerA11y, tipsEtter]);
      // the six nut sprites are fetched at mount, so the first swap pops in a loaded picture (no swap has happened yet)
      const nottInn = SONER.map((z) => z.nott).filter((n) => !notter.has(n));
      check("nøtteklokka nut: all six sprites requested at mount, before the first swap", nottInn.length === 0 && r.nott.length === 1 && /cashew/.test(r.nott[0].src), [nottInn, [...notter]]);
      // the nut (spec 2b): one, the zone's sprite, outside the case
      check("nøtteklokka nut: one nut, the zone's sprite (cashew at 23:45), outside the case box",
        r.nott.length === 1 && /(^|\/)assets\/nan-ill-cashew-160\.webp$/.test(r.nott[0].src) && r.nott[0].alt === "" && !r.nott[0].paaKassa && r.nott[0].w >= 24, r.nott);
      // the text block (spec 2c): the label, the jar, the line
      const b0 = await blokken(p);
      check("nøtteklokka block: label «NATT · 22.30–03.30» (rendered), name Cashewdrøm, line starts «Klokka er 23:45 ved Oslofjorden.»",
        !!b0 && b0.etikett === "NATT · 22.30–03.30" && b0.navn === "Cashewdrøm" && b0.linje.startsWith("Klokka er 23:45 ved Oslofjorden. "), b0);
      check("nøtteklokka type: label in Dmmono ≤ 500, name in Recoleta",
        !!r.typer.etikett && /Dmmono|DM Mono/.test(r.typer.etikett.familie) && !/Space Mono/i.test(r.typer.etikett.familie) && r.typer.etikett.vekt <= 500
        && !!r.typer.navn && /Recoleta/.test(r.typer.navn.familie) && !!r.typer.tid && /Dmmono|DM Mono/.test(r.typer.tid.familie) && !/Space Mono/i.test(r.typer.tid.familie), r.typer);
      check("nøtteklokka: the line starts «Klokka er 23:45 ved Oslofjorden.» and never links to this page",
        r.linje.startsWith("Klokka er 23:45 ved Oslofjorden. ") && /^\/produkt\/[a-z-]+$/.test(r.linjeLenke || "") && r.linjeLenke !== "/produkt/" + SLUG, [r.linje, r.linjeLenke]);
      check("nøtteklokka place: the spine goes hero → felt", r.etterHero === "felt", r.etterHero);
      check("nøtteklokka place: never a section-produkt class, never nan-drips, still a nan-pu-seksjon", !/section-produkt|(^|\s)nan-drips(\s|$)/.test(r.klasser) && /(^|\s)nan-pu-seksjon(\s|$)/.test(r.klasser), r.klasser);
      if (!urlArg) {
        check("nøtteklokka place: the clock sits directly above the related cards", r.nesteErRelatert === true, r.nesteErRelatert);
        check("nøtteklokka place: same colour as the cards, no seam between", r.farge === r.relatertFarge, [r.farge, r.relatertFarge]);
      }
      // the light (Task 3, rulings R1/R6): colour on the hand, grey elsewhere, a trail that lingers and then goes
      await tilKlokka(p);
      check("nøtteklokka: the canvas paints the face", await malt(p));
      const a = await farge(p, NKL_VINKEL, 0.5), bort = [await farge(p, NKL_VINKEL + 120, 0.5), await farge(p, NKL_VINKEL - 120, 0.5)];
      check("nøtteklokka light: in colour on the hand at half the radius (> 30)", a > 30, a);
      check("nøtteklokka light: grey 120° from the hand (< 3)", Math.max(...bort) < 3, bort);
      await p.screenshot({ path: path.join(out, "nkl-" + crop + ".png") });
      const for0 = await blokken(p);
      await p.evaluate(() => document.querySelector(".nan-nkl").__nanKlokke.settTime(12));
      const holdt = await p.evaluate(() => ({ t: document.querySelector(".nan-nkl").__nanKlokke.tilstand(), v: +document.querySelector(".nan-nkl_viser").dataset.vinkel,
        naa: [...document.querySelectorAll(".nan-nkl_lys")].map((l) => l.dataset.sone), nott: [...document.querySelectorAll(".nan-nkl_nott img:not(.is-ut)")].map((i) => i.getAttribute("src")) }));
      const midtI = await blokken(p);
      check("nøtteklokka: settTime(12) holds the hand at 12 and the marks follow (the light, the nut)", holdt.t.modus === "holdt" && holdt.t.time === 12 && naer(holdt.v, 180)
        && JSON.stringify(holdt.naa) === '["cashewdrom-med-jordbaer"]' && holdt.nott.length === 1 && /nan-ill-jordbaer-160\.webp$/.test(holdt.nott[0]), holdt);
      await p.clock.fastForward(300);
      const spor = await farge(p, NKL_VINKEL, SPOR_F);
      check("nøtteklokka light: 300 ms after the move the old spot still has colour (> 10)", spor > 10, spor);
      await p.screenshot({ path: path.join(out, "nkl-spor-300ms.png") });
      await p.clock.fastForward(2000);
      const borte = await farge(p, NKL_VINKEL, SPOR_F);
      check("nøtteklokka light: 2 s later the old spot is grey (< 3)", borte < 3, borte);
      // let go: the block is parked at the held hour, then the hand goes home to the real time
      await p.evaluate(() => document.querySelector(".nan-nkl").__nanKlokke.slipp());
      const parkert = await blokken(p);
      check("nøtteklokka block: settTime(12) mid-drag leaves the block as it was; slipp() parks it at «Klokka 12 ved Oslofjorden.» and MIDT PÅ DAGEN",
        !!for0 && JSON.stringify(midtI) === JSON.stringify(for0) && !!parkert && parkert.linje.startsWith("Klokka 12 ved Oslofjorden. ") && parkert.etikett === "MIDT PÅ DAGEN · 10.30–14.30"
        && parkert.navn === "Cashewdrøm Jordbær", [for0, midtI, parkert]);
      check("nøtteklokka light: parked in a new zone, the beam sweeps", await p.evaluate(() => document.querySelector(".nan-nkl_lys").dataset.sveip === "1"));
      // the note card (Lego, 15 Dec: «mock looks great, keep it such»): taped, tilted, the zone's accent as its ink;
      // a new park swaps the card in
      const kort = await p.evaluate(() => { const b = document.querySelector(".nan-nkl_blokk"), c = getComputedStyle(b), g = getComputedStyle(b.querySelector(".nan-nkl_glassnavn"));
        return { a: b.style.getPropertyValue("--nk-a").trim(), d: b.style.getPropertyValue("--nk-d").trim(), rot: c.rotate, ny: b.classList.contains("is-ny"),
          tape: getComputedStyle(b, "::after").content, brudd: [g.overflowWrap, g.wordBreak] }; });
      check("nøtteklokka card: the jordbær zone's accent as the card's ink, tilted, taped, swapped in on park, the name never broken mid-word",
        kort.a.toLowerCase() === "#e2506e" && /^#[0-9a-f]{6}$/i.test(kort.d) && kort.d.toLowerCase() !== kort.a.toLowerCase() && /deg/.test(kort.rot) && kort.rot !== "0deg"
        && kort.tape !== "none" && kort.ny && kort.brudd[0] === "normal" && kort.brudd[1] === "normal", kort);
      await p.clock.fastForward(2600);
      const hjem = await p.evaluate(() => document.querySelector(".nan-nkl").__nanKlokke.tilstand().modus);
      await p.clock.fastForward(1300);
      const hvile = await p.evaluate(() => document.querySelector(".nan-nkl").__nanKlokke.tilstand());
      const hjemme = await blokken(p);
      check("nøtteklokka: slipp() → home after 2.5 s, at rest at the real time by 3.9 s (the block parked at now again)", hjem === "hjem" && hvile.modus === "hvile" && naer(await vinkelNaa2(p), NKL_VINKEL)
        && !!hjemme && hjemme.linje.startsWith("Klokka er 23:45 ved Oslofjorden. ") && hjemme.etikett === "NATT · 22.30–03.30", [hjem, hvile, await vinkelNaa2(p), hjemme]);
      // a minute later the hand moves a quarter degree
      await p.clock.fastForward(60000);
      check("nøtteklokka: ticks once a minute", naer(await vinkelNaa2(p), NKL_VINKEL + 0.25), await vinkelNaa2(p));
      // the window resized mid-use: still one centre, the canvas re-sized, the ring rebuilt round the case
      for (const bredde of [1100, 1280]) {
        await p.setViewportSize({ width: bredde, height: 900 });
        await p.waitForTimeout(300);
        const m = await ringOgNott(p);
        check("nøtteklokka: the ring follows the case after a resize to " + bredde + " px (10 px outside each side, ± 1)", !!m.ring && [m.ur.l - m.ring.l, m.ring.r - m.ur.r, m.ur.t - m.ring.t, m.ring.b - m.ur.b].every((d) => Math.abs(d - 10) <= 1), m);
        if (bredde === 1100) { const s1 = await ettSentrum(p); check("nøtteklokka: one centre after a resize 1440 → 1100", iSentrum(s1), s1); }
      }
      await p.setViewportSize(vp);
      await p.waitForTimeout(300);
      // a swap across an edge and back, four times within 50 ms (timed by the page's performance.now(), which the installed
      // clock runs at real speed): once settled, one nut (the last zone's)
      const sw = await p.evaluate(() => { const A = document.querySelector(".nan-nkl").__nanKlokke, t0 = performance.now();
        [3, 4, 3, 4].forEach((h) => A.settTime(h)); return { ms: Math.round((performance.now() - t0) * 10) / 10, imgs: document.querySelectorAll(".nan-nkl_nott img").length, ut: document.querySelectorAll(".nan-nkl_nott img.is-ut").length }; });
      await p.clock.fastForward(400); await p.waitForTimeout(400);
      const swEtter = await p.evaluate(() => [...document.querySelectorAll(".nan-nkl_nott img")].map((i) => i.getAttribute("src") + (i.className ? " ." + i.className : "")));
      check("nøtteklokka nut swap leaves one nut", sw.ms < 50 && sw.ut <= 1 && sw.imgs <= 2 && swEtter.length === 1 && /nan-ill-matcha-160\.webp$/.test(swEtter[0]), [sw, swEtter]);
      await p.evaluate(() => document.querySelector(".nan-nkl").__nanKlokke.slipp());
      await p.clock.fastForward(2600); await p.clock.fastForward(1400);
      await tilKlokka(p); await p.waitForTimeout(200);
      blokkPlass.desktop = await ringOgNott(p);
      check("nøtteklokka: no page errors", feil.length === 0, feil);
    } else {
      check("nøtteklokka " + crop + ": no sideways scroll", r.sw <= r.iw, [r.sw, r.iw, r.bred]);
      check("nøtteklokka " + crop + ": no page errors", feil.length === 0, feil);
      await tilKlokka(p);
      await malt(p);
      await p.waitForTimeout(200);
      blokkPlass[crop] = await ringOgNott(p);
      check("nøtteklokka " + crop + ": the ring and the nut sit outside the case, on screen", !!blokkPlass[crop].ring && !!blokkPlass[crop].nott
        && blokkPlass[crop].ring.l >= 0 && blokkPlass[crop].ring.r <= blokkPlass[crop].iw && blokkPlass[crop].nott.l >= 0 && blokkPlass[crop].nott.r <= blokkPlass[crop].iw
        && blokkPlass[crop].ring.l < blokkPlass[crop].ur.l && blokkPlass[crop].ring.r > blokkPlass[crop].ur.r, blokkPlass[crop]);
      await p.screenshot({ path: path.join(out, "nkl-" + crop + ".png") });
    }
    await ctx.close();
  }

  // phones (Review Focus 4): at 320 and 390 nothing scrolls sideways, the ring and the nut stay on screen, the block under
  // the clock; the scene may bleed into its parent's padding but never past the viewport, and the clock keeps its size
  if (blokkPlass.mobil || blokkPlass["mobil-320"]) {
    const ok = (x) => !!x && x.sw <= x.iw && !!x.ring && !!x.nott && x.ring.l >= 0 && x.ring.r <= x.iw && x.nott.l >= 0 && x.nott.r <= x.iw
      && !!x.blokk && x.blokk.t >= Math.max(x.ring.b, x.nott.b);
    check("nøtteklokka 320/390: no sideways scroll, ring and nut inside the viewport, block under the clock", ok(blokkPlass.mobil) && ok(blokkPlass["mobil-320"]), [blokkPlass.mobil, blokkPlass["mobil-320"]]);
    check("nøtteklokka 320/390: the scene, ring and nut inside the viewport, no sideways scroll, the case ≥ 270 px at 390 and ≥ 200 px at 320",
      iSkjerm(blokkPlass.mobil, 270) && iSkjerm(blokkPlass["mobil-320"], 200), [blokkPlass.mobil, blokkPlass["mobil-320"]].map((x) => x && { scene: x.scene, ur: x.ur, sw: x.sw, cw: x.cw, iw: x.iw }));
  }

  // desktop: the block beside the clock, right of the ring; phone: under it (spec 2c, §3 Layout)
  if (blokkPlass.desktop || blokkPlass.mobil) {
    const d = blokkPlass.desktop, m = blokkPlass.mobil, m3 = blokkPlass["mobil-320"];
    const under = (x) => !x || (!!x.blokk && !!x.ring && x.blokk.t >= Math.max(x.ring.b, x.nott ? x.nott.b : 0) && x.blokk.l < x.ur.r);
    check("nøtteklokka block: desktop beside the clock (block left ≥ ring right), phone under it",
      !!d && !!d.blokk && !!d.ring && d.blokk.l >= d.ring.r && d.blokk.t < d.ur.b && d.blokk.b > d.ur.t && under(m) && under(m3), blokkPlass);
  }
  // the jar name in the block wears the page headings' brown, without their print shadow (Lego, 14 Dec: «yes»)
  if (blokkPlass.desktop || blokkPlass.mobil) {
    const navn = [blokkPlass.desktop, blokkPlass.mobil].filter(Boolean).map((x) => x.navn);
    const ventet = (x) => x.overskrift || "rgb(90, 58, 28)";
    check("nøtteklokka block: the jar name wears the page headings' colour (brown #5a3a1c without a colour mode), no text shadow",
      [blokkPlass.desktop, blokkPlass.mobil].filter(Boolean).every((x) => !!x.navn && x.navn.farge === ventet(x) && x.navn.skygge === "none"), navn.map((n, i) => [n, ventet([blokkPlass.desktop, blokkPlass.mobil].filter(Boolean)[i])]));
  }
  // desktop: the clock section ends 40–100 px below the ring (was 184 px: the scene's 64 px plus the section's 120 px), so the
  // clock and the cards under it read as one run (Lego, 14 Dec: «yes»)
  if (blokkPlass.desktop && blokkPlass.desktop.seksjonB !== null) {
    const d = blokkPlass.desktop, luft = d.seksjonB - d.ring.b;
    check("nøtteklokka desktop: the clock section ends 40–100 px below the ring", luft >= 40 && luft <= 100, { luft, ring: d.ring, seksjonB: d.seksjonB });
  }

  // reduced motion: the colour does not linger
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo", reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(300);
    if (await harKlokke(p)) {
      await tilKlokka(p); await malt(p);
      const for_ = await farge(p, NKL_VINKEL, SPOR_F);
      await p.evaluate(() => document.querySelector(".nan-nkl").__nanKlokke.settTime(12));
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
      const etter = await farge(p, NKL_VINKEL, SPOR_F);
      check("nøtteklokka light, reduced motion: the old spot is grey on the next frame (< 3)", for_ > 30 && etter < 3, [for_, etter]);
      const stille = await p.evaluate(() => { const k = document.querySelector(".nan-nkl"); k.__nanKlokke.slipp(); const l = k.querySelector(".nan-nkl_lys"); return [l.dataset.sone, l.dataset.sveip === "1"]; });
      check("nøtteklokka light, reduced motion: the light changes jar without sweeping", JSON.stringify(stille) === '["cashewdrom-med-jordbaer",false]', stille);
    }
    await ctx.close();
  }

  // Webflow's normalize CSS sets svg:not(:root) { overflow: hidden } (0,1,1): the clock's SVGs that draw outside their box
  // (the ring round the case, the studs' plate, the hand's stroke) must keep overflow visible against it
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo" });
    // the rule goes into <head> as soon as it exists, before the page's scripts (and the mount) run
    await ctx.addInitScript(() => { const st = document.createElement("style"); st.textContent = "svg:not(:root){overflow:hidden}a{text-decoration:none}";
      new MutationObserver((l, o) => { if (document.head) { document.head.prepend(st); o.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
    await ctx.addInitScript(BUETREFF);
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(400);
    if (await harKlokke(p)) {
      await tilKlokka(p); await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        const ov = (sel) => { const n = document.querySelector(sel); return n ? getComputedStyle(n).overflow : null; };
        return { regel: [...document.querySelectorAll("style")].some((s) => s.textContent === "svg:not(:root){overflow:hidden}a{text-decoration:none}"),
          lenke: (() => { const a = document.querySelector(".nan-nkl_linjelenke:not([hidden])"); return a ? getComputedStyle(a).textDecorationLine : null; })(),
          navnModus: (() => { const g = document.querySelector("p.nan-nkl_glassnavn"); if (!g) return null; const r = document.documentElement.style;
            r.setProperty("--_color-schemes---heading", "#663010"); const f = getComputedStyle(g).color; r.removeProperty("--_color-schemes---heading"); return f; })(),
          overflow: { buer: ov("svg.nan-nkl_buer"), prikker: ov("svg.nan-nkl_prikker"), viser: ov("svg.nan-nkl_viser") },
          treff: [...document.querySelectorAll("a.nan-nkl_bue")].map((a) => [a.dataset.slug, window.__buetreff(a)]) };
      });
      check("nøtteklokka ring: survives Webflow's svg overflow rule (arcs drawn and clickable)",
        r.regel && Object.values(r.overflow).every((v) => v === "visible") && r.treff.length === 6 && r.treff.every(([, t]) => t.every(Boolean)) && feil.length === 0, [r, feil]);
      // Webflow's site CSS takes the underline off links (a { text-decoration: none }); the line's jar link is the text's own
      // colour, so the underline is what marks it as a link (WCAG 1.4.1), and it must survive that rule
      check("nøtteklokka block: the line's jar link stays underlined against Webflow's a { text-decoration: none }", r.lenke === "underline", r.lenke);
      check("nøtteklokka block: the jar name follows the jar's heading colour mode (--_color-schemes---heading #663010 → rgb(102, 48, 16))", r.navnModus === "rgb(102, 48, 16)", r.navnModus);
    }
    await ctx.close();
  }

  // a canvas that can't read its picture (served cross-origin without CORS): the static colour face, with a working clock
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo" });
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    // the face's CORS request fails, its plain retry loads (and taints the canvas). On the page's own origin (local) the
    // face is sent on to the same server under another origin (127.0.0.1), which sends no access-control header. From
    // another origin already (staging: the CDN, which allows every origin) the CORS request (it carries Origin) is failed
    // here: route.fulfill would add an access-control header of its own. To the page both are an error on the picture.
    await ctx.route(/klokke\/nan-ill-notteklokka-skive-960\.webp/, (rt) => { const u = new URL(rt.request().url());
      if (u.origin === new URL(rt.request().frame().url()).origin) return rt.fulfill({ status: 302, headers: { location: "http://127.0.0.1:" + u.port + u.pathname } });
      if (u.hostname !== "127.0.0.1" && rt.request().headers().origin) return rt.abort("accessdenied");
      return rt.continue(); });
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(300);
    if (await harKlokke(p)) {
      await tilKlokka(p); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => { const k = document.querySelector(".nan-nkl"), res = k.querySelector("img.nan-nkl_reserve"), c = k.querySelector("canvas.nan-nkl_lerret"), cs = getComputedStyle(res);
        const m = new DOMMatrixReadOnly(cs.transform === "none" ? undefined : cs.transform);
        return { reserve: !res.hidden && cs.display !== "none" && cs.visibility !== "hidden" && +cs.opacity === 1 && res.naturalWidth > 0, snudd: Math.round(m.a) === -1 && Math.round(m.d) === -1,
          lerret: c.hidden || getComputedStyle(c).display === "none", vinkel: +k.querySelector("svg.nan-nkl_viser").dataset.vinkel, prikker: k.querySelectorAll(".nan-nkl_ring circle").length,
          links: k.querySelectorAll("a.nan-nkl_bue[href]").length, linje: k.querySelector(".nan-nkl_linje").textContent }; });
      check("nøtteklokka, tainted canvas: the colour face shows instead, hand, dots, names and line work, no page error",
        r.reserve && r.lerret && naer(r.vinkel, NKL_VINKEL) && r.prikker === 24 && r.links === 6 && r.linje.startsWith("Klokka er 23:45 ved Oslofjorden.") && feil.length === 0, [r, feil]);
      await p.screenshot({ path: path.join(out, "nkl-reserve.png") });
    }
    await ctx.close();
  }

  // the face fails to load: no blank disc, no broken picture, no error; hand, dots, names and line still work
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo" });
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    await ctx.route("**/nan-ill-notteklokka-skive-960.webp", (rt) => rt.abort());
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(300);
    if (await harKlokke(p)) {
      await tilKlokka(p); await p.waitForTimeout(1500);
      const les = () => p.evaluate(() => { const k = document.querySelector(".nan-nkl"), res = k.querySelector("img.nan-nkl_reserve"), c = k.querySelector("canvas.nan-nkl_lerret");
        const nott = [...k.querySelectorAll(".nan-nkl_nott img")], u = k.querySelector(".nan-nkl_ur").getBoundingClientRect();
        return { reserveSkjult: res.hidden || getComputedStyle(res).display === "none", himmel: /gradient/.test(getComputedStyle(c).backgroundImage) && !c.hidden,
          vinkel: +k.querySelector("svg.nan-nkl_viser").dataset.vinkel, prikker: k.querySelectorAll(".nan-nkl_ring circle").length,
          links: k.querySelectorAll("a.nan-nkl_bue[href]").length, baner: [...k.querySelectorAll("a.nan-nkl_bue path.nan-nkl_treff")].filter((s) => (s.getAttribute("d") || "").length > 10).length,
          naa: [...k.querySelectorAll(".nan-nkl_lys")].map((l) => l.dataset.sone),
          nott: nott.map((i) => { const q = i.getBoundingClientRect(); return { src: (i.getAttribute("src") || "").split("/").pop(), ok: i.complete && i.naturalWidth > 0, ute: q.bottom <= u.top || q.top >= u.bottom || q.right <= u.left || q.left >= u.right }; }),
          etikett: k.querySelector(".nan-nkl_etikett").innerText, linje: k.querySelector(".nan-nkl_linje").textContent }; });
      const r = await les();
      // the hand still turns and the block still parks
      await p.evaluate(() => { const A = document.querySelector(".nan-nkl").__nanKlokke; A.settTime(12); A.slipp(); });
      await p.waitForTimeout(300);
      const r2 = await les();
      check("nøtteklokka fallback: face blocked (route aborts the skive) → reserve ring, arcs, nut and block still work, no page errors",
        r.reserveSkjult && r.himmel && naer(r.vinkel, NKL_VINKEL) && r.prikker === 24 && r.links === 6 && r.baner === 6 && JSON.stringify(r.naa) === '["cashewdrom"]'
        && r.nott.length === 1 && r.nott[0].src === "nan-ill-cashew-160.webp" && r.nott[0].ok && r.nott[0].ute
        && r.etikett === "NATT · 22.30–03.30" && r.linje.startsWith("Klokka er 23:45 ved Oslofjorden.")
        && JSON.stringify(r2.naa) === '["cashewdrom-med-jordbaer"]' && r2.nott.length >= 1 && r2.nott[r2.nott.length - 1].src === "nan-ill-jordbaer-160.webp" && r2.linje.startsWith("Klokka 12 ved Oslofjorden.")
        && feil.length === 0, [r, r2, feil]);
      await p.screenshot({ path: path.join(out, "nkl-uten-skive.png") });
    }
    await ctx.close();
  }

  // the living mount throws: the static clock shows, the hero and ornaments still build, the page has no error
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo" });
    // the living clock asks for the wide-screen query while mounting; nothing else on the page does
    await ctx.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => { if (/min-width:\s*1100px/.test(q)) throw new Error("test: the living clock fails to mount"); return mm(q); }; });
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ egen: !!document.querySelector('[data-nan-univers="' + window.__SLUG + '"]'), nkl: !!document.querySelector(".nan-nkl"), statisk: !!document.querySelector('[data-nan-timer].nan-klokke .nan-klokke_ur'),
      hero: !!document.querySelector(".section-produkt-hero.nan-pu .nan-pu-stage"), pynt: document.querySelectorAll(".nan-pu-grafikk").length }));
    // a jar without its Produktunivers item has no clock at all; then the throw must change nothing
    if (r.egen) check("nøtteklokka: a mount that throws falls back to the static clock, the hero still builds, no page error", !r.nkl && r.statisk && r.hero && (SLUG !== "mandelykke" || r.pynt > 0) && feil.length === 0, [r, feil]);
    else check("nøtteklokka: a jar without a clock is untouched by a failing mount (no clock, no page error)", !r.nkl && !r.statisk && feil.length === 0, [r, feil]);
    await ctx.close();
  }

  // a real laptop window (the browser's chrome takes its share of the screen): the six names and the case fit the height
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo" });
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(300);
    if (await harKlokke(p)) {
      for (const [w, h] of [[1440, 780], [1536, 730], [1280, 650], [1440, 900]]) {
        await p.setViewportSize({ width: w, height: h });
        await p.waitForTimeout(400);
        await tilKlokka(p); await p.waitForTimeout(100);
        // the ring's arcs, the nut and the text block, round the case
        const m = await p.evaluate(() => { const u = document.querySelector(".nan-nkl_ur").getBoundingClientRect(), b = (document.querySelector(".nan-nkl_blokk") || document.querySelector(".nan-nkl_linje")).getBoundingClientRect();
          const as = [...document.querySelectorAll("a.nan-nkl_bue path.nan-nkl_treff, .nan-nkl_nott img")].map((a) => a.getBoundingClientRect()).concat([b]);
          const topp = Math.min(u.top, ...as.map((q) => q.top)), bunn = Math.max(u.bottom, ...as.map((q) => q.bottom));
          return { hoyde: Math.round(bunn - topp), vh: innerHeight, blokkPaaKassa: b.right > u.left && b.left < u.right && b.bottom > u.top && b.top < u.bottom,
            ute: as.filter((q) => q.left < 8 || q.right > innerWidth - 8).length }; });
        check("nøtteklokka: fits a laptop window at " + w + "×" + h + " (ring + nut + case + the block no taller than the viewport, the block off the case, nothing off the sides)", m.hoyde <= m.vh && !m.blokkPaaKassa && m.ute === 0, m);
      }
      check("nøtteklokka: fits a laptop window, no page errors", feil.length === 0, feil);
    }
    await ctx.close();
  }

  // Turning the hand (Task 5; spec 2.5): pointer, touch and keys on the grip; it snaps to the dots, ticks, and swings home.
  // Clock pinned at 22:45Z (23:45 in Oslo). fastForward only (runFor stalls on the animation timers).
  const api = (p, f, arg) => p.evaluate(f, arg);
  const tilst = (p) => api(p, () => document.querySelector(".nan-nkl").__nanKlokke.tilstand());
  // the point at angle a (degrees clockwise from the top), fraction f of the face's radius, from the measured window centre (the pivot)
  const punkt = (p, a, f) => api(p, ([V, a, f]) => { const u = document.querySelector(".nan-nkl_ur").getBoundingClientRect(), R = V.r * 1.04 * u.width, v = (a * Math.PI) / 180;
    return [u.left + V.x * u.width + f * R * Math.sin(v), u.top + V.y * u.height - f * R * Math.cos(v)]; }, [VINDU, a, f]);
  // the middle of the grip (turned with the hand, so the middle of the hand)
  const grepMidt = (p) => api(p, () => { const q = document.querySelector(".nan-nkl_grep").getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  // the hand's angle for the page's clock now, in Oslo (winter: UTC + 1)
  const ekteVinkel = (p) => api(p, () => { const d = new Date(), m = ((d.getUTCHours() + 1) % 24) * 60 + d.getUTCMinutes(); return (m / 1440) * 360; });
  // press the grip with the mouse and drag it to angle a (held, not let go)
  const dra = async (p, a) => { const [x0, y0] = await grepMidt(p); await p.mouse.move(x0, y0); await p.mouse.down();
    const [x, y] = await punkt(p, a, 0.6); await p.mouse.move(x, y, { steps: 12 }); };
  const ff = (p, ms) => p.clock.fastForward(ms);
  const grepen = (p) => api(p, () => { const k = document.querySelector(".nan-nkl"), g = k.querySelector(".nan-nkl_grep");
    return { t: k.__nanKlokke.tilstand(), v: +k.querySelector(".nan-nkl_viser").dataset.vinkel, now: g.getAttribute("aria-valuenow"), tekst: g.getAttribute("aria-valuetext"),
      min: g.getAttribute("aria-valuemin"), max: g.getAttribute("aria-valuemax"), linje: k.querySelector(".nan-nkl_linje").textContent.replace(/\s+/g, " ").trim(),
      naa: [...k.querySelectorAll(".nan-nkl_lys")].map((l) => l.dataset.sone) }; });
  const teller = (p) => api(p, () => { const t = document.querySelector(".nan-nkl").__nanKlokke.tellere; return t ? { rammer: t.rammer, tegn: t.tegn } : null; });
  const vibrer = () => { window.__vib = []; Object.defineProperty(Navigator.prototype, "vibrate", { configurable: true, writable: true, value: function (x) { window.__vib.push(x); return true; } }); };
  for (const [crop, vp] of [["desktop", { width: 1440, height: 900 }], ["mobil", { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport: vp, timezoneId: "Asia/Tokyo" });
    await ctx.addInitScript(vibrer);
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(400);
    if (!(await harKlokke(p))) { await ctx.close(); continue; }
    await tilKlokka(p); await malt(p);
    const N = "nøtteklokka " + crop + ": ";
    const g0 = await api(p, () => { const g = document.querySelector(".nan-nkl_grep"), cs = getComputedStyle(g); return { w: g.offsetWidth, h: g.offsetHeight, cur: cs.cursor }; });
    check(N + "the grip is at least 44 × 44 px along the hand, with a grab cursor", g0.w >= 44 && g0.h >= 44 && g0.cur === "grab", g0);

    // drag snaps to a dot (ruling R3: 120° → 08, Sunntella's morning)
    await dra(p, 120);
    const d = await grepen(p);
    check(N + "drag snaps to a dot (120° → held at 08: slider 8 «08:00, morgen, Sunntella», the light Sunntella's, the block still «Klokka er 23:45» while held)",
      d.t.modus === "holdt" && d.t.time === 8 && naer(d.v, 120) && d.now === "8" && d.min === "0" && d.max === "23" && d.tekst === "08:00, morgen, Sunntella"
      && d.linje.startsWith("Klokka er 23:45 ved Oslofjorden.") && JSON.stringify(d.naa) === '["sunntella"]', d);
    const holdtKursor = await api(p, () => { const g = document.querySelector(".nan-nkl_grep"); return { cur: getComputedStyle(g).cursor, fokus: document.activeElement === g, ring: g.matches(":focus-visible") }; });
    check(N + "a held grip shows the grabbing cursor and has focus (the keys work next), with no keyboard focus ring", holdtKursor.cur === "grabbing" && holdtKursor.fokus && !holdtKursor.ring, holdtKursor);
    if (crop === "mobil") await p.screenshot({ path: path.join(out, "nkl-dra-08-mobil.png") });

    // swings home: 2.5 s after letting go, the short way round over 1.2 s; letting go parks the block at the held hour
    await p.mouse.up();
    const opp = await grepen(p);
    check(N + "pointerup parks the block at «Klokka 08 ved Oslofjorden.»", opp.linje.startsWith("Klokka 08 ved Oslofjorden. "), opp.linje);
    await ff(p, 2600);
    const hjem = (await tilst(p)).modus;
    await ff(p, 600);
    const midt = await vinkelNaa2(p);
    if (crop === "desktop") await p.screenshot({ path: path.join(out, "nkl-hjem-desktop.png") });
    await ff(p, 700);
    const etter = await tilst(p), ekte = await ekteVinkel(p), vEtter = await vinkelNaa2(p);
    // from 120° home to ~356° the short way runs back through 0°: mid-swing the hand is between them, below 120° or above 356°
    check(N + "swings home (2.6 s: going home, the short way round; 3.9 s: at rest at the real time)",
      hjem === "hjem" && midt !== null && (midt < 119 || midt > ekte + 0.01) && etter.modus === "hvile" && naer(vEtter, ekte), [hjem, midt, etter, vEtter, ekte]);

    // the slider keeps quiet during the swing home: its value stays at the held hour until the hand lands, then one update
    await dra(p, 120);
    await p.mouse.up();
    await ff(p, 2400);
    await api(p, () => { const g = document.querySelector(".nan-nkl_grep"); window.__muter = []; window.__mo = new MutationObserver((l) => l.forEach((m) => window.__muter.push(m.attributeName)));
      window.__mo.observe(g, { attributes: true, attributeFilter: ["aria-valuenow", "aria-valuetext"] }); });
    for (let i = 0; i < 40; i++) await ff(p, 50);
    const stille = await api(p, () => { window.__mo.disconnect(); const g = document.querySelector(".nan-nkl_grep"); return { muter: window.__muter, now: g.getAttribute("aria-valuenow"), tekst: g.getAttribute("aria-valuetext") }; });
    const hvileM = (await tilst(p)).modus;
    check(N + "the slider does not chatter: at most 2 attribute changes during the swing home, landing on the real time", hvileM === "hvile" && stille.muter.length <= 2 && stille.now === "23" && /^23:4\d, natt, Cashewdrøm$/.test(stille.tekst), [hvileM, stille]);

    // keyboard: arrows ±1 h (wrapping), PageUp +6 h, Home back to now; a key holds the hand and restarts the rest timer; no tick
    const vib0 = await api(p, () => window.__vib.length);
    await p.focus(".nan-nkl_grep");
    const kb0 = (await grepen(p)).linje;
    await p.keyboard.press("ArrowRight"); await ff(p, 200);
    const kb1 = (await grepen(p)).linje;
    await p.keyboard.press("ArrowRight"); await ff(p, 200);
    const k1 = await grepen(p);
    await ff(p, 60);
    const kb3 = (await grepen(p)).linje;
    if (crop === "desktop") check("nøtteklokka block: arrow keys change it only 250 ms after the last key",
      /^Klokka er 23:4\d ved Oslofjorden\. /.test(kb0) && kb1 === kb0 && k1.linje === kb0 && kb3.startsWith("Klokka 01 ved Oslofjorden. "), [kb0, kb1, k1.linje, kb3]);
    check(N + "keyboard: from 23:45 two ArrowRight → held at 01 (slider 1 «01:00, natt, Cashewdrøm»)", k1.t.modus === "holdt" && k1.t.time === 1 && k1.now === "1" && k1.tekst === "01:00, natt, Cashewdrøm", k1);
    await ff(p, 2000); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowDown"); await ff(p, 2000);
    const k2 = await tilst(p);
    check(N + "keyboard: ArrowLeft/Down step back and wrap 0 → 23, and each key restarts the 2.5 s rest", k2.modus === "holdt" && k2.time === 23, k2);
    await ff(p, 600);
    const k3 = (await tilst(p)).modus;
    await p.keyboard.press("PageUp");
    const k4 = await tilst(p);
    await p.keyboard.press("Home");
    const k5 = await grepen(p), ekte5 = await ekteVinkel(p);
    check(N + "keyboard: 2.5 s after the last key it goes home; PageUp is +6 h; Home is now at once (no swing)",
      k3 === "hjem" && k4.modus === "holdt" && k4.time === 5 && k5.t.modus === "hvile" && naer(k5.v, ekte5) && /^23:4\d, natt, Cashewdrøm$/.test(k5.tekst) && k5.now === "23", [k3, k4, k5]);
    const vibTaster = await api(p, (n) => window.__vib.slice(n), vib0);
    check(N + "keyboard: no vibrate tick on keys", vibTaster.length === 0, vibTaster);
    await p.evaluate(() => document.activeElement && document.activeElement.blur());

    // a drag that ends badly comes home: pointercancel, window blur, or a lost capture count as letting go (Review Focus 1)
    for (const [hva, slutt] of [
      ["pointercancel", () => document.querySelector(".nan-nkl_grep").dispatchEvent(new PointerEvent("pointercancel", { pointerId: window.__pid, bubbles: true }))],
      ["window blur", () => window.dispatchEvent(new Event("blur"))],
      ["lostpointercapture", () => { const g = document.querySelector(".nan-nkl_grep"); if (window.__pid !== null && g.hasPointerCapture(window.__pid)) g.releasePointerCapture(window.__pid); }],
    ]) {
      await api(p, () => { window.__pid = null; document.querySelector(".nan-nkl_grep").addEventListener("pointerdown", (e) => { window.__pid = e.pointerId; }, { once: true }); });
      await dra(p, 120);
      const for_ = await tilst(p);
      await api(p, slutt);
      // a released capture is processed at the next pointer event (lostpointercapture comes then): nudge, within the same dot
      const [nx, ny] = await punkt(p, 121, 0.6); await p.mouse.move(nx, ny);
      await ff(p, 2600); await ff(p, 1400);
      const c = await tilst(p), v = await vinkelNaa2(p), ek = await ekteVinkel(p);
      check(N + "a drag that ends badly comes home (" + hva + ", then 4 s: at rest at the real time)", for_.modus === "holdt" && for_.time === 8 && c.modus === "hvile" && naer(v, ek), [for_, c, v, ek]);
      await p.mouse.up();
      await ff(p, 2600); await ff(p, 1400);
    }

    // the minute ticks under a held hand: the hand stays; let go, it comes home to the new minute (Review Focus 2)
    await dra(p, 105);
    const m1 = await vinkelNaa2(p), ek0 = await ekteVinkel(p);
    await ff(p, 60000);
    const m2 = await vinkelNaa2(p);
    await p.mouse.up();
    await ff(p, 2600); await ff(p, 1400);
    const m3 = await vinkelNaa2(p), ek1 = await ekteVinkel(p);
    check(N + "the minute ticks under a held hand (held at 07 = 105° through a minute; let go: the new real time)", naer(m1, 105) && naer(m2, 105) && ek1 > ek0 && naer(m3, ek1), [m1, m2, m3, ek0, ek1]);

    // vibrate tick: one 6-10 ms tick per dot crossed while dragging (00 → 03: three)
    const v0 = await api(p, () => window.__vib.length);
    await dra(p, 45);
    const vib = await api(p, (n) => window.__vib.slice(n), v0);
    await p.mouse.up();
    check(N + "vibrate tick: a drag across 3 dots gives 3 ticks of 6-10 ms", vib.length === 3 && vib.every((x) => typeof x === "number" && x >= 6 && x <= 10), vib);
    await ff(p, 2600); await ff(p, 1400);

    if (crop === "desktop") {
      // a key, then a drag within 100 ms: the key's 250 ms settle must not write the block while the hand is held
      const kd0 = (await grepen(p)).linje;
      await p.focus(".nan-nkl_grep");
      await p.keyboard.press("ArrowRight");
      await ff(p, 50);
      await dra(p, 120);
      await ff(p, 300);
      const kd1 = await grepen(p);
      check("nøtteklokka block: a key then a drag within 100 ms: the settle never writes the block mid-drag",
        /^Klokka er 23:4\d ved Oslofjorden\. /.test(kd0) && kd1.t.modus === "holdt" && kd1.t.time === 8 && kd1.linje === kd0, [kd0, kd1.t, kd1.linje]);
      await p.mouse.up();
      await ff(p, 2600); await ff(p, 1400);
      await p.evaluate(() => document.activeElement && document.activeElement.blur());

      // ruling R8: the slider sits beside the picture (children of role=img are hidden from screen readers)
      const a = await api(p, () => { const g = document.querySelector(".nan-nkl_grep"); return { iBilde: !!g.closest("[role=img]"), bilder: document.querySelectorAll(".nan-nkl [role=img]").length }; });
      const snap = await p.locator(".nan-nkl").ariaSnapshot();
      check("nøtteklokka: the slider is not inside the picture (no [role=img] around the grip; the accessibility tree has the slider and the picture)",
        !a.iBilde && a.bilder === 1 && /slider "Viseren"/.test(snap) && /img "En keramikk-kjøkkenklokke/.test(snap), [a, snap.split("\n").slice(0, 6)]);

      // drawing pauses in a hidden tab and off screen (Task 4 review): no rAF frames, no tegn
      const t0 = await teller(p);
      await skjul(p, true);
      const t1 = await teller(p);
      await api(p, () => document.querySelector(".nan-nkl").__nanKlokke.settTime(12));
      await ff(p, 1000); await p.waitForTimeout(200);
      const t2 = await teller(p);
      await skjul(p, false);
      await ff(p, 100); await p.waitForTimeout(100);
      const t3 = await teller(p);
      check("nøtteklokka: a hidden tab draws nothing (no frames, no tegn); shown again, it draws", !!t0 && t2.rammer === t1.rammer && t2.tegn === t1.tegn && t3.tegn > t2.tegn, [t0, t1, t2, t3]);
      await api(p, () => document.querySelector(".nan-nkl").__nanKlokke.slipp());
      await ff(p, 2600); await ff(p, 1400);
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.waitForTimeout(400);
      const av = await api(p, () => Math.round(document.querySelector(".nan-nkl_ur").getBoundingClientRect().top - innerHeight));
      const t4 = await teller(p);
      await api(p, () => document.querySelector(".nan-nkl").__nanKlokke.settTime(6));
      await ff(p, 1000); await p.waitForTimeout(200);
      const t5 = await teller(p);
      await tilKlokka(p); await p.waitForTimeout(400);
      const t6 = await teller(p);
      check("nøtteklokka: off screen it draws nothing (no frames, no tegn); back on screen, it draws", av > 200 && !!t4 && t5.rammer === t4.rammer && t5.tegn === t4.tegn && t6.tegn > t5.tegn, [av, t4, t5, t6]);
      await api(p, () => document.querySelector(".nan-nkl").__nanKlokke.slipp());
      await ff(p, 2600); await ff(p, 1400);

      // stopped: a late picture load or error, the minute timer, a frame or a shown tab do nothing (Task 4 review)
      const s0 = await api(p, () => { const k = document.querySelector(".nan-nkl"), A = k.__nanKlokke, res = k.querySelector(".nan-nkl_reserve");
        A.stopp();
        const T = A.tellere || {}, f = { rammer: T.rammer, tegn: T.tegn, linje: k.querySelector(".nan-nkl_linje").textContent, v: k.querySelector(".nan-nkl_viser").dataset.vinkel };
        res.dispatchEvent(new Event("load")); res.dispatchEvent(new Event("error"));
        document.dispatchEvent(new Event("visibilitychange"));
        return Object.assign(f, { cors: res.hasAttribute("crossorigin") }); });
      await ff(p, 70000); await p.waitForTimeout(200);
      const s1 = await api(p, () => { const k = document.querySelector(".nan-nkl"), T = k.__nanKlokke.tellere || {};
        return { rammer: T.rammer, tegn: T.tegn, linje: k.querySelector(".nan-nkl_linje").textContent, v: k.querySelector(".nan-nkl_viser").dataset.vinkel }; });
      check("nøtteklokka: after stopp() late loads, errors, timers, frames and tab changes do nothing",
        s0.cors && s0.rammer !== undefined && s1.rammer === s0.rammer && s1.tegn === s0.tegn && s1.linje === s0.linje && s1.v === s0.v, [s0, s1]);
    }
    check(N + "turning the hand: no page errors", feil.length === 0, feil);
    await ctx.close();
  }

  // The cards arrive while the hand is held (staging, 6 Dec 2026: produktside.js puts them after the facts, so right above
  // the waiting clock, about a second after the reader reaches it). Getting the clock above them must not take its
  // section out of the page: that drops the grip's pointer capture (the drag lets go) and its keyboard focus.
  // Second case (staging, evening of 6 Dec): «Mens Hasselhoff venter» (venter.js, another session's) waits at the end of
  // the page and steps in right behind the cards when they come, so for a moment it stands between the cards and the clock.
  for (const venter of [false, true]) if (!urlArg) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo" });
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => { if (ikkeWebflow(e)) feil.push(e.message); });
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)) + "&utenrelatert=1", { waitUntil: "load" });
    await p.waitForTimeout(400);
    if (await harKlokke(p)) {
      // like venter.js: wait at the end of the page; when the cards come it steps in right behind them, once
      if (venter) await api(p, () => { const v = document.createElement("section"); v.className = "nan-venter"; v.innerHTML = "<h2>Mens Hasselhoff venter</h2>";
        document.querySelector(".page_wrapper").appendChild(v); });
      await tilKlokka(p); await malt(p);
      await api(p, () => { window.__ut = 0; const t = document.querySelector('[data-nan-slot="time"]');
        new MutationObserver((ms) => ms.forEach((m) => m.removedNodes.forEach((n) => { if (n === t) window.__ut++; }))).observe(t.parentNode, { childList: true }); });
      await dra(p, 60);
      const for_ = await tilst(p);
      await api(p, (venter) => { const rel = document.createElement("section"); rel.className = "nan-relatert"; rel.style.background = "#f5e0c6"; rel.innerHTML = "<h2>Passer godt med</h2>";
        document.querySelector(".section-produkt-fakta").after(rel);
        // on staging venter.js steps in behind the cards before the clock's own watcher runs (its observer is older)
        if (venter) rel.after(document.querySelector(".nan-venter")); }, venter);
      await p.waitForTimeout(100);
      const [x, y] = await punkt(p, 120, 0.6); await p.mouse.move(x, y, { steps: 6 });
      const r = await api(p, () => { const t = document.querySelector('[data-nan-slot="time"]'), g = document.querySelector(".nan-nkl_grep");
        return { t: document.querySelector(".nan-nkl").__nanKlokke.tilstand(), holdt: g.classList.contains("is-holdt"), fokus: document.activeElement === g, ut: window.__ut,
          over: !!t.nextElementSibling && t.nextElementSibling.matches("section.nan-relatert"), etterFakta: !!t.previousElementSibling && t.previousElementSibling.matches(".section-produkt-fakta"),
          farge: getComputedStyle(t).backgroundColor, venterEtter: (() => { const v = document.querySelector(".nan-venter"); return v ? !!v.previousElementSibling && v.previousElementSibling.matches(".nan-relatert") : null; })() }; });
      await p.mouse.up();
      check("nøtteklokka: the cards arrive mid-drag" + (venter ? " with «Mens Hasselhoff venter» stepping in behind them (it stays right behind the cards)" : "") + " → the clock ends right above them in their paper, and the drag and focus hold (held 04 → 08)",
        for_.modus === "holdt" && for_.time === 4 && r.t.modus === "holdt" && r.t.time === 8 && r.holdt && r.fokus && r.ut === 0 && r.over && r.etterFakta && r.farge === "rgb(245, 224, 198)" && r.venterEtter !== false && feil.length === 0, [for_, r, feil]);
    }
    await ctx.close();
  }

  // reduced motion jumps home: 2.4 s after letting go the hand is still where it was left, at 2.6 s it is home, nothing between
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo", reducedMotion: "reduce" });
    await ctx.addInitScript(vibrer);
    const p = await ctx.newPage();
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(300);
    if (await harKlokke(p)) {
      await tilKlokka(p); await malt(p);
      // the nut under reduced motion: watched while the hand is dragged 23:45 → 08 (across the natt/morgentåke and
      // morgentåke/morgen edges): it never rolls, and swaps at once (no tip-out, no pop-in)
      await api(p, () => { const n = document.querySelector(".nan-nkl_nott"); window.__rull = [n.style.transform]; window.__klasser = [];
        window.__nmo = new MutationObserver((l) => l.forEach((m) => { if (m.target === n && m.attributeName === "style") window.__rull.push(n.style.transform);
          if (m.target.tagName === "IMG" && m.target.className) window.__klasser.push(m.target.className);
          m.addedNodes.forEach((a) => { if (a.className) window.__klasser.push(a.className); }); }));
        window.__nmo.observe(n, { attributes: true, attributeFilter: ["style", "class"], childList: true, subtree: true }); });
      await dra(p, 120);
      const rn = await api(p, () => { window.__nmo.disconnect(); return { rull: [...new Set(window.__rull.map((t) => (/rotate\(([^)]*)\)/.exec(t) || [])[1]))], klasser: window.__klasser,
        imgs: [...document.querySelectorAll(".nan-nkl_nott img")].map((i) => i.getAttribute("src").split("/").pop() + (i.className ? " ." + i.className : "")), flytt: new Set(window.__rull).size }; });
      check("nøtteklokka nut, reduced motion: no roll while dragging across a zone edge, an instant swap (no is-ut/is-inn)",
        JSON.stringify(rn.rull) === '["0rad"]' && rn.flytt > 2 && rn.klasser.length === 0 && JSON.stringify(rn.imgs) === '["nan-ill-hasselnott-160.webp"]', rn);
      await p.mouse.up();
      await ff(p, 2400);
      const a1 = await vinkelNaa2(p);
      await ff(p, 200);
      const a2 = await vinkelNaa2(p), t = await tilst(p), ek = await ekteVinkel(p);
      check("nøtteklokka, reduced motion: jumps home (120° at 2.4 s, the real time at 2.6 s, no swing)", naer(a1, 120) && naer(a2, ek) && t.modus === "hvile", [a1, a2, t, ek]);
    }
    await ctx.close();
  }

  // the page still scrolls past: a thumb swiping on the face scrolls the page; only the grip holds the thumb
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Asia/Tokyo", hasTouch: true });
    const p = await ctx.newPage();
    await p.clock.install({ time: NKL_TID });
    await p.goto(levende(page(SLUG)), { waitUntil: "load" });
    await p.waitForTimeout(300);
    if (await harKlokke(p)) {
      await tilKlokka(p); await malt(p); await p.waitForTimeout(200);
      const cdp = await ctx.newCDPSession(p);
      const touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y]) => ({ x: Math.round(x), y: Math.round(y) })) });
      const ta = await api(p, () => ({ grep: getComputedStyle(document.querySelector(".nan-nkl_grep")).touchAction,
        flate: [".nan-nkl_ur", ".nan-nkl_bilde", ".nan-nkl_lerret"].map((s) => document.querySelector(s) && getComputedStyle(document.querySelector(s)).touchAction) }));
      check("nøtteklokka mobil: touch-action none on the grip only (the face keeps the page's)", ta.grep === "none" && ta.flate.every((x) => x && x !== "none"), ta);
      const y0 = await p.evaluate(() => scrollY);
      const [x, y] = await punkt(p, NKL_VINKEL + 108, 0.6);
      await touch("touchStart", [[x, y]]);
      for (let i = 1; i <= 10; i++) { await touch("touchMove", [[x, y - 30 * i]]); await p.waitForTimeout(16); }
      await touch("touchEnd", []);
      await p.waitForTimeout(600);
      const y1 = await p.evaluate(() => scrollY), t1 = await tilst(p);
      check("nøtteklokka mobil: the page still scrolls past (a swipe on the face, 30 % round from the hand, scrolls > 100 px and leaves the hand)", y1 - y0 > 100 && t1.modus === "hvile", [y0, y1, t1]);
      // a thumb on the grip turns the hand and doesn't scroll the page
      await tilKlokka(p); await p.waitForTimeout(300);
      const y2 = await p.evaluate(() => scrollY), [gx, gy] = await grepMidt(p), [tx, ty] = await punkt(p, 120, 0.6);
      await touch("touchStart", [[gx, gy]]);
      for (let i = 1; i <= 10; i++) { await touch("touchMove", [[gx + ((tx - gx) * i) / 10, gy + ((ty - gy) * i) / 10]]); await p.waitForTimeout(16); }
      const t2 = await tilst(p);
      await touch("touchEnd", []);
      await p.waitForTimeout(300);
      const y3 = await p.evaluate(() => scrollY);
      check("nøtteklokka mobil: a thumb on the grip turns the hand (held at 08) and the page stays put", t2.modus === "holdt" && t2.time === 8 && Math.abs(y3 - y2) < 2, [t2, y2, y3]);
    }
    await ctx.close();
  }

  // embedded anywhere (spec 2.8): <div data-nan-klokke> + dist/notteklokka.min.js mounts one clock on an aktiv host, with no
  // aria-current anywhere (no "this page"); on a host the gate doesn't allow, nothing
  if (!urlArg) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Tokyo" });
    const p = await ctx.newPage();
    const feil = []; p.on("pageerror", (e) => feil.push(e.message));
    const harDist = fs.existsSync(path.join(ROOT, "dist/notteklokka.min.js"));
    await p.goto("http://localhost:" + srv.address().port + "/prototype/notteklokka-embed.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const e1 = await p.evaluate(() => ({ klokker: document.querySelectorAll(".nan-nkl").length, cur: document.querySelectorAll("[aria-current]").length, egen: document.querySelectorAll(".is-egen").length,
      lenker: document.querySelectorAll("a.nan-nkl_bue[href]").length, linje: (document.querySelector(".nan-nkl_linje") || {}).textContent || "" }));
    check("nøtteklokka embed: on an aktiv host one clock mounts, no aria-current anywhere, no page errors (dist/notteklokka.min.js built)",
      harDist && e1.klokker === 1 && e1.cur === 0 && e1.egen === 0 && e1.lenker === 6 && /^Klokka er \d\d:\d\d ved Oslofjorden\./.test(e1.linje) && feil.length === 0, [harDist, e1, feil]);
    // the same embed on a phone, in its 16 px-padded body: the scene may bleed into the padding, never past the viewport
    for (const w of [320, 390]) {
      await p.setViewportSize({ width: w, height: 700 });
      await p.waitForTimeout(300);
      const m = await ringOgNott(p);
      check("nøtteklokka " + w + " embed in a 16 px-padded parent: the scene, ring and nut inside the viewport, no sideways scroll, the case ≥ " + (w === 390 ? 270 : 200) + " px",
        iSkjerm(m, w === 390 ? 270 : 200), m);
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    // the same page and bundle served from a live domain
    await ctx.route(/^https:\/\/www\.nottanrop\.no\//, (rt) => { const f = path.join(ROOT, new URL(rt.request().url()).pathname);
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: "" });
      return rt.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) }); });
    await p.goto("https://www.nottanrop.no/prototype/notteklokka-embed.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const e2 = await p.evaluate(() => ({ lastet: !!window.NanNotteklokka, klokker: document.querySelectorAll(".nan-nkl").length, barn: document.querySelector("[data-nan-klokke]").childElementCount }));
    check("nøtteklokka embed: on a live host (not aktiv) the bundle loads and mounts nothing", e2.lastet && e2.klokker === 0 && e2.barn === 0, e2);
    await ctx.close();
  }

  // the switch: with no flag the living clock is the default; with NAN_KLOKKE_LEVENDE=false the static one shows
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const les = () => p.evaluate(() => ({ egen: !!document.querySelector('[data-nan-univers="' + window.__SLUG + '"]'), statisk: !!document.querySelector(".nan-klokke"), levende: !!document.querySelector(".nan-nkl") }));
    await p.goto(page(SLUG) + (urlArg ? "?" : "&") + "klokke=standard", { waitUntil: "load" });
    await p.waitForTimeout(300);
    let r = await les();
    if (r.egen) check("nøtteklokka gate: with no flag the living clock shows (.nan-nkl) and the static one doesn't", r.levende && !r.statisk, r);
    await p.goto(page(SLUG), { waitUntil: "load" });
    await p.waitForTimeout(300);
    r = await les();
    if (r.egen) check("nøtteklokka gate: with NAN_KLOKKE_LEVENDE=false, .nan-klokke shows and .nan-nkl doesn't", r.statisk && !r.levende, r);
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
