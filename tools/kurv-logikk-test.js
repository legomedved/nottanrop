/* Kurven: decision logic (threshold schedule, slug lookup, suggestions). Run: node --test tools/kurv-logikk-test.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");

function last() {
  const ctx = {
    window: {}, document: {}, location: { search: "" }, console,
    sessionStorage: { getItem() { return null; }, setItem() {}, removeItem() {} }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../webflow/butikk/handlekurv.js"), "utf8"), ctx);
  const L = ctx.window.NanKurvLogikk;
  // results come from another realm (vm); copy them into this one so deepEqual compares values
  const plain = (x) => JSON.parse(JSON.stringify(x));
  return { ...L, PAR: plain(L.PAR), velgForslag: (o) => plain(L.velgForslag(o)) };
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
