/* Kurven in a real browser: the live staging page with the LOCAL handlekurv.js / produktside.js swapped in.
   Run: node tools/kurv-test.js <out-dir>       (screenshots go to out-dir; exit code 1 on any failed check)
   Carts are real Shopify carts (not orders); each run starts with an empty browser, so an empty cart.
   KURV_PUBLISERT=1: test the scripts as published on staging instead (nothing swapped in). */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = process.argv[2] || ".";
const STAGING = "https://nottanrop-staging.webflow.io";
const lokal = (f) => fs.readFileSync(path.join(__dirname, "../webflow/butikk", f), "utf8");
const nbsp = (s) => String(s).replace(/ | /g, " ").trim();
let feil = 0;
function sjekk(navn, ok, detalj) { console.log((ok ? "PASS " : "FAIL ") + navn + (ok ? "" : "  → " + JSON.stringify(detalj))); if (!ok) feil++; }

async function side(b, url, vp, opts = {}) {
  const p = await b.newPage({ viewport: vp });
  p.on("pageerror", (e) => console.log("pageerror", e.message));
  const pub = !!process.env.KURV_PUBLISERT;
  if (!pub) await p.route(/webflow\/butikk\/(handlekurv|produktside)\.js/, (r) => r.abort()); // the published versions
  if (opts.avbrytForslag) await p.route(/graphql\.json/, (r) => (/query forslag/.test(r.request().postData() || "") ? r.abort() : r.continue()));
  if (opts.forsinkForslag) await p.route(/graphql\.json/, (r) => (/query forslag/.test(r.request().postData() || "") ? setTimeout(() => r.continue(), opts.forsinkForslag) : r.continue()));
  if (opts.lager) await p.route(/graphql\.json/, async (r) => { // rewrite Shopify's stock answer for the product query
    if (!/product\(handle: \$h\)/.test(r.request().postData() || "")) return r.continue();
    const res = await r.fetch(), j = await res.json();
    if (j.data && j.data.product) j.data.product.variants.nodes.forEach(opts.lager);
    r.fulfill({ response: res, json: j });
  });
  if (opts.foer) await p.addInitScript(opts.foer);
  await p.addInitScript(() => {
    window.__hendelser = [];
    document.addEventListener("nankurv:add", (e) => window.__hendelser.push(e.detail));
  });
  await p.goto(STAGING + url, { waitUntil: "networkidle" });
  if (opts.cfg) await p.evaluate(opts.cfg); // after nanshopcfg has set window.NAN_SHOP, before our scripts read it
  if (!pub) {
    await p.addScriptTag({ content: lokal("handlekurv.js") });
    if (opts.produktside) await p.addScriptTag({ content: lokal("produktside.js") });
  }
  await p.waitForSelector(".nan-kjop_add", { timeout: 15000 }).catch(() => {});
  return p;
}
// variant id for a handle + size, read through the page's own Storefront token
const variant = (p, handle, tittel) => p.evaluate(async ([handle, tittel]) => {
  const c = window.NAN_SHOP;
  const r = await fetch("https://" + c.domain + "/api/2025-10/graphql.json", { method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": c.token },
    body: JSON.stringify({ query: 'query($h:String!){product(handle:$h){variants(first:20){nodes{id title}}}}', variables: { h: handle } }) });
  const j = await r.json();
  return j.data.product.variants.nodes.find((v) => v.title.replace(/\s/g, "") === tittel).id;
}, [handle, tittel]);
// the n-th cheapest size in stock right now (stock moves; tests must not depend on one jar): { id, tittel }
const paaLager = (p, handle, n = 0) => p.evaluate(async ([handle, n]) => {
  const c = window.NAN_SHOP;
  const r = await fetch("https://" + c.domain + "/api/2025-10/graphql.json", { method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": c.token },
    body: JSON.stringify({ query: 'query($h:String!){product(handle:$h){variants(first:20){nodes{id title availableForSale currentlyNotInStock price{amount}}}}}', variables: { h: handle } }) });
  const vs = (await r.json()).data.product.variants.nodes.filter((v) => v.availableForSale && !v.currentlyNotInStock)
    .sort((a, b) => a.price.amount - b.price.amount);
  return { id: vs[n].id, tittel: vs[n].title.replace(/\s/g, "").replace(/(\d)g$/, "$1 g") };
}, [handle, n]);
const tekst = (p, sel) => p.$eval(sel, (e) => e.textContent).then(nbsp).catch(() => null);
const synlig = (p, sel) => p.$eval(sel, (e) => !e.hidden && e.offsetParent !== null).catch(() => false);

async function frakt(b) {
  const p = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 });
  await p.evaluate(() => NanKurv.open());
  sjekk("empty cart: no free-shipping bar", !(await synlig(p, ".nan-kurv_frakt")));
  await p.evaluate(() => NanKurv.close());
  const billig = (await paaLager(p, "mandelykke")).id;
  await p.click(".nan-kjop_add"); // the buy box, default size
  await p.waitForFunction(() => window.__hendelser.length > 0, null, { timeout: 15000 }).catch(() => {});
  const h = await p.evaluate(() => window.__hendelser[0]);
  sjekk("buy box add fires nankurv:add with kilde produktside", h && h.kilde === "produktside" && h.handle === "sunntella" && h.antall === 1, h);
  await p.evaluate(() => NanKurv.close());
  // reset to a known cart: exactly one cheap jar, in a fresh cart
  await p.evaluate(() => localStorage.removeItem("nan-kurv-id"));
  await p.evaluate((v) => NanKurv.add(v, 1), billig);
  await p.evaluate(() => NanKurv.open());
  const sub = await p.evaluate(() => Math.round(parseFloat(document.querySelector("[data-sum]").textContent.replace(/[^\d,]/g, "").replace(",", "."))));
  sjekk("bar text: «N kr unna fri frakt»", (await tekst(p, ".nan-kurv_frakttekst")) === (1000 - sub).toLocaleString("nb-NO").replace(/ /g, " ") + " kr unna fri frakt", await tekst(p, ".nan-kurv_frakttekst"));
  const bar = await p.$eval(".nan-kurv_bar", (e) => [e.getAttribute("role"), e.getAttribute("aria-valuenow"), e.getAttribute("aria-valuemax"), e.getAttribute("aria-label")]).catch(() => null);
  sjekk("progressbar semantics", bar && bar[0] === "progressbar" && +bar[1] === sub && bar[2] === "1000" && bar[3] === "Mot fri frakt", bar);
  sjekk("fee line", (await tekst(p, ".nan-kurv_note")) === "Frakt 75 kr · fri over 1 000 kr (Norge). Grensen regnes etter rabattkode. Du betaler trygt hos Shopify.", await tekst(p, ".nan-kurv_note"));
  await p.waitForTimeout(700); // the drawer slides in (.45s)
  await p.screenshot({ path: path.join(out, "kurv-desk.png") });
  await p.evaluate((v) => NanKurv.add(v, 13), billig); // 14 × ≥ 79 kr ≥ 1 000 kr
  await p.waitForTimeout(500);
  sjekk("reached: «Fri frakt. Helt Nøtta bærer pakka.»", (await tekst(p, ".nan-kurv_frakttekst")) === "Fri frakt. Helt Nøtta bærer pakka.", await tekst(p, ".nan-kurv_frakttekst"));
  await p.close();
}

const rader = (p) => p.$$eval(".nan-kurv_forslag-rad", (rs) => rs.map((r) => r.textContent.replace(/\s+/g, " ").trim()));

async function forslag(b) {
  const p = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 });
  await p.evaluate((v) => NanKurv.add(v, 1), (await paaLager(p, "sunntella")).id);
  const mBillig = await paaLager(p, "mandelykke"); // in stock, old label or new: the drawer offers what can be bought
  await p.evaluate(() => NanKurv.open());
  await p.waitForSelector(".nan-kurv_forslag-rad", { timeout: 15000 }).catch(() => {});
  let r = await rader(p);
  sjekk("two suggestions under «Passer godt med»", r.length === 2 && (await tekst(p, ".nan-kurv_forslag h3")) === "Passer godt med", r);
  sjekk("first suggestion is Mandelykke, never Sunntella", r[0] && /^Mandelykke/.test(r[0]) && !r.some((x) => /Sunntella/.test(x)), r);
  await p.click(".nan-kurv_forslag-rad .nan-kurv_pluss");
  await p.waitForFunction(() => window.__hendelser.some((h) => h.kilde === "kurv-forslag"), null, { timeout: 15000 }).catch(() => {});
  const h = await p.evaluate(() => window.__hendelser.find((x) => x.kilde === "kurv-forslag"));
  sjekk("[+] fires nankurv:add with kilde kurv-forslag", h && h.handle === "mandelykke" && h.antall === 1, h);
  const linjer = await p.$$eval(".nan-kurv_line h3", (hs) => hs.map((x) => x.textContent));
  sjekk("Mandelykke is now in the cart", linjer.includes("Mandelykke"), linjer);
  await p.waitForTimeout(300);
  sjekk("live region confirms (the cheapest Mandelykke in stock, old label included)", nbsp(await p.$eval(".nan-sr", (e) => e.textContent)) === "Mandelykke " + mBillig.tittel + " lagt i kurven.", [await p.$eval(".nan-sr", (e) => e.textContent), mBillig.tittel]);
  await p.waitForFunction(() => document.querySelectorAll(".nan-kurv_forslag-rad").length && ![...document.querySelectorAll(".nan-kurv_forslag-rad")].some((x) => /Mandelykke/.test(x.textContent)), null, { timeout: 15000 }).catch(() => {});
  r = await rader(p);
  sjekk("a new suggestion takes the freed place", r.length >= 1 && !r.some((x) => /Mandelykke|Sunntella/.test(x)), r);
  await p.close();

  // phone, three lines: «Til kassen» stays in view
  const m = await side(b, "/produkt/sunntella?butikk", { width: 390, height: 844 });
  for (const [hd, n] of [["sunntella", 0], ["mandelykke", 0], ["mandelykke", 1]]) { const id = (await paaLager(m, hd, n)).id; await m.evaluate((v) => NanKurv.add(v, 1), id); }
  await m.evaluate(() => NanKurv.open());
  await m.waitForSelector(".nan-kurv_forslag-rad", { timeout: 15000 }).catch(() => {});
  await m.waitForTimeout(700);
  const kb = await m.$eval(".nan-kurv_kasse", (e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom]; });
  sjekk("phone: «Til kassen» fully in view with three lines and suggestions", kb[0] >= 0 && kb[1] <= 844, kb);
  await m.screenshot({ path: path.join(out, "kurv-mob.png") });
  await m.close();

  // suggestions request fails: the cart still works
  const f = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 }, { avbrytForslag: true });
  await f.evaluate((v) => NanKurv.add(v, 1), (await paaLager(f, "sunntella")).id);
  await f.evaluate(() => NanKurv.open());
  await f.waitForTimeout(2500);
  const href = await f.$eval(".nan-kurv_kasse", (e) => e.getAttribute("href"));
  sjekk("suggestions fail: lines shown, checkout link set, no empty box", (await f.$$(".nan-kurv_line")).length === 1 && href && href !== "#" && !(await synlig(f, ".nan-kurv_forslag")), href);
  await f.close();
}

// review findings: a broken setting, a late answer, a double tap
async function robust(b) {
  const p = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 }, {
    cfg: () => { window.NAN_SHOP.par = { sunntella: "mandelykke" }; window.NAN_SHOP.fraktfri = { belop: 1 }; }
  });
  sjekk("broken NAN_SHOP.par / fraktfri: the buy box still appears", (await p.$$(".nan-kjop_add")).length === 1);
  await p.evaluate(async (v) => { try { await NanKurv.add(v, 1); } catch (e) { window.__feil = String(e); } }, (await paaLager(p, "sunntella")).id);
  await p.evaluate(() => NanKurv.open());
  await p.waitForTimeout(1500);
  const href = await p.$eval(".nan-kurv_kasse", (e) => e.getAttribute("href"));
  sjekk("broken settings: checkout link still works", href && href !== "#" && !(await p.evaluate(() => window.__feil)), href);
  sjekk("broken settings: no NaN, no false «Fri frakt»", /fri over 1 000 kr/.test(await tekst(p, ".nan-kurv_note")) && /unna fri frakt$/.test(await tekst(p, ".nan-kurv_frakttekst")), await tekst(p, ".nan-kurv_note"));
  await p.close();

  // the last line goes while the suggestions are still on their way: no «Passer godt med» under an empty cart
  const t = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 }, { forsinkForslag: 2500 });
  await t.evaluate((v) => NanKurv.add(v, 1), (await paaLager(t, "sunntella")).id);
  await t.evaluate(() => NanKurv.open());
  await t.waitForTimeout(400);
  await t.click(".nan-kurv_line .nan-antall button:first-child"); // − to 0
  await t.waitForTimeout(4000);
  sjekk("empty cart after a late answer: no suggestions", (await t.$$(".nan-kurv_line")).length === 0 && !(await synlig(t, ".nan-kurv_forslag")), await rader(t));
  await t.close();

  // [+] once = one jar, even while the next suggestions are loading
  const d = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 }, { forsinkForslag: 2500 });
  await d.evaluate((v) => NanKurv.add(v, 1), (await paaLager(d, "sunntella")).id);
  await d.evaluate(() => NanKurv.open());
  await d.waitForSelector(".nan-kurv_forslag-rad", { timeout: 15000 });
  await d.click(".nan-kurv_forslag-rad .nan-kurv_pluss");
  await d.waitForFunction(() => window.__hendelser.some((h) => h.kilde === "kurv-forslag"), null, { timeout: 15000 });
  const forsteRad = await d.$eval(".nan-kurv_forslag-rad", (r) => ({ t: r.textContent, av: r.querySelector("button").disabled }));
  sjekk("[+] stays disabled until fresh suggestions replace the row", !/Mandelykke/.test(forsteRad.t) || forsteRad.av, forsteRad);
  await d.close();
}

async function produktside(b) {
  const p = await side(b, "/produkt/mandelykke?butikk", { width: 1440, height: 900 }, {
    produktside: true,
    cfg: () => { window.NAN_SHOP.par = { mandelykke: ["pistasjel", "sunntella", "gledespakke"] }; }
  });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); // the cards load near the bottom
  await p.waitForSelector(".nan-relatert .produkt-kort", { timeout: 20000 }).catch(() => {});
  const forste = await p.$eval(".nan-relatert .produkt-kort", (a) => a.getAttribute("href")).catch(() => null);
  // published mode can't set NAN_SHOP.par before the scripts read it, so the default pairing (Sunntella) comes first
  const vent = process.env.KURV_PUBLISERT ? "/produkt/sunntella" : "/produkt/pistasjel";
  sjekk("product page pairings come from the cart's PAR", forste === vent, forste);
  await p.close();
}

// free shipping in the strategic places: top bar, the line under «Legg i kurven», the add confirmation
async function steder(b) {
  const p = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 });
  sjekk("top bar: «Fri frakt over 1 000 kr til jul»", (await tekst(p, ".nan-topbar-frakt")) === "Fri frakt over 1 000 kr til jul", await tekst(p, ".nan-topbar-frakt"));
  sjekk("top bar keeps «Nettbutikken er åpen.»", (await tekst(p, ".nav-topbar-text")) === "Nettbutikken er åpen.", await tekst(p, ".nav-topbar-text"));
  sjekk("buy box line, empty cart", (await tekst(p, ".nan-kjop_frakt")) === "Fri frakt over 1 000 kr (Norge), ellers 75 kr.", await tekst(p, ".nan-kjop_frakt"));
  await p.screenshot({ path: path.join(out, "frakt-tom.png") });
  await p.click(".nan-kjop_add");
  await p.waitForFunction(() => /i kurven|forhåndsbestilt/.test(document.querySelector(".nan-kjop_msg").textContent), null, { timeout: 15000 }).catch(() => {});
  const sub = await p.evaluate(() => Math.round(parseFloat(document.querySelector("[data-sum]").textContent.replace(/[^\d,]/g, "").replace(",", "."))));
  const vent = "Du er " + nbsp((1000 - sub).toLocaleString("nb-NO")) + " kr unna fri frakt.";
  sjekk("buy box line after an add: «Du er N kr unna fri frakt.»", (await tekst(p, ".nan-kjop_frakt")) === vent, [await tekst(p, ".nan-kjop_frakt"), vent]);
  const kv = await p.$eval(".nan-kjop_msg", (m) => { const s = m.querySelector(".nan-sr"); return s ? s.textContent.replace(/\s/g, " ") : null; }).catch(() => null);
  sjekk("the confirmation tells screen readers the distance, once", kv === " " + vent, kv);
  await p.screenshot({ path: path.join(out, "frakt-lagt.png") });
  await p.close();
  const m = await side(b, "/produkt/sunntella?butikk", { width: 390, height: 844 });
  sjekk("mobile: the buy box line is there", (await tekst(m, ".nan-kjop_frakt")) === "Fri frakt over 1 000 kr (Norge), ellers 75 kr.", await tekst(m, ".nan-kjop_frakt"));
  await m.$eval(".nan-kjop", (e) => e.scrollIntoView({ block: "center" })).catch(() => {});
  await m.screenshot({ path: path.join(out, "frakt-mobil.png") });
  await m.close();
}

// the hero buy box (15 Dec): only sizes in stock, one row, light to heavy; price only; no Spleis line; «Fra» = cheapest shown
async function kjopsboks(b) {
  const p = await side(b, "/produkt/mandelykke?butikk", { width: 1440, height: 900 });
  const chips = await p.$$eval(".section-produkt-hero_actions .nan-kjop_size", (ls) => ls.map((l) => ({
    str: l.querySelector("span").firstChild.textContent.replace(/\s+/g, " ").trim(),
    under: l.querySelector("small").textContent.replace(/\s/g, " ").trim(), av: l.querySelector("input").disabled })));
  const g = (t) => { const m = t.replace(/\s/g, "").match(/^(?:(\d+)×)?(\d+)g$/); return m ? (m[1] ? +m[1] : 1) * +m[2] : NaN; };
  const knapp = await tekst(p, ".section-produkt-hero_actions .nan-kjop_add");
  sjekk("buy box: chips show a price and nothing else", chips.length > 0 && chips.every((c) => /^\d[\d ]* kr$/.test(c.under) && !c.av), chips);
  sjekk("buy box: one row, light to heavy", !(await p.$(".nan-kjop_gamle")) && chips.every((c, i) => !i || g(chips[i - 1].str) < g(c.str)), chips.map((c) => c.str));
  sjekk("buy box: Mandelykke shows what's in stock (85, 230, 350, 700 g today)", JSON.stringify(chips.map((c) => c.str)) === JSON.stringify(["85 g", "230 g", "350 g", "700 g"]) && knapp === "Legg i kurven", [chips.map((c) => c.str), knapp]);
  sjekk("hero: no Spleis line", !(await synlig(p, ".section-produkt-hero_note")));
  const fra = await tekst(p, ".section-produkt-hero_price-value");
  const billigst = Math.min(...chips.map((c) => +c.under.replace(/\D/g, "")));
  sjekk("hero: «Fra» is the cheapest size shown", fra === String(billigst), [fra, billigst]);
  await p.screenshot({ path: path.join(out, "kjopsboks.png") });
  await p.close();
  // nothing in stock, Shopify sells out of stock → the preorder button, new sizes only (old labels never preorder)
  const f = await side(b, "/produkt/mandelykke?butikk", { width: 1440, height: 900 }, { lager: (v) => { v.availableForSale = true; v.currentlyNotInStock = true; } });
  const fs2 = await f.$$eval(".section-produkt-hero_actions .nan-kjop_size span", (ss) => ss.map((s) => s.firstChild.textContent.trim()));
  sjekk("nothing in stock: «Forhåndsbestill», new sizes only", (await tekst(f, ".section-produkt-hero_actions .nan-kjop_add")) === "Forhåndsbestill" &&
    JSON.stringify(fs2) === JSON.stringify(["100 g", "250 g", "400 g", "700 g"]) && (await synlig(f, ".section-produkt-hero_actions .nan-kjop_forhand")), fs2);
  await f.screenshot({ path: path.join(out, "kjopsboks-forhand.png") });
  await f.close();
  // nothing to buy at all
  const u = await side(b, "/produkt/mandelykke?butikk", { width: 1440, height: 900 }, { lager: (v) => { v.availableForSale = false; } });
  const ub = await u.$eval(".section-produkt-hero_actions .nan-kjop_add", (x) => [x.textContent, x.disabled]).catch(() => null);
  sjekk("sold out: no chips, «Utsolgt akkurat nå» disabled", ub && ub[0] === "Utsolgt akkurat nå" && ub[1] && !(await u.$(".section-produkt-hero_actions .nan-kjop_size")), ub);
  await u.close();
}

(async () => {
  const b = await chromium.launch();
  const kun = process.env.KURV_TEST;
  try {
    if (!kun || kun === "frakt") await frakt(b);
    if (!kun || kun === "forslag") await forslag(b);
    if (!kun || kun === "produktside") await produktside(b);
    if (!kun || kun === "robust") await robust(b);
    if (!kun || kun === "steder") await steder(b);
    if (!kun || kun === "kjopsboks") await kjopsboks(b);
  } finally { await b.close(); }
  console.log(feil ? `\n${feil} failed` : "\nall passed");
  process.exit(feil ? 1 : 0);
})();
