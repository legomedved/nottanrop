/* Kurven in a real browser: the live staging page with the LOCAL handlekurv.js / produktside.js swapped in.
   Run: node tools/kurv-test.js <out-dir>       (screenshots go to out-dir; exit code 1 on any failed check)
   Carts are real Shopify carts (not orders); each run starts with an empty browser, so an empty cart. */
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
  await p.route(/webflow\/butikk\/(handlekurv|produktside)\.js/, (r) => r.abort()); // the published versions
  if (opts.avbrytForslag) await p.route(/graphql\.json/, (r) => (/query forslag/.test(r.request().postData() || "") ? r.abort() : r.continue()));
  if (opts.foer) await p.addInitScript(opts.foer);
  await p.addInitScript(() => {
    window.__hendelser = [];
    document.addEventListener("nankurv:add", (e) => window.__hendelser.push(e.detail));
  });
  await p.goto(STAGING + url, { waitUntil: "networkidle" });
  await p.addScriptTag({ content: lokal("handlekurv.js") });
  if (opts.produktside) await p.addScriptTag({ content: lokal("produktside.js") });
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
const tekst = (p, sel) => p.$eval(sel, (e) => e.textContent).then(nbsp).catch(() => null);
const synlig = (p, sel) => p.$eval(sel, (e) => !e.hidden && e.offsetParent !== null).catch(() => false);

async function frakt(b) {
  const p = await side(b, "/produkt/sunntella?butikk", { width: 1440, height: 900 });
  await p.evaluate(() => NanKurv.open());
  sjekk("empty cart: no free-shipping bar", !(await synlig(p, ".nan-kurv_frakt")));
  await p.evaluate(() => NanKurv.close());
  const s100 = await variant(p, "sunntella", "100g");
  await p.click(".nan-kjop_add"); // the buy box, default size
  await p.waitForFunction(() => window.__hendelser.length > 0, null, { timeout: 15000 }).catch(() => {});
  const h = await p.evaluate(() => window.__hendelser[0]);
  sjekk("buy box add fires nankurv:add with kilde produktside", h && h.kilde === "produktside" && h.handle === "sunntella" && h.antall === 1, h);
  await p.evaluate(() => NanKurv.close());
  // reset to a known cart: drop to exactly one Sunntella 100 g by building a fresh cart
  await p.evaluate(() => localStorage.removeItem("nan-kurv-id"));
  await p.evaluate((v) => NanKurv.add(v, 1), s100);
  await p.evaluate(() => NanKurv.open());
  const sub = await p.evaluate(() => Math.round(parseFloat(document.querySelector("[data-sum]").textContent.replace(/[^\d,]/g, "").replace(",", "."))));
  sjekk("bar text: «N kr unna fri frakt»", (await tekst(p, ".nan-kurv_frakttekst")) === (1000 - sub).toLocaleString("nb-NO").replace(/ /g, " ") + " kr unna fri frakt", await tekst(p, ".nan-kurv_frakttekst"));
  const bar = await p.$eval(".nan-kurv_bar", (e) => [e.getAttribute("role"), e.getAttribute("aria-valuenow"), e.getAttribute("aria-valuemax"), e.getAttribute("aria-label")]).catch(() => null);
  sjekk("progressbar semantics", bar && bar[0] === "progressbar" && +bar[1] === sub && bar[2] === "1000" && bar[3] === "Mot fri frakt", bar);
  sjekk("fee line", (await tekst(p, ".nan-kurv_note")) === "Frakt 75 kr · fri over 1 000 kr (Norge). Du betaler trygt hos Shopify.", await tekst(p, ".nan-kurv_note"));
  await p.waitForTimeout(700); // the drawer slides in (.45s)
  await p.screenshot({ path: path.join(out, "kurv-desk.png") });
  await p.evaluate((v) => NanKurv.add(v, 9), s100); // 10 × 100 g ≥ 1 000 kr
  await p.waitForTimeout(500);
  sjekk("reached: «Fri frakt. Helt Nøtta bærer pakka.»", (await tekst(p, ".nan-kurv_frakttekst")) === "Fri frakt. Helt Nøtta bærer pakka.", await tekst(p, ".nan-kurv_frakttekst"));
  await p.close();
}

(async () => {
  const b = await chromium.launch();
  const kun = process.env.KURV_TEST;
  try {
    if (!kun || kun === "frakt") await frakt(b);
  } finally { await b.close(); }
  console.log(feil ? `\n${feil} failed` : "\nall passed");
  process.exit(feil ? 1 : 0);
})();
