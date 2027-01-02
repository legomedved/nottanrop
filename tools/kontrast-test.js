// Measures the contrast of every visible text in the fullscreen menu, with the light at rest and on
// each of the 17 items. Slow, so not part of test:meny. Run: npm run test:kontrast (builds first)
//
// The grounds are halftone, so nothing is assumed: the glyphs are made transparent, the screen is
// photographed at scale 2, and each line of text is held against the mean of the darkest tenth of the
// pixels in its box (the lightest tenth for light text). "pkt" is the single worst pixel, for information.
// On the phone the scene stands in front of what scrolls: a pixel it covers is nobody's ground, and a
// line it hides altogether is not measured. But every line must be measured with 90% of its glyphs in
// sight in at least one state, or the run fails.
// Not measured: the jar name's hover plate behind the ink, which has >= 6.4:1 on every accent.
// Other screens: node tools/kontrast-test.js 1101x800 768x1024
const { chromium } = require("playwright");
const { SIDE, apne, peker, BUTIKK, medButikk, svar, FULLE, prisKommet } = require("./meny-felles");

const SKJERMER = process.argv.length > 2 ? process.argv.slice(2).map(a => a.split("x").map(Number)) : [[1440, 900], [1280, 800], [390, 844]];
const KRAV = t => t.px >= 24 || (t.px >= 18.66 && t.vekt >= 700) ? 3 : 4.5; // WCAG: large text

// every visible line of text in the menu: box in the window, real colour and size
const linjer = page => page.evaluate(() => {
  const ut = [], meny = document.getElementById("nm-meny"), gang = document.createTreeWalker(meny, NodeFilter.SHOW_TEXT);
  for (let n; (n = gang.nextNode());) {
    const tekst = n.textContent.replace(/\s+/g, " ").trim(), el = n.parentElement;
    if (!tekst || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest(".nm-glass_linje, svg")) continue;
    const s = getComputedStyle(el), omr = document.createRange(), rader = [];
    omr.selectNodeContents(n);
    el.dataset.nmMal ??= meny.nmNr = (meny.nmNr || 0) + 1; // the same line in every state
    for (const r of omr.getClientRects()) {
      if (r.width < 2) continue;
      const rad = rader.find(q => Math.abs(q.y - r.y) < 2);
      if (rad) { rad.h = Math.max(rad.h, r.height); rad.w = Math.max(rad.x + rad.w, r.right) - Math.min(rad.x, r.x); rad.x = Math.min(rad.x, r.x); }
      else rader.push({ x: r.x, y: r.y, w: r.width, h: r.height });
    }
    for (const [i, r] of rader.entries()) {
      const kuttet = r.y < 0 || r.x < 0 || r.y + r.h > innerHeight || r.x + r.w > innerWidth; // measured when scrolled in
      ut.push({ ...r, id: el.dataset.nmMal + ":" + i, kuttet, tekst, farge: s.color.match(/[\d.]+/g).slice(0, 3).map(Number), px: parseFloat(s.fontSize), vekt: +s.fontWeight });
    }
  }
  return ut;
});

const stil = (page, css) => page.evaluate(css => {
  const s = document.getElementById("kontrast") || document.head.appendChild(Object.assign(document.createElement("style"), { id: "kontrast" }));
  s.textContent = css;
}, css);
const glyffer = f => `#nm-meny *, #nm-meny *::before { transition: none !important; color: ${f} !important; -webkit-text-fill-color: ${f} !important; text-decoration-color: transparent !important; }`;
// on phones the fixed cross stands in front of what scrolls under it, exactly as the scene does
const UTEN_SCENE = "#nm-meny > .nm-scene { visibility: hidden !important; } @media (max-width: 600px) { #nm-meny .nm-meny_lukk { visibility: hidden !important; } }";
const PLATE = "#nm-meny > :not(.nm-scene):not(.nm-kort) { background: #f0f !important; }"; // what stays uncovered turns magenta
const foto = async page => (await page.screenshot()).toString("base64");

// runs in a blank page of its own: pictures in, one ratio per line out
const regn = (ark, bilder, tekster) => ark.evaluate(async ([bilder, tekster]) => {
  const les = async png => {
    const i = new Image(); i.src = "data:image/png;base64," + png; await i.decode();
    const c = document.createElement("canvas"); c.width = i.width; c.height = i.height;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0);
    return x.getImageData(0, 0, i.width, i.height);
  };
  // A the ground, B the ground with glyphs, C and D the same without the scene, E and F a plate with and without it
  const [A, B, C, D, E, F] = await Promise.all(bilder.map(les)), W = A.width, K = 2;
  const ulik = (p, q, i, n) => Math.abs(p.data[i] - q.data[i]) + Math.abs(p.data[i + 1] - q.data[i + 1]) + Math.abs(p.data[i + 2] - q.data[i + 2]) > n;
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const kontrast = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  return tekster.map(t => {
    const x0 = Math.floor(t.x * K), y0 = Math.floor(t.y * K), x1 = Math.ceil((t.x + t.w) * K), y1 = Math.ceil((t.y + t.h) * K);
    let synlig = 0, alle = 0;
    const px = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * W + x) * 4;
      if (ulik(C, D, i, 90)) { alle++; if (ulik(A, B, i, 90)) synlig++; }
      if (ulik(E, F, i, 200)) continue; // the scene is in front here
      const f = [A.data[i], A.data[i + 1], A.data[i + 2]];
      px.push([lum(f), f]);
    }
    const del = alle ? synlig / alle : 0;
    if (del < .05 || !px.length) return { del };
    const mitt = px.reduce((s, p) => s + p[0], 0) / px.length, tl = lum(t.farge);
    px.sort((a, b) => tl < mitt ? a[0] - b[0] : b[0] - a[0]);
    const n = Math.ceil(px.length / 10), snitt = [0, 1, 2].map(k => px.slice(0, n).reduce((s, p) => s + p[1][k], 0) / n);
    return { del, k: kontrast(tl, lum(snitt)), pkt: kontrast(tl, px[0][0]), grunn: snitt.map(Math.round) };
  });
}, [bilder, tekster]);

async function skjerm(browser, ark, width, height) {
  const mobil = width <= 600;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: "reduce", isMobile: mobil, hasTouch: mobil });
  const page = await ctx.newPage(), ut = [], sett = new Map(); // sett: every visible line, cut or not
  await medButikk(page);
  await page.route(BUTIKK, svar(FULLE));
  await page.goto(SIDE);
  await apne(page);
  await page.mouse.move(0, 0); // or scrolling brings an item under the mouse, and the beam follows that
  if (!await prisKommet(page)) throw new Error("ingen priser");
  await page.waitForFunction(() => [".nm-land", ".nm-fyr img"].every(s => { const i = document.querySelector(s); return i.complete && i.naturalWidth > 1; }));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400); // the sky is decoded after the first drawing
  const navn = await page.$$eval("#nm-meny [data-nm-punkt]", e => e.map(x => (x.querySelector(".nm-glass_navn, .nm-utforsk_tittel") || x).textContent.trim()));

  const mal = async tilstand => {
    const alle = await linjer(page), tekster = alle.filter(t => !t.kuttet), bilder = [];
    for (const t of alle) sett.set(t.id, t.tekst);
    const uten = glyffer("transparent"), med = glyffer("#f0f");
    for (const css of [uten, med, uten + UTEN_SCENE, med + UTEN_SCENE, uten + PLATE, uten + PLATE + UTEN_SCENE]) { await stil(page, css); bilder.push(await foto(page)); }
    await stil(page, "");
    (await regn(ark, bilder, tekster)).forEach((r, i) => ut.push({ skjerm: `${width}x${height}`, tilstand, ...tekster[i], krav: KRAV(tekster[i]), ...r }));
  };
  const pek = async i => { // as the mouse does it, so the card comes too; a phone has no mouse
    await page.evaluate(([i, mobil]) => {
      const e = document.querySelectorAll("#nm-meny [data-nm-punkt]");
      if (mobil) { e[i].scrollIntoView({ block: "nearest" }); NanLys.pek(i); return; }
      e.forEach(x => x.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })));
      e[i].dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    }, [i, mobil]);
    if (!await peker(page, i)) throw new Error(`lyset kom ikke fram til ${i}`);
    await page.waitForTimeout(mobil ? 60 : 200); // the card goes after 150 ms
  };
  const rull = async y => { await page.$eval("#nm-meny", (m, y) => { m.scrollTop = y; }, y); await page.waitForTimeout(80); };

  await mal("hvile");
  for (let i = 0; i < navn.length; i++) { await pek(i); await mal(navn[i]); }
  if (mobil) for (let i = 0; i < navn.length; i++) { await pek(i); await rull(1e6); await mal(navn[i] + ", rullet ned"); }
  await ctx.close();
  const synlige = new Set(ut.filter(m => m.k && m.del >= .9).map(m => m.id));
  return { alle: ut, umaalt: [...sett].filter(([id]) => !synlige.has(id)).map(([, tekst]) => tekst) };
}

(async () => {
  const browser = await chromium.launch();
  let feil = 0;
  try {
    const ark = await browser.newPage();
    for (const [w, h] of SKJERMER) {
      const { alle, umaalt } = await skjerm(browser, ark, w, h), malt = alle.filter(m => m.k), margin = m => m.k / m.krav;
      const verst = l => l.reduce((a, b) => margin(b) < margin(a) ? b : a);
      console.log(`\n${w}x${h}: ${malt.length} linjer målt, ${malt.filter(m => m.del < .9).length} delvis og ${alle.length - malt.length} helt bak scenen`);
      console.log("     skjerm    tilstand                       verste tekst                  px   forhold  krav  pkt    grunn");
      for (const t of new Set(malt.map(m => m.tilstand))) {
        const v = verst(malt.filter(m => m.tilstand === t)), ok = v.k >= v.krav;
        console.log(`${ok ? "ok  " : "FEIL"} ${v.skjerm.padEnd(9)} ${t.padEnd(30)} ${v.tekst.slice(0, 28).padEnd(28)} ${v.px.toFixed(1).padStart(5)} ${v.k.toFixed(2).padStart(7)} ${String(v.krav).padStart(5)} ${v.pkt.toFixed(2).padStart(5)}    ${v.grunn.join(" ")}`);
      }
      const daarlige = malt.filter(m => m.k < m.krav);
      feil += daarlige.length;
      for (const t of new Set(daarlige.map(m => m.tekst))) {
        const d = daarlige.filter(m => m.tekst === t), v = verst(d);
        console.log(`FEIL ${w}x${h} «${t}» ${v.k.toFixed(2)} < ${v.krav} (rgb ${v.farge.join(" ")} på ${v.grunn.join(" ")}${v.del < .9 ? ", delvis skjult" : ""}) i ${d.length}: ${d.map(m => `${m.tilstand} ${m.k.toFixed(2)}`).join(", ")}`);
      }
      feil += umaalt.length;
      for (const t of umaalt) console.log(`FEIL ${w}x${h} «${t}» aldri målt med 90 % av tegnene synlige`);
      const v = verst(malt);
      console.log(`verst ${w}x${h}: ${v.k.toFixed(2)} (krav ${v.krav}) «${v.tekst}», lys på ${v.tilstand}`);
    }
  } finally {
    await browser.close();
  }
  console.log(feil ? `\n${feil} for svake` : "\nAlt ok");
  process.exitCode = feil ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
