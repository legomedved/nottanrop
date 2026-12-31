// The nøtteskrike with the gift box, on the two gift pack pages (Lego 31 Dec 2026). Run: node tools/gavepakke-test.js   Pictures: SE=<folder> node …
const { chromium } = require("playwright");
let feil = 0; const check = (n, ok, d) => { if (!ok) feil++; console.log((ok ? "ok   " : "FAIL ") + n + (ok ? "" : "  → " + JSON.stringify(d))); };
const TEKST = ".nan-smuler, .section-produkt-hero_text h1, .section-produkt-hero_lead, .section-produkt-hero_price, .nan-kjop, .section-produkt-hero_actions > *";
(async () => {
  const b = await chromium.launch();
  const en = async (s, w, rolig) => {
    const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : w === 820 ? 1180 : 900 }, hasTouch: w < 500, reducedMotion: rolig ? "reduce" : "no-preference" }), pf = [], vekt = {}; p.on("pageerror", (e) => pf.push(e.message.slice(0, 100)));
    p.on("response", async (r) => { if (/nan-skrike-/.test(r.url())) vekt[r.url().split("nan-skrike-")[1]] = (await r.body().catch(() => "")).length; });
    await p.addInitScript(() => { window.__hopp = 0; window.__kilde = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__hopp += e.value; window.__kilde.push([Math.round(e.startTime), +e.value.toFixed(4), ...e.sources.map((s) => (s.node && (s.node.className || s.node.nodeName)) + " " + [s.previousRect, s.currentRect].map((r) => [r.x, r.y, r.width, r.height].map(Math.round)).join(" > "))]); } }).observe({ type: "layout-shift", buffered: true }); });
    await p.goto("https://nottanrop-staging.webflow.io/produkt/" + s, { waitUntil: "load" }); await p.waitForSelector(".section-produkt-hero .nan-kjop_add", { state: "attached", timeout: 15000 }); await p.waitForTimeout(2500);
    const n = `${s} ${w}${rolig ? " reduced motion" : ""}: `, I = ".section-produkt-hero_image", K = ".nan-eske_knapp", bilde = (f) => process.env.SE && p.screenshot({ path: `${process.env.SE}/skrike-${s}-${w}${f}.png` });
    // where the box is against every line of text, now
    const les = () => p.evaluate(([I, K, T]) => { const r = document.querySelector(I).getBoundingClientRect(), k = document.querySelector(K), dekker = [];
      for (const e of document.querySelectorAll(T)) { const g = document.createRange(); g.selectNodeContents(e); const x = g.getBoundingClientRect(); if (x.width && r.left < x.right && r.right > x.left && r.top < x.bottom - 2 && r.bottom > x.top) dekker.push(e.className || e.tagName); }
      return { b: Math.round(r.width), x: Math.round(r.left), topp: Math.round(r.top + scrollY), oppe: k && k.getAttribute("aria-pressed"), dekker, hoyde: document.documentElement.scrollHeight, side: document.documentElement.scrollWidth <= innerWidth, vei: k && document.querySelector(".nan-skrike_krok").style.transform }; }, [I, K, TEKST]);
    const v = await p.evaluate((I) => { const h = document.querySelector(".section-produkt-hero"), c = getComputedStyle(h), i = document.querySelector(I); return { syn: c.visibility + c.opacity + c.position, src: i.currentSrc, last: i.complete && i.naturalWidth, alt: i.alt, hopp: window.__hopp, kilde: window.__kilde, scene: getComputedStyle(h, "::before").backgroundImage }; }, I);
    check(n + "the hero is visible and in the page's flow", v.syn.startsWith("visible1") && !v.syn.includes("fixed"), v);
    check(n + "shows the scene and the box, the phone files on phones, alt in Norwegian", /skrike-scene/.test(v.scene) && /skrike-eske/.test(v.src) && v.last > 0 && /-mobil/.test(v.src) === w < 600 && /-mobil/.test(v.scene) === w < 600 && /^Nøtteskrike/.test(v.alt), v);
    check(n + "nothing jumps while it loads", v.hopp <= .03 /* .0254 of it at 1024 is the drip under the hero (webflow/site/drips.js) */, v.kilde);
    await bilde(rolig ? "-rolig" : "");
    const a = await les(); check(n + "at rest the box covers no text", !a.dekker.length && a.side, a);
    if (rolig) check(n + "a calm still, no button", !(await p.locator(K).count()));
    else {
      const sum = Object.values(vekt).reduce((x, y) => x + y, 0); if (w < 600) check(n + `all the layers weigh ${Math.round(sum / 1000)} kB, under 350`, sum > 1e5 && sum < 35e4, vekt);
      // every frame of the movement, until the box has hung still for half a second
      const folg = () => p.evaluate(([I, T]) => new Promise((ferdig) => { const u = [], t0 = performance.now(); let sist = "", ro = t0;
        const linjer = [...document.querySelectorAll(T)].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [e.className || e.tagName, g.getBoundingClientRect()]; }).filter((x) => x[1].width);
        const f = (t) => { const v = document.querySelector(".nan-skrike_krok").style.transform, r = document.querySelector(I).getBoundingClientRect(); if (v !== sist) { sist = v; ro = t; }
          u.push({ g: parseFloat(v.slice(7)) || 0, dekker: linjer.filter(([, x]) => r.left < x.right && r.right > x.left && r.top < x.bottom - 2 && r.bottom > x.top).map((x) => x[0]) });
          t - ro > 500 && t - t0 > 900 || t - t0 > 12000 ? ferdig({ u, stille: t - ro > 500 }) : requestAnimationFrame(f); }; requestAnimationFrame(f); }), [I, TEKST]);
      const ut = async () => { if (w >= 600) { const r = await p.locator(K).boundingBox(); await p.mouse.move(r.x + r.width * .6, r.y + r.height * .4); } else await p.locator(K).tap(); };
      await p.locator(K).scrollIntoViewIfNeeded(); await ut();
      const sving = await folg(), c = await les(), xs = sving.u.map((q) => q.g).filter((g, i, l) => g !== l[i - 1]), snu = xs.filter((g, i) => i > 1 && (g - xs[i - 1]) * (xs[i - 1] - xs[i - 2]) < 0).length;
      await bilde("-oppe");
      check(n + (w >= 600 ? "mouse over" : "a tap") + " brings the box down and closer", c.oppe === "true" && c.topp > a.topp + 8 && c.b > a.b * 1.08 && c.hoyde === a.hoyde && c.side, [a, c]);
      check(n + "it swings a little and comes to rest", snu >= 2 && snu < 12 && sving.stille, { snu, sluttet: sving.stille, antall: xs.length });
      check(n + "no text covered at any point of the swing", !sving.u.some((q) => q.dekker.length), sving.u.find((q) => q.dekker.length));
      if (w >= 600) await p.mouse.move(5, 5); else await p.locator(K).tap();
      await folg(); const d = await les(); check(n + "the hero itself never scrolls", await p.evaluate(() => { const h = document.querySelector(".section-produkt-hero"); return !h.scrollLeft && !h.scrollTop; })); check(n + "and back to where it was", d.oppe === "false" && Math.abs(d.topp - a.topp) <= 1 && Math.abs(d.x - a.x) <= 1, [a, d]);
      await p.locator(K).focus(); await p.keyboard.press("Enter"); await folg(); const e = await les(); await p.keyboard.press("Escape"); const f = await les();
      check(n + "Enter hands it over, Escape takes it back", e.oppe === "true" && e.b > a.b * 1.08 && f.oppe === "false", [e, f]);
    }
    check(n + "no errors", !pf.length, pf); await p.close();
  };
  const j = ["gledespakke", "gledespakke-cashew"].flatMap((s) => [[s, 1440], [s, 1024], [s, 820], [s, 390], [s, 1920], [s, 1440, true]]).filter(([s, w]) => !process.env.BARE || process.env.BARE.split(",").includes(s + w));
  await Promise.all([0, 1, 2].map(async () => { while (j.length) await en(...j.shift()); }));
  await b.close(); console.log(feil ? feil + " failed" : "all passed"); process.exit(feil ? 1 : 0);
})();
