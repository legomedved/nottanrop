/* Page check for the Produkter hero (webflow/produkt-collage), plan docs/superpowers/plans/2026-12-07-glass-klistremerker-og-produkter-hero.md, Task 2.
   node tools/kl-test.js            → staging as published
   node tools/kl-test.js --lokal    → staging, with webflow/produkt-collage/* served from this checkout (SRI stripped from the kl.js tag)
   node tools/kl-test.js --lokal --bilder <dir>   → also writes screenshots per run */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const LOKAL = process.argv.includes("--lokal");
const bi = process.argv.indexOf("--bilder"), BILDER = bi > 0 ? process.argv[bi + 1] : null;
const URL_ = "https://nottanrop-staging.webflow.io/produkter";
const GLASS = [["sunntella", "Sunntella"], ["mandelykke", "Mandelykke"], ["cashewdrom", "Cashewdrøm"]];
const TODAY_JAR_H = 170; // jar height on www.nottanrop.no at 1440 (plan); the bolder hero is at least 1.6×

let fails = 0;
const ok = (run, cond, what) => { if (!cond) fails++; console.log(`${cond ? "PASS" : "FAIL"} ${run}: ${what}`); };

(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[320, 700], [390, 844], [1440, 900]]) for (const reduce of [false, true]) {
    const run = `${w}${reduce ? " reduced" : ""}`;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? "reduce" : "no-preference" });
    const p = await ctx.newPage();
    if (LOKAL) {
      await p.route(/\/webflow\/produkt-collage\/(.+)$/, (r) => {
        const rel = new URL(r.request().url()).pathname.replace(/^.*\/webflow\/produkt-collage\//, "");
        const f = path.join(__dirname, "../webflow/produkt-collage", rel);
        fs.existsSync(f) ? r.fulfill({ path: f, headers: { "access-control-allow-origin": "*" } }) : r.abort();
      });
      await p.route(URL_, async (r) => {
        const res = await r.fetch(), html = await res.text();
        r.fulfill({ response: res, body: html.replace(/(produkt-collage\/kl\.js"[^>]*?)\sintegrity="[^"]*"/, "$1") });
      });
    }
    await p.goto(URL_, { waitUntil: "networkidle" });
    await p.waitForTimeout(reduce ? 800 : 4500); // the paste-up runs ≈ 3 s
    const m = await p.evaluate((glass) => {
      const r = (e) => e.getBoundingClientRect();
      const jars = [...document.querySelectorAll(".kl-glass")];
      const story = [...document.querySelectorAll(".kl-brett .kl-bit:not(.kl-glass)")];
      const avis = document.querySelector(".kl-avis");
      return {
        jars: jars.map((e) => ({ href: e.getAttribute("href"), tag: e.tagName, name: (e.querySelector("img") || {}).alt, top: r(e).top + scrollY, w: r(e).width, h: r(e).height,
          inImg: !!e.closest('[role="img"]'), op: getComputedStyle(e).opacity })),
        storyTops: story.map((e) => r(e).top + scrollY),
        avis: avis ? getComputedStyle(avis).display : "missing",
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        grid: document.querySelector(".kl-grid") ? r(document.querySelector(".kl-grid")).width : 0,
        links: glass.map(([s]) => document.querySelectorAll(`a.kl-glass[href="/produkt/${s}"]`).length),
      };
    }, GLASS);
    ok(run, m.jars.length === 3 && m.links.every((n) => n === 1), `exactly three jar links to ${GLASS.map((g) => "/produkt/" + g[0]).join(", ")} (${JSON.stringify(m.links)})`);
    ok(run, GLASS.every(([, n], i) => m.jars[i] && m.jars[i].name === n), `jar names ${JSON.stringify(m.jars.map((j) => j.name))}`);
    ok(run, m.jars.every((j) => !j.inImg), "no jar inside role=img");
    if (reduce) ok(run, m.jars.length && m.jars.every((j) => j.op === "1"), `reduced motion: every jar opacity 1 (${m.jars.map((j) => j.op)})`);
    if (w <= 430) {
      const lowestJar = Math.max(...m.jars.map((j) => j.top)), firstStory = Math.min(...m.storyTops);
      ok(run, m.jars.length && lowestJar < firstStory, `phone: jars (${Math.round(lowestJar)}) before story (${Math.round(firstStory)})`);
      ok(run, m.jars.length && m.jars.every((j) => j.w >= 0.27 * w), `phone: each jar ≥ 0.27 vw (${m.jars.map((j) => Math.round(j.w))} vs ${Math.round(0.27 * w)})`);
      ok(run, m.avis === "none", `phone: newspaper column hidden (${m.avis})`);
      ok(run, m.sw <= m.iw, `phone: no sideways overflow (${m.sw} ≤ ${m.iw})`);
    } else {
      ok(run, m.jars.length && m.jars.every((j) => j.h >= 1.6 * TODAY_JAR_H), `desktop: each jar ≥ ${1.6 * TODAY_JAR_H} px tall (${m.jars.map((j) => Math.round(j.h))})`);
      ok(run, m.grid > 0 && m.grid <= 1680, `desktop: board ≤ 1680 px (${Math.round(m.grid)})`);
    }
    // keyboard: Tab from the button reaches the three jars
    const reached = await p.evaluate(() => { const bt = document.querySelector(".kl-tittel .inverse_button"); if (bt) bt.focus(); return !!bt; }) ? [] : null;
    if (reached) for (let i = 0; i < 8; i++) { await p.keyboard.press("Tab"); const hr = await p.evaluate(() => document.activeElement.matches(".kl-glass") ? document.activeElement.getAttribute("href") : null); if (hr) reached.push(hr); }
    ok(run, reached && GLASS.every(([s]) => reached.includes(`/produkt/${s}`)), `Tab from the button reaches the three jars (${reached})`);
    if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(BILDER, `kl-${w}${reduce ? "-r" : ""}.png`), fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(await p.evaluate(() => { const s = document.querySelector(".products-hero_section"); return s ? s.getBoundingClientRect().bottom + scrollY : 1600; }), 3000) } }); }
    await ctx.close();
  }
  await b.close();
  console.log(fails ? `${fails} FAILED` : "ALL PASS");
  process.exit(fails ? 1 : 0);
})();
