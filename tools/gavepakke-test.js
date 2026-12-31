// The gift box on the two gift pack pages (Lego 31 Dec 2026). Run: node tools/gavepakke-test.js   Pictures: SE=<folder> node …
const { chromium } = require("playwright");
let feil = 0; const check = (n, ok, d) => { if (!ok) feil++; console.log((ok ? "ok   " : "FAIL ") + n + (ok ? "" : "  → " + JSON.stringify(d))); };
(async () => {
  const b = await chromium.launch();
  const en = async (s, w, rolig) => {
    const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 }, hasTouch: w < 500, reducedMotion: rolig ? "reduce" : "no-preference" }), pf = []; p.on("pageerror", (e) => pf.push(e.message.slice(0, 100)));
    await p.goto("https://nottanrop-staging.webflow.io/produkt/" + s, { waitUntil: "load" }); await p.waitForSelector(".section-produkt-hero .nan-kjop_add", { state: "attached", timeout: 15000 }); await p.waitForTimeout(2500);
    const n = `${s} ${w}${rolig ? " reduced motion" : ""}: `, I = ".section-produkt-hero_image", K = ".nan-eske_knapp";
    const v = await p.evaluate((I) => { const h = document.querySelector(".section-produkt-hero"), c = getComputedStyle(h), i = document.querySelector(I); return { syn: c.visibility + c.opacity + c.position, bilde: getComputedStyle(i).content, src: i.currentSrc, last: i.complete && i.naturalWidth, alt: i.alt, side: document.documentElement.scrollWidth <= innerWidth }; }, I);
    check(n + "the hero is visible and in the page's flow", v.syn.startsWith("visible1") && !v.syn.includes("fixed"), v);
    check(n + "shows the box, the phone file on phones, alt in Norwegian", /gavepakke-/.test(v.bilde) && /gavepakke-/.test(v.src) && v.last > 0 && /-mobil/.test(v.src) === w < 768 && /^Gaveeske/.test(v.alt), v);
    if (process.env.SE) await p.screenshot({ path: `${process.env.SE}/eske-${s}-${w}${rolig ? "-rolig" : ""}.png` });
    if (rolig) check(n + "a calm still, no button", !(await p.locator(K).isVisible()));
    else {
      await p.locator(K).scrollIntoViewIfNeeded();
      const les = () => p.evaluate(([I, K]) => { const r = document.querySelector(I).getBoundingClientRect(), t = [...document.querySelectorAll(".section-produkt-hero_text h1, .section-produkt-hero_lead, .section-produkt-hero_price, .nan-kjop, .section-produkt-hero_actions")].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); });
        return { b: Math.round(r.width), topp: Math.round(r.top + scrollY), oppe: document.querySelector(K).getAttribute("aria-pressed"), dekker: t.some((x) => x.width && r.left < x.right && r.right > x.left && r.top < x.bottom - 2 && r.bottom > x.top), hoyde: document.documentElement.scrollHeight, side: document.documentElement.scrollWidth <= innerWidth }; }, [I, K]);
      const ro = async () => { await p.waitForTimeout(750); return les(); }, a = await ro();
      if (w >= 768) { const r = await p.locator(K).boundingBox(); await p.mouse.move(r.x + r.width * .75, r.y + r.height * .4, { steps: 4 }); } else await p.locator(K).tap();
      const c = await ro(); if (process.env.SE) await p.screenshot({ path: `${process.env.SE}/eske-${s}-${w}-oppe.png` });
      check(n + (w >= 768 ? "mouse over" : "a tap") + " pops the box up; it covers no text, moves nothing", c.oppe === "true" && c.topp < a.topp - 8 && !c.dekker && c.hoyde === a.hoyde && c.side, [a, c]);
      if (w >= 768) await p.mouse.move(5, 5); else await p.locator(K).tap();
      const d = await ro(); check(n + "and back again", d.oppe === "false" && Math.abs(d.topp - a.topp) <= 1, [a, d]);
      await p.locator(K).focus(); await p.keyboard.press("Enter"); const e = await ro(); await p.keyboard.press("Escape"); const f = await ro();
      check(n + "Enter lifts it, Escape puts it down", e.oppe === "true" && e.topp < a.topp - 8 && f.oppe === "false", [e, f]);
    }
    check(n + "no sideways scroll, no errors", v.side && !pf.length, pf); await p.close();
  };
  const j = ["gledespakke", "gledespakke-cashew"].flatMap((s) => [[s, 1440], [s, 1024], [s, 820], [s, 390], [s, 1440, true]]);
  await Promise.all([0, 1, 2].map(async () => { while (j.length) await en(...j.shift()); }));
  await b.close(); console.log(feil ? feil + " failed" : "all passed"); process.exit(feil ? 1 : 0);
})();
