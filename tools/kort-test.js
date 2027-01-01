/* Checks for the cards on nottanrop.no: one key ink, one corner shape per row, readable numbers, no fake bold.
   Opens the live pages in a test browser and swaps in this repo's card files (and their integrity
   hashes), so a fix can be proved before anything is published. Nothing is sent to the site.
   Run: node tools/kort-test.js          (this repo's files)
        node tools/kort-test.js --live   (what the site runs now)
   Exits 1 if any check fails. */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, ".."), LIVE = process.argv.includes("--live");
const BASE = process.env.BASE || "https://www.nottanrop.no";
const FILES = ["webflow/butikk/handlekurv.js", "webflow/kort/kort.css", "webflow/site/handverk.css", "webflow/site/lansering.js"];
const INK = "rgb(27, 17, 8)";

/* serve the local files in place of the pinned ones, and give the script tags the matching hash */
async function swap(ctx) {
  const body = {}, sri = {};
  for (const f of FILES) {
    body[f] = fs.readFileSync(path.join(ROOT, f));
    sri[f] = "sha384-" + crypto.createHash("sha384").update(body[f]).digest("base64");
    await ctx.route((u) => u.hostname === "cdn.jsdelivr.net" && u.pathname.endsWith("/" + f), (r) => r.fulfill({
      body: body[f], contentType: f.endsWith(".css") ? "text/css" : "text/javascript", headers: { "access-control-allow-origin": "*" }
    }));
  }
  await ctx.route((u) => u.origin === new URL(BASE).origin, async (r) => {
    if (r.request().resourceType() !== "document") return r.continue();
    const res = await r.fetch();
    const html = (await res.text()).replace(/<script[^>]*>/g, (tag) => {
      const f = FILES.find((x) => tag.includes("/" + x));
      return f ? tag.replace(/integrity="[^"]*"/, 'integrity="' + sri[f] + '"') : tag;
    });
    return r.fulfill({ response: res, body: html });
  });
}

let fails = 0;
function check(name, ok, detail) {
  console.log((ok ? "ok   " : "FAIL ") + name + (ok || detail === undefined ? "" : "  → " + JSON.stringify(detail)));
  if (!ok) fails++;
}

async function open(b, url) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  if (!LIVE) await swap(ctx);
  const p = await ctx.newPage();
  await p.goto(BASE + url, { waitUntil: "load", timeout: 45000 });
  await p.addStyleTag({ content: "[class*=consent],[id*=consent],[class*=fs-cc]{display:none!important}" });
  await p.waitForFunction(() => document.getElementById("nan-kurv-css") && window.nanLansering, null, { timeout: 15000 });
  await p.waitForTimeout(1500); // lansering.js runs 300 ms after load
  return p;
}
const styles = (p, sel, prop) => p.evaluate(([s, k]) => [...document.querySelectorAll(s)].filter((e) => e.offsetHeight).map((e) => getComputedStyle(e)[k]), [sel, prop]);
const same = (a, want) => a.length > 0 && a.every((x) => x === (want || a[0]));
const uniq = (a) => [...new Set(a)];

/* print the same word in every weight, both names the site uses for DM Mono, and compare it with Medium pixel for pixel */
async function heavierThanMedium(p, style) {
  const print = async (family, weight) => {
    await p.evaluate(async ([f, w, st]) => {
      await document.fonts.load(st + " " + w + ' 40px "' + f + '"');
      let e = document.getElementById("weight-test");
      if (!e) { e = document.createElement("div"); e.id = "weight-test"; e.textContent = "Legg i kurven 84"; document.documentElement.append(e); }
      e.style.cssText = "all:initial;position:fixed;left:0;top:0;z-index:2147483647;width:420px;height:60px;background:#fff;color:#000;white-space:pre;font:" + st + " " + w + ' 40px/60px "' + f + '"';
    }, [family, weight, style]);
    return p.screenshot({ clip: { x: 0, y: 0, width: 420, height: 60 } });
  };
  const medium = await print("Dmmono", 500), off = [];
  for (const f of ["Dmmono", "Space Mono"]) for (const w of [600, 700, 800]) if (!(await print(f, w)).equals(medium)) off.push(f + " " + w);
  await p.evaluate(() => document.getElementById("weight-test").remove());
  return off;
}

const PAGES = {
  "/faq": async (p) => {
    const s = ".faq-card_heading-block";
    const edge = await styles(p, s, "borderTopColor"), plate = (await styles(p, s, "boxShadow")).map((x) => x.match(/rgba?\([^)]*\)/)[0]), r = await styles(p, s, "borderRadius");
    check("/faq: " + edge.length + " edges in key ink", same(edge, INK), uniq(edge));
    check("/faq: plates in key ink", same(plate, INK), uniq(plate));
    check("/faq: one corner shape", same(r), uniq(r));
  },
  "/fjordnotater": async (p) => {
    const s = ".section-utforsk_grid > .nav-dropdown_card";
    const edge = await styles(p, s, "borderTopColor"), r = await styles(p, s, "borderRadius");
    check("Utforsk mer: " + edge.length + " edges in key ink", same(edge, INK), uniq(edge));
    check("Utforsk mer: one corner shape", same(r), uniq(r));
  },
  "/notteverden": async (p) => {
    const title = await styles(p, ".nv_card :is(h2,h3,h4)", "color"), num = await styles(p, ".nv_stat-num", "color"), score = await styles(p, ".nv_card-score", "color");
    check("Nøtteverden: card titles in key ink", same(title, INK), uniq(title));
    check("Nøtteverden: counters 11, 1 and 43 in one orange", same(num), num);
    check("Nøtteverden: one-digit scores darkened too", same(score) && score[0] !== "rgb(255, 122, 42)", uniq(score));
    const c = p.locator(".nv_card").nth(1);
    await c.scrollIntoViewIfNeeded(); await c.hover(); await p.waitForTimeout(600);
    const sh = await c.evaluate((e) => [e.matches(":hover"), getComputedStyle(e).boxShadow]);
    check("Nøtteverden: plate keeps its ink on hover", sh[0] && sh[1].startsWith(INK), sh);
  },
  "/kontakt-oss": async (p) => {
    const edge = await styles(p, ".section-kontakt-side, .section-kontakt-skjema_col", "borderTopColor");
    check("Kontakt: both panels in key ink", same(edge, INK), uniq(edge));
  },
  "/samarbeid": async (p) => {
    const t = await styles(p, ".section-enkel_card :is(h2,h3,h4)", "color");
    check("Samarbeid: card titles in key ink", same(t, INK), uniq(t));
    // DM Mono stops at Medium. Asked for more, a browser thickens the letters itself, unless a face covers the heavy weights.
    for (const style of ["normal", "italic"]) {
      const off = await heavierThanMedium(p, style);
      check("DM Mono, " + style + ": heavy weights print as the real Medium", off.length === 0, off);
    }
  },
  "/notteverden/barunott": async (p) => {
    // the spreadability score is drawn as dots; its digit is hidden with font-size 0 and must stay hidden
    const size = await p.evaluate(() => [...document.querySelectorAll(".legal_fact-value[data-smor]")].map((e) => getComputedStyle(e).fontSize));
    check("Nut page: the digit behind the score dots stays hidden", same(size, "0px"), size);
  },
  "/produkt/cashewdrom": async (p) => {
    const n = await styles(p, ".produkt-moment_n", "color");
    check("Tre øyeblikk: numbers in key ink on pale aqua", same(n, INK), uniq(n));
  },
  "/produkt/mandelykke": async (p) => {
    // the buy button's fill belongs to the product's own world; its text and plate belong to the cart
    const add = await p.evaluate(() => { const e = document.querySelector(".nan-kjop_add"); if (!e) return null; const c = getComputedStyle(e); return [c.color, c.boxShadow]; });
    check("Cart: buy button keeps its paper text and orange plate", !!add && add[0] === "rgb(255, 252, 251)" && add[1].startsWith("rgb(255, 122, 42)"), add);
    const panel = await p.evaluate(() => { const e = document.querySelector(".nan-kurv_panel"); if (!e) return null; const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.boxShadow.slice(0, 17)]; });
    check("Cart: drawer keeps its cream, brown and orange edge", !!panel && panel[0] === "rgb(251, 243, 232)" && panel[1] === "rgb(76, 36, 12)" && panel[2] === "rgb(255, 122, 42)", panel);
  }
};

(async () => {
  console.log(LIVE ? "— the site as it is now" : "— this repo's files on the live pages");
  const b = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  await Promise.all(Object.entries(PAGES).map(async ([url, run]) => {
    try { const p = await open(b, url); await run(p); await p.context().close(); } catch (e) { check(url + ": page could be checked", false, String(e).slice(0, 160)); }
  }));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
