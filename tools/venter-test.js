// «Mens Hasselhoff venter» takes its room from the start: the page must not grow while the reader stays at the top, and the
// closing order must hold when the cards arrive. node tools/venter-test.js [--local] [slug ...]
// --local swaps in webflow/site/venter.js from this checkout, to try a change before it is published.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const arg = process.argv.slice(2), lokal = arg.includes("--local"), valgt = arg.filter((a) => a !== "--local");
const slugs = valgt.length ? valgt : ["mandelykke", "sunntella", "cashewdrom", "pistasjel", "cashewdrom-med-matcha", "cashewdrom-med-jordbaer"];
const fil = fs.readFileSync(path.join(__dirname, "../webflow/site/venter.js"), "utf8");
let feil = 0; const check = (n, ok, d) => { if (!ok) feil++; console.log((ok ? "ok   " : "FAIL ") + n + (ok ? "" : "  → " + JSON.stringify(d))); };
(async () => {
  const b = await chromium.launch();
  const en = async (slug, w, h) => { const p = await b.newPage({ viewport: { width: w, height: h } }), n = slug + " " + w;
    if (lokal) await p.route(/webflow\/site\/venter\.js/, (r) => r.fulfill({ contentType: "application/javascript", body: fil }));
    const js = []; p.on("pageerror", (e) => js.push(e.message));
    await p.goto("https://nottanrop-staging.webflow.io/produkt/" + slug, { waitUntil: "load" }); await p.waitForTimeout(3000);
    const mal = () => p.evaluate(() => ({ h: document.body.scrollHeight, venter: document.querySelectorAll(".nan-venter").length, kort: document.querySelectorAll(".nan-relatert").length }));
    const for_ = await mal(); await p.waitForTimeout(9000); const etter = await mal();
    check(n + ": the page keeps its height while the reader stays at the top", Math.abs(etter.h - for_.h) < 5 && for_.venter === 1, [for_, etter]);
    for (let i = 0; i < 30 && !(await mal()).kort; i++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(200); }
    await p.waitForTimeout(1500);
    const slutt = await p.evaluate(() => { const v = document.querySelector(".nan-venter"), a = v && v.previousElementSibling; let e = v && v.nextElementSibling; while (e && !e.offsetHeight) e = e.nextElementSibling;
      return { antall: document.querySelectorAll(".nan-venter").length, over: a && a.className, overDet: a && a.previousElementSibling && a.previousElementSibling.getAttribute("data-nan-slot"), under: e && e.className }; });
    check(n + ": clock, cards, then the workshop, last on the page", slutt.antall === 1 && /nan-relatert/.test(slutt.over || "") && slutt.overDet === "time" && !slutt.under, slutt);
    check(n + ": no page errors", !js.length, js); await p.close(); };
  // the cards arrive while the reader is in one of these: what is on screen must stay where it is (webflow/site/drips.js)
  const ro = async (slug, w, h) => { const ut = [];
    for (const sel of [".section-produkt-smak", '[data-nan-slot="gave"]', '[data-nan-slot="time"]']) { const p = await b.newPage({ viewport: { width: w, height: h } });
      await p.goto("https://nottanrop-staging.webflow.io/produkt/" + slug, { waitUntil: "load" }); await p.waitForTimeout(400);
      ut.push(await p.evaluate(async (sel) => { const e = document.querySelector(sel); if (!e || !e.offsetHeight) return [sel, null];
        e.scrollIntoView({ block: "center", behavior: "instant" }); const y = e.getBoundingClientRect().top; let m = 0; const t = performance.now();
        await new Promise((d) => { const f = () => { m = Math.max(m, Math.abs(e.getBoundingClientRect().top - y)); performance.now() - t < 2600 ? requestAnimationFrame(f) : d(); }; f(); });
        return [sel, Math.round(m), document.querySelectorAll(".nan-relatert").length]; }, sel)); await p.close(); }
    check(slug + " " + w + ": the page holds still under the reader when the cards arrive", ut.every((u) => u[1] === null || u[1] <= 2) && ut.some((u) => u[2]), ut); };
  const jobber = slugs.flatMap((s) => [[1440, 900], [390, 844]].flatMap((v) => [() => en(s, ...v), () => ro(s, ...v)]));
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobber.length) await jobber.shift()(); }));
  await b.close(); console.log(feil ? feil + " check(s) failed" : "all passed"); process.exit(feil ? 1 : 0);
})();
