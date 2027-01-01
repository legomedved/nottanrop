// Playwright checks for the fullscreen menu, run against prototype/meny.html.
// Build first: node tools/meny-bygg.js. Then: npm run test:meny
// Menu source comes from c625710801ebd6e407c664ae0e8a7b0ffa6f6f75, the commit staging loads.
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
  // dialog behaviour that must not change
  await apne(page);
  sjekk("dialog", await page.$eval("#nm-meny", m => m.getAttribute("role") === "dialog" && m.getAttribute("aria-modal") === "true"));
  await page.keyboard.press("Escape");
  sjekk("escape lukker", await page.$eval("#nm-meny", m => m.hidden));
  sjekk("fokus tilbake", await page.evaluate(() => document.activeElement.matches(".nav-main_menu-button, [data-nm-apne]")));
  await apne(page);
  // checked after every step: without the trap, Tab wraps round the page and can end up inside again
  let ute = 0;
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    if (!await page.evaluate(() => !!document.activeElement.closest("#nm-meny"))) ute++;
  }
  sjekk("fokusfelle", !ute, `fokus utenfor menyen ${ute} av 40 ganger`);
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
