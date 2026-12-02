/* Checks for the Nøtteverden film (src/notteverdenfilm.js) on the local prototype page.
   Run: node tools/film-test.js <out-dir> [--url <live page>]
   Exits 1 if any check fails. Screenshots go to <out-dir>. */
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const out = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : ".";
const urlArg = process.argv.indexOf("--url") > 0 ? process.argv[process.argv.indexOf("--url") + 1] : null;
fs.mkdirSync(out, { recursive: true });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".webm": "video/webm", ".mp4": "video/mp4" };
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
    p.on("pageerror", (e) => errs.push((opts.navn || "?") + ": " + e.message));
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

  check("no page errors", errs.length === 0, errs);
  await b.close(); srv.close();
  console.log(fails ? fails + " check(s) failed" : "all checks passed");
  process.exit(fails ? 1 : 0);
})();
