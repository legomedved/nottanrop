/* Checks the New Year hero on the live staging page with the local build. Run: node tools/nyttaar-test.js [out-dir] */
const path = require("path"), { chromium } = require("playwright");
const ut = process.argv[2] || require("os").tmpdir(), ROT = path.join(__dirname, "../webflow/nyttaar/"), SIDE = "https://nottanrop-staging.webflow.io/";
let feil = 0; const ok = (n, v, x) => { if (!v) feil++; console.log((v ? "ok   " : "FEIL ") + n + (x != null ? "  " + JSON.stringify(x) : "")); };
(async () => {
  const b = await chromium.launch();
  async function side({ w = 1440, h = 900, sok = "?nyttaar=1", naa, reduce, blokk, ferdig = true, besokt } = {}) {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? "reduce" : "no-preference" }), p = await c.newPage();
    p.feil = []; p.vekt = 0; p.on("pageerror", (e) => { if (/lokal\.test/.test(e.stack || "")) p.feil.push(e.message); });
    if (naa) await p.clock.setFixedTime(new Date(naa));
    if (besokt) await p.addInitScript(() => sessionStorage.setItem("nan-trykk", "1"));
    await p.route("https://lokal.test/**", (r) => { const u = new URL(r.request().url()).pathname.slice(1); if (blokk && blokk.test(u)) return r.abort(); p.vekt += require("fs").statSync(ROT + u).size; return r.fulfill({ path: ROT + u, headers: { "access-control-allow-origin": "*" } }); });
    await p.route(/nyttaar\/nyttaar\.js/, (r) => /lokal\.test/.test(r.request().url()) ? r.fallback() : r.abort()); // a published build, if any
    await p.goto(SIDE + sok, { waitUntil: "domcontentloaded", timeout: 45000 });
    await p.waitForSelector(".nt-ferdig", { timeout: 20000, state: "attached" });
    await p.addScriptTag({ url: "https://lokal.test/nyttaar.js" });
    if (ferdig) await p.waitForFunction(() => window.NanNyttaar || document.querySelector(".ny-straks"), null, { timeout: 15000 }); else await p.waitForTimeout(3000);
    return p;
  }
  const normal = (p) => p.evaluate(() => !document.querySelector(".ny,.ny-helt,.ny-pause") && /redder/.test(document.querySelector("h1").textContent));
  const jobber = [
    async () => { for (const [t, paa] of [["2026-12-31T10:59:00Z", 0], ["2026-12-31T11:01:00Z", 1], ["2027-01-02T22:59:00Z", 1], ["2027-01-02T23:01:00Z", 0]]) { const p = await side({ naa: t, sok: "", ferdig: !!paa }); ok("dates " + t + (paa ? " on" : " off"), (await normal(p)) === !paa); await p.context().close(); } },
    async () => { const p = await side({ blokk: /flyr/, ferdig: false }); ok("missing art: the normal hero stays", await normal(p)); await p.context().close(); },
    async () => { const p = await side({ besokt: true }); await p.waitForTimeout(700); ok("repeat visit: the show starts", await p.evaluate(() => NanNyttaar.tid() > .2)); await p.context().close(); },
    ...[[1440, 900], [390, 844], [820, 1180], [1920, 1080], [360, 640]].map(([w, h]) => async () => {
      const p = await side({ w, h }), n = w + "x" + h;
      await p.waitForTimeout(900); await p.evaluate(() => { NanNyttaar.stans(true); NanNyttaar.tid(10.9); }); await p.waitForTimeout(1500);
      const m = await p.evaluate(() => {
        const q = (s) => document.querySelector(s), R = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
        const kort = R(q(".ny-kort")), t = [...document.querySelectorAll(".nt-ln,.home-hero_paragraph-text,.hero-vinter_label")].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].map((r) => [r.left, r.top, r.right, r.bottom]); }).flat();
        const M = new DOMMatrix(getComputedStyle(q(".ny-helt")).transform), px = (s) => parseFloat(getComputedStyle(q(s)).fontSize), v = q(".ny-tekst"), hi = q(".ny-hilsen").getBoundingClientRect(), nk = R(q(".ny-pause")), kj = R(q(".inverse_button"));
        return { kort, speil: M.a < 0, treff: t.some((r) => kort[0] < r[2] && kort[2] > r[0] && kort[1] < r[3] && kort[3] > r[1]), min: Math.min(px(".ny-tekst"), px(".ny-hilsen")), flyt: v.offsetTop + v.offsetHeight > q(".ny-hilsen").offsetTop + 1, sw: document.documentElement.scrollWidth, vw: innerWidth, h1: q("h1").getAttribute("aria-label"), p: q(".home-hero_paragraph-text").textContent, alt: q(".nt-tre").getAttribute("aria-label"),
          krasj: nk[0] < kj[2] && nk[2] > kj[0] && nk[1] < kj[3] && nk[3] > kj[1], nk, knapp: q(".ny-pause").offsetHeight };
      });
      ok(n + " card on screen, readable, clear of the headline", m.kort[0] >= 0 && m.kort[2] <= w && !m.speil && !m.treff && m.min >= 12 && !m.flyt, { kort: m.kort, min: m.min, treff: m.treff, flyt: m.flyt });
      ok(n + " copy", m.h1 === "Godt nøttår!" && /^Ingen dyr/.test(m.p) && /2027 blir helt nøtta/.test(m.alt));
      ok(n + " no sideways scroll; pause button free and 44 px", m.sw <= m.vw && !m.krasj && m.knapp >= 44, { sw: m.sw, nk: m.nk });
      await p.screenshot({ path: `${ut}/ny-${n}.png` });
      if (w === 390) ok("phone weight " + Math.round(p.vekt / 1024) + " KB", p.vekt < 350 * 1024);
      if (w === 1440) {
        const t = await p.evaluate(() => { const s = new Set(); for (let i = 0; i < 90; i += .25) NanNyttaar.smell(i).forEach((x) => s.add(x[0])); return [...s].sort((a, c) => a - c); });
        ok("flash safety: bursts start at least 340 ms apart", t.length > 25 && t.every((x, i) => !i || x - t[i - 1] >= .34), { antall: t.length });
        const a = await p.evaluate(() => NanNyttaar.tegnet()); await p.waitForTimeout(500); ok("paused: nothing is drawn", a === await p.evaluate(() => NanNyttaar.tegnet()));
        await p.click(".ny-pause"); await p.waitForTimeout(600); ok("started again: drawing", a < await p.evaluate(() => NanNyttaar.tegnet()));
        await p.evaluate(() => scrollTo({ top: 3000, behavior: "instant" })); await p.waitForTimeout(700); const c = await p.evaluate(() => NanNyttaar.tegnet()); await p.waitForTimeout(600); ok("scrolled away: nothing is drawn", c === await p.evaluate(() => NanNyttaar.tegnet()));
        await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(700);
        const r = await p.evaluate(() => { const r = document.querySelector(".ny-kort").getBoundingClientRect(); return [r.left, r.right]; }); ok("resized to a phone mid-show: card on screen", r[0] >= 0 && r[1] <= 390, r);
      }
      ok(n + " no errors", !p.feil.length, p.feil); await p.context().close();
    }),
    async () => { for (const [w, h] of [[1440, 900], [390, 844]]) { const p = await side({ w, h, reduce: true }); await p.waitForTimeout(500); const f = () => p.evaluate(() => [document.querySelector(".ny-helt").style.transform, document.querySelector(".ny-himmel").toDataURL().length]); const a = await f(); await p.waitForTimeout(700); ok("reduced motion " + w + ": a still picture", JSON.stringify(a) === JSON.stringify(await f()) && a[1] > 5000 && !(await p.$(".ny-pause"))); await p.screenshot({ path: `${ut}/ny-stille-${w}.png` }); await p.context().close(); } },
  ];
  // four at a time: quick without starving the browser
  const ko = jobber.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (ko.length) { const j = ko.shift(); try { await j(); } catch (e) { ok("job failed: " + e.message.split("\n")[0], false); } } }));
  await b.close(); console.log(feil ? feil + " FEIL" : "alt ok"); process.exit(feil ? 1 : 0);
})();
