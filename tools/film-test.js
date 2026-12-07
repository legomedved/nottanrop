/* Checks for the Nøtteverden film (src/notteverdenfilm.js) on the local prototype page.
   Run: node tools/film-test.js <out-dir> [--url <live page>]
   Exits 1 if any check fails. Screenshots go to <out-dir>. */
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const out = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : ".";
const urlArg = process.argv.indexOf("--url") > 0 ? process.argv[process.argv.indexOf("--url") + 1] : null;
fs.mkdirSync(out, { recursive: true });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".webm": "video/webm", ".mp4": "video/mp4" };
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

const DESKTOP = { width: 1440, height: 900 }, MOBIL = { width: 390, height: 844 };

(async () => {
  const srv = await serve();
  const base = urlArg || "http://localhost:" + srv.address().port + "/prototype/notteverden.html";
  const url = (q) => base + (q ? (base.includes("?") ? "&" : "?") + q : "");
  const b = await chromium.launch();
  const errs = [];
  async function side(opts = {}) {
    const ctx = await b.newContext({ viewport: opts.vp || DESKTOP, reducedMotion: opts.reduce ? "reduce" : "no-preference" });
    if (opts.init) await ctx.addInitScript(opts.init);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push({ m: (opts.navn || "?") + ": " + e.message, webflow: /website-files\.com\/[^/]+\/js\//.test(String(e.stack).split("\n")[1] || "") }));
    if (opts.route) await p.route(opts.route, (r) => r.abort());
    return { ctx, p };
  }
  const overlay = (p) => p.evaluate(() => { const o = document.getElementById("nvf"); if (!o) return null; const r = o.getBoundingClientRect(); return { covers: r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight, opacity: +getComputedStyle(o).opacity }; });
  const venter = (p) => p.evaluate(() => document.documentElement.classList.contains("nvf-venter"));

  // ---- Task 1: guard, cover, overlay, skip ----
  {
    const { ctx, p } = await side({ navn: "first" });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(300);
    const o = await overlay(p);
    check("first visit: overlay mounted at 300 ms and covers the screen", !!o && o.covers, o);
    await p.screenshot({ path: path.join(out, "film-0300.png") });
    const k = await p.evaluate(() => { const k = document.querySelector("#nvf .nvf-hopp"); if (!k) return null; return { h: k.getBoundingClientRect().height, t: k.textContent.trim() }; });
    check("skip button: ≥44 px tall, text \"Hopp over\"", !!k && k.h >= 44 && k.t === "Hopp over", k);
    const sr = await p.evaluate(() => ({ scene: document.querySelector("#nvf .nvf-scene").getAttribute("aria-hidden"), knappSkjult: !!document.querySelector("#nvf .nvf-hopp").closest("[aria-hidden=true]") }));
    check("scene hidden from screen readers; skip button is not", sr.scene === "true" && !sr.knappSkjult, sr);
    await p.keyboard.press("Tab");
    const fokus = await p.evaluate(() => document.activeElement && document.activeElement.className);
    check("first Tab focuses the skip button", fokus === "nvf-hopp", fokus);
    await p.keyboard.press("Enter");
    await p.waitForTimeout(700);
    check("Enter on skip: overlay gone within 700 ms", (await overlay(p)) === null);
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.waitForTimeout(300);
    check("reload in same session after a skip: no overlay", (await overlay(p)) === null);
    check("reload in same session: page not hidden", !(await venter(p)));
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "reload-mid" });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(500);
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.waitForTimeout(300);
    check("reload mid-film (no skip): no overlay", (await overlay(p)) === null);
    await ctx.close();
  }
  for (const [navn, gjor] of [["Escape", (p) => p.keyboard.press("Escape")], ["wheel", (p) => p.mouse.wheel(0, 300)]]) {
    const { ctx, p } = await side({ navn });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(400);
    await gjor(p);
    await p.waitForTimeout(700);
    check(navn + " skips", (await overlay(p)) === null);
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "reduce", reduce: true });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(100);
    check("reduced motion: no overlay, page not hidden after 100 ms", (await overlay(p)) === null && !(await venter(p)));
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "film0" });
    await p.goto(url("film=0"), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(300);
    check("?film=0: no overlay", (await overlay(p)) === null && !(await venter(p)));
    await ctx.close();
  }
  if (!urlArg) {
    const { ctx, p } = await side({ navn: "uten-hero" });
    await p.goto(url("uten-hero"), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(600);
    check("no .nh-nv on the page: no overlay", (await overlay(p)) === null);
    await p.waitForTimeout(3000);
    check("no .nh-nv on the page: page not hidden by 3600 ms", !(await venter(p)));
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "blokkert", route: /notteverdenfilm\.min\.js/ });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(300);
    const tidlig = await venter(p);
    await p.waitForTimeout(3300);
    check("film script blocked: page hidden at first, shown again by 3600 ms", tidlig && !(await venter(p)), tidlig);
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "storage", init: () => { Object.defineProperty(window, "sessionStorage", { get() { throw new Error("blocked"); } }); } });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(300);
    check("sessionStorage blocked: no overlay, page not hidden", (await overlay(p)) === null && !(await venter(p)));
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "savedata", init: () => { Object.defineProperty(navigator, "connection", { get() { return { saveData: true, effectiveType: "4g" }; } }); } });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(300);
    check("data saver: no overlay", (await overlay(p)) === null);
    await ctx.close();
  }

  // ---- Task 2: shot engine, hand-off, route reveal ----
  // the drawn rect of the hero picture, worked out here independently of the film's own sluttRamme
  const tegnet = (p) => p.evaluate(() => {
    const img = document.querySelector(".nh-nv__img"), b = img.getBoundingClientRect(), cs = getComputedStyle(img);
    const nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw) return { left: b.left, top: b.top, width: b.width, height: b.height };
    const s = cs.objectFit === "contain" ? Math.min(b.width / nw, b.height / nh) : Math.max(b.width / nw, b.height / nh);
    const w = nw * s, h = nh * s, [px, py] = cs.objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    return { left: b.left + (b.width - w) * px, top: b.top + (b.height - h) * py, width: w, height: h };
  });
  const sistRamme = (p) => p.waitForFunction(() => {
    const o = document.getElementById("nvf");
    if (!o || o.style.opacity !== "0") return false;
    const rekt = (n) => { if (!n) return null; const r = n.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
    const r = rekt(o.querySelector('.nvf-skudd[data-skudd="himmel"] .nvf-plate'));
    r.helt = rekt(o.querySelector('.nvf-skudd[data-skudd="himmel"] [data-lag="heltnotta"]'));
    r.beboer = rekt(document.querySelector(".nh-nv svg image.nvf-heltnotta"));
    return r;
  }, null, { timeout: 15000, polling: "raf" }).then((h) => h.jsonValue());
  const ruter = (p) => p.evaluate(() => {
    const hero = document.querySelector(".nh-nv");
    const opasitet = [...hero.querySelectorAll(".route, .route-ink, .tag, .mover")].map((n) => +(+getComputedStyle(n).opacity).toFixed(2));
    return { skjult: hero.classList.contains("nvf-ruter-skjult"), masker: hero.querySelectorAll("mask[id^=nvf-m], [mask]").length, opasitet };
  });
  // the routes as the page shows them without the film: what the hand-off must end on
  let fasitRuter;
  { const { ctx, p } = await side({ navn: "fasit" }); await p.goto(url("film=0"), { waitUntil: "load" }); fasitRuter = (await ruter(p)).opasitet.join(); await ctx.close(); }
  const somUten = (r) => !r.skjult && r.masker === 0 && r.opasitet.join() === fasitRuter;
  const beboere = (p) => p.evaluate(() => document.querySelectorAll(".nh-nv .nh-nv__art svg image.nvf-heltnotta").length);
  const nesten = (a, b) => ["left", "top", "width", "height"].every((k) => Math.abs(a[k] - b[k]) <= 1);

  for (const [navn, vp] of [["desktop", DESKTOP], ["mobil", MOBIL]]) {
    const { ctx, p } = await side({ navn: "film-" + navn, vp });
    await p.addInitScript(() => {
      window.__skudd = [];
      new MutationObserver(() => {
        const o = document.getElementById("nvf");
        if (!o || !o.dataset.start || !o.dataset.skudd) return;
        const sist = window.__skudd[window.__skudd.length - 1];
        if (!sist || sist.id !== o.dataset.skudd) window.__skudd.push({ id: o.dataset.skudd, t: (performance.now() - +o.dataset.start) / 1000 });
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-skudd", "data-start"] });
      new MutationObserver(() => {
        const o = document.getElementById("nvf");
        if (o && o.dataset.start) window.__start = +o.dataset.start;
        if (!o && window.__start && !window.__varighet) window.__varighet = (performance.now() - window.__start) / 1000;
      }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-start"] });
      // every frame: some fully opaque, unclipped shot covers the whole screen (no paper, no box edges)
      window.__hull = [];
      const dekket = () => {
        const o = document.getElementById("nvf");
        if (o && o.dataset.start && o.style.opacity !== "0") {
          const ok = [...o.querySelectorAll(".nvf-skudd")].some((n) => {
            const cs = getComputedStyle(n), r = n.getBoundingClientRect();
            return +cs.opacity >= 0.99 && (cs.clipPath === "none" || !cs.clipPath) && r.left <= 0.5 && r.top <= 0.5 && r.right >= innerWidth - 0.5 && r.bottom >= innerHeight - 0.5;
          });
          if (!ok && window.__hull.length < 5) window.__hull.push({ t: +((performance.now() - +o.dataset.start) / 1000).toFixed(2), skudd: o.dataset.skudd });
        }
        if (!window.__varighet) requestAnimationFrame(dekket);
      };
      requestAnimationFrame(dekket);
      window.__storst = 0;
      const maal = () => { document.querySelectorAll("#nvf img").forEach((i) => { if (i.naturalWidth) window.__storst = Math.max(window.__storst, i.getBoundingClientRect().width / i.naturalWidth); }); requestAnimationFrame(maal); };
      requestAnimationFrame(maal);
    });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(5000);
    if (navn === "desktop") check("routes hidden during the film", (await ruter(p)).skjult);
    await p.screenshot({ path: path.join(out, "film-5000-" + navn + ".png") });
    const ramme = await sistRamme(p);
    const fasit = await tegnet(p);
    check(navn + ": last frame is the hero picture exactly where the page draws it (±1 px)", nesten(ramme, fasit), { ramme, fasit });
    check(navn + ": the film's Helt Nøtta lands exactly on the resident Helt Nøtta (±2 px)", !!ramme.helt && !!ramme.beboer && ["left", "top", "width", "height"].every((k) => Math.abs(ramme.helt[k] - ramme.beboer[k]) <= 2), { helt: ramme.helt, beboer: ramme.beboer });
    await p.waitForFunction(() => !document.getElementById("nvf"), null, { timeout: 5000 });
    const t = await p.evaluate(() => ({ skudd: window.__skudd }));
    const forventet = { bie: 0, brod: 2.5, kjokken: 4.3, heltnotta: 6.5, himmel: 8.5 };
    const ids = t.skudd.map((x) => x.id);
    check(navn + ": shots in order bie, brod, kjokken, heltnotta, himmel", ids.join() === "bie,brod,kjokken,heltnotta,himmel", ids);
    check(navn + ": each shot starts on its cue (±0.4 s)", t.skudd.every((x) => Math.abs(x.t - forventet[x.id]) <= 0.4), t.skudd);
    const hull = await p.evaluate(() => window.__hull);
    check(navn + ": on every frame a whole, opaque shot covers the screen (no paper or box edge shows)", hull.length === 0, hull);
    if (navn === "desktop") {
      const varighet = await p.evaluate(() => window.__varighet);
      check("film runs 10–12.5 s, then the overlay is removed", varighet >= 10 && varighet <= 12.5, varighet);
      await p.waitForTimeout(1000);
      check("after the film: one Helt Nøtta lives in the hero", (await beboere(p)) === 1);
      await p.waitForTimeout(1500);
      const r = await ruter(p);
      check("routes drawn in ~2.5 s after the hand-off: exactly as the page without the film", somUten(r), { r, fasitRuter });
      const storst = await p.evaluate(() => window.__storst);
      check("no picture in the film drawn at more than 2.1× its natural size", storst <= 2.1, storst);
    }
    await ctx.close();
  }

  {
    const { ctx, p } = await side({ navn: "hopp-2s" });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => { const o = document.getElementById("nvf"); return o && o.dataset.start; }, null, { timeout: 5000 });
    await p.waitForTimeout(2000);
    await p.click("#nvf .nvf-hopp");
    await p.waitForTimeout(3000);
    const r = await ruter(p);
    check("skip at 2 s: overlay gone and routes fully drawn within 3 s", (await overlay(p)) === null && somUten(r), r);
    check("after a skip: one Helt Nøtta lives in the hero", (await beboere(p)) === 1);
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "uten-bilde", route: /stratosfaere/ });
    const t0 = Date.now();
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => !document.getElementById("nvf") && !document.documentElement.classList.contains("nvf-venter"), null, { timeout: 13000 }).catch(() => {});
    const s = (Date.now() - t0) / 1000;
    check("hero picture blocked: film still ends before 12.5 s, page shown", s < 12.5 && (await overlay(p)) === null && !(await venter(p)), s);
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "uten-kjokken", route: /nan-film-kjokken/ });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    // counted from the film's own start (a live page takes longer than the local one to get there)
    await p.waitForFunction(() => { const o = document.getElementById("nvf"); return !o || o.dataset.start; }, null, { timeout: 8000 }).catch(() => {});
    const t0 = Date.now();
    await p.waitForFunction(() => !document.getElementById("nvf"), null, { timeout: 13000 }).catch(() => {});
    const s = (Date.now() - t0) / 1000;
    check("shot 3 (kitchen) blocked: the film hands off at the kitchen, within 6 s of its start", s < 6 && (await overlay(p)) === null, s);
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "resize" });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => { const o = document.getElementById("nvf"); return o && o.dataset.start; }, null, { timeout: 5000 });
    await p.waitForTimeout(4000);
    await p.setViewportSize({ width: 1100, height: 800 });
    await p.waitForTimeout(700);
    check("resize mid-film: overlay gone within 700 ms", (await overlay(p)) === null);
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "skjult-fane" });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => { const o = document.getElementById("nvf"); return o && o.dataset.start; }, null, { timeout: 5000 });
    await p.waitForTimeout(1000);
    const sett = (h) => p.evaluate((h) => { Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") }); document.dispatchEvent(new Event("visibilitychange")); }, h);
    await sett(true);
    await p.waitForTimeout(1500);
    await sett(false);
    await p.waitForTimeout(700);
    check("tab hidden 1.5 s mid-film: overlay gone within 700 ms of coming back", (await overlay(p)) === null);
    await ctx.close();
  }

  // ---- Task 3: Helt Nøtta lives in the hero ----
  const hvor = (p) => p.evaluate(() => { const n = document.querySelector(".nh-nv svg image.nvf-heltnotta"); const m = n.transform.baseVal.consolidate(); return m ? { e: m.matrix.e, f: m.matrix.f, a: m.matrix.a } : null; });
  {
    const { ctx, p } = await side({ navn: "film0-helt" });
    await p.goto(url("film=0"), { waitUntil: "load" });
    await p.waitForTimeout(1000);
    check("?film=0: one Helt Nøtta lives in the hero", (await beboere(p)) === 1);
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "reduce-helt", reduce: true });
    await p.goto(url(), { waitUntil: "load" });
    await p.waitForTimeout(1000);
    check("reduced motion: one Helt Nøtta lives in the hero", (await beboere(p)) === 1);
    const for_ = await hvor(p);
    await p.waitForTimeout(3000);
    const etter = await hvor(p);
    check("reduced motion: his transform unchanged over 3 s", JSON.stringify(for_) === JSON.stringify(etter), { for_, etter });
    await ctx.close();
  }
  {
    const { ctx, p } = await side({ navn: "leken" });
    await p.goto(url("film=0&lek=leken"), { waitUntil: "load" });
    const hvile = await hvor(p);
    const dro = await p.waitForFunction((h) => {
      const m = document.querySelector(".nh-nv svg image.nvf-heltnotta").transform.baseVal.consolidate().matrix;
      return Math.hypot(m.e - h.e, m.f - h.f) > 40;
    }, hvile, { timeout: 17000, polling: 100 }).then(() => true, () => false);
    check("leken: he leaves his rest place within 17 s", dro);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: path.join(out, "helt-leken-flyr.png") });
    await ctx.close();
  }

  // ---- Task 6: final art (the wing loop was dropped: the body moved and the wings smeared, see the manifest) ----
  const ART = "/assets/notteverden-film/";
  async function hentFilm(vp, navn) {
    const { ctx, p } = await side({ navn, vp });
    const filer = [], vent = [];
    p.on("response", (r) => { const u = new URL(r.url()).pathname; if (u.includes(ART)) vent.push(r.body().then((b) => filer.push({ u, n: b.length }), () => {})); });
    await p.goto(url(), { waitUntil: "domcontentloaded" });
    // into the kitchen, and every still of bee, bread, kitchen and Helt Nøtta has its source chosen
    await p.waitForFunction(() => { const o = document.getElementById("nvf"); if (!o) return true; if (o.dataset.skudd !== "kjokken") return false;
      return [...o.querySelectorAll(".nvf-skudd:not([data-skudd=himmel]) img")].every((i) => i.currentSrc); }, null, { timeout: 12000, polling: 50 }).catch(() => {});
    const valgt = await p.evaluate(() => [...document.querySelectorAll("#nvf .nvf-skudd")].map((s) => ({ id: s.dataset.skudd, lag: [...s.querySelectorAll("[data-lag]")].map((l) => l.dataset.lag), bilder: [...s.querySelectorAll("img")].map((i) => i.currentSrc) })));
    await p.waitForFunction(() => !document.getElementById("nvf"), null, { timeout: 15000 }).catch(() => {});
    await Promise.all(vent);
    await ctx.close();
    return { filer, valgt };
  }
  {
    const m = await hentFilm(MOBIL, "t6-mobil");
    check("mobile 390×844: no .webm/.mp4 requested", !m.filer.some((f) => /\.(webm|mp4)$/.test(f.u)), m.filer.map((f) => f.u));
    const sum = m.filer.reduce((s, f) => s + f.n, 0);
    console.log("     mobile film bytes: " + (sum / 1024).toFixed(0) + " KB in " + m.filer.length + " files");
    check("mobile film bytes ≤1.2 MB", sum > 0 && sum <= 1.2 * 1024 * 1024, sum);
    const d = await hentFilm(DESKTOP, "t6-desktop");
    const stills = d.valgt.filter((s) => ["bie", "brod", "kjokken", "heltnotta"].includes(s.id)).flatMap((s) => s.bilder);
    check("desktop (AVIF browser): every film still is the .avif final", stills.length >= 5 && stills.every((u) => u && /\/assets\/notteverden-film\/[^/]+\.avif$/.test(new URL(u).pathname)), stills);
    check("no sketch is requested any more", !d.filer.concat(m.filer).some((f) => f.u.includes(ART + "skisse/")), d.filer.map((f) => f.u));
    const h = d.valgt.find((s) => s.id === "heltnotta");
    check("Helt Nøtta's shot is two layers: the empty sky (bak) and him (motiv)", !!h && h.lag.join() === "bak,motiv", h);
    const store = fs.readdirSync(path.join(ROOT, "assets/notteverden-film")).filter((f) => fs.statSync(path.join(ROOT, "assets/notteverden-film", f)).isFile() && !/\.(webm|mp4)$/.test(f))
      .map((f) => ({ f, kb: Math.round(fs.statSync(path.join(ROOT, "assets/notteverden-film", f)).size / 1024) })).filter((x) => x.kb > 200);
    check("every file under assets/notteverden-film/ (not skisse/) ≤200 KB", store.length === 0, store);
  }

  // on a live page, errors thrown by Webflow's own site bundle are not the film's (they happen on pages without it too)
  const webflowFeil = [...new Set(errs.filter((e) => e.webflow).map((e) => e.m.replace(/^[^:]*: /, "")))];
  if (webflowFeil.length) console.log("     note: errors from Webflow's own site bundle, not the film: " + JSON.stringify(webflowFeil));
  check("no page errors", errs.filter((e) => !e.webflow).length === 0, errs.filter((e) => !e.webflow).map((e) => e.m));
  await b.close(); srv.close();
  console.log(fails ? fails + " check(s) failed" : "all checks passed");
  process.exit(fails ? 1 : 0);
})();
