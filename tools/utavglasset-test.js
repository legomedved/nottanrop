/* Checks for «Ut av glasset» (src/utavglasset.js) on the real staging page.
   node tools/utavglasset-test.js <out-dir> [--lokal] [--del=vegg,tilbake,innlasting,fokus,stille,uten3d,bilder,krem,liv] [--bare=phone]
   --bare: only the pages whose name has this in it (run several at once to save time)
   --lokal: this checkout's bundle, 3D and pictures are put on the page, as if they were published. Without --del: all parts but the pictures, side by side. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const R = path.join(__dirname, ".."), ut = process.argv[2] || "/tmp/uag", LOKAL = process.argv.includes("--lokal"), SIDE = "https://nottanrop-staging.webflow.io/produkter";
const CDN = "https://cdn.jsdelivr.net/gh/legomedved/nottanrop@lokal/", T = { ".js": "text/javascript", ".webp": "image/webp" };
fs.mkdirSync(ut, { recursive: true }); let feil = 0;
const DESK = { viewport: { width: 1440, height: 900 } }, MOB = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const KORT = "Fra verkstedet|Ut av glasset|Hvert glass blir fylt for hånd her ved benken. Bak veggen venter Nøtteverden.|Gå inn i Nøtteverden →";
const BARE = (process.argv.find((a) => a.startsWith("--bare=")) || "--bare=").slice(7), bare = (l) => l.filter(([n]) => n.includes(BARE));
const vent = (ms) => new Promise((k) => setTimeout(k, ms));
// without --del: every part but the pictures, each in its own process, three at a time
if (!process.argv.some((a) => a.startsWith("--del="))) {
  const ko = ["vegg", "tilbake", "innlasting,fokus", "krem,stille,uten3d", "liv"]; let i = 0;
  const neste = () => new Promise((k) => { if (i >= ko.length) return k(); const c = require("child_process").spawn(process.execPath, [__filename, ut, ...process.argv.slice(3), "--del=" + ko[i++]]); let s = ""; c.stdout.on("data", (x) => (s += x)); c.stderr.on("data", (x) => (s += x)); c.on("close", (r) => { process.stdout.write(s.replace(/^(all ok|\d+ failed)\n/gm, "")); if (r) feil++; neste().then(k); }); });
  Promise.all([neste(), neste(), neste()]).then(() => { console.log(feil ? feil + " parts failed" : "all ok"); process.exit(feil ? 1 : 0); });
} else (async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  // o: init (script before the page's), rute ([regexp, handler][]), vent: false = do not wait for the takeover
  const side = async (navn, ctx, o = {}) => {
    const c = await b.newContext({ deviceScaleFactor: 1, ...ctx }), p = await c.newPage(), S = { p, c, navn, lastet: [], feil: [] };
    S.sjekk = (n, ok, d) => { console.log((ok ? "ok   " : "FAIL ") + navn + ": " + n + (d === undefined ? "" : "  " + JSON.stringify(d))); if (!ok) feil++; };
    await c.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: "layout-shift", buffered: true }); });
    if (o.init) await c.addInitScript(o.init);
    p.on("pageerror", (e) => { if (!/^l is not a function|jQuery|Webflow/.test(e.message)) S.feil.push(e.message); }); p.on("request", (q) => S.lastet.push(q.url()));
    if (LOKAL) {
      await c.route(CDN + "**", (r) => { const f = path.join(R, new URL(r.request().url()).pathname.replace(/^\/gh\/legomedved\/nottanrop@lokal\//, "")); return fs.existsSync(f) ? r.fulfill({ status: 200, headers: { "content-type": T[path.extname(f)], "access-control-allow-origin": "*" }, body: fs.readFileSync(f) }) : r.fulfill({ status: 404 }); });
      await c.route(SIDE, async (r) => { const s = await r.fetch(); return r.fulfill({ response: s, body: (await s.text()).replace(/<\/body>/, `<script src="${CDN}dist/utavglasset.min.js" crossorigin="anonymous"></script></body>`) }); });
    }
    for (const [re, h] of o.rute || []) await c.route(re, h);
    await p.goto(SIDE, { waitUntil: "load", timeout: 45000 }); await p.waitForSelector(".pv3-ut", { timeout: 20000, state: "attached" });
    await p.evaluate(() => { const k = document.querySelector('[fs-consent-element="root"]'), d = k && k.shadowRoot && k.shadowRoot.querySelector('[fs-consent-element="deny"]'); d && d.click(); document.documentElement.style.scrollBehavior = "auto"; });
    await vent(700); S.foer = [...S.lastet];
    S.til = (f) => p.evaluate((f) => { const e = document.querySelector(".pv3-ut"), t = e.getBoundingClientRect().top + scrollY; scrollTo({ top: f < 0 ? t + f * innerHeight : t + f * (e.offsetHeight - innerHeight), behavior: "instant" }); }, f);
    S.hent = () => p.evaluate(() => window.NanUtAvGlasset?.tilstand());
    S.til_ = async (f, ms = 15000) => { const t0 = Date.now(); let s; do { s = await S.hent(); if (s && f(s)) return s; await vent(60); } while (Date.now() - t0 < ms); return s; };
    S.rull = async (f) => { await S.til(f); return S.til_((s) => Math.abs(s.vist - f) < .004 && s.ro); };
    S.klar = async () => { await S.til(-2.2); return S.til_((s) => s.tatt, 15000); };
    S.ferdig = async () => S.til_((s) => s.gl && s.rom, 25000);
    S.kort = () => p.evaluate(() => { const k = document.querySelector(".pv3-ut .ut-tekst"); return { tekst: [...k.children].map((x) => x.textContent.trim()).join("|"), synlig: +getComputedStyle(k).opacity > .95 && k.getBoundingClientRect().top < innerHeight && k.getBoundingClientRect().bottom > 0 }; });
    S.kortVises = async () => { const t0 = Date.now(); while (Date.now() - t0 < 4000) { if ((await S.kort()).synlig) return true; await vent(60); } return false; };
    S.bilde = (n) => p.screenshot({ path: `${ut}/${navn.replace(/\W+/g, "-")}-${n}.png` });
    S.slutt = async () => { S.sjekk("no script errors", !S.feil.length, S.feil); S.sjekk("no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await c.close(); };
    return S;
  };
  const boks = (S, q) => S.p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, q), treff = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const midt = async (S) => { const [l, t, r, u] = await boks(S, ".uag-bank"), h = S.p.viewportSize(); return [Math.min(r, h.width) * .72 + Math.max(0, l) * .28, Math.max(0, t) + (Math.min(u, h.height) - Math.max(0, t)) * .3]; };

  const deler = {
    // the whole way through, desktop and phone
    async vegg() { await Promise.all(bare([["desktop", DESK], ["phone", MOB]]).map(async ([navn, ctx]) => {
      const S = await side(navn, ctx), { p, sjekk } = S;
      sjekk("nothing of the scene loads with the page", !S.foer.some((u) => /glass3d\.min|etikett|ut-av-glasset\//.test(u)), S.foer.filter((u) => /glass3d\.min|etikett|ut-av-glasset\//.test(u)));
      const cls0 = await p.evaluate(() => window.__cls), s0 = await S.klar(); sjekk("it takes over before the reader is there", s0?.tatt);
      const f = await S.ferdig(); sjekk("the 3D and the room are there", f?.gl && f?.rom, f);
      const a = await S.rull(.02); sjekk("the jar stands closed on paper", a.t === 0 && a.prikk === 0); const st = await p.evaluate(() => { const c = getComputedStyle(document.querySelector(".uag-start")); return [c.textTransform, parseFloat(c.fontSize), document.querySelector(".uag-start").textContent]; }); sjekk("the start line is in capitals and can be read", st[0] === "uppercase" && st[1] >= 13 && st[2] === "Scroll for å skru opp ↓", st); sjekk("the card's link is not in the way yet", !(await S.kort()).synlig);
      const r = await S.rull(.75); sjekk("the wall is whole in the room", r.t === 0 && r.prikk === 1, r);
      sjekk("the button is there, at least 44 x 44", await p.evaluate(() => { const k = document.querySelector(".uag-bank"), r = k.getBoundingClientRect(); return !k.hidden && k.textContent.trim() === "Bank på veggen" && r.width >= 44 && r.height >= 44; }));
      const [x, y] = await midt(S); ctx.hasTouch ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y); const k = await S.til_((s) => s.t > 0); sjekk("a tap on the wall cracks it there", k.opphav && k.t > 0, k.opphav);
      const e = await S.til_((s) => s.t === 1, 12000); sjekk("and it falls all the way", e.t === 1); const K = await S.kort(); sjekk("the card's words are today's", K.tekst === KORT, K.tekst); sjekk("the card is shown", await S.kortVises()); sjekk("the button is gone", await p.evaluate(() => document.querySelector(".uag-bank").hidden));
      sjekk("the card covers no part of Lego", !treff(await boks(S, ".uag-scene .ut-tekst"), await boks(S, ".uag-lego")), [await boks(S, ".uag-scene .ut-tekst"), await boks(S, ".uag-lego")]);
      if (ctx.hasTouch) { const kb = [...new Set(S.lastet)].filter((u) => /ut-av-glasset\/(?!bred).*webp/.test(u)).map((u) => fs.statSync(path.join(R, "prototype/" + u.split("prototype/")[1])).size).reduce((x, y) => x + y, 0) / 1024; sjekk("phone pictures under 500 kB", kb > 50 && kb < 500, Math.round(kb)); }
      sjekk("no page jump from it", (await p.evaluate(() => window.__cls)) - cls0 < .02, +((await p.evaluate(() => window.__cls)) - cls0).toFixed(4)); await S.slutt(); })); },
    // up again, a flick right past, a phone that is turned
    async tilbake() { await Promise.all(bare([["desktop back", DESK], ["phone back", MOB]]).map(async ([navn, ctx]) => {
      const S = await side(navn, ctx), { p, sjekk } = S; await S.klar(); await S.ferdig(); await S.rull(.75); await S.til(.95); const h = await S.til_((s) => s.t > 0), o = await S.til_((s) => s.t === 1, 14000); sjekk("scroll alone opens it, in its own time and at the trembling tile", h.t < .7 && o.t === 1 && !o.opphav, [h.t, o.t]);
      await S.til(.5); const u = await S.til_((s) => s.t === 0); sjekk("scrolling up builds it again", u.t === 0, u);
      await S.til(1.6); await vent(300); await S.til(-1.5); await vent(500); await p.evaluate(async () => { const e = document.querySelector(".pv3-ut"), t = e.getBoundingClientRect().top + scrollY, y0 = scrollY, y1 = t + e.offsetHeight + innerHeight * .4; for (let i = 1; i <= 12; i++) { scrollTo({ top: y0 + (y1 - y0) * i / 12, behavior: "instant" }); await new Promise((k) => setTimeout(k, 16)); } });
      await vent(400); await S.til(.97); const fl = await S.til_((s) => s.t === 1 && s.prikk === 1 && s.p < .98, 1500); sjekk("a flick right past it, then back: the wall is open and the card is there", fl.t === 1 && await S.kortVises(), fl);
      await S.til(-1.5); await vent(500); await S.til(1.6); await vent(400); await S.til(.97); await vent(450); const sp = await S.hent(); sjekk("one leap right past it, never on screen, then back: open already, nothing falls", sp.t === 1, sp.t);
      if (ctx.hasTouch) { await p.setViewportSize({ width: 844, height: 390 }); await S.til(.97); await vent(900); const g = await S.hent(); sjekk("turning the phone: still open", g.t === 1, g); const str = await p.evaluate(() => [...document.querySelectorAll(".uag-rom img")].map((i) => [i.className, i.offsetWidth, i.offsetHeight, i.naturalWidth, i.naturalHeight]).filter(([, a, b, c, d]) => !a || Math.abs(a / b / (c / d) - 1) > .02)); sjekk("turning the phone: nothing is stretched", !str.length, str); await S.bilde("liggende"); sjekk("turning the phone: the card covers no part of Lego", !treff(await boks(S, ".uag-scene .ut-tekst"), await boks(S, ".uag-lego"))); }
      await S.slutt(); })); },
    // the order things arrive in
    async innlasting() { await Promise.all([
      (async () => { const S = await side("room missing", DESK, { rute: [[/ut-av-glasset\/bred-rom/, (r) => r.abort()]] }); await S.klar(); await S.til_((s) => s.gl, 20000); await S.til(.8); await S.til_((s) => s.prikk === 1, 12000); const kv = await S.kortVises();
        S.sjekk("today's flat kitchen shows behind the dots, with the card and no wall button", await S.p.evaluate(() => { const i = document.querySelector(".uag-scene .ut-bilde img"), r = i && i.getBoundingClientRect(); return !!i && i.naturalWidth > 0 && r.width >= innerWidth && !document.querySelector(".uag-bank:not([hidden])"); }) && kv, await S.hent()); await S.bilde("flat"); await S.slutt(); })(),
      (async () => { const S = await side("slow room", DESK, { rute: [[/ut-av-glasset\/bred-rom/, async (r) => { await vent(9000); return r.fallback(); }]] }); await S.klar(); const t0 = Date.now(); await S.til_((s) => s.gl, 20000); while (Date.now() - t0 < 6200) await vent(50); await S.til(.75); await vent(900);
        const s = await S.hent(), px = await flate(S); S.sjekk("green until the room is there, never cream or blank", s.prikk === 0 && !s.rom && px.gronn > .9 && px.papir < .005, { s, px }); const e = await S.til_((s) => s.prikk === 1, 9000); S.sjekk("then the room comes, with its wall", e.rom && e.t === 0 && e.prikk === 1, e); await S.slutt(); })(),
      (async () => { const S = await side("reload below", DESK); await S.til(1.5); await vent(300); const y0 = await S.p.evaluate(() => scrollY); await vent(3500); const y1 = await S.p.evaluate(() => scrollY); S.sjekk("the page does not jump and today's scene stays", Math.abs(y1 - y0) < 2 && !(await S.hent())?.tatt && await S.p.evaluate(() => !!document.querySelector(".pv3-ut > .ut-scene .ut-tekst")), { y0, y1, s: await S.hent() }); await S.slutt(); })(),
      (async () => { const S = await side("switched off", DESK, { init: () => { window.NAN_UT_AV_GLASSET = false; } }); await S.til(-1); await vent(2500); S.sjekk("NAN_UT_AV_GLASSET = false turns it off", !(await S.hent()) && !S.lastet.some((u) => /ut-av-glasset\//.test(u))); await S.slutt(); })(),
    ]); },
    async fokus() { await Promise.all([
      (async () => { const S = await side("keyboard", DESK), { p, sjekk } = S; await S.klar(); await S.ferdig(); await S.rull(.75); await p.focus(".uag-bank"); await p.keyboard.press("Enter"); const e = await S.til_((s) => s.t === 1, 12000); sjekk("Enter on «Bank på veggen» opens it", e.t === 1, e.opphav); await vent(700); sjekk("and the focus goes on to the card's link", await p.evaluate(() => document.activeElement?.matches(".ut-tekst .knapp")));
        await S.til(.3); await S.til_((s) => s.t === 0 && s.prikk === 0); sjekk("the button cannot be tabbed to in the dive", await p.evaluate(() => document.querySelector(".uag-bank").hidden)); await S.slutt(); })(),
      (async () => { const S = await side("tab", DESK), { p, sjekk } = S; await S.klar(); await S.ferdig(); await S.rull(.1); await p.evaluate(() => document.querySelector(".uag-scene .ut-tekst .knapp").focus()); const e = await S.til_((s) => s.t === 1 && s.prikk === 1, 6000); sjekk("Tab to the card's link shows the card", e.t === 1 && await S.kortVises(), e); await S.slutt(); })(),
    ]); },
    async stille() { await Promise.all(bare([["reduced motion, desktop", DESK], ["reduced motion, phone", MOB]]).map(async ([navn, ctx]) => { const S = await side(navn, { ...ctx, reducedMotion: "reduce" }), { p, sjekk } = S; const s = await S.klar(); await S.til(0); await vent(700);
      sjekk("one still with the wall open, the card under it, no 3D", s?.tatt && !S.lastet.some((u) => /glass3d\.min/.test(u)) && await p.evaluate(() => { const r = document.querySelector(".uag-lego").getBoundingClientRect(), k = document.querySelector(".ut-tekst").getBoundingClientRect(); return k.top >= r.bottom && getComputedStyle(document.querySelector(".ut-tekst")).opacity === "1" && document.querySelector(".uag-bank").hidden; }), s);
      sjekk("the section is not pinned", await p.evaluate(() => document.querySelector(".pv3-ut").offsetHeight < innerHeight * 1.9)); await S.bilde("stille"); await S.slutt(); })); },
    async uten3d() { await Promise.all([
      (async () => { const S = await side("no WebGL", DESK, { init: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; } }); await S.klar(); await S.til_((s) => s.rom); await S.rull(.02); S.sjekk("the still jar is there", await S.p.evaluate(() => { const i = document.querySelector(".uag-glass"); return i.naturalWidth > 0 && getComputedStyle(i).visibility === "visible"; })); await S.rull(.598); const px = await flate(S); S.sjekk("the dots close to green", px.gronn > .97, px); const r = await S.rull(.75); S.sjekk("then the room", r.prikk === 1 && r.rom && !r.gl, r); await S.slutt(); })(),
      (async () => { const S = await side("graphics lost", DESK); await S.klar(); await S.ferdig(); await S.rull(.2); await S.p.evaluate(() => { const c = document.querySelector(".uag-lerret"); (c.getContext("webgl2") || c.getContext("webgl")).getExtension("WEBGL_lose_context").loseContext(); }); const g = await S.til_((s) => !s.gl); S.sjekk("the still jar takes its place", !g.gl && await S.p.evaluate(() => !document.querySelector(".uag-lerret") && getComputedStyle(document.querySelector(".uag-glass")).visibility === "visible")); const r = await S.rull(.75); S.sjekk("and the room still comes", r.prikk === 1 && r.rom, r); await S.slutt(); })(),
    ]); },
    // no cream gap while we dive
    async krem() { await Promise.all(bare([["desktop dive", DESK], ["phone dive", MOB]]).map(async ([navn, ctx]) => { const S = await side(navn, ctx); await S.klar(); await S.ferdig(); let verst = [0, 0]; for (let f = .40; f <= .68; f += .02) { const s = await S.rull(f); if (s.dykk <= .8) continue; const px = await flate(S); if (px.papir > verst[0]) verst = [px.papir, +f.toFixed(2)]; } S.sjekk("no cream gap in the dive", verst[0] < .02, verst); await S.slutt(); })); },
    // the small things that live: they move where they should and nowhere else
    async liv() { await Promise.all(bare([["desktop life", DESK], ["phone life", MOB]]).map(async ([navn, ctx]) => { const S = await side(navn, ctx), { p, sjekk } = S; await S.klar(); await S.ferdig(); await S.rull(.75); await p.evaluate(() => { const b = document.querySelector(".uag-bank"); b.style.opacity = 0; });
      const to = async () => { const a = (await p.screenshot()).toString("base64"); await vent(500); const b = (await p.screenshot()).toString("base64"); return p.evaluate(async ([a, b]) => { const les = async (u) => { const i = await createImageBitmap(await (await fetch("data:image/png;base64," + u)).blob()), c = new OffscreenCanvas(i.width, i.height), x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height); }; const A = await les(a), B = await les(b), r = document.querySelector(".uag-rom").getBoundingClientRect(), fl = window.NanUtAvGlasset.liv().map(([x, y, w, h]) => [r.left + x * r.width, r.top + y * r.height, r.left + (x + w) * r.width, r.top + (y + h) * r.height]); const n = fl.map(() => 0); let ute = 0, hvor = null; for (let y = 0; y < A.height; y++) for (let x = 0; x < A.width; x++) { const k = (y * A.width + x) * 4; if (Math.abs(A.data[k] - B.data[k]) + Math.abs(A.data[k + 1] - B.data[k + 1]) + Math.abs(A.data[k + 2] - B.data[k + 2]) < 24) continue; const i = fl.findIndex(([a, b, c, d]) => x >= a - 1 && x <= c + 1 && y >= b - 1 && y <= d + 1); if (i < 0) { ute++; hvor = [x, y]; } else n[i]++; } return { n, ute, hvor }; }, [a, b]); };
      const r = await to(); sjekk("pistachio runs into the bowl", r.n[0] > 8, r); sjekk("the melanger turns", r.n[1] > 8); sjekk("nothing moves outside the living areas", r.ute === 0, r.hvor);
      const fl = await p.evaluate(() => { const r = document.querySelector(".uag-rom").getBoundingClientRect(), f = window.NanUtAvGlasset.liv()[3]; return { x: Math.round(r.left + f[0] * r.width) + 2, y: Math.round(r.top + f[1] * r.height) + 2, width: Math.round(f[2] * r.width) - 4, height: Math.round(f[3] * r.height) - 4 }; });
      const sk = [0, 0], t0 = Date.now(); let sett = new Set(), foer = ""; while (Date.now() - t0 < 5600) { const u = (await p.screenshot({ clip: fl })).toString("base64"); if (foer && u !== foer) sk[1]++; foer = u; sett.add(u); sk[0]++; } // pictures taken, and how many were new
      sjekk("one tile trembles now and then, and rests between", sett.size >= 3 && sk[1] < sk[0] * .5, [sett.size, ...sk]);
      await S.til(.97); await S.til_((s) => s.t === 1); await vent(2600); const e = await to(); sjekk("Lego keeps pouring with the wall open", e.n[0] > 8, e.n); await S.slutt(); })); },
    async bilder() { await Promise.all(bare([["desktop film", DESK], ["phone film", MOB]]).map(async ([navn, ctx]) => { const S = await side(navn, ctx); await S.klar(); await S.ferdig(); for (const f of [.01, .1, .16, .24, .32, .40, .50, .56, .63, .67, .75]) { await S.rull(f); await S.bilde("a" + String(Math.round(f * 100)).padStart(3, "0")); }
      const [x, y] = await midt(S); ctx.hasTouch ? await S.p.touchscreen.tap(x, y) : await S.p.mouse.click(x, y); for (const t of [.06, .2, .4, .55, .7]) { await S.til_((s) => s.t >= t); await S.bilde("b" + String(Math.round(t * 100)).padStart(3, "0")); } await S.til_((s) => s.t === 1); await vent(2200); await S.bilde("c-slutt"); await S.c.close(); })); },
  };
  // share of the screen that is paper, and that is the filling's green
  async function flate(S) { const u = (await S.p.screenshot()).toString("base64"); return S.p.evaluate(async (u) => { const i = await createImageBitmap(await (await fetch("data:image/png;base64," + u)).blob()), c = new OffscreenCanvas(i.width, i.height), x = c.getContext("2d"); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, i.width, i.height).data; let p = 0, g = 0; for (let k = 0; k < d.length; k += 4) { if (Math.abs(d[k] - 251) < 3 && Math.abs(d[k + 1] - 247) < 3 && Math.abs(d[k + 2] - 243) < 3) p++; else if (d[k + 1] >= d[k] * .9 && d[k + 1] > d[k + 2] * 1.15 && d[k] < 215) g++; } const n = d.length / 4; return { papir: +(p / n).toFixed(4), gronn: +(g / n).toFixed(4) }; }, u); }

  const valgt = process.argv.find((a) => a.startsWith("--del=")).slice(6).split(",");
  for (const d of valgt) await deler[d]().catch((e) => { console.log("FAIL " + d + ": " + e.message.split("\n")[0]); feil++; });
  await b.close(); console.log(feil ? feil + " failed" : "all ok"); process.exit(feil ? 1 : 0);
})();
