// The hero's text on the live product pages (Lego 31 Dec 2026: «Build the price tag»): breadcrumb on one line with the jar's tag,
// brush stroke under the subtitle's last words, price tag, buy button. Run: node tools/herotekst-test.js [slug …]
const { chromium } = require("playwright");
const alle = ["mandelykke", "sunntella", "cashewdrom", "pistasjel", "cashewdrom-med-matcha", "cashewdrom-med-jordbaer"];
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : alle;
let feil = 0; const check = (n, ok, d) => { if (!ok) feil++; console.log((ok ? "ok   " : "FAIL ") + n + (ok ? "" : "  → " + JSON.stringify(d))); };
(async () => {
  const b = await chromium.launch();
  const en = async (s, w) => {
    const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 } }), pf = []; p.on("pageerror", (e) => pf.push(e.message.slice(0, 100)));
    await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: "layout-shift", buffered: true }); });
    await p.goto("https://nottanrop-staging.webflow.io/produkt/" + s, { waitUntil: "load" }); await p.waitForSelector(".section-produkt-hero.nan-pu .nan-kjop_add", { timeout: 15000 }); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const h = document.querySelector(".section-produkt-hero"), q = (x) => h.querySelector(x), cs = (x) => getComputedStyle(q(x));
      const L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const K = (x, bak) => { const a = L(cs(x).webkitTextFillColor), c = bak || L(cs(x).backgroundColor); return +((Math.max(a, c) + .05) / (Math.min(a, c) + .05)).toFixed(1); };
      const li = [...h.querySelectorAll(".nan-smuler li")].filter((e) => e.offsetHeight), po = q(".nan-poeng"), t = q(".section-produkt-hero_text").getBoundingClientRect();
      return { linjer: Math.max(...li.map((e) => e.getBoundingClientRect().top)) - Math.min(...li.map((e) => e.getBoundingClientRect().top)), lenker: li.filter((e) => e.querySelector("a[href]")).length,
        merke: K(".nan-smuler [aria-current]"), pris: K(".section-produkt-hero_price-value", L("251,247,243")), prisTekst: q(".section-produkt-hero_price").innerText.replace(/\s+/g, " ").trim(),
        knapp: K(".nan-kjop_add"), valgt: K(".nan-kjop_size input:checked + span"), valgtPris: K(".nan-kjop_size input:checked + span small", L(cs(".nan-kjop_size input:checked + span").backgroundColor)),
        poeng: po && [po.textContent, Math.round(po.getClientRects().length), po.getBoundingClientRect().right <= t.right + 3], cls: +window.__cls.toFixed(4), side: document.documentElement.scrollWidth <= innerWidth }; });
    const n = s + " " + w + ": ";
    check(n + "breadcrumb on one line, its links kept", r.linjer < 8 && r.lenker >= 1, r);
    check(n + "tag, price, button and chosen size read at 4.5:1", [r.merke, r.pris, r.knapp, r.valgt, r.valgtPris].every((k) => k >= 4.5), r);
    check(n + "price tag says «Fra … kr»", /^Fra \d+ kr$/.test(r.prisTekst), r.prisTekst);
    check(n + "brush stroke under the subtitle's last words, inside the column", !!r.poeng && r.poeng[1] === 1 && r.poeng[2], r.poeng);
    check(n + "page jump under .025, no sideways scroll, no errors", r.cls < .025 && r.side && !pf.length, [r.cls, r.side, pf]);
    // the tag follows the size: picked with the keyboard, then back again with a click; nothing below it moves
    const lapp = () => p.evaluate(() => { const h = document.querySelector(".section-produkt-hero"), l = h.querySelector(".section-produkt-hero_price"), v = h.querySelector(".nan-kjop_size input:checked + span"), t = h.querySelector(".section-produkt-hero_text").getBoundingClientRect(), rent = (x) => x.replace(/\s+/g, " ").trim();
      return { tekst: rent(l.innerText), valgt: rent(v.innerText), kjop: Math.round(h.querySelector(".nan-kjop").getBoundingClientRect().top + scrollY), hoyde: l.offsetHeight, inne: l.offsetWidth <= t.width, sving: l.getAnimations().length }; });
    const antall = await p.locator(".section-produkt-hero .nan-kjop_size").count(), for0 = await lapp();
    if (antall > 1) {
      await p.locator(".section-produkt-hero .nan-kjop_size input").first().focus();
      for (let i = 1; i < antall; i++) await p.keyboard.press("ArrowRight");
      const a = await lapp(); await p.evaluate(() => Promise.race([Promise.all(document.querySelector(".section-produkt-hero_price").getAnimations().map((x) => x.finished)), new Promise((r) => setTimeout(r, 6000))])); const c = await lapp();
      check(n + "tag follows the size picked with the keyboard, swings once, nothing moves", a.tekst === a.valgt && /^\d+ g \d+ kr$/.test(a.tekst) && a.sving === 1 && c.sving === 0 && c.kjop === for0.kjop && c.hoyde === for0.hoyde && c.inne, [for0, a, c]);
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.evaluate(() => document.querySelector(".section-produkt-hero .nan-kjop_size").click());
      const d = await lapp(); check(n + "back to the first size with a click; still for reduced motion", d.tekst === d.valgt && d.tekst !== a.tekst && d.sving === 0, d);
    } else check(n + "one size only: the tag keeps «Fra»", /^Fra /.test(for0.tekst), for0);
    await p.close();
  };
  const j = slugs.flatMap((s) => [1920, 1440, 1024, 820, 390].map((w) => [s, w]));
  await Promise.all([0, 1, 2, 3].map(async () => { while (j.length) await en(...j.shift()); }));
  await b.close(); console.log(feil ? feil + " failed" : "all passed"); process.exit(feil ? 1 : 0);
})();
