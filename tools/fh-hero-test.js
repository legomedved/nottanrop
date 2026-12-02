/* Local check of the hero: live staging page, local build and local postcard images. Run: node tools/fh-hero-test.js <out-dir> */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = process.argv[2] || ".";
const src = fs.readFileSync(path.join(__dirname, "../dist/butikkart.min.js"), "utf8")
  .replace('document.currentScript&&document.currentScript.src', '"https://lokal.test/dist/x.js"');
(async () => {
  const b = await chromium.launch();
  for (const [n, vp] of [["desk", { width: 1440, height: 900 }], ["tab", { width: 900, height: 1100 }], ["mob", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp });
    p.on("pageerror", (e) => { if (!/Unexpected token|l is not a function/.test(e.message)) console.log(n, "ERR", e.message); });
    await p.route("https://lokal.test/**", (r) => { const f = path.join(__dirname, "..", new URL(r.request().url()).pathname); fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort(); });
    await p.route(/butikkart\.min\.js/, (r) => r.abort()); // the published build, if any
    await p.goto("https://nottanrop-staging.webflow.io/forhandlere", { waitUntil: "networkidle" });
    await p.evaluate(() => { document.querySelectorAll(".bk-seksjon, .pk").forEach((e) => e.remove()); document.querySelector(".fh-hero").classList.remove("fh-hero--postkort"); });
    await p.addScriptTag({ content: src });
    await p.waitForTimeout(2500);
    console.log(n, await p.evaluate(() => ({ cards: document.querySelectorAll(".pk-card").length, sw: document.documentElement.scrollWidth, heroH: Math.round(document.querySelector(".fh-hero").getBoundingClientRect().height) })));
    await p.screenshot({ path: path.join(out, `hero-${n}.png`), clip: { x: 0, y: 0, width: vp.width, height: Math.min(1500, await p.evaluate(() => document.querySelector(".fh-takk").getBoundingClientRect().top + scrollY + 260)) }, fullPage: true });
    await p.close();
  }
  await b.close();
})();
