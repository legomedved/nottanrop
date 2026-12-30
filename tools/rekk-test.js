/* The hand-over in the product hero (src/rekk.js): mouse, touch, keyboard, reduced motion, resize, the shop's text left free,
   no page jump, late loading. Run: node tools/rekk-test.js <out-dir> [--url <live page>] [--slug <jar>] */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), ut = process.argv[2] || "/tmp/rekk"; fs.mkdirSync(ut, { recursive: true });
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const slug = arg("--slug") || "cashewdrom-med-jordbaer";
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
let feil = 0; const check = (n, ok, d) => { console.log((ok ? "ok   " : "FAIL ") + n + (ok ? "" : "  → " + JSON.stringify(d))); if (!ok) feil++; };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": TYPE[path.extname(f)] || "application/octet-stream" }); r.end(b); }); });
  await new Promise((r) => srv.listen(0, r));
  const url = arg("--url") || "http://localhost:" + srv.address().port + "/prototype/produktunivers.html?p=" + slug;
  const b = await chromium.launch({ args: ["--disable-web-security"] }); // the test reads the canvases; on the live page their pictures come from the CDN
  const side = async (o, treg) => {
    const c = await b.newContext(o), p = await c.newPage(); p.feil = []; p.bedt = [];
    p.on("pageerror", (e) => { if (!/website-files\.com\/[^ ]*\/js\/|webflow\.[a-z0-9.]*\.js/.test(e.stack || "")) p.feil.push(e.message); });
    p.on("request", (r) => p.bedt.push(r.url())); p.kb = {}; p.on("response", async (r) => { if (/nan-hero-/.test(r.url())) p.kb[r.url().split("/").pop()] = await r.body().then((x) => Math.round(x.length / 1024), () => NaN); }); p.on("requestfailed", (r) => { if (/nan-hero/.test(r.url())) p.feil.push("failed " + r.url()); });
    await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: "layout-shift", buffered: true });
      const t = setInterval(() => { const r = document.querySelector('[fs-consent-element="root"]'), k = r && r.shadowRoot && r.shadowRoot.querySelector('[fs-consent-element="deny"]'); if (k && k.getBoundingClientRect().height > 0) { k.click(); clearInterval(t); } }, 100); });
    await p.goto(url, { waitUntil: "load" }); await p.waitForSelector(".nan-pu-rekk", { timeout: 20000, state: "attached" });
    return p;
  };
  // what the visitor sees: which layers carry ink
  const naa = (p) => p.evaluate(() => { const o = { trykt: document.querySelector(".nan-pu-rekk").getAttribute("aria-pressed") };
    document.querySelectorAll(".nan-pu-rekk-lag").forEach((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 400) if (d[i] > 40) n++; o[c.dataset.rekk] = n > 5; }); return o; });
  const ute = (s) => s.trykt === "true" && s.ark && s.rent && s.kappe, hjemme = (s) => s.trykt === "false" && !s.ark && !s.rent && !s.kappe;
  const til = async (p, f, ms = 4000) => { let s; for (let t = 0; t < ms; t += 120) { s = await naa(p); if (f(s)) return s; await p.waitForTimeout(120); } return s; };
  const lagInne = (p) => p.waitForFunction(() => { const c = document.querySelector('[data-rekk="kappe"]'); return c && c.width !== 300; }, null, { timeout: 20000 });
  const foto = async (p, n) => { await p.waitForTimeout(900); await p.screenshot({ path: path.join(ut, n + ".png") }); };

  await Promise.all([
    (async () => { const p = await side({ viewport: { width: 1440, height: 900 } }); await lagInne(p); await p.mouse.move(5, 895);
      check("at rest: only the still scene", hjemme(await naa(p)), await naa(p)); await foto(p, "desktop-hvile");
      const for_ = await p.evaluate(() => [scrollY, document.body.scrollHeight, window.__cls]);
      await p.hover(".nan-pu-rekk"); let s = await til(p, ute); check("mouse: hover hands the jar over", ute(s), s); await foto(p, "desktop-ute");
      await p.mouse.click(...await p.evaluate(() => { const r = document.querySelector(".nan-pu-rekk").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })); await p.waitForTimeout(300); s = await naa(p); check("mouse: a click while hovering keeps it out", ute(s), s);
      await p.mouse.move(5, 895); s = await til(p, hjemme); check("mouse: leaving takes it back", hjemme(s), s);
      const etter = await p.evaluate(() => [scrollY, document.body.scrollHeight, window.__cls]);
      check("no page jump from the hand-over", etter[1] === for_[1] && etter[2] - for_[2] < .001, [for_, etter]); console.log("     page jump, desktop: " + etter[2].toFixed(4));
      await p.focus(".nan-pu-rekk"); await p.keyboard.press("Enter"); s = await til(p, ute); check("keyboard: Enter hands it over", ute(s), s);
      check("keyboard: a visible focus ring", await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle === "solid"));
      await p.keyboard.press("Escape"); s = await til(p, hjemme); check("keyboard: Escape takes it back", hjemme(s), s);
      await p.keyboard.press("Space"); s = await til(p, ute); check("keyboard: Space works too", ute(s), s);
      await p.evaluate(() => document.activeElement.blur()); s = await til(p, hjemme); check("keyboard: moving on takes it back", hjemme(s), s);
      check("late loading: the layers are asked for after the scene", p.bedt.findIndex((u) => /rekk-/.test(u)) > p.bedt.findIndex((u) => /-desktop/.test(u) && !/rekk-/.test(u)), null);
      check("desktop: no page errors", !p.feil.length, p.feil); })(),
    (async () => { const p = await side({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await lagInne(p); await foto(p, "mobil-hvile");
      await p.tap(".nan-pu-rekk"); let s = await til(p, ute); check("touch: a tap hands it over", ute(s), s); await foto(p, "mobil-ute");
      await p.tap(".nan-pu-rekk"); s = await til(p, hjemme); check("touch: a second tap takes it back", hjemme(s), s);
      const m = await p.evaluate(() => { const r = document.querySelector(".nan-pu-rekk").getBoundingClientRect(); return { w: r.width, h: r.height, sw: document.documentElement.scrollWidth, iw: innerWidth, cls: window.__cls }; });
      check("phone: at least a 44 px target and no sideways scroll", m.w >= 44 && m.h >= 44 && m.sw <= m.iw, m); console.log("     page jump, phone: " + m.cls.toFixed(4));
      const kb = Object.entries(p.kb); // the real bytes: resource timing says 0 for these
      check("phone: all hero layers under 350 KB", kb.length >= 4 && kb.every((y) => y[1] > 0) && kb.reduce((x, y) => x + y[1], 0) < 350, kb); console.log("     " + JSON.stringify(kb));
      check("phone: no page errors", !p.feil.length, p.feil); })(),
    (async () => { const p = await side({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }); await lagInne(p); await p.hover(".nan-pu-rekk"); await p.waitForTimeout(150); let s = await naa(p); check("reduced motion: straight to the held-out still", ute(s), s);
      await p.mouse.move(5, 895); await p.waitForTimeout(150); s = await naa(p); check("reduced motion: and straight back", hjemme(s), s); })(),
    (async () => { const p = await side({ viewport: { width: 1440, height: 900 } }); await lagInne(p);
      for (const [w, h] of [[768, 1024], [820, 1180], [1024, 768], [1280, 720], [1920, 1080], [390, 844]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500);
        const r = await p.evaluate(() => { const k = document.querySelectorAll(".nan-pu-rekk"), a = k[0].getBoundingClientRect(), t = document.querySelector(".section-produkt-hero_text").getBoundingClientRect(), g = document.querySelector('[data-rekk="ark"]').getBoundingClientRect();
          const x = (u, v) => u.right > v.left + 1 && u.left < v.right - 1 && u.bottom > v.top + 1 && u.top < v.bottom - 1;
          const tekst = [...document.querySelectorAll(".section-produkt-hero_text h1, .section-produkt-hero_text p, .section-produkt-hero_text button, .section-produkt-hero_text label")].filter((e) => e.getBoundingClientRect().height > 0 && x(e.getBoundingClientRect(), g)).map((e) => e.textContent.trim().slice(0, 24));
          return { antall: k.length, skjult: k[0].hidden, dekker: !k[0].hidden && x(a, t), tekstUnderArmen: tekst, lerret: document.querySelectorAll(".nan-pu-rekk-lag").length }; });
        check(w + " px: one button, clear of the shop's text", r.antall === 1 && (r.lerret === 3 || r.lerret === 4) && !r.dekker, r); if (r.tekstUnderArmen.length) console.log("     note " + w + " px: the drawing's box meets " + JSON.stringify(r.tekstUnderArmen)); if (r.skjult) console.log("     note " + w + " px: no room, button hidden"); }
      await lagInne(p); await p.focus(".nan-pu-rekk"); await p.keyboard.press("Enter"); const s = await til(p, ute); check("after the switch to the phone picture it still works", ute(s), s); })(),
    (async () => { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(); await p.route(/rekk-/, (r) => r.abort()); await p.goto(url, { waitUntil: "load" }); await p.waitForTimeout(3500);
      check("layers missing: the still stays, no dead button", await p.evaluate(() => !document.querySelector(".nan-pu-rekk") && !!document.querySelector(".nan-pu-stage img"))); })(),
  ]);
  await b.close(); srv.close(); console.log(feil ? feil + " failed" : "all passed"); process.exit(feil ? 1 : 0);
})();
