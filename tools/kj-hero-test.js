/* Local check of the Nøttekjøkkenet hero: live staging page, local build and local art. Run: node tools/kj-hero-test.js <out-dir> */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = process.argv[2] || ".";
const src = fs.readFileSync(path.join(__dirname, "../dist/kjokken.min.js"), "utf8")
  .replace("document.currentScript&&document.currentScript.src", '"https://lokal.test/dist/x.js"');
(async () => {
  const b = await chromium.launch();
  for (const [n, vp] of [["desk", { width: 1440, height: 900 }], ["wide", { width: 1920, height: 1080 }], ["tab", { width: 900, height: 1100 }], ["mob", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp });
    p.on("pageerror", (e) => { if (!/Unexpected token|l is not a function/.test(e.message)) console.log(n, "ERR", e.message); });
    await p.route("https://lokal.test/**", (r) => { const f = path.join(__dirname, "..", new URL(r.request().url()).pathname); fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort(); });
    await p.route(/kjokken\.min\.js/, (r) => r.abort()); // the published build, if any
    await p.goto("https://nottanrop-staging.webflow.io/nottekjokkenet", { waitUntil: "networkidle" });
    await p.addScriptTag({ content: src });
    await p.waitForTimeout(2500);
    console.log(n, await p.evaluate(() => {
      const s = document.querySelector(".kj-on"), img = document.querySelector(".kj-plate img"), h = document.querySelector(".kj-h1"), nav = document.querySelector(".nav_component");
      const r = (e) => e && e.getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, heroH: Math.round(r(s).height), plateTop: Math.round(r(img).top), navBottom: Math.round(r(nav).bottom), img: img.currentSrc.split("/").pop(),
        h1: [Math.round(r(h).width), Math.round(r(h).height), getComputedStyle(h).fontSize], nextTop: Math.round(r(document.querySelector(".section-oppskrift-teaser")).top) };
    }));
    await p.screenshot({ path: path.join(out, `kj-${n}.png`), fullPage: false });
    await p.close();
  }
  await b.close();
})();
