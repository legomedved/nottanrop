/*
  «Ut av glasset» on /produkter (Lego 1 Jan 2027): the real Pistasjel in 3D turns round, the seal tears, the lid comes off and we
  dive into the filling. The green breaks into print dots, the workshop is behind them, and the wall can be knocked down: it falls
  out into Nøtteverden. Plan: docs/superpowers/plans/2027-01-01-ut-av-glasset.md.

  pv3.js builds the section and its card; this takes it over while it is still below the screen, and keeps the card's words.
  Anything that fails leaves something whole behind: no 3D → the still jar and green dots; no room → today's flat kitchen;
  too late or switched off → today's scene, untouched. Runs on staging only; live: window.NAN_UT_AV_GLASSET = true before this script.
*/
import { scene, lagVegg, LENGDE, SLAG } from "./utavglasset/tid.js";
import { del, tegn, SKJELV } from "./utavglasset/vegg.js";
import { liv, flater, flisen, tegnSkjelv, skjelv, TAKT } from "./utavglasset/liv.js";
import { KUNST } from "./utavglasset/kunst.js";
import { SRI } from "./glass3d-sri.js";
import css from "./utavglasset.css";

const d = document, BASE = ((d.currentScript && d.currentScript.src) || "").replace(/(dist|src)\/[^/]*$/, ""), GLASS = BASE + "assets/glass3d/nan-3d-pistasjel";
const el = (tag, cls, far, txt) => { const n = d.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; if (far) far.appendChild(n); return n; };
const bilde = (src, cls) => { const i = new Image(); i.decoding = "async"; i.alt = ""; i.draggable = false; if (cls) i.className = cls; i.src = src; return i.decode().then(() => i); };
const ALT = "Illustrasjon: nøttemakeren står med ryggen til ved benken på verkstedet og heller malte pistasjer fra en øse ned i en bolle på vekten. Ved siden av står kvernen. Bak veggen ligger Nøtteverden i skumringen, der et ekorn med kappe og en nøtteskrike flyr forbi.";
const stum = (n) => { n.setAttribute("aria-hidden", "true"); return n; }; // drawn for the eye only
const nar = (a, b, mest) => (Math.abs(b - a) <= mest ? b : a + Math.sign(b - a) * mest);

function hent3d() {
  return window.NanGlass3D ? Promise.resolve() : new Promise((ok, nei) => { const s = el("script"); s.src = BASE + "dist/glass3d.min.js"; s.crossOrigin = "anonymous"; if (SRI) s.integrity = SRI; s.onload = ok; s.onerror = nei; d.head.appendChild(s); });
}
// one room: its pictures, decoded, in their places. Rejects when something the room cannot do without is missing
async function hentRom(format) {
  const K = KUNST[format], lag = (k, cls) => bilde(BASE + K[k].src, cls), uten = (x) => x.catch(() => null);
  const [verden, vegg, rom, lego, helt, skrike, ...hyller] = await Promise.all([lag("verden", "uag-verden"), lag("vegg"), lag("rom", "uag-benk"), lag("lego", "uag-lego"), uten(lag("helt", "uag-helt")), uten(lag("skrike", "uag-skrike")), ...K.vegg.hyllesrc.map((s) => bilde(BASE + s))]);
  const boks = el("div", "uag-rom"), lerret = stum(el("canvas", "uag-vegg"));
  const sett = (n, r) => { n.style.cssText = `left:${(r.x / K.w) * 100}%;top:${(r.y / K.h) * 100}%;width:${(r.w / K.w) * 100}%;height:${(r.h / K.h) * 100}%`; boks.appendChild(n); };
  [[verden, K.verden], [helt, K.helt], [skrike, K.skrike], [lerret, K.vegg], [rom, K.rom], [lego, K.lego]].forEach(([n, r]) => n && sett(n, r));
  const smaa = flater(K).map((f) => ({ f, c: stum(el("canvas", "uag-liv")) })); smaa.forEach(({ f, c }) => sett(c, f));
  return { format, K, boks, lerret, vegg, hyller, rom, helt, skrike, sett, smaa, biter: del(K.vegg) };
}

function bygg(S) {
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches, gammel = S.querySelector(".ut-scene"), kort = S.querySelector(".ut-tekst"), lenke = kort && kort.querySelector("a");
  if (!gammel || !kort || !lenke) return;
  const formatNaa = () => (innerWidth > innerHeight ? "bred" : "mobil");
  const sc = el("div", "uag-scene"), foran = el("div", "uag-foran", sc), gront = el("div", "uag-gront", foran);
  const bank = el("button", "uag-bank"); bank.type = "button"; bank.hidden = true; const lapp = el("span", "uag-lapp", bank, "Bank på veggen");
  const v = lagVegg();
  let glass = null, rom = null, romFeil = false, flat = false, flatKlar = false, tatt = false, henter = null;
  let p = 0, vist = null, s = scene(0), prikk = 0, ventet = 0, sist = "", sistVegg = "", k = 1, tett = 1, giFokus = false, stillbilde = null, sek = 0, sistLiv = -1, plass = null, holdTil = 0, maalt = "";

  // today's scene or the new one: the section is equally tall from the first moment, so reload and Back find the same place
  if (!rolig) S.style.height = LENGDE[formatNaa()] + "vh";
  // where the reader is: i = how far through the part that stands still, u = screens before it (-) or after it (+)
  const maalS = () => { const b = S.getBoundingClientRect(), h = sc.clientHeight; return { y: -b.top, h, rom: Math.max(1, b.height - h) }; };
  const sted = () => { const { y, h, rom } = maalS(); return y < 0 ? { i: 0, u: y / h } : y > rom ? { i: 1, u: (y - rom) / h } : { i: y / rom, u: 0 }; };
  const tilSted = (m) => { const { y, h, rom } = maalS(), ny = m.i * rom + m.u * h; if (Math.abs(ny - y) > 1) window.scrollTo({ top: scrollY + ny - y, behavior: "instant" }); };
  const slipp = () => { holdTil = 0; }; if (!rolig) ["wheel", "touchstart", "keydown"].forEach((n) => window.addEventListener(n, slipp, { passive: true }));

  // the room covers the screen; it is lifted when the card would have stood on Lego
  function maal() {
    if (!rom) return;
    const { K, boks, lerret } = rom, W = sc.clientWidth, H = sc.clientHeight, l = K.lego; let x = 0, y = 0;
    if (rolig) { k = W / K.w; const ned = (K.h - Math.min(K.h, l.y + l.h + 90)) * k; boks.style.cssText = `width:${W}px;height:${K.h * k}px;margin-bottom:${-ned}px;clip-path:inset(0 0 ${ned}px 0)`; return; }
    k = Math.max(W / K.w, H / K.h); x = (W - K.w * k) / 2; y = (H - K.h * k) * K.anker;
    const over = y + (l.y + l.h) * k - (kort.offsetTop - 14);
    if (over > 0 && x + (l.x + l.w) * k > kort.offsetLeft - 14 && x + l.x * k < kort.offsetLeft + kort.offsetWidth + 14) y = Math.max(H - (K.h + K.under) * k, y - over);
    boks.style.cssText = `left:${x}px;top:${y}px;width:${K.w * k}px;height:${K.h * k}px`;
    // those who fly keep their heads inside the screen, whatever is cut off at the top
    const ned = Math.max(0, 26 - y / k - K.helt.y); [[rom.helt, K.helt, ned], [rom.skrike, K.skrike, ned * .6]].forEach(([n, r, m]) => { if (n) n.style.top = ((r.y + m) / K.h) * 100 + "%"; });
    tett = Math.min(1.5, window.devicePixelRatio || 1); const w = Math.round(K.vegg.w * k * tett), h = Math.round(K.vegg.h * k * tett);
    if (lerret.width !== w || lerret.height !== h) { lerret.width = w; lerret.height = h; }
    rom.smaa.forEach(({ f, c }) => { c.width = Math.ceil(f.w * k * tett); c.height = Math.ceil(f.h * k * tett); }); sistLiv = -1;
    // the label: by the trembling tile, but always inside the screen
    const q = SKJELV(K.vegg), lx = Math.min(W - 92, Math.max(92, x + q.x * k)) - x, ly = Math.max(70, y + (q.y + K.vegg.flis) * k) - y;
    lapp.style.left = lx + "px"; lapp.style.top = ly + "px"; sistVegg = "";
  }
  function tegnVegg() {
    const { K, lerret, vegg, hyller, biter } = rom, V = K.vegg, o = v.opphav, a = v.t === 0 ? skjelv(Math.floor(sek * 24) / 24) : 0, n = v.t + "|" + a + (o ? o.x + "," + o.y : ""); if (n === sistVegg) return; sistVegg = n;
    const c = lerret.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lerret.width, lerret.height); c.setTransform(lerret.width / V.w, 0, 0, lerret.height / V.h, 0, 0);
    tegn(c, vegg, biter, v.t, o && { x: o.x * V.w, y: o.y * V.h }, V, hyller); if (a) tegnSkjelv(c, vegg, V, SKJELV(V), a);
  }
  function tegnLiv() { const n = Math.floor(sek * TAKT); if (n === sistLiv) return; sistLiv = n; rom.smaa.forEach(({ f, c }) => liv(c.getContext("2d"), rom.K, f, n / TAKT)); }
  function settRom(r) {
    if (rom) rom.boks.remove(); rom = r; r.sett(bank, r.K.vegg); r.rom.alt = ALT; sc.insertBefore(r.boks, sc.firstChild); maal(); if (!rolig) tegnVegg();
  }
  async function rett() { // the pictures for the way the screen is held now; the old ones stand until the new are ready
    const f = formatNaa(); if (flat || henter === f || (rom && rom.format === f)) return; henter = f;
    try { const r = await hentRom(f); if (!flat && f === formatNaa()) settRom(r); } catch (e) { if (!rom) romFeil = true; } finally { if (henter === f) henter = null; }
    if (f !== formatNaa()) rett();
  }
  async function visFlat() { // today's kitchen, whole and without a wall to knock on
    if (flat) return; flat = true; const b = gammel.querySelector(".ut-bilde"), i = b && b.querySelector("img");
    try { i.loading = "eager"; if (rom) rom.boks.remove(); sc.insertBefore(b, sc.firstChild); await i.decode(); } catch (e) { /* then the card stands on paper */ } flatKlar = true;
  }

  function prikker(n, aapen) { // the plate as 45° dots: 0 = whole, 1 = gone
    n.style.visibility = aapen >= 1 ? "hidden" : "visible"; n.classList.toggle("uag-prikker", aapen > 0 && aapen < 1); n.style.setProperty("--uag-r", (1 - aapen) * .53);
  }
  function vis() {
    const naa = [s.segl, s.lokk, s.tipp, s.dykk, prikk, !!glass].join();
    if (naa !== sist) {
      sist = naa; if (glass) glass.apne({ segl: s.segl, lokk: s.lokk, tipp: s.tipp, dykk: s.dykk });
      else if (stillbilde) stillbilde.style.transform = `scale(${1 + .25 * s.tipp + .6 * s.dykk})`;
      prikker(gront, glass ? 1 : 1 - s.dykk); prikker(foran, prikk); if (prikk >= 1) gront.style.visibility = "hidden";
      foran.style.setProperty("--uag-start", Math.max(0, 1 - vist * 30));
    }
    if (rom && !flat && prikk > 0) { tegnVegg(); tegnLiv(); }
    const kanBanke = !!rom && !flat && v.klar && prikk === 1; if (bank.hidden === kanBanke) bank.hidden = !kanBanke;
    sc.classList.toggle("uag-ute", v.t > .3);
    const paa = (prikk > .9 && (flat || (v.rullet ? v.t > 0 : v.t > .72))) || kort.contains(d.activeElement); sc.classList.toggle("uag-kort", paa);
    if (giFokus && paa) { giFokus = false; const a = d.activeElement; if (!a || a === d.body || a === bank) lenke.focus({ preventScroll: true }); }
  }
  let synlig = false, gaar = false, foer = 0;
  function steg(na) {
    if (!synlig && na >= holdTil) { gaar = false; gaaUt(); return; }
    // the phone is turned or the window changes: the browser moves the page, we take the reader back to the same moment and hold it there a little
    const n = [sc.clientWidth, sc.clientHeight, S.offsetHeight].join(); if (plass && maalt && n !== maalt) holdTil = na + 700; maalt = n; if (plass && na < holdTil) tilSted(plass); else plass = sted();
    const dt = Math.min(.25, Math.max(0, (na - foer) / 1000)); foer = na; p = plass.i; const hopp = vist === null;
    vist = hopp || Math.abs(p - vist) < .0004 ? p : vist + (p - vist) * (1 - Math.exp(-dt * 14)); s = scene(vist);
    if (!rom && !flat && vist > SLAG.prikk[0]) { ventet += dt; if (romFeil || ventet > 4) visFlat(); }
    const maal_ = (rom && !flat) || flatKlar ? s.prikk : 0; prikk = hopp ? maal_ : nar(prikk, maal_, dt / .45);
    v.rull(vist); if (hopp) v.straks(v.aapen); // came here in one leap: as it would have stood
    if (!v.aapen || prikk > .85) v.steg(dt); // nothing falls while the green still hides it
    sek += dt; vis(); requestAnimationFrame(steg);
  }
  function gaaUt() { if (tatt) { v.rull(sted().i); v.straks(v.aapen); } vist = plass = null; giFokus = false; } // off screen: whole or open, never half fallen
  function gaaInn(paa) {
    synlig = paa; if (!paa) { if (performance.now() >= holdTil) gaaUt(); return; }
    if (!gaar) { gaar = true; foer = performance.now(); requestAnimationFrame(steg); }
  }

  function overta() {
    tatt = true; S.classList.add("uag-paa"); if (rolig) S.classList.add("uag-stille"); sc.appendChild(kort); S.appendChild(sc);
  }
  async function sett3d() {
    const c = stum(el("canvas", "uag-lerret"));
    const bort = () => { c.remove(); glass = null; sist = ""; stillbilde.style.visibility = "visible"; };
    try {
      await hent3d(); foran.insertBefore(c, gront);
      const g = await window.NanGlass3D.mount(c, { etikett: GLASS + "-etikett.webp", lokk: GLASS + "-lokk.webp", farger: window.NanGlass3D.FARGER.pistasjel, aapning: true, skjult: bort });
      foran.style.setProperty("--uag-gronn", g.fyll()); glass = g; stillbilde.style.visibility = "hidden"; sist = "";
    } catch (e) { bort(); }
  }

  bank.addEventListener("click", (e) => {
    const r = bank.getBoundingClientRect(), tast = e.detail === 0; giFokus = tast;
    v.bank(tast ? null : { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  });
  kort.addEventListener("focusin", () => { // tabbed here from higher up: come along, with the wall already open
    if (!tatt || rolig || v.aapen || flat) return; const b = S.getBoundingClientRect(); window.scrollTo({ top: scrollY + b.top + (b.height - sc.clientHeight) * .98, behavior: "instant" }); v.rull(1); v.straks(1); vist = null;
  });

  async function start() {
    el("style", "", d.head, css);
    if (rolig) { // one still picture with the wall open, the words under it
      try { const r = await hentRom(formatNaa()); if (S.getBoundingClientRect().top <= innerHeight) return; overta(); foran.remove(); settRom(r); sc.classList.add("uag-ute", "uag-kort"); new ResizeObserver(() => { maal(); rett(); }).observe(sc); } catch (e) { /* today's still */ }
      return;
    }
    try { stillbilde = await bilde(GLASS + ".webp", "uag-glass"); } catch (e) { return; }
    if (S.getBoundingClientRect().top <= innerHeight) return; // the reader is already here: today's scene stays, nothing jumps
    foran.insertBefore(stillbilde, gront); const t = el("p", "uag-start", foran, "Scroll for å skru opp ↓"); t.setAttribute("aria-hidden", "true");
    overta(); prikker(gront, 1); new ResizeObserver(() => { maal(); rett(); }).observe(sc);
    new IntersectionObserver((l) => gaaInn(l[l.length - 1].isIntersecting)).observe(S);
    sett3d(); rett();
  }
  const levende = () => (rom && !flat ? [...rom.smaa.map(({ f }) => f), flisen(rom.K.vegg, SKJELV(rom.K.vegg))].map((f) => [f.x / rom.K.w, f.y / rom.K.h, f.w / rom.K.w, f.h / rom.K.h]) : []); // the parts of the room that move by themselves
  window.NanUtAvGlasset = { v: "1.0.0", liv: levende, tilstand: () => ({ p, vist: vist === null ? p : vist, t: v.t, opphav: v.opphav, prikk, dykk: s.dykk, tatt, gl: !!glass, rom: !!rom && !flat, flat, ro: vist === p && (prikk === s.prikk || !(rom || flatKlar)) }) };
  const io = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: "150% 0px" }); io.observe(S);
}

(function () {
  const w = window; if (w.NAN_UT_AV_GLASSET === false || (w.NAN_UT_AV_GLASSET !== true && !/\.webflow\.io$/.test(location.hostname))) return;
  if (w.NanUtAvGlasset || !("IntersectionObserver" in w) || !("ResizeObserver" in w)) return;
  const finn = () => d.querySelector(".pv3-ut"); let S = finn(); if (S) return bygg(S);
  const mo = new MutationObserver(() => { S = finn(); if (S) { mo.disconnect(); bygg(S); } }); mo.observe(d.documentElement, { childList: true, subtree: true }); setTimeout(() => mo.disconnect(), 20000);
})();
