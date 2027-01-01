/* The 3D jar that opens («Ut av glasset»): the closed jars on the product pages are untouched, the open Pistasjel opens.
   node tools/glass3d-aapning-test.js <out-dir> [lukket|apen|dykk|bilder]   no part named: all but the pictures */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), ut = process.argv[2] || "/tmp/uag", del = process.argv[3], FASIT = "221497f"; // the last jar before it could open
fs.mkdirSync(ut, { recursive: true });
let feil = 0; const sjekk = (n, ok, d) => { console.log((ok ? "ok   " : "FAIL ") + n + (d === undefined ? "" : "  " + d)); if (!ok) feil++; };
const FRONT = [0, .31, 1, 1.47], LUKKET = { segl: 0, lokk: 0, tipp: 0, dykk: 0 };
(async () => {
  const gammel = execFileSync("git", ["show", FASIT + ":dist/glass3d.min.js"], { cwd: R, maxBuffer: 1e8 });
  const srv = http.createServer((q, r) => {
    if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end("<body style='margin:0'><style>canvas{position:absolute;inset:0;width:100vw;height:100vh}</style>"); }
    if (q.url === "/gammel.js") return r.end(gammel);
    const f = path.join(R, q.url); fs.existsSync(f) ? fs.createReadStream(f).pipe(r) : (r.writeHead(404), r.end());
  });
  await new Promise((k) => srv.listen(0, k));
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const side = async (w, h) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: "reduce" }); await p.goto("http://localhost:" + srv.address().port + "/");
    await p.addScriptTag({ url: "/gammel.js" }); await p.evaluate(() => { window.Gammel = window.NanGlass3D; }); await p.addScriptTag({ url: "/dist/glass3d.min.js" });
    await p.evaluate(() => {
      window.lag = (N, s, o) => { const c = document.body.appendChild(document.createElement("canvas")), A = "/assets/glass3d/nan-3d-" + s; return N.mount(c, { etikett: A + "-etikett.webp", lokk: A + "-lokk.webp", farger: N.FARGER[s], ...o }).then((g) => (g.c = c, g)); };
      window.px = async (u) => { const i = new Image(); i.src = u; await i.decode(); const k = new OffscreenCanvas(i.width, i.height), x = k.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
      window.ulik = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
      window.apne = (g, ...l) => { l.forEach((s) => g.apne(s)); return px(g.bilde()); };
    });
    return p;
  };
  const deler = {
    async lukket() {
      const en = async (s) => { const p = await side(300, 400), v = await p.evaluate(async ([s, vs]) => { const a = await lag(Gammel, s), n = await lag(NanGlass3D, s); let m = 0; for (const v of vs) m = Math.max(m, ulik(await px(a.bilde(...v)), await px(n.bilde(...v)))); return m; }, [s, [FRONT, [0, 1.08, .95, 1.5], [Math.PI, .30, 1, 1.47]]]);
        sjekk(s + " is unchanged from the front, above and behind", v < .05, v.toFixed(3)); await p.close(); };
      for (const par of [["mandelykke", "sunntella", "cashewdrom"], ["cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel"]]) await Promise.all(par.map(en));
    },
    async apen() {
      const p = await side(450, 600); await p.evaluate(async () => { window.g = await lag(NanGlass3D, "pistasjel", { aapning: true }); window.v = await lag(NanGlass3D, "pistasjel"); });
      const u = (f, a) => p.evaluate(f, a);
      let d = await u(async ([F, L]) => ulik(await px(v.bilde(...F)), await apne(g, L)), [FRONT, LUKKET]); sjekk("closed, the opening Pistasjel is the same jar", d < .5, d.toFixed(3));
      for (const k of ["segl", "lokk", "tipp"]) { d = await u(async ([L, k]) => ulik(await apne(g, L), await apne(g, L, { [k]: 1 })), [LUKKET, k]); sjekk(k + " moves", d > .5, d.toFixed(2)); }
      d = await u(async (L) => ulik(await apne(g, L, { segl: 1, lokk: .4 }), await apne(g, L, { segl: 1, lokk: 1 }, { lokk: .4 })), LUKKET); sjekk("the same picture on the way back", d < .5, d.toFixed(3));
      d = await u(async (L) => { const P = WebGL2RenderingContext.prototype, e = P.drawElements; let n = 0; g.apne({ ...L, segl: 1, lokk: .7 }); await new Promise((k) => setTimeout(k, 1500)); P.drawElements = function (...a) { n++; return e.apply(this, a); }; await new Promise((k) => setTimeout(k, 700)); const i_ro = n; g.apne({ segl: 1 }); await new Promise((k) => setTimeout(k, 300)); const uendret = n; g.apne({ tipp: .2 }); await new Promise((k) => setTimeout(k, 700)); P.drawElements = e; return [i_ro, uendret, n]; }, LUKKET); sjekk("rests when nothing moves, half open too", d[0] === 0 && d[1] === 0 && d[2] > 0, d.join());
      d = await u(async (L) => { const a = await apne(g, L); for (const [t, x] of [["pointerdown", 100], ["pointermove", 300], ["pointerup", 300]]) g.c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: 100, pointerId: 1 })); g.c.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" })); return ulik(a, await px(g.bilde())); }, LUKKET); sjekk("mouse and arrow keys do not turn it", d < .05, d.toFixed(3));
    },
    async dykk() {
      await Promise.all([[1440, 900], [390, 844], [2100, 900]].map(async ([w, h]) => {
        const p = await side(w, h), r = await p.evaluate(async ([w, h]) => {
          const g = await lag(NanGlass3D, "pistasjel", { aapning: true }), d = await apne(g, { segl: 1, lokk: 1, tipp: 1, dykk: 1 });
          const flekk = (x0, y0) => { const s = [0, 0, 0, 0]; for (let y = y0; y < y0 + 24; y++) for (let x = x0; x < x0 + 24; x++) for (let k = 0; k < 4; k++) s[k] += d[(y * w + x) * 4 + k] / 576; return s.map(Math.round); };
          return { f: [[0, 0], [w - 24, 0], [0, h - 24], [w - 24, h - 24], [w >> 1, 0], [0, h >> 1], [w - 24, h >> 1], [w >> 1, h - 24], [w >> 1, h >> 1]].map(([x, y]) => flekk(x, y)), fyll: g.fyll() }; }, [w, h]);
        sjekk(`${w}x${h}: the dive ends in nothing but filling`, r.f.every(([r, g, b, a]) => a > 253 && g > r * 1.02 && g > b * 1.3), r.f.map((x) => x.join("/")).join(" "));
        const F = r.fyll.match(/\d+/g).map(Number), m = [0, 1, 2].map((k) => r.f.reduce((s, x) => s + x[k] / 9, 0)); sjekk(`${w}x${h}: fyll() is that green`, F.every((v, k) => Math.abs(v - m[k]) < 30), r.fyll + " against " + m.map(Math.round)); await p.close(); }));
    },
    async bilder() {
      const S = { "1-lukket": {}, "2-snur": { segl: .35 }, "3-segl": { segl: .7 }, "4-revet": { segl: 1 }, "5-skru": { segl: 1, lokk: .25 }, "6-av": { segl: 1, lokk: .5 }, "7-over": { segl: 1, lokk: .75 }, "8-lagt": { segl: 1, lokk: 1 }, "9-tipp": { segl: 1, lokk: 1, tipp: .5 }, "a-munn": { segl: 1, lokk: 1, tipp: 1 }, "b-dykk": { segl: 1, lokk: 1, tipp: 1, dykk: .5 }, "c-dypt": { segl: 1, lokk: 1, tipp: 1, dykk: 1 } };
      await Promise.all([[960, 600], [390, 844]].map(async ([w, h]) => { const p = await side(w, h); await p.evaluate(async () => { document.body.style.background = "#FBF7F3"; window.g = await lag(NanGlass3D, "pistasjel", { aapning: true }); });
        for (const [n, s] of Object.entries(S)) fs.writeFileSync(path.join(ut, `glass-${w}-${n}.png`), Buffer.from((await p.evaluate((s) => { g.apne(s); return g.bilde(); }, { ...LUKKET, ...s })).split(",")[1], "base64")); await p.close(); }));
    },
  };
  if (del) await deler[del](); else await Promise.all(["lukket", "apen", "dykk"].map((k) => deler[k]()));
  await b.close(); srv.close(); console.log(feil ? feil + " failed" : "all ok"); process.exit(feil ? 1 : 0);
})().catch((e) => { console.error("FAIL " + e.message.split("\n").slice(0, 3).join(" | ")); process.exit(1); });
