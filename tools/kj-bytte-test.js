/* Local check of Byttebordet: live staging page + local build. Run: node tools/kj-bytte-test.js <out-dir> */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = process.argv[2] || ".";
const src = fs.readFileSync(path.join(__dirname, "../dist/kjokken.min.js"), "utf8")
  .replace("document.currentScript&&document.currentScript.src", '"https://lokal.test/dist/x.js"');
(async () => {
  const b = await chromium.launch();
  for (const [n, vp] of [["desk", { width: 1440, height: 900 }], ["tab", { width: 900, height: 1100 }], ["mob", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp });
    p.on("pageerror", (e) => { if (!/Unexpected token|l is not a function/.test(e.message)) console.log(n, "ERR", e.message); });
    await p.route("https://lokal.test/**", (r) => { const f = path.join(__dirname, "..", new URL(r.request().url()).pathname); fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort(); });
    await p.route(/kjokken\.min\.js/, (r) => r.abort());
    await p.goto("https://nottanrop-staging.webflow.io/nottekjokkenet", { waitUntil: "networkidle" });
    await p.addScriptTag({ content: src });
    await p.waitForTimeout(1200);
    const sek = p.locator(".kjb");
    await sek.scrollIntoViewIfNeeded();
    await p.locator("#kjb-g").fill("250");
    console.log(n, await p.evaluate(() => {
      const s = document.querySelector(".kjb"), r = s.getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, h: Math.round(r.height), prev: s.previousElementSibling.className, next: s.nextElementSibling.className,
        rows: [...s.querySelectorAll("tbody tr")].map((t) => t.querySelector(".kjb-fra-m").textContent + " → " + t.querySelector(".kjb-glass").innerText.replace(/\n/g, " ")).slice(0, 9) };
    }));
    await sek.screenshot({ path: path.join(out, `kjb-${n}.png`) });
    await p.locator('.kjb-fane[data-krukke="sunntella"]').click();
    console.log(n, "sunntella synlige:", await p.locator(".kjb tbody tr:not([hidden])").count());
    await p.close();
  }
  await b.close();
})();
