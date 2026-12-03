/* Local check: loads the live Forhandlere page (staging) and injects the local build, as Webflow would.
   Run: node tools/butikkart-test.js <out-dir> */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = process.argv[2] || ".";
const src = fs.readFileSync(path.join(__dirname, "../dist/butikkart.min.js"), "utf8")
  .replace('document.currentScript&&document.currentScript.src', '"https://cdn.jsdelivr.net/gh/legomedved/nottanrop@main/dist/x.js"');
(async () => {
  const b = await chromium.launch();
  for (const [n, vp] of [["desk", { width: 1440, height: 950 }], ["mob", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp });
    p.on("pageerror", (e) => { if (!/Unexpected token|l is not a function/.test(e.message)) console.log(n, "ERR", e.message); });
    await p.goto("https://nottanrop-staging.webflow.io/forhandlere", { waitUntil: "networkidle" });
    await p.addScriptTag({ content: src });
    await p.waitForTimeout(800);
    const info = await p.evaluate(() => { const k = Butikkart.instances[0]; return { shops: k.shops.length, onMap: k.onMap.length, sw: document.documentElement.scrollWidth, first: k.shops[0] && { ...k.shops[0], el: undefined, xy: undefined } }; });
    console.log(n, JSON.stringify(info));
    const sec = p.locator(".bk-seksjon");
    await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    await sec.screenshot({ path: path.join(out, `bk-${n}-1.png`) });
    await p.fill(".bk-sok input", "0182"); await p.click(".bk-sok button[type=submit]");
    await p.waitForTimeout(2200);
    await p.locator(n === "desk" ? ".bk-seksjon" : ".bk-orb").screenshot({ path: path.join(out, `bk-${n}-2-fly.png`) });
    await p.waitForTimeout(3000);
    console.log(n, "status:", await p.textContent(".bk-status"));
    await sec.screenshot({ path: path.join(out, `bk-${n}-3.png`) });
    await p.close();
  }
  await b.close();
})();
