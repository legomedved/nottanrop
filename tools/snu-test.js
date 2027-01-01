/* Checks for «Snu på glasset» (src/snu.js) on a real product page.
   node tools/snu-test.js <out-dir> [--lokal] [--glass=mandelykke]   --lokal: the staging page runs this checkout's files in place of the pinned ones */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const R = path.join(__dirname, ".."), ut = process.argv[2] || "/tmp/snu", LOKAL = process.argv.includes("--lokal"), URL_ = "https://nottanrop-staging.webflow.io/produkt/";
fs.mkdirSync(ut, { recursive: true }); let feil = 0; const sjekk = (n, ok, d) => { console.log((ok ? "ok   " : "FAIL ") + n + (d === undefined ? "" : "  " + JSON.stringify(d))); if (!ok) feil++; };
const merk = (g) => (n, ok, d) => sjekk(g + ": " + n, ok, d);
const T = { ".js": "text/javascript", ".webp": "image/webp" };
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const side = async (slug, w, h, o = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...o.ctx });
    await c.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: "layout-shift", buffered: true }); });
    if (o.utenGL) await c.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    const lagt = []; const p = await c.newPage(); p.feil = []; p.on("pageerror", (e) => p.feil.push(e.message)); p.on("requestfinished", (q) => /glass3d/.test(q.url()) && lagt.push(q.url().split("/").pop())); p.lagt = lagt;
    if (LOKAL) {
      await c.route(/cdn\.jsdelivr\.net\/gh\/legomedved\/nottanrop@[^/]+\/(dist\/(produktunivers|glass3d)\.min\.js|assets\/glass3d\/.*)/, (r) => { const f = path.join(R, new URL(r.request().url()).pathname.replace(/^\/gh\/legomedved\/nottanrop@[^/]+\//, "")); r.fulfill({ status: 200, headers: { "content-type": T[path.extname(f)], "access-control-allow-origin": "*" }, body: fs.readFileSync(f) }); });
      await c.route(URL_ + slug, async (r) => { const s = await r.fetch(); r.fulfill({ response: s, body: (await s.text()).replace(/(produktunivers\.min\.js") integrity="[^"]+"/, "$1") }); });
    }
    await p.goto(URL_ + slug, { waitUntil: "load", timeout: 45000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const k = document.querySelector('[fs-consent-element="root"]'), d = k && k.shadowRoot && k.shadowRoot.querySelector('[fs-consent-element="deny"]'); d && d.click(); });
    return p;
  };
  const px = (p) => p.evaluate(() => { const c = document.querySelector(".nan-snu_lerret"), k = document.createElement("canvas"); k.width = 60; k.height = 80; const x = k.getContext("2d"); x.drawImage(c, 0, 0, 60, 80); return [...x.getImageData(0, 0, 60, 80).data]; });
  const ulik = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
  const bred = async (glass) => { const sjekk = merk(glass);
    const p = await side(glass, 1440, 900, { ctx: { reducedMotion: "reduce" } });
    sjekk("section stands right before the label facts", await p.evaluate(() => document.querySelector(".nan-snu")?.nextElementSibling?.classList.contains("section-produkt-fakta")));
    sjekk("nothing of the 3D is loaded with the page", !p.lagt.some((x) => /min\.js|etikett|lokk/.test(x)), p.lagt);
    const h0 = await p.evaluate(() => document.querySelector(".nan-snu").offsetHeight), cls0 = await p.evaluate(() => window.__cls);
    await p.evaluate(() => document.querySelector(".nan-snu").scrollIntoView({ block: "center" }));
    await p.waitForSelector(".nan-snu--paa", { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1800);
    sjekk("the 3D starts when the reader is there", await p.evaluate(() => !!document.querySelector(".nan-snu--paa .nan-snu_lerret")), p.lagt);
    sjekk("the section keeps its height", h0 === await p.evaluate(() => document.querySelector(".nan-snu").offsetHeight), h0);
    const a = await px(p); await p.waitForTimeout(700); sjekk("stands still with reduced motion", ulik(a, await px(p)) < .01);
    const st = await p.evaluate(async () => { const i = await createImageBitmap(await (await fetch(document.querySelector(".nan-snu_bilde").src)).blob()), c = new OffscreenCanvas(60, 80), x = c.getContext("2d"); x.drawImage(i, 0, 0, 60, 80); return [...x.getImageData(0, 0, 60, 80).data]; });
    sjekk("the still is the same jar as the 3D (filling, label, shape)", ulik(a, st) < 6, +ulik(a, st).toFixed(1));
    sjekk("transparent around the jar", a[3] === 0 && a[(40 * 60 + 30) * 4 + 3] === 255, [a[3], a[(40 * 60 + 30) * 4 + 3]]);
    await p.screenshot({ path: ut + "/" + glass + "-bred.png" });
    const r = await p.locator(".nan-snu_lerret").boundingBox(); await p.mouse.move(r.x + 200, r.y + 300); await p.mouse.down(); await p.mouse.move(r.x + 380, r.y + 300, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(1500);
    const d = await px(p); sjekk("mouse turns it", ulik(a, d) > 2, +ulik(a, d).toFixed(1));
    await p.focus(".nan-snu_lerret"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(1500); const e = await px(p); sjekk("arrow keys turn it", ulik(d, e) > 1, +ulik(d, e).toFixed(1));
    for (const [t, n] of (/^gledes/.test(glass) ? [["Siden", "side"], ["Baksiden", "bak"], ["Forfra", "forfra"]] : [["Lokket", "lokk"], ["Forseglingen", "bak"], ["Forfra", "forfra"]])) { await p.click(".nan-snu_knapp:text-is('" + t + "')"); await p.waitForTimeout(1500); await p.screenshot({ path: ut + "/" + glass + "-" + n + ".png" }); }
    sjekk("«Forfra» brings it back", ulik(a, await px(p)) < 1);
    sjekk("no page jump from it", (await p.evaluate(() => window.__cls)) - cls0 < .02, +((await p.evaluate(() => window.__cls)) - cls0).toFixed(4));
    sjekk("no script errors", !p.feil.filter((x) => !/^l is not a function|jQuery|Webflow/.test(x)).length, p.feil); await p.context().close();
  };
  const smal = async (glass) => { const sjekk = merk(glass);
    const p = await side(glass, 390, 844, { ctx: { hasTouch: true, isMobile: true } });
    await p.evaluate(() => document.querySelector(".nan-snu").scrollIntoView()); await p.waitForSelector(".nan-snu--paa", { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(6000);
    sjekk("phone: 3D is on", await p.evaluate(() => !!document.querySelector(".nan-snu--paa"))); sjekk("phone: no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    sjekk("phone: the page still scrolls over the jar", (await p.evaluate(() => getComputedStyle(document.querySelector(".nan-snu_lerret")).touchAction)) === "pan-y");
    sjekk("phone: buttons are at least 44 px", await p.evaluate(() => [...document.querySelectorAll(".nan-snu_knapp")].every((x) => x.offsetHeight >= 44)));
    let hvil = 0, u = 9; for (; hvil < 20 && u >= .01; hvil++) { const a = await px(p); await p.waitForTimeout(700); u = ulik(a, await px(p)); } sjekk("phone: comes to rest after its swing", u < .01, { runder: hvil, u });
    sjekk("phone: and rests facing us", await (async () => { const a = await px(p); await p.evaluate(() => document.querySelector(".nan-snu_knapp").click()); await p.waitForTimeout(1500); return ulik(a, await px(p)) < .5; })());
    await p.locator(".nan-snu").screenshot({ path: ut + "/" + glass + "-smal.png" }); await p.context().close();
  };
  const uten = async () => {
    const p = await side("mandelykke", 1024, 800, { utenGL: true }); await p.evaluate(() => document.querySelector(".nan-snu").scrollIntoView()); await p.waitForTimeout(4000);
    sjekk("without WebGL: the still stays, no buttons", await p.evaluate(() => { const i = document.querySelector(".nan-snu_bilde"); return i.naturalWidth > 0 && getComputedStyle(i).visibility === "visible" && !!i.alt && document.querySelector(".nan-snu_knapper").hidden && !document.querySelector(".nan-snu_lerret"); }));
    await p.locator(".nan-snu").screenshot({ path: ut + "/uten.png" }); await p.context().close();
  };
  const G = (process.argv.find((x) => x.startsWith("--glass=")) || "--glass=mandelykke,sunntella,cashewdrom,cashewdrom-med-jordbaer,cashewdrom-med-matcha,pistasjel,gledespakke,gledespakke-cashew").slice(8).split(",");
  // three at a time: software 3D is slow
  const kø = [uten, ...G.flatMap((g) => [() => bred(g), () => smal(g)])]; await Promise.all([0, 1, 2].map(async () => { while (kø.length) await kø.shift()(); })); await b.close(); console.log(feil ? feil + " failed" : "all checks passed"); process.exit(feil ? 1 : 0);
})();
