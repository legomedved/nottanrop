// Playwright checks for the fullscreen menu, run against prototype/meny.html.
// Run: npm run test:meny (builds first)
// Menu source comes from c625710801ebd6e407c664ae0e8a7b0ffa6f6f75, the commit staging loads.
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const SIDE = pathToFileURL(path.join(__dirname, "../prototype/meny.html")).href;
const STORRELSER = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];

let feil = 0;
let merke = ""; // viewport shown in front of each result
function sjekk(navn, ok, detalj) {
  if (!ok) feil++;
  console.log(`${ok ? "ok  " : "FEIL"} ${merke} ${navn}${!ok && detalj ? ": " + detalj : ""}`);
}

async function apne(page) {
  await page.click("[data-nm-apne], .nav-main_menu-button");
  await page.waitForSelector("#nm-meny.is-apen");
}

async function kjor(page) {
  // markup: six jars, info card, scene, no typed prices
  const h = await page.$$eval("#nm-meny .nm-glass a", a => a.map(x => x.getAttribute("data-handle")));
  sjekk("seks glass", JSON.stringify(h) === JSON.stringify(["mandelykke", "cashewdrom", "sunntella", "cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel"]), JSON.stringify(h));
  sjekk("kort skjult for skjermleser", await page.$$eval(".nm-kort", k => k.length === 1 && k[0].getAttribute("aria-hidden") === "true"));
  sjekk("scene er pynt", await page.$$eval(".nm-scene", s => s.length === 1 && s[0].getAttribute("aria-hidden") === "true" && [...s[0].querySelectorAll("img")].every(i => i.alt === "")));
  sjekk("ingen tastet pris", !/\d+\s*kr/.test(fs.readFileSync(path.join(__dirname, "../webflow/meny/meny.html"), "utf8")));
  // dialog behaviour that must not change
  await apne(page);
  sjekk("dialog", await page.$eval("#nm-meny", m => m.getAttribute("role") === "dialog" && m.getAttribute("aria-modal") === "true"));
  await page.keyboard.press("Escape");
  sjekk("escape lukker", await page.$eval("#nm-meny", m => m.hidden));
  sjekk("fokus tilbake", await page.evaluate(() => document.activeElement.matches(".nav-main_menu-button, [data-nm-apne]")));
  await apne(page);
  // checked after every step: without the trap, Tab wraps round the page and can end up inside again
  let ute = 0;
  const trykk = await page.$$eval("#nm-meny a, #nm-meny button", e => e.length) + 5; // once round and a bit
  for (let i = 0; i < trykk; i++) {
    await page.keyboard.press("Tab");
    if (!await page.evaluate(() => !!document.activeElement.closest("#nm-meny"))) ute++;
  }
  sjekk("fokusfelle", !ute, `fokus utenfor menyen ${ute} av ${trykk} ganger`);
  sjekk("ingen sidescroll", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // the menu is a fixed layer with its own scroll, so the page width alone does not see it
  const bredde = await page.$eval("#nm-meny", m => [m.scrollWidth, m.clientWidth]);
  sjekk("ingen sidescroll i menyen", bredde[0] <= bredde[1], `${bredde[0]} > ${bredde[1]}`);
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const viewport of STORRELSER) {
      merke = `${viewport.width}x${viewport.height}`;
      const page = await browser.newPage({ viewport });
      await page.goto(SIDE);
      await kjor(page);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log(feil ? `${feil} feil` : "Alt ok");
  process.exitCode = feil ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
