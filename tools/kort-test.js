/* Checks for the cards on nottanrop.no: one key ink, one corner shape per row, readable numbers, no fake bold.
   Also the menu on the page tops where it has to change ink: the nut pages, Nøtteverden, the night sky note, the legal pages.
   Opens the live pages in a test browser and swaps in this repo's files (and their integrity
   hashes), so a fix can be proved before anything is published. Nothing is sent to the site.
   Run: node tools/kort-test.js          (this repo's files)
        node tools/kort-test.js --live   (what the site runs now)
   Exits 1 if any check fails. */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, ".."), LIVE = process.argv.includes("--live");
const BASE = process.env.BASE || "https://www.nottanrop.no";
const FILES = ["webflow/butikk/handlekurv.js", "webflow/kort/kort.css", "webflow/site/handverk.css", "webflow/site/lansering.js", "webflow/site/responsiv.css"];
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

/* contrast of each menu part against what is really painted behind it (page colour or picture, grain, the nav's veil),
   at its worst 28 px: an average hides the one letter that sits on the northern lights.
   Links and the three menu lines: their own colour. The logo is a picture: the 3 % of pixels it changes most. */
async function menuContrast(p) {
  const parts = ".nav-main_link, .nav-link_dropdown-text, .nav-main_hamburger-line, .nav-main_brand-link img";
  const clip = { x: 0, y: 0, width: p.viewportSize().width, height: 200 };
  const shot = async () => (await p.screenshot({ clip })).toString("base64");
  const before = await shot();
  const hide = await p.addStyleTag({ content: ":is(" + parts + "){opacity:0!important;transition:none!important}" });
  const behind = await shot();
  await hide.evaluate((e) => e.remove());
  return p.evaluate(async ([parts, a, b]) => {
    const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x; };
    const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const mean = (l) => [0, 1, 2].map((k) => l.reduce((n, q) => n + q[k], 0) / l.length);
    const px = (x, r) => { const d = x.getImageData(r.left, r.top - 2, Math.max(1, r.width), Math.max(4, r.height + 4)).data, o = []; for (let i = 0; i < d.length; i += 4) o.push([d[i], d[i + 1], d[i + 2]]); return o; };
    const front = await load(a), back = await load(b);
    return [...document.querySelectorAll(parts)].filter((e) => e.offsetHeight && e.getBoundingClientRect().bottom < 200).map((e) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e), ground = [];
      for (let x = r.left; x === r.left || x + 28 <= r.right; x += 7) ground.push(lum(mean(px(back, { left: x, top: r.top, width: Math.min(28, r.width), height: r.height }))));
      let ink;
      if (e.tagName === "IMG") { const f = px(front, r), g = px(back, r), d = f.map((c, i) => [Math.abs(lum(c) - lum(g[i])), c]).sort((m, n) => n[0] - m[0]); ink = lum(mean(d.slice(0, Math.ceil(d.length * 0.03)).map((q) => q[1]))); }
      else ink = lum((e.matches(".nav-main_hamburger-line") ? s.backgroundColor : s.color).match(/[\d.]+/g).slice(0, 3).map(Number));
      return [e.tagName === "IMG" ? "logo" : e.textContent.trim() || "menu line", Math.round(Math.min(...ground.map((g) => (Math.max(ink, g) + 0.05) / (Math.min(ink, g) + 0.05))) * 100) / 100];
    });
  }, [parts, before, behind]);
}
// the weakest spot behind every line of text in an element, its own shadows left out
async function textContrast(p, root) {
  const style = await p.addStyleTag({ content: root + " * { text-shadow: none !important; transition: none !important; } " + root + " > * { opacity: 0 !important; }" });
  const shot = (await p.screenshot()).toString("base64");
  await style.evaluate((e) => e.remove());
  return p.evaluate(async ([root, s]) => {
    const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode();
    const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
    const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const out = [], walk = document.createTreeWalker(document.querySelector(root), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode; if (!n.data.trim()) continue;
      const g = document.createRange(); g.selectNodeContents(n);
      const cs = getComputedStyle(n.parentElement), ink = lum(cs.color.match(/[\d.]+/g).slice(0, 3).map(Number)); let worst = null;
      for (const r of g.getClientRects()) for (let l = r.left; l + 28 <= r.right && r.bottom <= innerHeight; l += 14) {
        const d = x.getImageData(l, r.top, 28, r.height).data, m = [0, 0, 0];
        for (let j = 0; j < d.length; j += 4) for (let k = 0; k < 3; k++) m[k] += d[j + k] / (d.length / 4);
        const b = lum(m), v = (Math.max(ink, b) + 0.05) / (Math.min(ink, b) + 0.05); if (worst === null || v < worst) worst = v;
      }
      out.push([n.data.trim().slice(0, 24), worst && Math.round(worst * 100) / 100]);
    }
    return out;
  }, [root, shot]);
}
// text needs 4.5:1; the logo and the menu lines are graphics, 3:1
async function checkMenu(p, name, widths) {
  for (const width of widths) {
    await p.setViewportSize({ width, height: 900 }); await p.waitForTimeout(600);
    const weak = (await menuContrast(p)).filter(([n, c]) => c < (/^(logo|menu line)$/.test(n) ? 3 : 4.5));
    check(name + ": menu reads at " + width + " px", weak.length === 0, weak);
  }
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
    await p.evaluate(() => scrollTo(0, 0));
    await checkMenu(p, "Nøtteverden", [1440, 390, 1150, 2560]);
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
    // the floating basket (something in the cart, page scrolled) lay on top of the big menu's close button; on a phone it hid it
    for (const width of [1440, 820, 390]) {
      await p.setViewportSize({ width, height: 900 });
      await p.evaluate(() => { scrollTo(0, 1200); document.querySelector(".nan-kurv-knapp").classList.add("is-on"); }); await p.waitForTimeout(800);
      const basket = () => p.evaluate(() => getComputedStyle(document.querySelector(".nan-kurv-knapp")).visibility);
      const before = await basket();
      await p.evaluate(() => document.querySelector(".nav-main_menu-button").click()); await p.waitForTimeout(700);
      const open = await p.evaluate(() => {
        const r = document.querySelector(".nm-meny_lukk").getBoundingClientRect(), free = [];
        for (const x of [0.1, 0.5, 0.75, 0.95]) for (const y of [0.15, 0.5, 0.85]) free.push(!!document.elementFromPoint(r.left + r.width * x, r.top + r.height * y)?.closest(".nm-meny"));
        return { covered: free.filter((f) => !f).length, at: [r.right - 24, r.top + r.height / 2] };
      });
      await p.mouse.click(...open.at); await p.waitForTimeout(800);
      const shut = await p.evaluate(() => document.getElementById("nm-meny").hidden && !document.querySelector(".nan-kurv.is-open"));
      const after = await basket();
      check("Big menu at " + width + " px: nothing lies on its close button, it closes, and the basket comes back", before === "visible" && open.covered === 0 && shut && after === "visible", { before, covered: open.covered, shut, after });
      if (!shut) await p.reload({ waitUntil: "load" }).then(() => p.waitForTimeout(2500));
    }
  },
  "/notteverden/barunott": async (p) => {
    // the spreadability score is drawn as dots; its digit is hidden with font-size 0 and must stay hidden
    const size = await p.evaluate(() => [...document.querySelectorAll(".legal_fact-value[data-smor]")].map((e) => getComputedStyle(e).fontSize));
    check("Nut page: the digit behind the score dots stays hidden", same(size, "0px"), size);
    await checkMenu(p, "Nut page", [1440, 390]);
  },
  "/fjordnotater/natten-for-sandvang": async (p) => {
    await checkMenu(p, "Night sky note", [1440, 390, 1150, 2560]);
    const twice = await p.evaluate(() => document.querySelector(".blog-post-hero .fn-hero-img")?.closest("section").classList.contains("nan-drips"));
    check("Night sky note: the picture keeps its one drip", twice === false, twice);
    await p.addStyleTag({ content: ".fn-hero-img { visibility: hidden !important; }" });
    await checkMenu(p, "Night sky note, picture not there yet", [1440, 390]);
  },
  ...Object.fromEntries(["cookies", "personvernerklaering", "angrerett", "tilgjengelighet", "kjopsvilkar"].map((slug) => ["/" + slug, async (p) => {
    await checkMenu(p, "Legal page " + slug, [1440, 390]);
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 900 }); await p.waitForTimeout(300);
      const all = await textContrast(p, ".legal_hero"), weak = all.filter(([, c]) => !(c >= 4.5));
      check("Legal page " + slug + ": the text at the top reads at " + width + " px", all.length >= 2 && weak.length === 0, weak.length ? weak : all);
    }
    // the menu script sometimes looks before the link colour is there, and never sets its mark: the logo stayed brown on brown
    await p.evaluate(() => document.documentElement.classList.remove("nan-meny-lys"));
    await checkMenu(p, "Legal page " + slug + " without the script's mark", [1440, 390]);
    const arrow = await p.evaluate(() => getComputedStyle(document.querySelector(".nav-dropdown_icon-wrapper img")).filter);
    check("Legal page " + slug + ": the arrow at Ressurser is drawn, not a white blob", arrow === "none", arrow);
    for (const [w, h] of [[1440, 900], [1150, 640], [820, 1100], [390, 800]]) {
      await p.setViewportSize({ width: w, height: h });
      const nut = await p.evaluate(async () => {
        const t = document.querySelector(".legal_toc"), s = getComputedStyle(t, "::before"), r = t.getBoundingClientRect();
        const src = (s.backgroundImage.match(/url\("([^"]+)"\)/) || [])[1];
        if (!src || s.display === "none" || s.content === "none") return { shown: false, cut: false };
        const img = new Image(); img.src = src; await img.decode().catch(() => {});
        const left = r.right - t.clientLeft - parseFloat(s.right) - parseFloat(s.width), bottom = r.top + t.clientTop + parseFloat(s.top) + parseFloat(s.height);
        const onText = [...t.querySelectorAll("*")].some((e) => {
          const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return q.right > left && q.top < bottom;
        });
        const drip = Math.round(bottom - parseFloat(s.height) - document.querySelector(".legal_hero").getBoundingClientRect().bottom);
        return { shown: img.naturalWidth > 0, cut: getComputedStyle(t).overflowY !== "visible", onText, clearOfDrip: drip };
      });
      // a window too low for the whole card scrolls inside it: no nut there, it would be cut in half
      const low = w > 991 && h < 720;
      check("Legal page " + slug + ": its nut sits on the contents card at " + w + "x" + h, low ? !nut.shown : nut.shown && !nut.cut && !nut.onText && nut.clearOfDrip >= 0, nut);
    }
  }])),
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
