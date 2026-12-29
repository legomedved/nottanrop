/* Kurven: decision logic (threshold schedule, slug lookup, suggestions). Run: node --test tools/kurv-logikk-test.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");

function last(nanShop) {
  const ctx = {
    window: nanShop ? { NAN_SHOP: nanShop } : {}, document: {}, location: { search: "" }, console,
    sessionStorage: { getItem() { return null; }, setItem() {}, removeItem() {} }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../webflow/butikk/handlekurv.js"), "utf8"), ctx);
  const L = ctx.window.NanKurvLogikk;
  // results come from another realm (vm); copy them into this one so deepEqual compares values
  const plain = (x) => JSON.parse(JSON.stringify(x));
  return { ...L, PAR: plain(L.PAR), velgForslag: (o) => plain(L.velgForslag(o)), visStorrelser: (v) => plain(L.visStorrelser(v)) };
}
const L = last();

function v(tittel, pris, tilgjengelig = true, forhand = false) { return { id: "gid://v/" + tittel + pris, tittel, pris, tilgjengelig, forhand }; }
function k(handle, varianter) { return { handle, tittel: handle, bilde: null, varianter }; }
const KAND = {
  "mandelykke": k("mandelykke", [v("100g", 89), v("250g", 129), v("400g", 199), v("700g", 329)]),
  "cashewdrom-med-jordbaer": k("cashewdrom-med-jordbaer", [v("100g", 119), v("250g", 179)]),
  "gledespakke": k("gledespakke", [v("3×250g", 479), v("3×400g", 729)]),
  "gledespakke-cashew": k("gledespakke-cashew", [v("3×250g", 529)]),
  "pistasjel": k("pistasjkrem", [v("100g", 189), v("250g", 309)]),
  "cashewdrom-med-matcha": k("cashewdrom-med-matcha", [v("100g", 119), v("250g", 179)]),
  "sunntella": k("sunntella", [v("100g", 109)]),
  "cashewdrom": k("cashewdrom", [v("100g", 99)])
};
const slugs = (r) => r.map((f) => f.slug);

test("fraktfriBelop: 1000 kr until Christmas Eve 23:59 Oslo, 1200 from 25 Dec", () => {
  assert.equal(L.fraktfriBelop(new Date("2026-12-24T22:59:00Z")), 1000);
  assert.equal(L.fraktfriBelop(new Date("2026-12-24T23:00:00Z")), 1200);
});
test("fraktfriBelop: a number in config wins", () => {
  assert.equal(L.fraktfriBelop(new Date("2026-12-05T12:00:00Z"), 899), 899);
});
test("slugFraHandle maps Shopify handles to Webflow slugs", () => {
  assert.equal(L.slugFraHandle("pistasjkrem"), "pistasjel");
  assert.equal(L.slugFraHandle("finnes-ikke"), null);
});
test("PAR is exposed", () => {
  assert.deepEqual(Array.from(L.PAR.sunntella), ["mandelykke", "cashewdrom-med-jordbaer", "gledespakke"]);
});
test("Sunntella in cart: smallest Mandelykke and jordbær, no free-shipping tag", () => {
  const r = L.velgForslag({ cartSlugs: ["sunntella"], par: L.PAR, kandidater: KAND, subtotal: 159, terskel: 1000 });
  assert.deepEqual(slugs(r), ["mandelykke", "cashewdrom-med-jordbaer"]);
  assert.equal(r[0].variant.tittel, "100g"); assert.equal(r[0].tilFriFrakt, false);
  assert.equal(r[1].variant.tittel, "100g"); assert.equal(r[1].tilFriFrakt, false);
});
test("one size that reaches the threshold is shown with the tag", () => {
  const r = L.velgForslag({ cartSlugs: ["gledespakke"], par: L.PAR, kandidater: KAND, subtotal: 479, terskel: 1000 });
  assert.deepEqual(slugs(r), ["gledespakke-cashew", "pistasjel"]);
  assert.equal(r[0].tilFriFrakt, true);
  assert.equal(r[1].variant.pris, 189); assert.equal(r[1].tilFriFrakt, false);
});
test("cheapest size that reaches the threshold, not the dearest", () => {
  const r = L.velgForslag({ cartSlugs: ["sunntella"], par: L.PAR, kandidater: KAND, subtotal: 850, terskel: 1000 });
  assert.equal(r[0].slug, "mandelykke"); assert.equal(r[0].variant.pris, 199); assert.equal(r[0].tilFriFrakt, true);
});
test("never suggests a product already in the cart", () => {
  const r = L.velgForslag({ cartSlugs: ["sunntella", "mandelykke"], par: L.PAR, kandidater: KAND, subtotal: 248, terskel: 1000 });
  assert.ok(!slugs(r).includes("mandelykke") && !slugs(r).includes("sunntella"));
  assert.deepEqual(slugs(r), ["cashewdrom-med-jordbaer", "gledespakke"]);
});
test("alt utsolgt gir tom liste", () => {
  const ut = {}; for (const s in KAND) ut[s] = k(KAND[s].handle, KAND[s].varianter.map((x) => ({ ...x, tilgjengelig: false })));
  assert.deepEqual(L.velgForslag({ cartSlugs: ["sunntella"], par: L.PAR, kandidater: ut, subtotal: 159, terskel: 1000 }), []);
});
test("sold-out product is skipped and the next pairing takes its place", () => {
  const kand = { ...KAND, mandelykke: k("mandelykke", KAND.mandelykke.varianter.map((x) => ({ ...x, tilgjengelig: false }))) };
  const r = L.velgForslag({ cartSlugs: ["sunntella"], par: L.PAR, kandidater: kand, subtotal: 159, terskel: 1000 });
  assert.deepEqual(slugs(r), ["cashewdrom-med-jordbaer", "gledespakke"]);
});
test("ukjent handle gir ingen forslag", () => {
  assert.deepEqual(L.velgForslag({ cartSlugs: [], par: L.PAR, kandidater: KAND, subtotal: 89, terskel: 1000 }), []);
});
test("missing candidate data is skipped, not a crash", () => {
  const r = L.velgForslag({ cartSlugs: ["sunntella"], par: L.PAR, kandidater: {}, subtotal: 159, terskel: 1000 });
  assert.deepEqual(r, []);
});
test("past the threshold: cheapest size, no tag", () => {
  const r = L.velgForslag({ cartSlugs: ["gledespakke"], par: L.PAR, kandidater: KAND, subtotal: 1200, terskel: 1000 });
  assert.equal(r[0].slug, "gledespakke-cashew"); assert.equal(r[0].tilFriFrakt, false);
  assert.equal(r[1].variant.pris, 189);
});
test("a preorder size that can be bought is suggested and flagged", () => {
  const kand = { ...KAND, mandelykke: k("mandelykke", [v("100g", 89, true, true)]) };
  const r = L.velgForslag({ cartSlugs: ["sunntella"], par: L.PAR, kandidater: kand, subtotal: 159, terskel: 1000 });
  assert.equal(r[0].variant.forhand, true);
});

/* Malformed NAN_SHOP values (people edit nanshopcfg by hand): never a crash, never a false «Fri frakt». */
const DES5 = new Date("2026-12-05T12:00:00Z");
test("fraktfri: an empty schedule falls back to the default", () => { assert.equal(L.fraktfriBelop(DES5, []), 1000); });
test("fraktfri: an object instead of a schedule falls back to the default", () => { assert.equal(L.fraktfriBelop(DES5, { belop: 900 }), 1000); });
test("fraktfri: a string falls back to the default (no NaN)", () => { assert.equal(L.fraktfriBelop(DES5, "1000"), 1000); });
test("fraktfri: a schedule entry without a number falls back to the default", () => { assert.equal(L.fraktfriBelop(DES5, [{ til: "2027-01-01", belop: "x" }, { belop: 1200 }]), 1000); });
test("par: a broken entry is ignored, good entries override, the rest stay default", () => {
  const M = last({ par: { sunntella: "mandelykke", mandelykke: ["pistasjel"] } });
  assert.deepEqual(M.PAR.sunntella, ["mandelykke", "cashewdrom-med-jordbaer", "gledespakke"]);
  assert.deepEqual(M.PAR.mandelykke, ["pistasjel"]);
  assert.deepEqual(M.PAR.cashewdrom, ["cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "gledespakke-cashew"]);
});
test("par: not an object at all → defaults", () => {
  const M = last({ par: "tull" });
  assert.deepEqual(M.PAR.sunntella, ["mandelykke", "cashewdrom-med-jordbaer", "gledespakke"]);
});

/* Free shipping in more places: top bar and the line under «Legg i kurven». Spaces are compared as plain spaces. */
const ns = (s) => String(s).replace(/ | /g, " ");
test("top bar: «Fri frakt over 1 000 kr til jul» before Christmas", () => { assert.equal(ns(L.toppTekst(DES5)), "Fri frakt over 1 000 kr til jul"); });
test("top bar: «Fri frakt over 1 200 kr» from 25 Dec", () => { assert.equal(ns(L.toppTekst(new Date("2026-12-24T23:00:00Z"))), "Fri frakt over 1 200 kr"); });
test("top bar: a plain number in config has no «til jul»", () => { assert.equal(ns(L.toppTekst(DES5, 899)), "Fri frakt over 899 kr"); });
test("top bar: a label that isn't text is ignored", () => { assert.equal(ns(L.toppTekst(DES5, [{ til: "2027-01-01", belop: 900, merke: 5 }, { belop: 1200 }])), "Fri frakt over 900 kr"); });
test("buy box line: empty cart", () => { assert.equal(ns(L.kjopTekst(0, 1000, 75)), "Fri frakt over 1 000 kr (Norge), ellers 75 kr."); });
test("buy box line: under the threshold", () => { assert.equal(ns(L.kjopTekst(109, 1000, 75)), "Du er 891 kr unna fri frakt."); });
test("buy box line: at the threshold", () => { assert.equal(ns(L.kjopTekst(1000, 1000, 75)), "Du har fri frakt."); });

/* Buy box (15 Dec): only what can be bought now, new and old labels in one row, light to heavy.
   Nothing in stock: the preorder sizes, and the button says «Forhåndsbestill». */
const sv = (tittel, tilgjengelig, forhand = false) => ({ tittel, tilgjengelig, forhand });
const titler = (r) => r.varianter.map((x) => x.tittel);
test("buy box: Mandelykke today, only in-stock sizes, old and new together by weight", () => {
  const r = L.visStorrelser([sv("100 g", false), sv("250 g", false), sv("400 g", false), sv("700 g", true), sv("85 g", true), sv("350 g", true)]);
  assert.equal(r.modus, "lager"); assert.deepEqual(titler(r), ["85 g", "350 g", "700 g"]);
});
test("buy box: an in-stock size hides the preorder sizes", () => {
  const r = L.visStorrelser([sv("100 g", false, true), sv("250 g", true)]);
  assert.equal(r.modus, "lager"); assert.deepEqual(titler(r), ["250 g"]);
});
test("buy box: nothing in stock → the preorder sizes", () => {
  const r = L.visStorrelser([sv("250 g", false, true), sv("100 g", false, true), sv("400 g", false)]);
  assert.equal(r.modus, "forhand"); assert.deepEqual(titler(r), ["100 g", "250 g"]);
});
test("buy box: nothing in stock, nothing to preorder → empty", () => {
  const r = L.visStorrelser([sv("100 g", false), sv("250 g", false)]);
  assert.equal(r.modus, "tom"); assert.deepEqual(titler(r), []);
});
test("buy box: gift packs sort by total weight", () => {
  assert.deepEqual(titler(L.visStorrelser([sv("3 × 400 g", true), sv("3 × 250 g", true)])), ["3 × 250 g", "3 × 400 g"]);
});

/* 1 Jan 2027 (Lego 28.12.2026): 99 kr flat per order, no free-shipping threshold for now. */
const NYTT = new Date("2026-12-31T23:00:00Z"), NYTTAR_FOR = new Date("2026-12-31T22:59:00Z");
test("shipping: 1 200 kr threshold and 75 kr until New Year's Eve ends", () => {
  assert.equal(L.fraktfriBelop(NYTTAR_FOR), 1200); assert.equal(L.fraktKr(NYTTAR_FOR), 75);
});
test("shipping: from 1 Jan no threshold and 99 kr", () => {
  assert.equal(L.fraktfriBelop(NYTT), 0); assert.equal(L.fraktKr(NYTT), 99);
});
test("top bar: «Frakt 99 kr per ordre» from 1 Jan", () => { assert.equal(ns(L.toppTekst(NYTT)), "Frakt 99 kr per ordre"); });
test("buy box line: no threshold says the flat fee, whatever is in the cart", () => {
  assert.equal(ns(L.kjopTekst(0, 0, 99)), "Frakt 99 kr per ordre (Norge)."); assert.equal(ns(L.kjopTekst(500, 0, 99)), "Frakt 99 kr per ordre (Norge).");
});
test("shipping: a fixed fee in config wins", () => { assert.equal(L.fraktKr(NYTT, 89), 89); });
test("suggestions: no threshold means nothing is marked «til fri frakt»", () => {
  const kand = { a: { handle: "a", tittel: "A", varianter: [{ pris: 2000, tilgjengelig: true }] } };
  assert.equal(L.velgForslag({ cartSlugs: ["x"], par: { x: ["a"] }, kandidater: kand, subtotal: 100, terskel: 0 })[0].tilFriFrakt, false);
});
