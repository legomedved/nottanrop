// Shared by tools/meny-test.js and tools/kontrast-test.js: the page under test, the dummy shop,
// and the steps both take to open the menu and wait for the light.
const path = require("path");
const { pathToFileURL } = require("url");

const SIDE = pathToFileURL(path.join(__dirname, "../prototype/meny.html")).href;

async function apne(page) {
  await page.click("[data-nm-apne], .nav-main_menu-button");
  await page.waitForSelector("#nm-meny.is-apen");
}
// the light has arrived at item i, or at rest ("hvile")
const peker = (page, i) => page.waitForFunction(i => document.getElementById("nm-meny").dataset.nmLys === String(i), i, { timeout: 1500 }).then(() => true, () => false);

// a dummy shop: the prototype page has no NAN_SHOP of its own, and the real one is never called
const BUTIKK = "**/api/2025-10/graphql.json";
const medButikk = (page, ekstra) => page.addInitScript(cfg => { window.NAN_SHOP = cfg; }, { domain: "shop.test", token: "x", apen: true, ...ekstra });
const vare = (...v) => ({ title: "Vare", variants: { nodes: v.map(([title, availableForSale, amount, mer], i) => ({ id: "v" + i, title, availableForSale, currentlyNotInStock: false, metafield: null, components: { nodes: [] }, price: { amount }, ...mer })) } });
const svar = data => r => r.fulfill({ headers: { "access-control-allow-origin": "*" }, json: { data } });
// widest lines the jars are likely to get
const FULLE = { p0: vare(["120 g", true, "219.5"]), p1: vare(["120 g", true, "184.0"]), p2: vare(["120 g", true, "219.0"]), p3: vare(["120 g", true, "199.0"]), p4: vare(["120 g", true, "199.0"]), p5: vare(["120 g", true, "189.0"]) };
const prisKommet = page => page.waitForFunction(() => !document.querySelector("#nm-meny .nm-glass_pris").hidden, null, { timeout: 3000 }).then(() => true, () => false);

module.exports = { SIDE, apne, peker, BUTIKK, medButikk, vare, svar, FULLE, prisKommet };
