/* Checks for the hero on /samarbeid, the pier: words, contrast, the three choices, keyboard, slow and missing
   pictures, small screens and large text. With --before also that nothing below the hero or on the neighbour pages
   has changed, apart from the words in GIFTS.
   Opens the staging page in a test browser and puts this repo's hero.html, hero.css, hero.js and pictures in its place,
   so the hero can be proved before anything is published. Nothing is sent to the site.
   Run: node tools/samarbeid-test.js             (this repo's files on the staging page, in place of the hero it has)
        node tools/samarbeid-test.js --staging   (what staging really serves)
        node tools/samarbeid-test.js --before    (also compares with the photographs from before, which are not in git)
        node tools/samarbeid-test.js --for       (takes those photographs of what staging serves, and replaces the old ones)
        node tools/samarbeid-test.js --bare 1440 (only the checks with that word in their name)
        node tools/samarbeid-test.js --there     (as the first, but the page is made to have the new hero already)
   Exits 1 if any check fails. */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, ".."), HER = path.join(ROOT, "webflow/samarbeid");
const FOR = path.join(ROOT, ".superpowers/sdd/2027-01-01-samarbeid-brygge/for");
const has = (flag) => process.argv.includes(flag), STAGING = has("--staging"), THERE = has("--there"), BARE = has("--bare") ? process.argv[process.argv.indexOf("--bare") + 1] : "";
const BASE = "https://nottanrop-staging.webflow.io", SIDE = "/samarbeid", ASSETS = /\/assets\/samarbeid\//;

const WIDTHS = { 390: [844, 2], 820: [1180, 1], 1024: [768, 1], 1440: [900, 2], 1920: [1080, 1] };   // width: [height, sharpness]
const NEIGHBOURS = ["/om-oss", "/kontakt-oss", "/presse"];
const LEDE = "Kafé, bakeri, gaveeske, marked eller arrangement? Vi lager gjerne noe sammen med folk som bryr seg om ekte råvarer.";
const BOATS = "To robåter ved en brygge i skumringen: den oransje er lastet med glass fra Nøttanrop, den sjøgrønne med ";
const ALT = { hylla: BOATS + "brød, kanelsnurrer og kaffekjele.", stand: BOATS + "markise, tavle, gulrøtter og epler.", gaver: BOATS + "tre gaveesker med glass i." };
const DRIPS = { 390: 0.076, 1440: 0.099 };   // what drips.js shifts between the sections below when it starts, the same with the old hero
// the only two changes below the hero, decided 2 January 2027, in the section the third button leads to: [the words in the photographs from before, the words now]
const GIFTS = { ".section-enkel_title": ["Små glass til gaveesker", "Glass til gaveesker"],
  ".section-enkel_text": ["85", "230"].map((g) => g + " g-glass til gaveesker, kurs og firmagaver. Si hvor mange, så finner vi en løsning.") };
const SECTION = { hylla: "i-hylla", stand: "pa-stand", gaver: "gaver" };
const MAAL = JSON.parse(fs.readFileSync(path.join(ROOT, "art/samarbeid-brygge/maal.json"))).snitt;
// every box with words in it, and the words on the site's own menu that lie over the picture
const WORDS = [".nh-sa__merke", ".nh-sa__title", ".nh-sa__lede", ".nh-sa__ctas .nh-btn", ".nh-sa__phone", ".nh-sa__sporsmaal", ".nh-sa__valg", ".nh-sa__videre"];
const MENU = [".nav-main_link", ".nav-link_dropdown-text", ".nav-main_brand-link img", ".nav-main_hamburger-line"];

let fails = 0;
function check(name, ok, detail) {
  console.log((ok ? "ok   " : "FAIL ") + name + (detail === undefined ? "" : (ok ? " · " : "  → ") + (typeof detail === "string" ? detail : JSON.stringify(detail))));
  if (!ok) fails++;
}

/* ---------- the page, with this repo's hero in it ---------- */
async function swap(ctx, o) {
  const type = { ".css": "text/css", ".js": "text/javascript", ".avif": "image/avif", ".webp": "image/webp" };
  await ctx.route((u) => u.hostname === "cdn.jsdelivr.net" && (ASSETS.test(u.pathname) || u.pathname.includes("/webflow/samarbeid/")), (r) => {
    const file = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/gh\/legomedved\/nottanrop@[^/]+\//, ""));
    if (!fs.existsSync(file)) return r.fulfill({ status: 404, body: "" });
    return r.fulfill({ body: fs.readFileSync(file), contentType: type[path.extname(file)], headers: { "access-control-allow-origin": "*" } });
  });
  await ctx.route((u) => u.origin === BASE && u.pathname === SIDE, async (r) => {
    const res = await r.fetch();
    let body = await res.text(); if (o.there || THERE) body = put(body, "0000000");
    body = put(body, "COMMIT"); if (o.webp) body = body.replace(/<source[^>]*image\/avif[^>]*>/g, "");
    return r.fulfill({ response: res, body });
  });
}
// this repo's hero into the page, the way Webflow serves it, and the page's own copies out
function put(page, commit) {
  const at = "https://cdn.jsdelivr.net/gh/legomedved/nottanrop@" + commit + "/webflow/samarbeid/hero.", place = /(<section class="nh-hero nh-sa">)[\s\S]*?(<\/section>)/;
  if (!place.test(page)) check("the page has a place for the hero", false, String(place));
  return page.replace(place, (_, a, b) => a + fs.readFileSync(path.join(HER, "hero.html"), "utf8").replaceAll("@COMMIT/", "@" + commit + "/") + b)
    .replace(/<link[^>]*\/webflow\/samarbeid\/hero\.css[^>]*>|<script[^>]*\/webflow\/samarbeid\/hero\.js[^>]*><\/script>/g, "")
    .replace("</head>", '<link rel="stylesheet" href="' + at + 'css"></head>')
    .replace("</body>", '<script defer src="' + at + 'js" type="text/javascript" crossorigin="anonymous"></script></body>');
}

// o: width, height, sharp, js, hash, before(ctx), untouched, until, webp (a browser without AVIF), there (the page has the new hero already)
async function open(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.width, height: o.height || 900 }, deviceScaleFactor: o.sharp || 1, javaScriptEnabled: o.js !== false });
  if (!STAGING && !o.untouched) await swap(ctx, o);
  if (o.before) await o.before(ctx);
  const p = await ctx.newPage();
  await p.goto(BASE + (o.url || SIDE) + (o.hash || ""), { waitUntil: o.until || "load", timeout: 60000 });
  if (o.js === false) return p;   // no cookie question, and addStyleTag would wait for ever
  await p.addStyleTag({ content: "[class*=consent],[id*=consent],[class*=fs-cc]{display:none!important}" + (o.css || "") });
  if (o.until) return p;
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1200);   // the menu script and the drips
  return p;
}
const visible = (p) => p.evaluate(() => [...document.querySelectorAll(".nh-sa__last")].filter((e) => getComputedStyle(e).opacity > 0.01 && getComputedStyle(e).display !== "none").map((e) => e.dataset.last));
const arrived = (p, k) => p.waitForFunction((k) => [...document.querySelectorAll(".nh-sa__last")].every((e) => getComputedStyle(e).opacity === (e.dataset.last === k ? "1" : "0")), k, { timeout: 8000 }).then(() => true, () => false);
const press = (p, k) => p.click(".nh-sa__valg[data-last=" + k + "]");
const state = (p) => p.evaluate(() => {
  const on = [...document.querySelectorAll('.nh-sa__valg[aria-pressed="true"]')], a = document.querySelector(".nh-sa__videre");
  return { pressed: on.map((e) => e.dataset.last), link: a && [a.textContent, a.getAttribute("href")], alt: document.querySelector(".nh-sa__bilde img").alt };
});

/* ---------- measuring ---------- */
// where each line of words stands, its colour, and how far down the hero it may go
const boxes = (p, sel) => p.evaluate((sel) => sel.flatMap((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).flatMap((e) => {
  const cs = getComputedStyle(e), own = e.getBoundingClientRect(), name = s.replace(/^.*[ ._]/, "") + " " + e.textContent.trim().slice(0, 14);
  if (!e.textContent.trim()) return [{ name: e.tagName === "IMG" ? "logo" : "menu line", color: e.tagName === "IMG" ? null : cs.backgroundColor, x: own.x, y: own.y + scrollY, w: own.width, h: Math.max(own.height, 6) }];
  const out = [];
  for (const n of e.childNodes) {
    if (n.nodeType !== 3 && !e.matches(".nav-main_link, .nav-link_dropdown-text")) continue;
    if (!n.textContent.trim()) continue;
    const g = document.createRange(); g.selectNodeContents(n);
    for (const r of g.getClientRects()) { const h = Math.min(r.height, parseFloat(cs.lineHeight) || r.height); if (r.width > 1) out.push({ name, color: cs.color, x: r.x, y: r.top + (r.height - h) / 2 + scrollY, w: r.width, h }); }
  }
  return out;
})), sel);

/* the picture behind every box, words hidden, in blocks of 6 picture px: the 5 % worst for that ink */
async function contrast(p, lab, sel) {
  const at = await boxes(p, sel), sharp = await p.evaluate(() => devicePixelRatio), height = Math.ceil(Math.max(...at.map((r) => r.y + r.h))) + 8;
  const shot = async () => (await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: p.viewportSize().width, height } })).toString("base64");
  const basket = await p.addStyleTag({ content: ".nav-cart_component { visibility: hidden !important }" });   // the site's basket lies on top of the logo from about 400 to 500 px, on every page: not the picture's doing
  const front = await shot();
  const hide = await p.addStyleTag({ content: ".nh-sa__inn, .nh-sa__inn * { color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; transition: none !important } .nh-sa__phone { border-color: transparent !important } :is(" + MENU + ") { opacity: 0 !important; transition: none !important }" });
  await p.waitForTimeout(80);
  const back = await shot();
  for (const e of [hide, basket]) await e.evaluate((e) => e.remove());
  const all = await lab.evaluate(async ([front, back, at, k]) => {
    const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); return x; };
    const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const blocks = (x, r, n) => { const X = Math.max(0, Math.round(r.x * k)), Y = Math.round(r.y * k), W = Math.max(1, Math.round(r.w * k)), H = Math.max(1, Math.round(r.h * k)), d = x.getImageData(X, Y, W, H).data, out = [];
      for (let by = 0; by < H; by += n) for (let bx = 0; bx < W; bx += n) { const m = [0, 0, 0]; let c = 0; for (let y = by; y < Math.min(H, by + n); y++) for (let q = bx; q < Math.min(W, bx + n); q++, c++) for (let j = 0; j < 3; j++) m[j] += d[(y * W + q) * 4 + j]; out.push(lum(m.map((v) => v / c))); }
      return out.sort((a, b) => a - b); };
    const F = await load(front), B = await load(back);
    return at.map((r) => {
      const ink = r.color ? lum(r.color.match(/[\d.]+/g).slice(0, 3).map(Number)) : (() => { const d = blocks(F, r, 1); return d[Math.floor(d.length * 0.03)]; })();   // the logo is a picture: its darkest 3 %
      const g = blocks(B, r, 6), b = g[Math.floor((g.length - 1) * (ink < 0.2 ? 0.05 : 0.95))];
      return [r.name, Math.round((Math.max(ink, b) + 0.05) / (Math.min(ink, b) + 0.05) * 100) / 100];
    });
  }, [front, back, at, sharp]);
  const worst = {}; for (const [n, v] of all) worst[n] = Math.min(v, worst[n] || 99);
  return worst;
}
const weak = (c, least = 4.5) => Object.entries(c).filter(([, v]) => !(v >= least));
const lowest = (c) => { const [n, v] = Object.entries(c).sort((a, b) => a[1] - b[1])[0]; return "lowest " + v + " (" + n + ")"; };

// words on top of each other, outside the screen, or down in the drips
async function layout(p) {
  const at = await boxes(p, WORDS);
  return p.evaluate((at) => {
    const hero = document.querySelector(".nh-sa"), h = hero.getBoundingClientRect(), menu = document.querySelector(".nav_component").offsetHeight, faults = [];
    const d = document.createElement("i"); d.style.cssText = "position:absolute;height:var(--drip-h)"; hero.append(d); const floor = h.bottom + scrollY - d.offsetHeight - 16; d.remove();
    at.forEach((a, i) => {
      if (a.x < 0 || a.x + a.w > innerWidth) faults.push(a.name + ": outside the screen");
      if (a.y < menu) faults.push(a.name + ": under the menu");
      if (a.y + a.h > floor) faults.push(a.name + ": " + Math.round(a.y + a.h - floor) + " px too low");
      for (const b of at.slice(i + 1)) if (a.name !== b.name && a.x + 1 < b.x + b.w && b.x + 1 < a.x + a.w && a.y + 1 < b.y + b.h && b.y + 1 < a.y + a.h) faults.push(a.name + " on " + b.name);
    });
    // buttons and the card have edges of their own
    const edge = [...document.querySelectorAll(".nh-sa .nh-btn, .nh-sa__valg, .nh-sa__ark")].filter((e) => e.getClientRects().length).map((e) => [e, e.getBoundingClientRect()]);
    edge.forEach(([e, a], i) => {
      if (a.left < 0 || a.right > innerWidth || a.bottom + scrollY > floor) faults.push("edge of " + e.className + " outside");
      for (const [f, b] of edge.slice(i + 1)) if (!e.contains(f) && !f.contains(e) && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) faults.push("edges of " + e.textContent.trim() + " and " + f.textContent.trim());
    });
    return faults;
  }, at);
}

const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

// everything after the hero, with the hero itself emptied and held at one height, so both pages start at the same place
async function below(p) {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.addStyleTag({ content: "html body .nh-sa.nh-sa.nh-sa.nh-sa { height: 900px !important; min-height: 0 !important; max-height: none !important; padding: 0 !important } html body .nh-sa.nh-sa.nh-sa.nh-sa > * { display: none !important }" });
  return whole(p, () => { const r = document.querySelector(".nh-sa").getBoundingClientRect(); return r.bottom + scrollY; });
}
// the old words go back before comparing with the photographs, and only where the page says the new ones to the letter: everything else is still compared strictly
const oldWords = (p) => p.evaluate((gifts) => { for (const [s, [before, now]] of Object.entries(gifts)) for (const e of document.querySelectorAll("#gaver " + s)) if (e.textContent === now) e.textContent = before; }, GIFTS);
async function whole(p, from) {
  await p.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important } .nan-ekorn { visibility: hidden !important }" });   // the squirrels on Om oss never sit still
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 60)); }
    for (const e of document.querySelectorAll(".oo-is-waiting")) { e.scrollIntoView({ block: "center", behavior: "instant" }); for (let i = 0; i < 40 && e.matches(".oo-is-waiting"); i++) await new Promise((r) => setTimeout(r, 50)); }   // lines on Om oss that are drawn when seen: on a busy machine the pass above can miss one
    await Promise.all([...document.images].filter((i) => i.getClientRects().length && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); })));
    scrollTo({ top: 0, behavior: "instant" });
  });
  await p.waitForTimeout(700);
  const y = from ? await p.evaluate(from) : 0, size = await p.evaluate(() => [innerWidth, document.documentElement.scrollHeight]);
  return p.screenshot({ fullPage: true, clip: { x: 0, y, width: size[0], height: size[1] - y } });
}
const photo = (name) => path.join(FOR, name + ".png");
async function same(lab, name, now) {
  if (!fs.existsSync(photo(name))) return check(name + ": same as before", false, "no photograph from before: they are not in git, and --for takes them of what staging serves now");
  const before = fs.readFileSync(photo(name));
  const diff = before.equals(now) ? 0 : await lab.evaluate(async (two) => {
    const [a, b] = await Promise.all(two.map(async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height); }));
    if (a.width !== b.width || a.height !== b.height) return "size " + [a.width, a.height, "→", b.width, b.height].join(" ");
    let n = 0, top = 1e9, end = 0; for (let i = 0; i < a.data.length; i += 4) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 6) { n++; const y = Math.floor(i / 4 / a.width); top = Math.min(top, y); end = Math.max(end, y); }
    return n && n + " px differ, rows " + top + " to " + end;
  }, [before, now].map((s) => s.toString("base64")));
  check(name + ": same as before", diff === 0, diff || undefined);
}

/* ---------- the checks ---------- */
const jobs = [];
const job = (name, run) => jobs.push([name, run]);
const everyFrame = () => { window.frames_ = []; (function f() { window.frames_.push(Object.fromEntries([...document.querySelectorAll(".nh-sa__last")].map((e) => [e.dataset.last, e.querySelector("img").naturalWidth ? +getComputedStyle(e).opacity : 0]))); requestAnimationFrame(f); })(); };
const fullest = (frames) => { const sums = frames.map((f) => Object.values(f).reduce((a, b) => a + b, 0)); return [Math.min(...sums), Math.max(...sums)]; };

for (const [w, [height, sharp]] of Object.entries(WIDTHS)) job("hero " + w, async (b, lab) => {
  const width = +w, p = await open(b, { width, height, sharp });
  const words = await p.evaluate(() => { const t = (s) => document.querySelector(s), line = (e) => e.textContent.replace(/\s+/g, " ").trim(); return [line(t(".nh-sa h1")), line(t(".nh-sa__lede")), t(".nh-sa .nh-btn").getAttribute("href"), t(".nh-sa__phone").getAttribute("href"), line(t(".nh-sa .nh-btn")), line(t(".nh-sa__phone")), line(t(".nh-sa__sporsmaal")), document.querySelectorAll("h1").length]; });
  check(w + ": words", JSON.stringify(words) === JSON.stringify(["Samarbeid Legg til hos oss.", LEDE, "/kontakt-oss?emne=samarbeid#skjema", "tel:+4792970305", "Ta kontakt", "929 70 305", "Hvor skal glassene?", 1]), words.slice(0, 1).concat(words.slice(7)));
  const lines = (await boxes(p, [".nh-sa__title"])).length;
  check(w + ": title on two lines", lines === 2, lines);
  const faults = await layout(p);
  check(w + ": nothing overlaps, sticks out or stands in the drips", !faults.length, faults.length ? faults : undefined);
  const side = await sideways(p); check(w + ": no sideways scroll", side <= 0, side + " px");
  const small = await p.evaluate(() => [...document.querySelectorAll(".nh-sa .nh-btn, .nh-sa__valg")].map((e) => [e.textContent, e.getBoundingClientRect().height]).filter(([, h]) => h < 44));
  check(w + ": every button at least 44 px high", !small.length, small.length ? small : undefined);
  for (const k of ["hylla", "stand", "gaver"]) {
    await press(p, k);
    const now = await state(p), there = await arrived(p, k), then = await state(p);
    const h2 = await p.evaluate((id) => document.getElementById(id).querySelector("h2").textContent, SECTION[k]);
    check(w + " " + k + ": choice", there && now.pressed.join() === k && now.link[0] === h2 + " ↓" && now.link[1] === "#" + SECTION[k] && then.alt === ALT[k] && (await visible(p)).join() === k, there ? now.link[0] : [now, then, await visible(p)]);
    const c = await contrast(p, lab, [...WORDS, ...MENU]);
    check(w + " " + k + ": contrast", !weak(c).length, weak(c).length ? weak(c) : lowest(c));
  }
  const drift = await p.evaluate((M) => {
    const img = document.querySelector(".nh-sa__bilde img"), cut = M[img.currentSrc.match(/samarbeid-(pc|brett|mobil)-/)[1]], s = img.getBoundingClientRect(), k = s.width / (cut[2] - cut[0]), out = [];
    for (const e of document.querySelectorAll(".nh-sa__last img")) { const r = e.getBoundingClientRect(); [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top].forEach((v, i) => out.push(Math.abs(v - (M.last[i] - cut[i % 2]) * k))); }
    return [out.length, Math.max(...out), Math.abs(s.height - (cut[3] - cut[1]) * k)];
  }, MAAL);
  check(w + ": cargo sits in the boat", drift[0] === 12 && drift[1] <= 0.5 && drift[2] <= 0.5, drift.map((v) => Math.round(v * 100) / 100).join(" / ") + " px");
  const uncovered = await p.evaluate(() => { const h = document.querySelector(".nh-sa").getBoundingClientRect(), s = document.querySelector(".nh-sa__bilde img").getBoundingClientRect(); return [s.left - h.left, h.right - s.right, s.top - h.top].filter((v) => v > 0.5); });
  check(w + ": the picture reaches the top and both sides", !uncovered.length, uncovered.length ? uncovered : undefined);
});

for (const widths of [[320, 360, 430, 480, 481, 600, 767], [768, 900, 991, 992, 1100, 1120, 1140, 1180, 1199], [1200, 1280, 1366, 1439, 1680, 2560]]) job("between " + widths[0] + " and " + widths.at(-1), async (b, lab) => {
  const p = await open(b, { width: widths[0] });
  for (const width of widths) {
    await p.setViewportSize({ width, height: 900 }); await p.waitForTimeout(500);   // the drips are drawn again
    const faults = await layout(p), c = await contrast(p, lab, WORDS), lines = (await boxes(p, [".nh-sa__title"])).length, side = await sideways(p);
    check("between, " + width + ": words in place and readable", !faults.length && !weak(c).length && lines === 2 && side <= 0, faults.length || weak(c).length || lines !== 2 || side > 0 ? [faults, weak(c), lines, side] : lowest(c));
    const m = await contrast(p, lab, MENU);
    check("between, " + width + ": the menu reads too", !weak(m).length, weak(m).length ? weak(m) : lowest(m));
  }
});

// the iron cleat the rope is tied to, in the drawing's px: whole beside the card or whole behind it
job("cleat", async (b) => {
  const p = await open(b, { width: 768, height: 1400 }), CLEAT = [576, 770, 645, 828], all = [];
  for (const width of [768, 820, 900, 940, 991, 992, 1024, 1060, 1100, 1119, 1120, 1180, 1199]) {
    await p.setViewportSize({ width, height: 1400 }); await p.waitForTimeout(150);
    all.push([width, await p.evaluate(([c, cut]) => {
      const s = document.querySelector(".nh-sa__bilde img").getBoundingClientRect(), k = s.width / (cut[2] - cut[0]); let on = 0;
      for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) on += document.elementsFromPoint(s.left + (c[0] - cut[0] + (c[2] - c[0]) * i / 10) * k, s.top + (c[1] - cut[1] + (c[3] - c[1]) * j / 10) * k).some((e) => e.matches(".nh-sa__ark"));
      return Math.round(on / 1.21) + " % behind";
    }, [CLEAT, MAAL.brett])]);
  }
  const half = all.filter(([, v]) => !/^(0|100) %/.test(v));
  check("cleat: whole beside the card or whole behind it, 768 to 1199", !half.length, (half.length ? half : all).map((v) => v.join(": ")).join(", "));
});

// what the first view weighs: one scene and the first cargo. The other two cargoes come after the page
for (const [width, height, sharp, most] of [[390, 844, 3, 200], [1440, 900, 2, 450]]) for (const webp of [false, true]) job("weight " + width + (webp ? " webp" : ""), async (b) => {
  const got = new Set(), p = await open(b, { width, height, sharp, webp, before: (ctx) => ctx.on("request", (r) => { const u = new URL(r.url()); if (ASSETS.test(u.pathname)) got.add(path.basename(u.pathname)); }) });
  await p.waitForTimeout(500);
  const files = [...got], scene = files.filter((f) => !/-last-/.test(f)), first = files.filter((f) => !/-last-(stand|gaver)-/.test(f)), kb = (l) => Math.round(l.reduce((n, f) => n + fs.statSync(path.join(ROOT, "assets/samarbeid", f)).size, 0) / 100) / 10;
  const limit = webp ? most * 1.3 : most, detail = first.map((f) => f.replace("nan-hero-samarbeid-", "")).join(" + ") + " = " + kb(first) + " of " + limit + " KB, with the other two " + kb(files);
  check("weight " + width + (webp ? ", without AVIF" : "") + ": one scene, one first cargo, light enough", scene.length === 1 && first.length === 2 && kb(first) <= limit, detail);
  check("weight " + width + (webp ? ", without AVIF" : "") + ": the other two come in the same size and kind", files.length === 4 && new Set(files.filter((f) => /-last-/.test(f)).map((f) => f.replace(/stand|gaver/, "hylla"))).size === 1, files);
});

for (const [width, height] of [[390, 844], [1440, 900]]) job("keyboard " + width, async (b, lab) => {
  const p = await open(b, { width, height });
  const want = ["Ta kontakt", "929 70 305", "I hylla", "På stand", "I gaveesken", "Bli forhandler ↓"], got = [], rings = [];
  const t = await p.locator(".nh-sa__title").boundingBox(); await p.mouse.click(t.x + 5, t.y + t.height - 20);   // start from the title, as a reader would
  const y = await p.evaluate(() => scrollY);
  for (const w of want) {
    await p.keyboard.press("Tab");
    const r = await p.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e), r = e.getBoundingClientRect(); return { text: e.textContent, seen: e.matches(":focus-visible") && c.outlineStyle !== "none", color: c.outlineColor, width: parseFloat(c.outlineWidth), off: parseFloat(c.outlineOffset), x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; });
    got.push(r.text);
    // the ring's four sides against what lies behind it
    const o = r.off + r.width / 2, ring = [[r.x - o, r.y - o, r.w + 2 * o, 2], [r.x - o, r.y + r.h + o - 2, r.w + 2 * o, 2], [r.x - o, r.y - o, 2, r.h + 2 * o], [r.x + r.w + o - 2, r.y - o, 2, r.h + 2 * o]];
    const hide = await p.addStyleTag({ content: "html body .nh-sa.nh-sa.nh-sa.nh-sa.nh-sa.nh-sa * { outline-color: transparent !important }" });
    const shot = (await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width, height: Math.ceil(r.y + r.h + 20) } })).toString("base64"); await hide.evaluate((e) => e.remove());
    const v = r.seen && r.width >= 2 ? await lab.evaluate(async ([s, ring, color]) => {
      const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const ink = lum(color.match(/[\d.]+/g).slice(0, 3).map(Number)), all = [];
      for (const q of ring) { const [X, Y, W, H] = q.map(Math.round), d = x.getImageData(X, Y, Math.max(1, W), Math.max(1, H)).data; for (let j = 0; j < d.length; j += 4) { const g = lum([d[j], d[j + 1], d[j + 2]]); all.push((Math.max(g, ink) + 0.05) / (Math.min(g, ink) + 0.05)); } }
      return Math.round(all.sort((a, b) => a - b)[Math.floor(all.length * 0.2)] * 10) / 10;   // the button's own plate lies under parts of the ring
    }, [shot, ring, r.color]) : 0;
    rings.push([w, v]);
  }
  check("keyboard " + width + ": order", got.join() === want.join(), got.join(" → "));
  check("keyboard " + width + ": focus ring at least 3:1", rings.every(([, v]) => v >= 3), rings);
  await p.focus(".nh-sa__valg[data-last=stand]"); await p.keyboard.press("Space"); const a = [(await state(p)).pressed.join(), await arrived(p, "stand")];
  await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); const g = [(await state(p)).pressed.join(), await arrived(p, "gaver")];
  const after = await p.evaluate(() => [scrollY, location.hash, document.activeElement.textContent]);
  check("keyboard " + width + ": Space and Enter choose; focus stays, nothing scrolls, the address is untouched", a.join() === "stand,true" && g.join() === "gaver,true" && after[0] === y && after[1] === "" && after[2] === "I gaveesken", [a, g, after]);
  const role = await p.evaluate(() => { const e = document.querySelector(".nh-sa__valgene"); return [e.getAttribute("role"), document.getElementById(e.getAttribute("aria-labelledby"))?.textContent, [...e.children].map((c) => c.tagName + c.type).join()]; });
  check("keyboard " + width + ": a group of real buttons, named by the question", role.join("|") === "group|Hvor skal glassene?|BUTTONbutton,BUTTONbutton,BUTTONbutton", role);
});

job("reduced motion", async (b) => {
  const p = await open(b, { width: 1440 }), time = () => p.evaluate(() => getComputedStyle(document.querySelector(".nh-sa__last")).transitionDuration);
  const normal = await time(); await p.emulateMedia({ reducedMotion: "reduce" });
  const still = await time(); await p.evaluate(everyFrame); await press(p, "stand"); await arrived(p, "stand");
  const between = (await p.evaluate(() => window.frames_)).filter((f) => Object.values(f).some((v) => v > 0 && v < 1)).length;
  check("reduced motion: the cargo changes at once (0.25 s otherwise)", normal === "0.25s" && still === "0s" && between === 0, [normal, still, between]);
});

for (const width of [390, 1440]) job("without script " + width, async (b) => {
  const p = await open(b, { width, js: false });
  const r = await p.evaluate(() => { const v = [...document.querySelectorAll(".nh-sa__valg")]; return { to: v.map((e) => e.tagName + e.getAttribute("href")).join(), looks: new Set(v.map((e) => getComputedStyle(e).backgroundColor + getComputedStyle(e).boxShadow)).size, dead: document.querySelectorAll(".nh-sa button, .nh-sa [aria-pressed], .nh-sa [role], .nh-sa__videre").length }; });
  check("without script " + width + ": three links to their sections, none looks chosen, no dead controls", r.to === "A#i-hylla,A#pa-stand,A#gaver" && r.looks === 1 && r.dead === 0, r);
  check("without script " + width + ": the first cargo is there", (await visible(p)).join() === "hylla");
  const faults = await layout(p); check("without script " + width + ": nothing overlaps or stands in the drips", !faults.length, faults.length ? faults : undefined);
  await press(p, "gaver"); await p.waitForTimeout(400);
  const top = await p.evaluate(() => Math.round(document.getElementById("gaver").getBoundingClientRect().top));
  check("without script " + width + ": I gaveesken goes to its section", Math.abs(top) < 200, top);
});

job("quick presses", async (b, lab) => {
  const late = (ctx) => ctx.route((u) => /-last-(stand|gaver)-/.test(u.pathname), async (r) => { await new Promise((q) => setTimeout(q, 800)); return r.fallback(); });
  const p = await open(b, { width: 1440, before: late, until: "domcontentloaded" });
  await p.waitForSelector("button.nh-sa__valg"); await p.waitForFunction(() => document.querySelector(".nh-sa__last img").naturalWidth); await p.evaluate(everyFrame);
  await press(p, "stand"); await p.waitForTimeout(60); await press(p, "gaver");
  const waiting = [(await visible(p)).join(), (await state(p)).pressed.join(), (await state(p)).alt === ALT.hylla], there = await arrived(p, "gaver"); await p.waitForTimeout(400);
  let f = await p.evaluate(() => window.frames_), [low, high] = fullest(f);
  check("quick presses: before the picture is there, the button answers and the old cargo stays", waiting.join() === "hylla,gaver,true", waiting);
  check("quick presses: the last choice wins, the other never shows", there && (await visible(p)).join() === "gaver" && (await state(p)).alt === ALT.gaver && Math.max(...f.map((x) => x.stand || 0)) === 0);
  check("quick presses: the boat is never empty and never holds two cargoes, over " + f.length + " frames", low >= 0.97 && high <= 1.03, [low, high]);
  await arrived(p, "gaver"); await p.evaluate(() => { window.frames_.length = 0; });
  for (const k of ["stand", "gaver", "hylla", "stand", "hylla"]) { await press(p, k); await p.waitForTimeout(40); }
  const last = await arrived(p, "hylla"); f = await p.evaluate(() => window.frames_); [low, high] = fullest(f);
  check("quick presses: five in a row with the pictures in place", last && low >= 0.97 && high <= 1.03 && (await state(p)).pressed.join() === "hylla", [low, high]);
  // a busy machine: the change starts late, and the next one must still wait for it
  const dips = [];
  for (const ms of [120, 160, 200, 240]) {
    await p.evaluate(async (ms) => { window.frames_.length = 0; for (const k of ["stand", "gaver"]) { document.querySelector(".nh-sa__valg[data-last=" + k + "]").click(); for (let i = 0; i < 5; i++) await null; } for (const t = performance.now(); performance.now() - t < ms;); }, ms);
    dips.push(await arrived(p, "gaver") ? fullest(await p.evaluate(() => window.frames_)) : [0, 0]); await press(p, "hylla"); await arrived(p, "hylla");
  }
  check("quick presses: the same when the machine is busy", dips.every(([low, high]) => low >= 0.97 && high <= 1.03), dips);
  // half way through a change the boat shows half of each, and no dark hull through them
  const clip = await p.locator(".nh-sa__last[data-last=hylla] img").boundingBox(), shot = async () => (await p.screenshot({ clip })).toString("base64");
  const a = await shot(); await p.evaluate(() => { document.querySelector(".nh-sa__valg[data-last=gaver]").click(); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
  await p.evaluate(() => document.getAnimations().filter((m) => m.effect.target.matches(".nh-sa__last")).forEach((m) => { m.pause(); m.currentTime = 125; }));
  const mid = await shot(); await p.evaluate(() => document.getAnimations().filter((m) => m.effect.target.matches(".nh-sa__last")).forEach((m) => m.finish())); await arrived(p, "gaver"); const z = await shot();
  const off = await lab.evaluate(async (three) => {
    const [a, m, z] = await Promise.all(three.map(async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; }));
    let sum = 0, change = 0; for (let i = 0; i < a.length; i++) { sum += Math.abs(m[i] - (a[i] + z[i]) / 2); change += Math.abs(a[i] - z[i]); } return [sum / a.length, change / a.length];
  }, [a, mid, z]);
  check("quick presses: half way is half of each", off[0] < 2 && off[1] > 8, off.map((v) => Math.round(v * 100) / 100));
});

for (const width of [390, 1440]) job("pictures fail " + width, async (b, lab) => {
  const gone = (ctx) => ctx.route((u) => ASSETS.test(u.pathname), (r) => r.abort());
  const p = await open(b, { width, before: gone }), all = {};
  for (const k of ["stand", "gaver", "hylla"]) {
    await press(p, k); const s = await state(p);
    check("pictures fail " + width + " " + k + ": the choice still works", s.pressed.join() === k && s.link[1] === "#" + SECTION[k], s);
    Object.assign(all, await contrast(p, lab, WORDS));
  }
  check("pictures fail " + width + ": contrast", !weak(all).length, weak(all).length ? weak(all) : lowest(all));
  const menu = await contrast(p, lab, MENU);
  check("pictures fail " + width + ": the menu reads too", !weak(menu).length, weak(menu).length ? weak(menu) : lowest(menu));
  await p.waitForTimeout(300);
  const h = await p.evaluate(() => document.querySelector(".nh-sa").offsetHeight), clip = { x: 0, y: 0, width, height: h };
  const a = await p.screenshot({ fullPage: true, clip }); await p.addStyleTag({ content: ".nh-sa__scene { display: none !important }" }); const z = await p.screenshot({ fullPage: true, clip });
  check("pictures fail " + width + ": no broken-picture box", a.equals(z));
});
job("one picture fails", async (b) => {
  let gone = true; const p = await open(b, { width: 1440, before: (ctx) => ctx.route((u) => /-last-gaver-/.test(u.pathname), (r) => (gone ? r.abort() : r.fallback())) });
  await press(p, "stand"); await arrived(p, "stand"); await press(p, "gaver"); await p.waitForTimeout(700);
  const s = await state(p); check("one picture fails: the last good cargo stays, and its description", (await visible(p)).join() === "stand" && s.alt === ALT.stand && s.pressed.join() === "gaver", [await visible(p), s]);
  gone = false; await press(p, "gaver"); check("one picture fails: pressing again tries again", await arrived(p, "gaver"));
});
// the first request for a cargo fails, the next one gets through
const failsOnce = (k) => { let n = 0; return (ctx) => ctx.route((u) => u.pathname.includes("-last-" + k + "-"), (r) => (n++ ? r.fallback() : r.abort())); };
job("fails once, the first cargo", async (b) => {
  const p = await open(b, { width: 1440, before: failsOnce("hylla") }), empty = (await visible(p)).join();
  await p.hover(".nh-sa__valg[data-last=stand]"); const there = await arrived(p, "hylla");
  check("fails once, the first cargo: it is shown when it comes after all", empty === "" && there, [empty, await visible(p)]);
});
job("fails once, pressed early", async (b) => {
  let go; const wait = new Promise((r) => (go = r)), once = failsOnce("gaver");   // a slow scene holds the page's load event back
  const p = await open(b, { width: 1440, until: "domcontentloaded", before: async (ctx) => { await once(ctx); await ctx.route((u) => /-samarbeid-pc-/.test(u.pathname), async (r) => { await wait; return r.fallback(); }); } });
  await p.waitForSelector("button.nh-sa__valg"); await p.evaluate(() => document.querySelector(".nh-sa__valg[data-last=gaver]").click()); await p.waitForTimeout(600);
  const early = [await p.evaluate(() => document.readyState), (await visible(p)).join()]; go(); await p.waitForLoadState("load"); const there = await arrived(p, "gaver"), s = await state(p);
  check("fails once, pressed early: the cargo follows the button when it comes after all", early.join() === "interactive,hylla" && there && s.alt === ALT.gaver && s.pressed.join() === "gaver", [early, await visible(p), s.pressed]);
});
job("scene fails, then the phone is turned", async (b) => {
  const p = await open(b, { width: 390, height: 844, before: (ctx) => ctx.route((u) => /-samarbeid-mobil-/.test(u.pathname), (r) => r.abort()) });
  const look = () => p.evaluate(() => { const i = document.querySelector(".nh-sa__bilde img"); return [i.naturalWidth > 0, getComputedStyle(i).opacity]; });
  const before = await look(); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForFunction(() => document.querySelector(".nh-sa__bilde img").naturalWidth, null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(200);
  const after = await look(); check("scene fails, then the phone is turned: the picture that comes is shown", before.join() === "false,0" && after.join() === "true,1", [before, after]);
});

// the press comes after the page has loaded (before it, the load event asks for every cargo again and hides a fault)
job("turned while a cargo loads", async (b) => {
  let go; const wait = new Promise((r) => (go = r)), asked = new Set();   // a sharp phone: turned, it asks for the larger file
  const p = await open(b, { width: 390, height: 844, sharp: 3, before: (ctx) => ctx.route((u) => /-last-stand-/.test(u.pathname), async (r) => { asked.add(path.basename(new URL(r.request().url()).pathname)); await wait; return r.fallback().catch(() => {}); }) });   // the turned phone drops the first request
  await press(p, "stand"); await p.waitForTimeout(300);
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500); go();
  const there = await arrived(p, "stand"), s = await state(p);
  check("turned while a cargo loads: the boat gets the cargo the button says", asked.size === 2 && there && s.alt === ALT.stand && s.pressed.join() === "stand", [[...asked], await visible(p), s.pressed]);
});

// high contrast: the chosen button sets its own colours there, so its focus ring must do so too
for (const scheme of ["dark", "light"]) job("high contrast " + scheme, async (b) => {
  const p = await open(b, { width: 390, height: 844 }); await p.emulateMedia({ forcedColors: "active", colorScheme: scheme });
  await p.locator('.nh-sa__valg[data-last="stand"]').focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const e = document.activeElement, c = getComputedStyle(e), d = document.body.appendChild(document.createElement("i")); d.style.cssText = "background:Canvas;forced-color-adjust:none";
    const lum = (s) => { const [r, g, b] = s.match(/[\d.]+/g).map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, page = getComputedStyle(d).backgroundColor;
    const x = lum(c.outlineColor), y = lum(page); return { chosen: e.getAttribute("aria-pressed"), ring: c.outlineStyle + " " + c.outlineColor, page, contrast: +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2) };
  });
  check("high contrast " + scheme + ": the ring shows on the chosen button", r.chosen === "true" && r.ring.startsWith("solid") && r.contrast >= 3, r);
});

job("late script", async (b) => {
  let go; const wait = new Promise((r) => (go = r));
  const p = await open(b, { width: 1440, until: "commit", before: (ctx) => ctx.route((u) => u.pathname.endsWith("/webflow/samarbeid/hero.js"), async (r) => { await wait; return r.fallback(); }) });
  await p.waitForSelector("a.nh-sa__valg"); await p.waitForTimeout(800);
  const t = await p.locator(".nh-sa__title").boundingBox(); await p.mouse.click(t.x + 5, t.y + t.height - 20);
  for (let i = 0; i < 4; i++) await p.keyboard.press("Tab");
  const at = () => p.evaluate(() => { const e = document.activeElement; return [e.tagName, e.textContent.slice(0, 20), e.matches(":focus-visible"), scrollY]; });
  const before = await at(); go(); await p.waitForSelector("button.nh-sa__valg"); const after = await at();
  check("late script: the focus stays on the button the reader had come to", before.join() === "A,På stand,true," + before[3] && after.join() === "BUTTON,På stand,true," + before[3], [before, after]);
});
job("loaded twice", async (b) => {
  const p = await open(b, { width: 1440 });
  await p.evaluate(() => new Promise((r) => { const e = document.createElement("script"); e.src = document.querySelector('script[src*="/webflow/samarbeid/hero.js"]').src + "?2"; e.onload = e.onerror = r; document.body.append(e); }));
  await press(p, "stand"); const there = await arrived(p, "stand"), n = await p.evaluate(() => [".nh-sa__videre", ".nh-sa__valg", ".nh-sa__last"].map((s) => document.querySelectorAll(s).length)), s = await state(p);
  check("loaded twice: still one link, three buttons and three cargoes that follow them", there && n.join() === "1,3,3" && s.pressed.join() === "stand" && s.link[1] === "#pa-stand", [n, s.pressed, s.link]);
});
if (!STAGING) job("already there", async (b) => {
  const p = await open(b, { width: 1440, there: true }), n = await p.evaluate(() => ['link[href*="/samarbeid/hero.css"]', 'script[src*="/samarbeid/hero.js"]', ".nh-sa__scene", ".nh-sa__videre"].map((s) => document.querySelectorAll(s).length)), old = await p.evaluate(() => document.querySelectorAll('[href*="@0000000/"], [src*="@0000000/"], [srcset*="@0000000/"]').length);
  check("already there: a page with the new hero gets this repo's files in its place, once", n.join() === "1,1,1,1" && old === 0, [n, old]);
});

job("missing section", async (b) => {
  const p = await open(b, { width: 1440, until: "domcontentloaded", before: (ctx) => ctx.addInitScript(() => document.addEventListener("readystatechange", () => document.getElementById("pa-stand")?.remove())) });
  await p.waitForSelector("button.nh-sa__valg"); await press(p, "stand"); const gone = await p.isVisible(".nh-sa__videre"); await press(p, "gaver"); const back = await p.isVisible(".nh-sa__videre");
  check("missing section: the link is hidden, and comes back", !gone && back, [gone, back]);
});

job("small laptop", async (b) => {
  const p = await open(b, { width: 1366, height: 768 });
  const r = await p.evaluate(() => [...document.querySelectorAll(".nh-sa__title, .nh-sa .nh-btn, .nh-sa__valg")].map((e) => Math.round(e.getBoundingClientRect().bottom)));
  check("small laptop: title, Ta kontakt and all three buttons on the first screen", r.length === 5 && Math.max(...r) <= 768, "lowest at " + Math.max(...r) + " of 768");
});
for (const [name, width, css] of [["320 px", 320, ""], ["200 % at 320", 320, "html{font-size:200%!important}"], ["200 % at 390", 390, "html{font-size:200%!important}"], ["200 % at 820", 820, "html{font-size:200%!important}"], ["200 % at 1200", 1200, "html{font-size:200%!important}"], ["200 % at 1440", 1440, "html{font-size:200%!important}"]]) job("large text, " + name, async (b, lab) => {
  const p = await open(b, { width, css }), faults = await layout(p), c = await contrast(p, lab, WORDS);
  check("large text, " + name + ": nothing overlaps, sticks out or stands in the drips", !faults.length, faults.length ? faults : undefined);
  if (!css) { const side = await sideways(p); check("large text, " + name + ": no sideways scroll", side <= 0, side + " px"); }   // at 200 % the site's own menu is wider than the screen
  check("large text, " + name + ": contrast", !weak(c).length, weak(c).length ? weak(c) : lowest(c));
});

for (const [width, height] of [[390, 844], [1440, 900]]) job("deep link " + width, async (b) => {
  const watch = (ctx) => ctx.addInitScript(() => { window.shift_ = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.shift_ += e.value; })).observe({ type: "layout-shift", buffered: true }); });
  const p = await open(b, { width, height, hash: "#gaver", before: watch }), top = () => p.evaluate(() => Math.round(document.getElementById("gaver").getBoundingClientRect().top));
  const early = await top(); await p.waitForTimeout(3000); const late = await top(), shift = await p.evaluate(() => window.shift_);
  check("deep link " + width + ": lands on the section and stays", Math.abs(late) <= 200 && Math.abs(late - early) <= 2, [early, late]);
  check("deep link " + width + ": the hero adds at most 0.02 of layout shift", shift - DRIPS[width] <= 0.02, Math.round(shift * 10000) / 10000 + ", of which drips.js " + DRIPS[width]);
});

for (const [w, [height]] of Object.entries(WIDTHS)) job("below the hero " + w, async (b, lab) => {
  const p = await open(b, { width: +w, height, untouched: has("--for") }); if (!has("--for")) await oldWords(p);
  const now = await below(p);
  if (has("--for")) { fs.writeFileSync(photo("under-" + w), now); console.log("photographed under-" + w); } else await same(lab, "under-" + w, now);
});
if (STAGING) job("gift words", async (b) => {   // they live in Webflow and not in this repo, so only what staging really says counts
  const p = await open(b, { width: 1440 }), says = await p.evaluate((all) => all.map((s) => [...document.querySelectorAll("#gaver " + s)].map((e) => e.textContent).join(" | ")), Object.keys(GIFTS));
  Object.values(GIFTS).forEach(([, now], i) => check("gift words: the page says «" + now.slice(0, 23) + "»", says[i] === now, says[i]));
  await press(p, "gaver"); const link = (await state(p)).link;
  check("gift words: the link under the buttons follows the heading", link && link.join() === "Glass til gaveesker ↓,#gaver", link);
});
for (const url of NEIGHBOURS) for (const width of [390, 1440]) job("neighbour " + url + " " + width, async (b, lab) => {
  const p = await open(b, { width, url, untouched: true }); await p.emulateMedia({ reducedMotion: "reduce" });
  const now = await whole(p), name = url.slice(1) + "-" + width;
  if (has("--for")) { fs.writeFileSync(photo(name), now); console.log("photographed " + name); } else await same(lab, name, now);
});

(async () => {
  let list = jobs.filter(([n]) => n.includes(BARE));
  if (has("--for")) { fs.mkdirSync(FOR, { recursive: true }); list = list.filter(([n]) => /^(below|neighbour)/.test(n)); }
  else {
    console.log(STAGING ? "— staging as it is now" : "— this repo's hero on the staging page");
    const old = list.filter(([n]) => /^(below|neighbour)/.test(n));
    if (old.length && !has("--before")) { list = list.filter((j) => !old.includes(j)); console.log("skipped: " + old.length + " comparisons with the photographs from before (--before runs them)"); }
    const missing = STAGING ? [] : ["hero.html", "hero.css", "hero.js"].filter((f) => !fs.existsSync(path.join(HER, f)));
    if (missing.length) { check("the hero's files", false, missing.join(", ") + " missing"); console.log("1 failed"); process.exit(1); }
  }
  const b = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  await Promise.all([0, 1, 2].map(async () => {   // three at a time
    const lab = await b.newPage();
    for (let next; (next = list.shift());) {
      const mine = [], own = { newContext: async (o) => { const c = await b.newContext(o); mine.push(c); return c; } };
      const t0 = Date.now(); try { await next[1](own, lab); if (process.env.TID) console.log("     " + next[0] + " " + (Date.now() - t0) + " ms"); } catch (e) { check(next[0] + ": could be checked", false, String(e).slice(0, 200)); }
      for (const c of mine) await c.close();
    }
  }));
  await b.close();
  if (has("--for")) return;
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
