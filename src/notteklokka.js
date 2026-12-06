/*
  Nøtteklokka: the living kitchen clock (spec docs/superpowers/specs/2026-12-05-notteklokka-levende-design.md).
  Night at the top, clockwise. The face rests in two inks and comes alive in colour where the hand points (the canvas
  light, notteklokka-lys.js); 24 glazed studs and the hand are SVG on the one measured centre of the case window
  (notteklokka-vindu.json); the six jars sit round it at one distance (a list on a phone); the line under it speaks of
  the hour the hand is in. The hand can be held at an hour (settTime) and let go (slipp): it then swings home to the
  real Oslo time. Dragging and keys come on top of this (plan, Task 5).

  DOM: .nan-nkl > .nan-nkl_scene > .nan-nkl_ur[role=img] (canvas.nan-nkl_lerret, img.nan-nkl_reserve, svg.nan-nkl_prikker,
       img.nan-nkl_kasse, svg.nan-nkl_viser, .nan-nkl_grep[role=slider]), ol.nan-nkl_navn > li.nan-nkl_glass > a;
       then p.nan-nkl_linje, built once (its words change in place, so a tick never pulls a keyboard user's focus).
  Fallback (no canvas, a picture the canvas can't read): the colour face as a plain picture, turned like the canvas
  one, with the hand at the real time. The face missing altogether: the six skies blended round the dial.
*/
import css from "./notteklokka.css";
import VINDU from "./notteklokka-vindu.json";
import { TIMER } from "./timer.js";
import { osloTid, lysVed } from "./dagklokka.js";
import { vinkelNatt, timeFraVinkel } from "./notteklokka-tid.js";
import { lagLys } from "./notteklokka-lys.js";
import { klokkeLinje } from "./klokke-tekst.js";

// The art, under the site's base. Until the repainted face (plan, Task 7): today's face turned half a revolution in code
// (snu: a pure rotation, upside-down fjord and all, only to test the mechanics), today's case, no sprites.
export const KUNST = {
  skive: "assets/produktunivers/klokke/nan-ill-dagklokka-skive-960.webp",
  kasse: "assets/produktunivers/klokke/nan-ill-dagklokka-kasse-960.webp",
  snu: true,
};
export const HVILE_MS = 2500; // let go: the hand rests this long where it was left
export const HJEM_MS = 1200; // then swings home the short way, eased

const FLATE = 1.04; // the face's radius, × the window's: it tucks under the rim
const PRIKK = 0.86; // the studs' circle, × the face's radius
const VISER = 0.41; // the hand's length (pivot to tip), × the face box (the blade runs from 50 to 9 in its 100 box)
const KANT = 28; // px: every name's nearest edge is this far from the case's box
const BRED = "(min-width: 1100px)"; // the names on the wall round the clock; below this, a list under it
const SVG = "http://www.w3.org/2000/svg";

const lag = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; };
const svgLag = (cls, parent) => { const s = document.createElementNS(SVG, "svg"); s.setAttribute("class", cls); s.setAttribute("viewBox", "0 0 100 100"); s.setAttribute("aria-hidden", "true"); parent.appendChild(s); return s; };
const sett = (n, v) => { if (n.textContent !== v) n.textContent = v; };
const attr = (n, k, v) => { if (n.getAttribute(k) !== v) n.setAttribute(k, v); };

function stil() {
  if (document.getElementById("nan-nkl-css")) return;
  const s = lag("style"); s.id = "nan-nkl-css"; s.textContent = css; document.head.appendChild(s);
}

// A picture that asks for CORS (so the canvas may read it); if that fails it tries once more without (the plain
// picture still shows, the canvas then can't use it), and hides if that fails too, so no broken-picture icon shows.
function bilde(src, cls, parent, ferdig) {
  const i = lag("img", cls, parent);
  i.alt = ""; i.width = 960; i.height = 960; i.loading = "lazy"; i.decoding = "async";
  i.crossOrigin = "anonymous";
  i.addEventListener("load", () => ferdig && ferdig(true));
  i.addEventListener("error", () => {
    if (i.hasAttribute("crossorigin")) { i.removeAttribute("crossorigin"); i.src = src; return; }
    i.hidden = true;
    if (ferdig) ferdig(false);
  });
  i.src = src;
  return i;
}

// the six skies blended round the turned dial: under the face while it loads, and in its place if it never comes
function himmelRing() {
  const stopp = TIMER.map((l) => [vinkelNatt(l.dial), l.himmel[0]]).sort((a, b) => a[0] - b[0]);
  const forste = stopp[0], siste = stopp[stopp.length - 1];
  return "conic-gradient(from 0deg, " + [[siste[0] - 360, siste[1]]].concat(stopp, [[forste[0] + 360, forste[1]]]).map(([a, c]) => c + " " + a.toFixed(1) + "deg").join(", ") + ")";
}

// which side of the case a name sits on, from its light's angle on the turned dial (the static clock's plass() logic)
function side(a) {
  const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180);
  return s > 0.5 ? "h" : s < -0.5 ? "v" : c > 0 ? "o" : "n";
}

// the 24 hour studs: glazed cream, an ink edge, a 2 px ink plate (CSS) down-right; large at 00, 06, 12 and 18
function studs(svg) {
  const g = document.createElementNS(SVG, "g");
  g.setAttribute("class", "nan-nkl_ring");
  for (let h = 0; h < 24; h++) {
    const v = (h * 15 * Math.PI) / 180, r = 50 * PRIKK, c = document.createElementNS(SVG, "circle");
    c.setAttribute("cx", (50 + r * Math.sin(v)).toFixed(3));
    c.setAttribute("cy", (50 - r * Math.cos(v)).toFixed(3));
    c.setAttribute("r", h % 6 === 0 ? "1.75" : "1.1");
    c.setAttribute("fill", "#fbf7f3");
    c.setAttribute("stroke", "#1b1108");
    c.setAttribute("stroke-width", "1.5");
    c.setAttribute("vector-effect", "non-scaling-stroke");
    g.appendChild(c);
  }
  svg.appendChild(g);
}

export function monterNotteklokka(mount, egenSlug, base, opts) {
  const naa = (opts && opts.naa) || (() => new Date());
  if (mount.__nanKlokke) mount.__nanKlokke.stopp();
  stil();
  mount.textContent = "";
  mount.classList.add("nan-nkl");
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const scene = lag("div", "nan-nkl_scene", mount);
  const ur = lag("div", "nan-nkl_ur", scene);
  ur.setAttribute("role", "img");
  const V = VINDU, R = V.r * FLATE;
  // the face box: canvas, reserve face, studs and hand all share it, so they share one centre: the window's
  const boks = "left:" + (V.x - R) * 100 + "%;top:" + (V.y - R) * 100 + "%;width:" + R * 200 + "%;height:" + R * 200 + "%";

  const lerret = lag("canvas", "nan-nkl_lerret", ur);
  lerret.setAttribute("aria-hidden", "true");
  lerret.style.cssText = boks + ";background:" + himmelRing();
  let skiveFeil = false, lys = null;
  const reserve = bilde(base + KUNST.skive, "nan-nkl_reserve", ur, (lastet) => { if (lastet) { if (lys && lys.ok) lys.storrelse(); } else skiveFeil = true; vise(); tegnNaa(); });
  reserve.style.cssText = boks + (KUNST.snu ? ";transform:rotate(180deg)" : "");
  const prikker = svgLag("nan-nkl_prikker", ur);
  prikker.style.cssText = boks;
  studs(prikker);
  bilde(base + KUNST.kasse, "nan-nkl_kasse", ur);
  const viser = svgLag("nan-nkl_viser", ur);
  viser.style.cssText = boks;
  viser.innerHTML =
    '<g class="nan-nkl_blad"><path d="M50 9 L53.2 50 L50 58 L46.8 50 Z" fill="#ff7a2a" stroke="#1b1108" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M50 9 L53.2 50 L50 58 Z" fill="#cc6121" opacity=".55" transform="translate(.8 .6)"/></g>' +
    '<circle class="nan-nkl_nav" cx="50" cy="50" r="4.2" fill="#c49a6c" stroke="#1b1108" stroke-width="1.3"/><circle cx="49" cy="49" r="1.3" fill="#fbf7f3" opacity=".8"/>';
  const blad = viser.querySelector(".nan-nkl_blad");
  // the grip: over the hand's length, turned with it (pointer and keys: plan, Task 5)
  const grep = lag("div", "nan-nkl_grep", ur);
  grep.setAttribute("role", "slider");
  grep.setAttribute("tabindex", "0");
  grep.setAttribute("aria-label", "Viseren");
  grep.setAttribute("aria-valuemin", "0");
  grep.setAttribute("aria-valuemax", "23");
  const L = VISER * R * 2;
  grep.style.cssText = "left:" + V.x * 100 + "%;top:" + (V.y - L) * 100 + "%;height:" + L * 100 + "%";

  // the canvas light; without canvas 2D the reserve face shows from the start
  try {
    if (typeof lerret.getContext === "function") lys = lagLys(lerret, reserve, {}, { reduce, snu: KUNST.snu });
  } catch (e) { lys = null; }
  // canvas or reserve face: the canvas while it can draw (its sky ring shows while the face loads, or if it never
  // comes); the plain colour face when the canvas can't (no canvas 2D, or a picture it can't read)
  function vise() {
    const lerretKan = !!(lys && lys.ok);
    reserve.classList.toggle("is-vist", !skiveFeil && !lerretKan);
    lerret.hidden = !skiveFeil && !lerretKan;
  }
  vise();

  // the six names, clockwise from midnight (the phone's list keeps this order)
  const ol = lag("ol", "nan-nkl_navn", scene);
  ol.setAttribute("aria-label", "Seks glass, ett døgn");
  const li = {}, navn = [];
  TIMER.slice().sort((a, b) => vinkelNatt(a.dial) - vinkelNatt(b.dial)).forEach((l) => {
    const a = vinkelNatt(l.dial), item = lag("li", "nan-nkl_glass", ol);
    item.setAttribute("data-slug", l.slug);
    item.setAttribute("data-side", side(a));
    const lenke = lag("a", "nan-nkl_lenke", item);
    lenke.href = "/produkt/" + l.slug;
    if (l.slug === egenSlug) { lenke.setAttribute("aria-current", "page"); item.classList.add("is-egen"); }
    lag("span", "nan-nkl_lys", lenke).textContent = l.lys;
    lag("span", "nan-nkl_glassnavn", lenke).textContent = l.navn;
    li[l.slug] = item;
    navn.push({ li: item, side: side(a), a });
  });

  const linjeP = lag("p", "nan-nkl_linje", mount);
  const tid = lag("span", "nan-nkl_tid", linjeP), midt = document.createTextNode("");
  linjeP.appendChild(midt);
  const lenke2 = lag("a", "nan-nkl_linjelenke", linjeP), slutt = document.createTextNode(".");
  linjeP.appendChild(slutt);

  // On a wide screen every name sits on its own light's ray, its nearest edge one even distance (KANT) from the case.
  // Measured, since the names' sizes come from the fonts; the scene gets the room they need above and below.
  const bred = window.matchMedia ? window.matchMedia(BRED) : { matches: false };
  function plasser() {
    if (!bred.matches) {
      navn.forEach((n) => { n.li.style.removeProperty("--x"); n.li.style.removeProperty("--y"); });
      scene.style.removeProperty("--nkl-over"); scene.style.removeProperty("--nkl-under");
      return;
    }
    const S = ur.offsetWidth;
    if (!S) return;
    const cx = V.x * S, cy = V.y * S;
    const boksVed = (n, t) => {
      const v = (n.a * Math.PI) / 180, px = cx + t * Math.sin(v), py = cy - t * Math.cos(v), w = n.w, h = n.h;
      const x0 = n.side === "h" ? px : n.side === "v" ? px - w : px - w / 2;
      const y0 = n.side === "o" ? py - h : n.side === "n" ? py : py - h / 2;
      return [x0, y0, x0 + w, y0 + h];
    };
    // gap between a name's box and the case's box (0 when they touch or overlap); it only grows as the name moves out
    const luft = (q) => Math.hypot(Math.max(-q[2], 0, q[0] - S), Math.max(-q[3], 0, q[1] - S));
    let over = 0, under = 0;
    navn.forEach((n) => {
      n.w = n.li.offsetWidth; n.h = n.li.offsetHeight;
      let lo = 0, hi = 3 * S;
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (luft(boksVed(n, m)) >= KANT) hi = m; else lo = m; }
      const q = boksVed(n, hi);
      n.li.style.setProperty("--x", q[0].toFixed(2) + "px");
      n.li.style.setProperty("--y", q[1].toFixed(2) + "px");
      over = Math.max(over, -q[1]); under = Math.max(under, q[3] - S);
    });
    scene.style.setProperty("--nkl-over", Math.ceil(over) + "px");
    scene.style.setProperty("--nkl-under", Math.ceil(under) + "px");
  }

  // ---- time, modes and drawing ----
  let naaT = 0, naaHhmm = "00:00"; // the real Oslo time
  let modus = "hvile", holdtTime = 0, hjemFra = 0, hjemStart = 0, slippId = null, hjemId = null;
  let rafId = 0, paaSkjerm = true, tikkId = null;
  const ms = () => (window.performance && performance.now ? performance.now() : Date.now());
  const kjorer = () => !document.hidden && paaSkjerm;

  function hjemVinkel(t) {
    const p = Math.min(1, Math.max(0, (t - hjemStart) / HJEM_MS));
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease-in-out
    const d = ((vinkelNatt(naaT) - hjemFra + 540) % 360) - 180; // the short way round
    return (hjemFra + d * e + 360) % 360;
  }
  function steg(t) {
    if (modus === "hjem" && t - hjemStart >= HJEM_MS) { modus = "hvile"; clearTimeout(hjemId); hjemId = null; }
  }
  function vinkelVed(t) {
    if (modus === "holdt") return vinkelNatt(holdtTime);
    if (modus === "hjem") return hjemVinkel(t);
    return vinkelNatt(naaT);
  }

  // the hand, the marks, the slider's value and the line, for the hand's angle now
  function vis(t) {
    steg(t);
    const a = vinkelVed(t), titt = modus !== "hvile";
    blad.setAttribute("transform", "rotate(" + a.toFixed(3) + " 50 50)");
    attr(viser, "data-vinkel", String(Math.round(a * 1000) / 1000));
    grep.style.transform = "rotate(" + a.toFixed(3) + "deg)";
    const time = titt ? timeFraVinkel(a) : naaT, hhmm = titt ? String(time).padStart(2, "0") + ":00" : naaHhmm;
    const l = lysVed(time), ln = klokkeLinje(time, hhmm, egenSlug, titt ? "titt" : "naa");
    attr(ur, "aria-label", "En keramikk-kjøkkenklokke med Oslofjorden i alle døgnets lys; viseren står på " + l.lys + ".");
    Object.keys(li).forEach((s) => li[s].classList.toggle("is-lys-naa", s === l.slug));
    attr(grep, "aria-valuenow", String(Math.floor(time)));
    attr(grep, "aria-valuetext", hhmm + ", " + l.lys + ", " + l.navn);
    sett(tid, ln.tid);
    sett(midt, " " + ln.tekst);
    lenke2.hidden = !ln.lenke;
    if (ln.lenke) { attr(lenke2, "href", "/produkt/" + ln.lenke.slug); sett(lenke2, ln.lenke.navn); }
    return a;
  }
  // one frame; more frames only while the trail fades or the hand swings home, and only on screen in a shown tab
  function ramme() {
    rafId = 0;
    const t = ms(), a = vis(t);
    if (!kjorer()) return;
    const mer = !!(lys && lys.ok && lys.klar && lys.tegn(a, a / 15, t));
    if ((mer || modus === "hjem") && window.requestAnimationFrame) rafId = requestAnimationFrame(ramme);
  }
  function tegnNaa() {
    if (rafId && window.cancelAnimationFrame) cancelAnimationFrame(rafId);
    ramme();
  }
  function hvil() { if (rafId && window.cancelAnimationFrame) cancelAnimationFrame(rafId); rafId = 0; }

  function oppdater() {
    const o = osloTid(naa());
    naaT = o.t; naaHhmm = o.hhmm;
    tegnNaa(); // a held or swinging hand stays where it is; the swing lands on the new minute
  }
  // once a minute, on the minute (Oslo's offset is whole hours, so a UTC minute is an Oslo minute); never while hidden
  function arm() {
    clearTimeout(tikkId); tikkId = null;
    if (document.hidden) return;
    tikkId = setTimeout(() => { oppdater(); arm(); }, 60000 - (naa().getTime() % 60000) + 50);
  }
  function synlig() {
    if (document.hidden) { clearTimeout(tikkId); tikkId = null; hvil(); } else { oppdater(); arm(); }
  }

  // settTime: like a drag to hour h (the hand held there); slipp: like letting go
  function settTime(h) {
    clearTimeout(slippId); slippId = null; clearTimeout(hjemId); hjemId = null;
    modus = "holdt";
    holdtTime = ((Math.round(Number(h) || 0) % 24) + 24) % 24;
    tegnNaa();
  }
  function slipp() {
    if (modus !== "holdt") return;
    clearTimeout(slippId);
    slippId = setTimeout(() => {
      slippId = null;
      if (reduce) { modus = "hvile"; tegnNaa(); return; } // reduced motion: home at once, no swing
      hjemFra = vinkelNatt(holdtTime); hjemStart = ms(); modus = "hjem";
      hjemId = setTimeout(tegnNaa, HJEM_MS + 20); // lands even if no frame runs (off screen, hidden tab)
      tegnNaa();
    }, HVILE_MS);
  }
  function tilstand() {
    const t = ms();
    steg(t);
    return { modus, time: modus === "holdt" ? holdtTime : vinkelVed(t) / 15 };
  }

  // size: the canvas follows its displayed size (× DPR, capped at 2, in lagLys); the names follow the case's size
  let sistBredde = -1;
  function maal() {
    plasser();
    if (lerret.clientWidth !== sistBredde) {
      sistBredde = lerret.clientWidth;
      if (lys && lys.ok) { lys.storrelse(); vise(); tegnNaa(); }
    }
  }
  let ro = null, io = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(maal);
    ro.observe(scene); ro.observe(lerret);
    navn.forEach((n) => ro.observe(n.li));
  } else window.addEventListener("resize", maal);
  if (bred.addEventListener) bred.addEventListener("change", plasser);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(plasser, () => {});
  if (window.IntersectionObserver) {
    io = new IntersectionObserver((e) => {
      paaSkjerm = e[e.length - 1].isIntersecting;
      if (paaSkjerm) tegnNaa(); else hvil();
    }, { rootMargin: "200px 0px" });
    io.observe(ur);
  }
  document.addEventListener("visibilitychange", synlig);
  // the face may already be there (from the cache)
  if (reserve.complete && reserve.naturalWidth > 0 && lys && lys.ok) { lys.storrelse(); vise(); }
  plasser();
  oppdater(); arm();

  const api = {
    oppdater, settTime, slipp, tilstand,
    stopp() {
      clearTimeout(tikkId); clearTimeout(slippId); clearTimeout(hjemId); hvil();
      if (ro) ro.disconnect(); else window.removeEventListener("resize", maal);
      if (io) io.disconnect();
      if (bred.removeEventListener) bred.removeEventListener("change", plasser);
      document.removeEventListener("visibilitychange", synlig);
    },
  };
  mount.__nanKlokke = api;
  return api;
}
