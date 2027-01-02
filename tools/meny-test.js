// Playwright checks for the fullscreen menu, run against prototype/meny.html.
// Run: npm run test:meny (builds first)
// Menu source comes from c625710801ebd6e407c664ae0e8a7b0ffa6f6f75, the commit staging loads.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { SIDE, apne, peker, BUTIKK, medButikk, vare, svar, FULLE, prisKommet } = require("./meny-felles");

const STORRELSER = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];

let feil = 0;
let merke = ""; // viewport shown in front of each result
function sjekk(navn, ok, detalj) {
  if (!ok) feil++;
  console.log(`${ok ? "ok  " : "FEIL"} ${merke} ${navn}${!ok && detalj ? ": " + detalj : ""}`);
}

async function kjor(page) {
  // markup: six jars, info card, scene, no typed prices
  const h = await page.$$eval("#nm-meny .nm-glass a", a => a.map(x => x.getAttribute("data-handle")));
  sjekk("seks glass", JSON.stringify(h) === JSON.stringify(["mandelykke", "cashewdrom", "sunntella", "cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel"]), JSON.stringify(h));
  const VENTET_GLASS = [
    ["/produkt/mandelykke", "#FF7A2A", "", "100% mandelsmør, 0% tull."],
    ["/produkt/cashewdrom", "#BEE6DB", "", "Cashew-kokoskrem som redder dagen."],
    ["/produkt/sunntella", "#EA766C", "", "Hasselnøttpålegg uten drama."],
    ["/produkt/cashewdrom-med-jordbaer", "#EB849A", "Cashewdrøm", "Cashew-kokoskrem med jordbær som smaker juli."],
    ["/produkt/cashewdrom-med-matcha", "#A5BE70", "Cashewdrøm", "Cashew-kokoskrem med matcha for stille morgener."],
    ["/produkt/pistasjel", "#CDD29A", "", "Pistasjkrem, grønn av glede."]];
  const glass = await page.$$eval("#nm-meny .nm-glass a", a => a.map(x => [[x.getAttribute("href"), x.dataset.farge, x.dataset.overtittel || "", x.dataset.linje], x.style.getPropertyValue("--a").trim()]));
  sjekk("glassenes lenke, farge, overtittel og linje", JSON.stringify(glass.map(g => g[0])) === JSON.stringify(VENTET_GLASS), JSON.stringify(glass.map(g => g[0])));
  sjekk("glassenes --a er fargen", glass.every(g => g[1] === g[0][1]), glass.map(g => g[1]).join(" "));
  const antallPunkter = await page.$$eval("#nm-meny [data-nm-punkt]", e => e.length);
  sjekk("17 punkter for lyset", antallPunkter === 17, String(antallPunkter));
  sjekk("kort skjult for skjermleser", await page.$$eval(".nm-kort", k => k.length === 1 && k[0].getAttribute("aria-hidden") === "true"));
  sjekk("scene er pynt", await page.$$eval(".nm-scene", s => s.length === 1 && s[0].getAttribute("aria-hidden") === "true" && [...s[0].querySelectorAll("img")].every(i => i.alt === "")));
  const mappe = path.join(__dirname, "../webflow/meny"), bygget = /^(embed-.*\.html|nan-meny\.js)$/;
  const tastet = fs.readdirSync(mappe).filter(f => /\.(html|js|css)$/.test(f) && !bygget.test(f))
    .filter(f => /\d+\s*kr\b/.test(fs.readFileSync(path.join(mappe, f), "utf8")));
  sjekk("ingen tastet pris", !tastet.length, tastet.join(", "));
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

const SCENE = [[1440, 900], [1280, 800], [1440, 700], [1024, 768], [768, 1024], [390, 844],
  [1101, 800], [1920, 940], // the narrowest computer layout, and a wide, low window
  [992, 600], [992, 700], [1100, 700], [1101, 600], [601, 900], [375, 667]]; // low windows, and the edges of each layout
const IMG = path.join(__dirname, "../webflow/meny/img");

// puts a "does this box touch ink?" helper in the page; the pictures' own alpha decides, not their boxes
async function blekk(page) {
  const filer = {};
  for (const f of ["land-1440", "land-780", "fyr-880", "fyr-460", "skrike-560"]) filer[f] = fs.readFileSync(path.join(IMG, f + ".webp")).toString("base64");
  await page.evaluate(async filer => {
    const maske = {};
    for (const f in filer) {
      const i = new Image(); i.src = "data:image/webp;base64," + filer[f]; await i.decode();
      const c = document.createElement("canvas"); c.width = i.width; c.height = i.height;
      const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      maske[f] = { w: i.width, h: i.height, d: x.getImageData(0, 0, i.width, i.height).data };
    }
    // share of el's box that lies on opaque picture, sampled every 3 px
    window.paBlekk = (sel, el) => {
      const img = document.querySelector(sel), b = img.getBoundingClientRect(), e = el.getBoundingClientRect();
      if (!b.width || !e.width) return 0;
      const m = maske[img.currentSrc.split("/").pop().replace(".webp", "")];
      if (!m) return 1;
      const topp = sel === ".nm-land" ? m.h * .1 : 0; // the land's top tenth is masked off in fyr.css
      const kant = sel === ".nm-fyr img" ? m.w * .01 : 0; // and the lantern's left edge
      const s = Math.max(b.width / m.w, b.height / m.h); // cover, right bottom; same as plain for an uncropped picture
      let n = 0, alle = 0;
      for (let y = e.top; y <= e.bottom; y += 3) for (let x = e.left; x <= e.right; x += 3) {
        alle++;
        if (x < b.left || x >= b.right || y < b.top || y >= b.bottom) continue;
        const px = Math.floor(m.w - (b.right - x) / s), py = Math.floor(m.h - (b.bottom - y) / s);
        if (px >= kant && py >= topp && px < m.w && py < m.h && m.d[(py * m.w + px) * 4 + 3] > 128) n++;
      }
      return n / alle;
    };
  }, filer);
}

const PRE = { currentlyNotInStock: true }, PARTI = { metafield: { value: "true" } }, PAKKE = { components: { nodes: [{ productVariant: { currentlyNotInStock: true, metafield: null } }] } };
const SLUGS = ["mandelykke", "cashewdrom", "sunntella", "cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel"];
// one case per jar of the product page's rule
const VARER = {
  p0: vare(["100 g", true, "49.0"], ["120 g", false, "59.0"], ["250 g", true, "79.0"], ["250 g", true, "1.0"]), // old size in stock counts; first of a size
  p1: null,
  p2: vare(["100 g", false, "20.0"], ["85 g", true, "30.0", PRE], ["250 g", true, "60.0", PAKKE], ["120 g", true, "89.0"]), // old out of stock or preorder does not
  p3: vare(["230 g", true, "40.0", PRE], ["120 g", true, "150.0", PRE], ["250 g", false, "90.0"]), // nothing in stock: new preorder sizes
  p4: vare(["120g", true, "50.0", PARTI], ["250 g", true, "1079.5"]), // planned batch is a preorder; whole kroner
  p5: vare(["120 g", false, "189.0"], ["500 g", true, "10.0"]) // nothing to buy, unknown size
};
const VENTET = ["fra 49 kr", "", "fra 89 kr", "fra 150 kr", "fra 1\u00a0080 kr", ""];
const prisene = page => page.$$eval("#nm-meny .nm-glass_pris", e => e.map(x => x.hidden ? "" : x.textContent));

async function produktsidene(browser) {
  const kurv = fs.readFileSync(path.join(__dirname, "../webflow/butikk/handlekurv.js"), "utf8");
  const HANDLER = SLUGS.map(s => s === "pistasjel" ? "pistasjkrem" : s), ut = [];
  for (let i = 0; i < SLUGS.length; i++) {
    const page = await browser.newPage();
    await medButikk(page);
    await page.route(BUTIKK, r => { const h = (r.request().postDataJSON().variables || {}).h; return svar({ product: h ? VARER["p" + HANDLER.indexOf(h)] : null })(r); });
    await page.route("https://nan.test/**", r => r.fulfill({ contentType: "text/html", body: '<meta charset="utf-8"><body><span class="section-produkt-hero_price-value">CMS</span><div class="section-produkt-hero_actions"></div></body>' }));
    await page.goto("https://nan.test/produkt/" + SLUGS[i]);
    await page.addScriptTag({ content: kurv });
    if (VARER["p" + i]) await page.waitForSelector(".nan-kjop");
    const t = await page.$eval(".section-produkt-hero_price-value", e => e.textContent);
    ut.push(t === "CMS" ? "" : `fra ${t} kr`); // CMS: the shop gives the page no number
    await page.close();
  }
  return ut;
}

async function priser(browser) {
  const ny = async ekstra => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await ctx.newPage(), kall = [], konsoll = [];
    page.on("request", r => { if (/graphql/.test(r.url())) kall.push(r); });
    page.on("pageerror", e => konsoll.push(e.message));
    page.on("console", m => { if (m.type() !== "log") konsoll.push(m.text()); });
    if (ekstra !== null) await medButikk(page, ekstra);
    return { ctx, page, kall, konsoll };
  };
  const skjult = async page => (await prisene(page)).every(t => t === "") && !/undefined|NaN|null/.test(await page.$eval("#nm-meny", m => m.textContent));

  // the shop answers
  let { ctx, page, kall } = await ny();
  await page.route(BUTIKK, svar(VARER));
  await page.goto(SIDE);
  await page.evaluate(() => document.getElementById("nm-meny").addEventListener("nm-flytt", () => { window.flyttet = true; }));
  sjekk("ingen spørring før menyen åpnes", !kall.length);
  await apne(page);
  sjekk("priser kommer", await prisKommet(page));
  let t = await prisene(page);
  ["gammel størrelse på lager teller", "mangler produkt: ingen pris", "gammel utsolgt eller forhåndssalg teller ikke", "ingenting på lager: nye størrelser i forhåndssalg",
    "planlagt parti er forhåndssalg; hele kroner", "ingenting å kjøpe: ingen pris"].forEach((navn, i) => sjekk(navn, t[i] === VENTET[i], t[i]));
  const side = await produktsidene(browser);
  sjekk("samme «fra» som produktsiden", JSON.stringify(t) === JSON.stringify(side), `meny ${JSON.stringify(t)}, side ${JSON.stringify(side)}`);
  const liste = f => [...fs.readFileSync(path.join(__dirname, f), "utf8").matchAll(/["']([a-z-]+)["']:\s*\{ handle: ["']([a-z-]+)["'],\s*storrelser: (\[[^\]]*\])(?:,\s*gamle: (\[[^\]]*\]))?/g)]
    .filter(m => SLUGS.includes(m[1])).map(m => m.slice(1).join(" ").replace(/"/g, "'")).sort().join("\n");
  sjekk("størrelseslisten er den samme som i handlekurv.js", liste("../webflow/meny/pris.js") === liste("../webflow/butikk/handlekurv.js"));
  sjekk("lyset får beskjed om at radene flyttet seg", await page.evaluate(() => window.flyttet === true));
  const q = kall.length ? JSON.parse(kall[0].postData()).query : "";
  sjekk("én spørring til butikken", kall.length === 1 && kall[0].url() === "https://shop.test/api/2025-10/graphql.json" && kall[0].headers()["x-shopify-storefront-access-token"] === "x", kall.map(r => r.url()).join(" "));
  const handler = [...q.matchAll(/(p\d): product\(handle: "([a-z-]+)"\)/g)].map(m => m[1] + "=" + m[2]).join(" ");
  sjekk("seks produkter i glassrekkefølge", handler === "p0=mandelykke p1=cashewdrom p2=sunntella p3=cashewdrom-med-jordbaer p4=cashewdrom-med-matcha p5=pistasjkrem", handler);
  sjekk("prisen er del av lenketeksten", /Mandelykke\s*fra 49 kr/.test(await page.$eval(GLASS(1), a => a.innerText)));
  sjekk("hent() gir tall per handle", await page.evaluate(() => NanMenyPris.hent().then(p => p.mandelykke === 49 && p.cashewdrom === null && p["cashewdrom-med-matcha"] === 1080 && p.pistasjkrem === null)));
  // cached for the session: a new page load asks nothing
  await page.reload(); await apne(page);
  sjekk("prisene huskes i økten", await prisKommet(page) && kall.length === 1 && await page.evaluate(() => !!sessionStorage.getItem("nan-meny-pris")), `${kall.length} spørringer`);
  await ctx.close();

  // a token without the extra scopes: the page asks again with fewer fields, and so does the menu
  ({ ctx, page, kall } = await ny());
  await page.route(BUTIKK, r => /quantityAvailable/.test(r.request().postData()) ? r.fulfill({ headers: { "access-control-allow-origin": "*" }, json: { errors: [{ message: "access denied" }] } }) : svar(FULLE)(r));
  await page.goto(SIDE);
  await apne(page);
  sjekk("uten utvidet tilgang: spør igjen med færre felt", await prisKommet(page) && kall.length === 2 && !/metafield|components/.test(kall[1].postData()), `${kall.length} spørringer`);
  await ctx.close();

  // closed shop: the product page keeps its own number, so the menu shows none; ?butikk previews
  for (const [navn, sok, vil] of [["stengt butikk", "", false], ["forhåndsvisning av stengt butikk", "?butikk", true]]) {
    ({ ctx, page, kall } = await ny({ apen: false }));
    await page.route(BUTIKK, svar(FULLE));
    await page.goto(SIDE + sok);
    await apne(page);
    await page.waitForTimeout(500);
    sjekk(navn, vil ? await prisKommet(page) : !kall.length && await skjult(page), `${kall.length} spørringer`);
    await ctx.close();
  }

  // the shop fails, then answers on the next open
  for (const [navn, feiler, forsok = 1] of [["svarer ikke", r => r.abort()], ["svarer 500", r => r.fulfill({ status: 500, headers: { "access-control-allow-origin": "*" }, json: { data: FULLE } })],
    ["svarer med feil", r => r.fulfill({ headers: { "access-control-allow-origin": "*" }, json: { errors: [{ message: "nei" }], data: FULLE } }), 2]]) {
    let konsoll;
    ({ ctx, page, kall, konsoll } = await ny());
    await page.route(BUTIKK, feiler);
    await page.goto(SIDE);
    await apne(page);
    await page.waitForTimeout(600);
    sjekk(`butikken ${navn}: ingen priser, ingen rare tegn`, kall.length === forsok && await skjult(page), `${kall.length} spørringer`);
    sjekk(`butikken ${navn}: menyen åpner uansett, ingenting huskes`, await page.$eval("#nm-meny", m => !m.hidden) && await page.evaluate(() => !sessionStorage.getItem("nan-meny-pris")));
    // the browser reports the failed request itself; the menu adds nothing
    sjekk(`butikken ${navn}: menyen logger ingenting`, konsoll.every(k => /Failed to load resource/.test(k)), konsoll.join(" | "));
    await page.unroute(BUTIKK);
    await page.route(BUTIKK, svar(FULLE));
    await page.keyboard.press("Escape"); await apne(page);
    sjekk(`butikken ${navn}: neste åpning prøver igjen`, await prisKommet(page) && kall.length === forsok + 1, `${kall.length} spørringer`);
    await ctx.close();
  }

  // no answer at all: given up after the limit (4 s, shortened here)
  ({ ctx, page, kall } = await ny({ prisfrist: 300 }));
  let avbrutt = false;
  page.on("requestfailed", r => { if (/graphql/.test(r.url())) avbrutt = true; });
  await page.route(BUTIKK, () => {});
  await page.goto(SIDE);
  await apne(page);
  await page.waitForTimeout(900);
  sjekk("treg butikk: spørringen avbrytes", avbrutt);
  sjekk("treg butikk: ingen priser, ingen rare tegn", await skjult(page));
  await ctx.close();

  // no NAN_SHOP, or no token: nothing is asked and nothing throws
  for (const [navn, ekstra] of [["uten NAN_SHOP", null], ["uten token", { token: "" }]]) {
    let konsoll;
    ({ ctx, page, kall, konsoll } = await ny(ekstra));
    await page.goto(SIDE);
    await apne(page);
    await page.waitForTimeout(400);
    sjekk(`${navn}: ingen spørring, ingen priser, ingen feil`, !kall.length && !konsoll.length && await skjult(page), konsoll.join(" | "));
    await ctx.close();
  }
}

async function scene(browser, w, h, fylt) {
  const mobil = w <= 600, hentet = [];
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobil ? 2 : 1, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  page.on("request", r => { if (/\/img\//.test(r.url())) hentet.push(r.url().split("/").pop()); });
  if (fylt) { await medButikk(page); await page.route(BUTIKK, svar(FULLE)); }
  await page.goto(SIDE);
  sjekk("ingen menybilder før menyen åpnes", !hentet.length, hentet.join(", "));
  await apne(page);
  await page.waitForFunction(() => ["nm-land", "nm-fyr img"].every(s => { const i = document.querySelector("." + s); return i.currentSrc && i.complete && i.naturalWidth > 1; }), null, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(200);
  if (fylt) sjekk("alle priser fylt", await prisKommet(page) && (await prisene(page)).every(Boolean));
  const stor = ["land-1440.webp", "fyr-880.webp"], liten = ["land-780.webp", "fyr-460.webp"];
  const [vil, ikke] = mobil ? [liten, stor] : [stor, liten];
  sjekk("riktige bildefiler", vil.every(f => hentet.includes(f)) && !ikke.some(f => hentet.includes(f)), hentet.join(", "));
  const harFugl = w > 1100 && h >= 760;
  sjekk(harFugl ? "skrike hentet" : "skrike ikke hentet", hentet.some(f => /skrike/.test(f)) === harFugl, hentet.join(", "));
  sjekk("minibilder vises", await page.$$eval(".nm-glass_bilde", b => b.length === 6 && b.every(i => /\/mini-[a-z-]+\.webp$/.test(i.src) && i.src.includes(`mini-${i.closest("a").dataset.handle}.webp`))));
  sjekk("ingen kortbilder før hover", !hentet.some(f => /^kort-/.test(f)), hentet.join(", "));
  sjekk("kort skjult til det har innhold", await page.$eval(".nm-kort", k => getComputedStyle(k).display === "none"));
  await blekk(page);
  // as full as the card gets: the longest line, two rows of text
  await page.$eval(".nm-kort", k => {
    k.hidden = false;
    k.querySelector(".nm-kort_navn").textContent = "Cashewdrøm Jordbær";
    k.querySelector(".nm-kort_linje").textContent = "Nøtter, frø og kjerner med opprinnelse, smak, botanikk og allergener.";
    k.querySelector(".nm-kort_pris").textContent = "fra 00 kr";
  });
  const r = s => page.$eval(s, e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, vis: getComputedStyle(e).display !== "none" }; });
  const kryss = (a, b) => a.vis && b.vis && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
  const fyr = await r(".nm-fyr"), nod = await r("#nm-meny .nm-nod"), skr = await r(".nm-skrike"), kort = await r(".nm-kort");
  const ruller = await page.$eval("#nm-meny", m => m.scrollHeight > m.clientHeight + 1);
  // where the menu has to scroll, the lantern comes with the end of it
  sjekk("fyr synlig", fyr.vis && fyr.r - fyr.l > 60 && (!mobil && ruller || fyr.t >= 0 && fyr.b <= h + 1), JSON.stringify(fyr));
  if (!mobil) sjekk("fyr ikke over billetten", !kryss(fyr, nod));
  // the ticket is only as long as its content, so the water shows
  if (w >= 1280) sjekk("billetten er kort", nod.r < .62 * w && await page.$eval("#nm-meny .nm-nod", n => n.scrollWidth <= n.clientWidth + 1), String(nod.r));
  sjekk("skrike ikke over kortet", !kryss(skr, kort));
  sjekk("skrike og kort bare på store skjermer", skr.vis === harFugl && kort.vis === w > 1100, `skrike ${skr.vis}, kort ${kort.vis}`);
  if (kort.vis) {
    const bak = await page.$$eval("#nm-meny a, #nm-meny button", a => { const k = document.querySelector(".nm-kort").getBoundingClientRect(); return a.filter(e => { const b = e.getBoundingClientRect(); return b.left < k.right && k.left < b.right && b.top < k.bottom && k.top < b.bottom; }).map(e => e.textContent.trim()); });
    sjekk("kort dekker ingen lenker", !bak.length, bak.join(", "));
    sjekk("kort innenfor skjermen", kort.r < w && kort.b < h);
    sjekk("kort fri for fyret", await page.$eval(".nm-kort", k => paBlekk(".nm-fyr img", k) === 0));
  }
  // the lamp is a point on the lantern's glass
  const lampe = await page.evaluate(() => { const l = document.querySelector(".nm-lampe").getBoundingClientRect(), i = document.querySelector(".nm-fyr img").getBoundingClientRect(); return [l.width + l.height, (l.left - i.left) / i.width, (l.top - i.top) / i.height]; });
  sjekk("lampe i glasset", lampe[0] === 0 && Math.abs(lampe[1] - .3966) < .003 && Math.abs(lampe[2] - .3119) < .003, lampe.join(" "));
  // the phone scrolls behind a fixed scene: every stop on the way through with Tab must be clear of it
  if (mobil) {
    const gjemt = [], antall = await page.$$eval("#nm-meny a, #nm-meny button", e => e.length);
    await page.focus("#nm-meny");
    for (let i = 0; i < antall; i++) {
      await page.keyboard.press("Tab");
      const g = await page.evaluate(() => { const e = document.activeElement, b = e.getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight || paBlekk(".nm-land", e) > 0 || paBlekk(".nm-fyr img", e) > 0 ? e.textContent.trim().replace(/\s+/g, " ").slice(0, 25) || e.className : ""; });
      if (g) gjemt.push(g);
    }
    sjekk("tastaturfokus fri for scenen", !gjemt.length, `${gjemt.length} av ${antall}: ${gjemt.join(", ")}`);
    await page.$eval("#nm-meny", m => { m.scrollTop = m.scrollHeight; }); // the rest is checked at the end of the menu
    sjekk("fyr ikke over billetten", !kryss(await r(".nm-fyr"), await r("#nm-meny .nm-nod")));
  }
  const dekket = await page.evaluate(mobil => {
    const ut = [];
    document.querySelectorAll(mobil ? ".nm-meny_bunn a, .nm-meny_bunn .nm-nod, .nm-meny_sma a" : "#nm-meny a, #nm-meny button, #nm-meny .nm-nod").forEach(e => {
      const iBunn = !mobil && e.closest(".nm-meny_bunn"); // the ticket floats on the water on purpose
      [".nm-land", ".nm-fyr img", ".nm-skrike"].forEach(s => { if (!(iBunn && s === ".nm-land") && paBlekk(s, e) > 0) ut.push(`${s}: ${e.textContent.trim().slice(0, 25)}`); });
    });
    return ut;
  }, mobil);
  sjekk("knapp og lenker fri for scenen", !dekket.length, dekket.join(" | "));
  const treff = await page.evaluate(() => [...document.querySelectorAll("#nm-meny .nm-meny_bunn a")].filter(a => { a.scrollIntoView({ block: "nearest" }); const b = a.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !a.contains(t); }).map(a => a.textContent.trim()));
  sjekk("scenen tar ikke klikk", !treff.length, treff.join(", "));
  const bredde = await page.evaluate(() => { const m = document.querySelector("#nm-meny"); return [document.documentElement.scrollWidth, innerWidth, m.scrollWidth, m.clientWidth, m.scrollHeight, m.clientHeight]; });
  sjekk("ingen sidescroll", bredde[0] <= bredde[1] && bredde[2] <= bredde[3], bredde.join(" "));
  if (w > 991 && h >= 700) sjekk("hele menyen på én skjerm", bredde[4] <= bredde[5], `${bredde[4]} > ${bredde[5]}`);
  await ctx.close();
}

// a picture that does not arrive leaves the coloured lid
async function bildefeil(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(SIDE);
  await page.$eval(".nm-glass_bilde", i => { i.src = i.src.replace("mini-", "finnes-ikke-"); });
  await apne(page);
  await page.waitForTimeout(500);
  sjekk("lokk når bildet mangler", await page.$$eval(".nm-glass .nm-lokk", l => getComputedStyle(l[0]).display !== "none" && getComputedStyle(l[1]).display === "none"));
  await page.close();
}

// narrowest phone
async function smal(browser) {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 } });
  await page.goto(SIDE);
  await apne(page);
  const b = await page.$eval("#nm-meny", m => [m.scrollWidth, m.clientWidth]);
  sjekk("ingen sidescroll i menyen", b[0] <= b[1], b.join(" > "));
  await page.close();
}

// the light: beam and pool on .nm-lys, driven by hover, focus and touch
const GLASS = n => `#nm-meny .nm-glass li:nth-child(${n}) a`;
// canvas pixel just inside the left edge of an item
const lysved = (page, sel) => page.evaluate(sel => {
  const c = document.querySelector(".nm-lys"), r = c.getBoundingClientRect(), b = document.querySelector(sel).getBoundingClientRect(), k = c.width / r.width;
  return [...c.getContext("2d").getImageData((b.left - r.left + 8) * k, (b.top - r.top + b.height / 2) * k, 1, 1).data];
}, sel);
const rosa = px => px[3] > 40 && px[0] > px[2]; // red channel above blue
const tomt = page => page.$eval(".nm-lys", c => !c.width || !c.height || c.getContext("2d").getImageData(0, 0, c.width, c.height).data.every(v => !v));

async function tastatur(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(SIDE);
  await page.focus("[data-nm-apne], .nav-main_menu-button");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#nm-meny.is-apen");
  sjekk("enter åpner med fokus på lukk", await page.evaluate(() => document.activeElement.matches("[data-nm-lukk]")));
  const nr = () => page.evaluate(() => { const f = [...document.querySelectorAll("#nm-meny a, #nm-meny button")]; return [f.indexOf(document.activeElement), f.length - 1]; });
  await page.$eval("#nm-meny a", a => a.focus());
  await page.keyboard.press("Shift+Tab");
  const [her, siste] = await nr();
  sjekk("shift+tab fra første går til siste", her === siste, `${her} av ${siste}`);
  await page.close();
}

async function lys(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(SIDE);
  await apne(page);
  sjekk("lyset hviler når menyen åpnes", await peker(page, "hvile"));
  await page.hover(GLASS(4));
  sjekk("strålen peker på jordbær", await peker(page, 3));
  sjekk("lyspøl i produktfarge", rosa(await lysved(page, GLASS(4))), (await lysved(page, GLASS(4))).join(" "));
  sjekk("punkter uten farge får varmt lys", await page.hover('#nm-meny a[href="/notteverden"]').then(() => peker(page, 6)) && await lysved(page, '#nm-meny a[href="/notteverden"]').then(p => p[3] > 40 && p[0] > p[2] + 60));
  // keyboard: the beam follows focus
  await page.mouse.move(5, 5);
  sjekk("tilbake til hvile", await peker(page, "hvile"));
  await page.focus(GLASS(1)); await page.keyboard.press("Tab"); // a real key press, so the ring shows
  sjekk("strålen følger fokus", await peker(page, 1));
  sjekk("fokusring synlig", await page.$eval(GLASS(2), e => getComputedStyle(e).outlineStyle !== "none"));
  await page.keyboard.press("Shift+Tab"); await peker(page, 0);
  sjekk("fokusring skiller seg fra lyset", await page.$eval(GLASS(1), e => getComputedStyle(e).outlineColor === "rgb(27, 17, 8)"));
  await page.keyboard.press("Tab");
  // fast tabbing: ends on the focused item
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  const idx = await page.evaluate(() => [...document.querySelectorAll("#nm-meny [data-nm-punkt]")].indexOf(document.activeElement));
  sjekk("rask tabbing ender på punktet i fokus", idx >= 0 && await peker(page, idx), `punkt ${idx}`);
  // pointer gone, focus still there: back to the focused item, not to rest
  await page.hover(GLASS(4)); await peker(page, 3); await page.mouse.move(5, 5);
  sjekk("tilbake til punktet i fokus", await peker(page, idx));
  // resize and scroll: the beam still starts at the lamp and ends on the item
  // read from the canvas, not from NanLys: the white heart of the bloom lies round the lamp as it stands now.
  // Sampled on the side away from the beam, where a lamp drawn in its old place leaves nothing
  const vedLampen = () => page.evaluate(() => {
    const c = document.querySelector(".nm-lys"), r = c.getBoundingClientRect(), l = document.querySelector(".nm-lampe").getBoundingClientRect(), k = c.width / r.width;
    return [[10, 0], [0, 10], [10, 10]].map(([x, y]) => [...c.getContext("2d").getImageData((l.left - r.left + x) * k, (l.top - r.top + y) * k, 1, 1).data]);
  });
  const hvitt = prover => prover.every(p => p[3] > 200 && p[0] > 240 && p[2] > 225);
  await page.focus(GLASS(4)); await peker(page, 3);
  await page.setViewportSize({ width: 1200, height: 800 }); await page.waitForTimeout(150);
  let l = await vedLampen();
  sjekk("origo følger lampen ved ny størrelse", hvitt(l), l.join(" | "));
  sjekk("lyset følger punktet ved ny størrelse", rosa(await lysved(page, GLASS(4))));
  await page.setViewportSize({ width: 800, height: 600 }); await page.waitForTimeout(150);
  await page.$eval("#nm-meny", m => { m.scrollTop = 120; }); await page.waitForTimeout(150);
  sjekk("lyset følger punktet ved rulling", rosa(await lysved(page, GLASS(4))));
  await page.$eval("#nm-meny", m => { m.scrollTop = 1e6; }); await page.waitForTimeout(150); // the lamp on screen
  const foer = await page.$eval(".nm-lampe", e => e.getBoundingClientRect().top);
  await page.$eval("#nm-meny", m => { m.scrollTop -= 90; }); await page.waitForTimeout(150);
  const flyttet = await page.$eval(".nm-lampe", e => e.getBoundingClientRect().top) - foer;
  l = await vedLampen();
  sjekk("origo følger lampen ved rulling", Math.abs(flyttet - 90) < 2 && hvitt(l), `${flyttet} px, ${l.join(" | ")}`);
  // close in the middle of a swing: nothing runs on, nothing is left
  await page.evaluate(() => { NanLys.pek(0); NanMeny.lukk(); });
  await page.waitForTimeout(450);
  sjekk("lukking stopper og tømmer lyset", await tomt(page) && await page.$eval("#nm-meny", m => !("nmLys" in m.dataset)));
  await page.close();
}

// mean colour of a piece of the screen, as printed: [r, g, b]
async function farge(page, x, y, width, height) {
  const png = (await page.screenshot({ clip: { x, y, width, height } })).toString("base64");
  return page.evaluate(async png => {
    const i = new Image(); i.src = "data:image/png;base64," + png; await i.decode();
    const c = document.createElement("canvas"); c.width = i.width; c.height = i.height;
    const x = c.getContext("2d"); x.drawImage(i, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data, s = [0, 0, 0];
    for (let n = 0; n < d.length; n++) if (n % 4 < 3) s[n % 4] += d[n];
    return s.map(v => Math.round(v / (d.length / 4)));
  }, png);
}

// the sky: aqua dots from the top, peach above the horizon, and it stays put when the menu scrolls.
// topp and kant are pieces of sky with no text, land or light in them
async function himmel(browser, viewport, topp, kant) {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  await page.goto(SIDE);
  await apne(page);
  await page.waitForFunction(() => { const i = document.querySelector(".nm-land"); return i.complete && i.naturalWidth > 1; });
  await page.waitForTimeout(200);
  // paper is 251 247 243; the strongest the dots may get is their own ink, 209 237 229 and 255 228 212
  const a = await farge(page, ...topp), f = await farge(page, ...kant);
  sjekk("himmel: aqua øverst", a[1] - a[0] > 10 && a[2] - a[0] > 5 && a[0] >= 207, a.join(" "));
  sjekk("himmel: fersken over åsen", f[0] - f[2] > 16 && f[2] >= 210, f.join(" "));
  if (viewport.width <= 600) { // here the horizon stays at the bottom of the screen whatever happens
    await page.$eval("#nm-meny", m => { m.scrollTop = 300; }); await page.waitForTimeout(200);
    const r = await farge(page, ...kant);
    sjekk("himmel: står stille når menyen ruller", r[0] - r[2] > 16, r.join(" "));
    await page.setViewportSize({ width: viewport.width, height: viewport.height - 100 }); await page.waitForTimeout(200);
    const n = await farge(page, kant[0], kant[1] - 100, kant[2], kant[3]);
    sjekk("himmel: følger horisonten ved ny høyde", n[0] - n[2] > 16, n.join(" "));
  }
  await page.close();
}

// until the lantern's picture is there, no beam comes out of thin air, but the item still lights up
async function lysUtenFyr(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => document.querySelectorAll(".nm-fyr source, .nm-fyr img").forEach(e => { e.srcset = e.srcset && "finnes-ikke.webp"; if (e.src) e.src = "finnes-ikke.webp"; })));
  await page.goto(SIDE);
  await apne(page); await peker(page, "hvile");
  sjekk("ingen stråle uten fyrbilde", await tomt(page));
  await page.hover(GLASS(4));
  sjekk("lyspøl uten fyrbilde", await peker(page, 3) && rosa(await lysved(page, GLASS(4))));
  await page.close();
}

// markup without the lantern's picture: no error, no beam, and the item still lights up
async function lysUtenFyrIMarkup(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), kast = [];
  page.on("pageerror", e => kast.push(e.message));
  await page.addInitScript(() => new MutationObserver(() => document.querySelectorAll(".nm-fyr img").forEach(e => e.remove())).observe(document, { childList: true, subtree: true }));
  await page.goto(SIDE);
  const borte = await page.$$eval(".nm-fyr img", e => !e.length);
  await apne(page); await page.hover(GLASS(4));
  sjekk("uten fyrbilde i markup: ingen feil, lyspøl", borte && await peker(page, 3) && rosa(await lysved(page, GLASS(4))) && !kast.length, kast.join(" | "));
  await page.close();
}

async function lysRolig(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  let bilder = 0; await page.exposeFunction("tell", () => bilder++);
  await page.addInitScript(() => { const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { window.tell(); return r(f); }; });
  await page.goto(SIDE);
  await apne(page); await page.waitForTimeout(200); bilder = 0; await page.hover(GLASS(1)); await page.waitForTimeout(500);
  sjekk("redusert bevegelse: ingen animasjon", bilder <= 1, `${bilder} bilder`);
  sjekk("redusert bevegelse: lyset er framme", await peker(page, 0) && (await lysved(page, GLASS(1)))[3] > 40);
  await ctx.close();
}

async function lysMobil(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(SIDE);
  await apne(page);
  sjekk("mobil: strålen hviler på første glass", await peker(page, 0) && (await lysved(page, GLASS(1)))[3] > 40);
  sjekk("mobil: oppløsning høyst 2", await page.$eval(".nm-lys", c => c.width <= c.getBoundingClientRect().width * 2 + 1));
  const cdp = await ctx.newCDPSession(page), b = await (await page.$(GLASS(4))).boundingBox();
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] });
  sjekk("mobil: trykk flytter strålen", await peker(page, 3) && rosa(await lysved(page, GLASS(4))));
  await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await page.waitForTimeout(450);
  sjekk("mobil: strålen blir når fingeren slippes", await peker(page, 3));
  await page.evaluate(() => addEventListener("click", e => { window.fulgt = !e.defaultPrevented && e.target.closest("a").getAttribute("href"); e.preventDefault(); })); // the page is a file: note the link, stay here
  await page.tap(GLASS(2));
  const fulgt = await page.evaluate(() => window.fulgt);
  sjekk("mobil: lenken følges som før", fulgt === "/produkt/cashewdrom", String(fulgt));
  await ctx.close();
}

// the info card: shown for jars and Utforsk links on a computer
const kortet = page => page.$eval(".nm-kort", k => {
  const t = s => k.querySelector(s), b = k.querySelector(".nm-kort_bilde"), img = b.querySelector("img"), pris = t(".nm-kort_pris");
  return { vis: getComputedStyle(k).display !== "none", navn: t(".nm-kort_navn").textContent, linje: t(".nm-kort_linje").textContent,
    pris: getComputedStyle(pris).display === "none" ? "" : pris.textContent, bilde: img ? img.getAttribute("src").split("/").pop() : "",
    ikon: !!b.querySelector("svg"), grunn: getComputedStyle(b).backgroundColor };
});
const UTFORSK = '#nm-meny .nm-utforsk_rad[href="/notteverden"]';
const LITEN = '#nm-meny .nm-meny_sma .nm-liste a';
const skjultKort = page => page.$eval(".nm-kort", k => k.hidden);

async function kort(browser) {
  let ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await ctx.newPage();
  const hentet = [], konsoll = [];
  page.on("request", r => { if (/\/img\/kort-/.test(r.url())) hentet.push(r.url().split("/").pop()); });
  page.on("pageerror", e => konsoll.push(e.message));
  await medButikk(page);
  let slipp; const vent = new Promise(r => { slipp = r; });
  await page.route(BUTIKK, async r => { await vent; await svar(FULLE)(r); });
  await page.goto(SIDE);
  await apne(page);
  await page.waitForTimeout(200);
  sjekk("kort: skjult når menyen åpnes, ingen bilder hentet", await skjultKort(page) && !hentet.length, hentet.join(", "));
  await page.hover(GLASS(4));
  let k = await kortet(page);
  sjekk("kort viser navn", k.vis && k.navn === "Cashewdrøm Jordbær", k.navn);
  sjekk("kort viser linje", k.linje === "Cashew-kokoskrem med jordbær som smaker juli.", k.linje);
  sjekk("kort uten pris før den er kommet", k.pris === "", k.pris);
  sjekk("kort: glassets bilde på glassets farge", k.bilde === "kort-cashewdrom-med-jordbaer.webp" && k.grunn === "rgb(235, 132, 154)" && !k.ikon, `${k.bilde} ${k.grunn}`);
  sjekk("kort: bare det ene bildet hentet", hentet.join() === "kort-cashewdrom-med-jordbaer.webp", hentet.join(", "));
  sjekk("kort: bildet er 360 px bredt", await page.waitForFunction(() => { const i = document.querySelector(".nm-kort_bilde img"); return i && i.complete && i.naturalWidth === 360; }, null, { timeout: 3000 }).then(() => true, () => false));
  slipp();
  await prisKommet(page);
  k = await kortet(page);
  sjekk("kort: pris som kommer mens kortet er oppe", k.pris === "fra 199 kr", k.pris);
  sjekk("kortet tar ikke fokus og har ingenting å trykke på", await page.$eval(".nm-kort", k => !k.contains(document.activeElement) && !k.querySelector("a, button, [tabindex]")));
  // from one item to the next the card never goes away
  await page.evaluate(() => { window.blink = 0; new MutationObserver(() => { if (document.querySelector(".nm-kort").hidden) window.blink++; }).observe(document.querySelector(".nm-kort"), { attributes: true, attributeFilter: ["hidden"] }); });
  await page.hover(GLASS(5));
  k = await kortet(page);
  sjekk("kort: matcha med overtittel", k.navn === "Cashewdrøm Matcha" && k.pris === "fra 199 kr", `${k.navn} ${k.pris}`);
  await page.mouse.move(5, 5); await page.waitForTimeout(60);
  await page.hover(GLASS(1)); await page.waitForTimeout(250);
  k = await kortet(page);
  sjekk("kort: navn uten pris og overtittel", k.navn === "Mandelykke" && k.pris === "fra 220 kr", `${k.navn} ${k.pris}`);
  sjekk("kort: ikke noe blink mellom punktene", await page.evaluate(() => window.blink === 0));
  await page.hover(UTFORSK);
  k = await kortet(page);
  sjekk("kort: Utforsk viser ikonet på mandel", k.vis && k.navn === "Nøtteverden" && k.linje === "Nøtter, frø og kjerner med opprinnelse, smak, botanikk og allergener." && k.pris === "" && k.ikon && !k.bilde && k.grunn === "rgb(245, 224, 198)", JSON.stringify(k));
  sjekk("kort: ikonet er stort og midtstilt", await page.$eval(".nm-kort_bilde", b => { const r = b.getBoundingClientRect(), s = b.querySelector("svg").getBoundingClientRect(); return s.height > r.height * .6 && s.height <= r.height && Math.abs(s.left + s.width / 2 - r.left - r.width / 2) < 2; }));
  await page.mouse.move(5, 5); await page.waitForTimeout(60);
  const ennå = !await skjultKort(page);
  await page.waitForTimeout(200);
  sjekk("kort: skjules 150 ms etter siste punkt", ennå && await skjultKort(page));
  await page.hover(GLASS(4)); await page.hover(LITEN); await page.waitForTimeout(250);
  sjekk("småleker: ikke kort", await skjultKort(page));
  sjekk("kort dekker ingen lenke", await page.evaluate(() => { const k = document.querySelector(".nm-kort"); k.hidden = false; const b = k.getBoundingClientRect(); const ok = [...document.querySelectorAll("#nm-meny a")].every(a => { const r = a.getBoundingClientRect(); return r.right <= b.left || r.left >= b.right || r.bottom <= b.top || r.top >= b.bottom; }); k.hidden = true; return ok; }));
  // keyboard
  await page.mouse.move(5, 5);
  await page.focus(GLASS(2));
  sjekk("kort: følger fokus", !await skjultKort(page) && (await kortet(page)).navn === "Cashewdrøm");
  await page.hover(GLASS(3)); await page.mouse.move(5, 5); await page.waitForTimeout(250);
  sjekk("kort: tilbake til punktet i fokus", !await skjultKort(page) && (await kortet(page)).navn === "Cashewdrøm");
  await page.$eval(GLASS(2), e => e.blur()); await page.waitForTimeout(250);
  sjekk("kort: borte når fokus er borte", await skjultKort(page));
  // closing hides it at once
  await page.focus(GLASS(2)); await page.keyboard.press("Escape");
  sjekk("kort: lukking skjuler med en gang", await skjultKort(page));
  await apne(page);
  sjekk("kort: skjult ved ny åpning", await skjultKort(page));
  // across the boundary
  await page.focus(GLASS(2));
  await page.setViewportSize({ width: 1000, height: 800 }); await page.waitForTimeout(100);
  sjekk("kort: borte når vinduet blir smalt", await skjultKort(page));
  hentet.length = 0;
  await page.focus(GLASS(6)); await page.waitForTimeout(100);
  sjekk("kort: gjør ingenting på smal skjerm", await skjultKort(page) && !hentet.length, hentet.join(", "));
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(100);
  sjekk("kort: tilbake når vinduet blir bredt", !await skjultKort(page) && (await kortet(page)).navn === "Pistasjel");
  sjekk("kort: toner inn", await page.$eval(".nm-kort", k => getComputedStyle(k).animationName !== "none"));
  sjekk("kort: ingen feil", !konsoll.length, konsoll.join(" | "));
  await ctx.close();

  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }); page = await ctx.newPage();
  await page.goto(SIDE); await apne(page);
  await page.hover(GLASS(1));
  sjekk("kort: redusert bevegelse, ingen toning", await page.$eval(".nm-kort", k => { const s = getComputedStyle(k); return s.display !== "none" && s.animationName === "none" && s.transitionDuration === "0s"; }));
  await page.mouse.move(5, 5); await page.waitForTimeout(250);
  sjekk("kort: redusert bevegelse, skjules", await skjultKort(page));
  await ctx.close();

  // a phone never gets a card or its pictures
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); page = await ctx.newPage();
  const mobil = [];
  page.on("request", r => { if (/\/img\/kort-/.test(r.url())) mobil.push(r.url()); });
  await page.goto(SIDE); await apne(page);
  await page.evaluate(() => addEventListener("click", e => e.preventDefault()));
  await page.tap(GLASS(2)); // follows the link, so the menu closes
  await apne(page); await page.focus(GLASS(4)); await page.$eval(UTFORSK, e => e.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }))); await page.waitForTimeout(300);
  sjekk("kort: ingenting på mobil", await skjultKort(page) && !mobil.length, mobil.join(", "));
  await ctx.close();
}

// opened by mouse or finger the dialog itself has focus: Shift+Tab must stay inside it
async function fellebak(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(SIDE);
  await apne(page);
  const sted = () => page.evaluate(() => { const f = [...document.querySelectorAll("#nm-meny a, #nm-meny button")]; return [f.indexOf(document.activeElement), f.length - 1, document.activeElement.id]; });
  sjekk("klikk åpner med fokus på selve menyen", (await sted())[2] === "nm-meny");
  await page.keyboard.press("Shift+Tab");
  let [her, siste] = await sted();
  sjekk("shift+tab rett etter klikk går til siste i menyen", her === siste, `${her} av ${siste}`);
  await page.$eval("#nm-meny a", a => a.focus());
  await page.keyboard.press("Shift+Tab");
  [her, siste] = await sted();
  sjekk("shift+tab fra første går til siste (klikk-åpnet)", her === siste, `${her} av ${siste}`);
  await page.close();
}

// remembered prices are good for ten minutes
async function prisalder(browser) {
  const SEKS = n => Object.fromEntries(SLUGS.map(s => [s === "pistasjel" ? "pistasjkrem" : s, n]));
  const ny = async lagret => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await ctx.newPage(), kall = [], kast = [];
    page.on("request", r => { if (/graphql/.test(r.url())) kall.push(r); });
    page.on("pageerror", e => kast.push(e.message));
    await medButikk(page);
    await page.route(BUTIKK, svar(FULLE));
    await page.goto(SIDE);
    if (lagret) await page.evaluate(([p, alder]) => sessionStorage.setItem("nan-meny-pris", JSON.stringify(alder == null ? p : { t: Date.now() - alder * 60000, p })), lagret);
    await apne(page);
    await prisKommet(page);
    await page.waitForTimeout(200);
    return { ctx, page, kall, kast };
  };
  for (const [navn, alder, spor, vil] of [["9 minutter gamle priser brukes", 9, 0, "fra 1 kr"], ["11 minutter gamle priser hentes på nytt", 11, 1, "fra 220 kr"],
    ["lagret uten tidsstempel: overses uten feil", null, 1, "fra 220 kr"]]) {
    const { ctx, page, kall, kast } = await ny([SEKS(1), alder]);
    const t = (await prisene(page))[0];
    sjekk(navn, kall.length === spor && t === vil && !kast.length, `${kall.length} spørringer, ${t} ${kast.join(" | ")}`);
    await ctx.close();
  }
  // the same page left open: the in-page answer expires too, and a price that is gone is taken down
  const { ctx, page, kall, kast } = await ny();
  const senere = () => page.evaluate(() => { const n = Date.now; Date.now = () => n() + 11 * 60000; });
  await page.keyboard.press("Escape"); await apne(page); await page.waitForTimeout(200);
  sjekk("samme side innen ti minutter: ingen ny spørring", kall.length === 1, `${kall.length}`);
  await page.unroute(BUTIKK);
  await page.route(BUTIKK, svar({ ...FULLE, p0: null }));
  await senere();
  await page.keyboard.press("Escape"); await apne(page); await page.waitForTimeout(500);
  let t = await prisene(page);
  sjekk("pris som forsvinner tas bort", kall.length === 2 && t[0] === "" && t[1] === "fra 184 kr" && !kast.length, `${kall.length} spørringer, ${JSON.stringify(t)}`);
  await page.unroute(BUTIKK);
  await page.route(BUTIKK, r => r.abort());
  await senere();
  await page.keyboard.press("Escape"); await apne(page); await page.waitForTimeout(500);
  t = await prisene(page);
  sjekk("utløpte priser står ikke igjen når butikken feiler", kall.length === 3 && t.every(x => x === ""), `${kall.length} spørringer, ${JSON.stringify(t)}`);
  await ctx.close();
}

// KURV in the top row: closes the menu, then presses the site's basket button
async function kurvknapp(browser) {
  for (const [w, h] of [[320, 568], [390, 844], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(SIDE);
    await page.evaluate(() => { window.kurvklikk = 0; window.menyLukket = 0; const k = document.querySelector(".nav-cart_button"); if (k) k.addEventListener("click", () => { window.kurvklikk++; window.menyVedKlikk = document.getElementById("nm-meny").hidden; }); document.getElementById("nm-meny").addEventListener("nm-lukk", () => window.menyLukket++); });
    await apne(page);
    const m = await page.evaluate(() => {
      const k = document.querySelector("#nm-meny [data-nm-kurv]");
      if (!k) return null;
      const r = e => e.getBoundingClientRect(), a = r(document.querySelector(".nm-meny_logo")), b = r(k), c = r(document.querySelector(".nm-meny_lukk")), meny = document.getElementById("nm-meny");
      const f = [...meny.querySelectorAll("a, button")];
      return { tekst: k.innerText.trim(), navn: k.getAttribute("aria-label"), ikon: !!k.querySelector("svg") && k.querySelector("svg").getBoundingClientRect().width > 30, synlig: k.checkVisibility() && b.width > 0, rekke: a.right <= b.left && b.right <= c.left, logo: a.width / a.height, innenfor: c.right <= innerWidth && a.left >= 0,
        orden: f.indexOf(k) === 1 && f[2].matches("[data-nm-lukk]"), punkt: k.hasAttribute("data-nm-punkt"), bred: meny.scrollWidth <= meny.clientWidth, boks: [a.right, b.left, b.right, c.left].map(Math.round) };
    });
    sjekk(`${w}: kurv synlig mellom logo og lukk`, m && m.synlig && (w >= 480 ? m.tekst === "KURV" : m.tekst === "") && m.navn === "Kurv" && m.ikon && m.rekke && m.innenfor && m.bred && Math.abs(m.logo - 1272 / 184) < .1, JSON.stringify(m));
    if (w <= 600) { // the cross stays on screen while the menu scrolls, and still closes it
      const for_ = await page.$eval("#nm-meny .nm-meny_lukk", e => e.getBoundingClientRect().top);
      await page.$eval("#nm-meny", m => { m.scrollTop = m.scrollHeight; });
      await page.waitForTimeout(150);
      const l = await page.$eval("#nm-meny .nm-meny_lukk", e => { const b = e.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { topp: b.top, hoyre: b.right, selv: e.contains(t), rullet: document.querySelector("#nm-meny").scrollTop }; });
      sjekk(`${w}: lukk står stille når menyen ruller`, l.rullet > 100 && Math.abs(l.topp - for_) < 1 && l.hoyre <= w && l.selv, JSON.stringify(l));
      await page.click("#nm-meny .nm-meny_lukk");
      await page.waitForTimeout(400);
      sjekk(`${w}: lukk virker nederst`, !(await page.$eval("#nm-meny", m => m.classList.contains("is-apen"))));
      await apne(page); await page.waitForTimeout(300);
      await page.evaluate(() => { window.menyLukket = 0; document.getElementById("nm-meny").scrollTop = 0; }); // this close is not the one counted below
    }
    sjekk(`${w}: kurv i fokusrekkefølgen, ikke et lyspunkt`, m && m.orden && !m.punkt, JSON.stringify(m));
    if (m) {
      await page.focus("#nm-meny a"); await page.keyboard.press("Tab");
      sjekk(`${w}: kurv har fokusring`, await page.evaluate(() => document.activeElement.matches("[data-nm-kurv]") && getComputedStyle(document.activeElement).outlineStyle === "solid"));
      await page.click("#nm-meny [data-nm-kurv]");
      const e = await page.evaluate(() => [document.getElementById("nm-meny").hidden, window.kurvklikk, window.menyVedKlikk, window.menyLukket]);
      sjekk(`${w}: kurv lukker menyen og trykker kurven én gang`, e[0] && e[1] === 1 && e[2] === true && e[3] === 1, e.join(" "));
    }
    await page.evaluate(() => { const k = document.querySelector(".nav-cart_button"); if (k) k.remove(); });
    await page.keyboard.press("Escape"); // still open if there was no KURV to press
    await apne(page);
    sjekk(`${w}: uten kurv på siden er KURV skjult`, await page.$eval("#nm-meny", m => { const k = m.querySelector("[data-nm-kurv]"); return !!k && k.hidden && !k.checkVisibility(); }));
    await page.close();
  }
}

// phone: whatever the menu has scrolled to, a click at the centre of a link or button reaches it
async function trykk(browser, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(SIDE);
  await apne(page);
  await page.waitForFunction(() => [".nm-land", ".nm-fyr img"].every(s => { const i = document.querySelector(s); return i.complete && i.naturalWidth > 1; }));
  const r = await page.evaluate(() => {
    const meny = document.getElementById("nm-meny"), ting = [...meny.querySelectorAll("a, button")], doede = new Set();
    let proevd = 0, bakScenen = 0, naadd, kurv = 0;
    document.querySelector(".nav-cart_button").addEventListener("click", () => kurv++);
    ting.forEach(el => el.addEventListener("click", e => { naadd = !e.defaultPrevented; e.preventDefault(); }));
    const slutt = meny.scrollHeight - meny.clientHeight;
    for (let y = 0; ; y = Math.min(y + 40, slutt)) {
      for (const el of ting) {
        meny.scrollTop = y;
        const b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        const topp = document.elementFromPoint(cx, cy); // the scene takes no pointer, so it is not seen here
        if (!el.contains(topp)) continue;
        const foer = kurv;
        naadd = false;
        topp.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: cx, clientY: cy }));
        proevd++;
        if (cy > innerHeight - 160) bakScenen++;
        if (!(el.matches("[data-nm-kurv]") ? kurv === foer + 1 : naadd)) doede.add(`${el.textContent.trim().replace(/\s+/g, " ").slice(0, 20)} @${y}`);
        meny.hidden = false; // the click closed the menu
      }
      if (y === slutt) break;
    }
    return { proevd, bakScenen, doede: [...doede] };
  });
  sjekk("alle lenker og knapper svarer på trykk, uansett rulling", r.proevd > 100 && r.bakScenen > 10 && !r.doede.length, `${r.doede.length} av ${r.proevd}: ${r.doede.slice(0, 8).join(" | ")}`);
  await ctx.close();
}

// the hover plate repeats the name for the eye only
async function glassnavn(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(SIDE);
  await apne(page);
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  const navn = nodes.filter(n => n.role && n.role.value === "link" && n.name && /Mandelykke/.test(n.name.value)).map(n => n.name.value);
  sjekk("glassnavnet leses én gang", navn.length === 1 && navn[0].match(/Mandelykke/g).length === 1, JSON.stringify(navn));
  await page.hover(GLASS(1)); await page.waitForTimeout(500);
  const plate = await page.$eval(GLASS(1) + " .nm-glass_navn", e => { const s = getComputedStyle(e, "::before"); return [s.content, s.opacity, s.width]; });
  sjekk("fargeplaten trykkes fortsatt", /^"Mandelykke"/.test(plate[0]) && plate[1] === "1" && parseFloat(plate[2]) > 50, plate.join(" "));
  await page.close();
}

// the file Webflow loads, on a page with only the template's hooks
const SKALL = '<!doctype html><meta charset="utf-8"><body><div class="nav-main_menu-button">Meny</div><a class="nav-cart_button" href="#">Kurv</a></body>';
async function lastet(browser, width, kode) {
  const page = await browser.newPage({ viewport: { width, height: 900 } }), kast = [];
  page.on("pageerror", e => kast.push(e.message));
  await page.route("**/*", r => r.request().url() === "https://nan.test/" ? r.fulfill({ contentType: "text/html", body: SKALL }) : r.abort());
  await page.goto("https://nan.test/");
  await page.addScriptTag({ content: kode });
  return { page, kast };
}
const stilen = page => page.$eval(".nav-cart_button", k => { const s = getComputedStyle(k); return ["padding", "width", "color", "letter-spacing", "margin"].map(n => `${n}: ${s.getPropertyValue(n)}`).join("; "); });

async function levert(browser) {
  const kode = fs.readFileSync(path.join(__dirname, "../webflow/meny/nan-meny.js"), "utf8");
  // the script before the menu had a KURV of its own: the site's basket must look as it did then
  const foer = execFileSync("git", ["show", "9451ff1:webflow/meny/nan-meny.js"], { cwd: path.join(__dirname, ".."), encoding: "utf8", maxBuffer: 1e7 });
  for (const width of [390, 1440]) {
    const a = await lastet(browser, width, foer), b = await lastet(browser, width, kode);
    const [f, n] = [await stilen(a.page), await stilen(b.page)];
    sjekk(`levert skript ${width}: sidens kurvknapp ser ut som før`, f === n, `før ${f} | nå ${n}`);
    await a.page.close(); await b.page.close();
  }
  const { page, kast } = await lastet(browser, 1440, kode);
  await page.click(".nav-main_menu-button");
  const apen = await page.waitForSelector("#nm-meny.is-apen", { timeout: 2000 }).then(() => true, () => false);
  sjekk("levert skript: menyen åpner med seks glass", apen && await page.$$eval("#nm-meny .nm-glass a", a => a.length === 6), kast.join(" | "));
  sjekk("levert skript: KURV vises", apen && await page.$$eval("#nm-meny [data-nm-kurv]", k => k.length === 1 && !k[0].hidden));
  await page.keyboard.press("Escape");
  sjekk("levert skript: escape lukker, ingen feil", apen && await page.$eval("#nm-meny", m => m.hidden) && !kast.length, kast.join(" | "));
  await page.close();
}

// checks added after the final review
async function nye(browser) {
  await fellebak(browser);
  await prisalder(browser);
  merke = "kurv"; await kurvknapp(browser);
  for (const [w, h] of [[390, 844], [360, 740]]) { merke = `${w}x${h}`; await trykk(browser, w, h); }
  merke = "1440x900"; await glassnavn(browser);
  await levert(browser);
}

// file sizes need no browser and no viewport: checked once
function bilder() {
  const st = f => { try { return fs.statSync(path.join(__dirname, "../webflow/meny/img", f)).size; } catch { return Infinity; } };
  const sum = (...f) => f.reduce((n, x) => n + st(x), 0);
  const kb = n => n === Infinity ? "fil mangler" : `${(n / 1024).toFixed(1)} KB`;
  const mobil = sum("land-780.webp", "fyr-460.webp"), pc = sum("land-1440.webp", "fyr-880.webp", "skrike-560.webp");
  sjekk("bilder mobil ≤ 350 KB", mobil <= 350 * 1024, kb(mobil));
  sjekk("bilder pc ≤ 600 KB", pc <= 600 * 1024, kb(pc));
  const mangler = ["mandelykke", "cashewdrom", "sunntella", "cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel"]
    .map(h => `mini-${h}.webp`).filter(f => st(f) === Infinity);
  sjekk("seks minibilder", !mangler.length, mangler.join(", "));
  const kort = sum(...["mandelykke", "cashewdrom", "sunntella", "cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel"].map(h => `kort-${h}.webp`));
  sjekk("seks kortbilder ≤ 150 KB", kort <= 150 * 1024, kb(kort));
}

(async () => {
  bilder();
  const browser = await chromium.launch();
  try {
    for (const viewport of STORRELSER) {
      merke = `${viewport.width}x${viewport.height}`;
      const page = await browser.newPage({ viewport });
      await page.goto(SIDE);
      await kjor(page);
      await page.close();
    }
    for (const [w, h] of SCENE) { merke = `${w}x${h}`; await scene(browser, w, h); }
    // once more with a price line in every jar: the rows are taller
    for (const [w, h] of SCENE) { merke = `${w}x${h} priser`; await scene(browser, w, h, true); }
    merke = "1440x900"; await priser(browser);
    merke = "1440x900"; await bildefeil(browser);
    await himmel(browser, { width: 1440, height: 900 }, [560, 10, 120, 80], [400, 612, 60, 24]);
    await tastatur(browser);
    await lys(browser);
    await lysUtenFyr(browser);
    await lysUtenFyrIMarkup(browser);
    await lysRolig(browser);
    await kort(browser);
    merke = "390x844"; await himmel(browser, { width: 390, height: 844 }, [205, 10, 50, 60], [1, 645, 12, 45]);
    await lysMobil(browser);
    merke = "320x568"; await smal(browser);
    merke = "1440x900"; await nye(browser);
  } finally {
    await browser.close();
  }
  console.log(feil ? `${feil} feil` : "Alt ok");
  process.exitCode = feil ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
