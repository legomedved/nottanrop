/*
  Nøtteklokka: the living kitchen clock (spec docs/superpowers/specs/2026-12-05-notteklokka-levende-design.md, new form
  2026-12-07-notteklokka-ny-form-design.md). Night at the top, clockwise. The face rests in two inks and comes alive in
  colour where the hand points (the canvas light, notteklokka-lys.js); 24 glazed studs and the hand are SVG on the one
  measured centre of the case window (notteklokka-vindu.json). Behind the case: the alarm light (30 Dec 2026, in place of
  the six coloured stripes), a soft grainy glow in the zone's accent, only where the hand points; when the hand is
  parked in a new zone its beam sweeps round like a siren's and comes to rest. Round the case, unseen: six arcs, each a link to its
  jar (tooltip and focus ring), and one nut, the zone's, rolling just outside them at the hand's angle. Beside the
  clock (under it on a phone) one still text block: the zone's label, its jar, and the line; it changes only when the
  hand is parked (let go, keys settled, home, the minute at rest), never mid-drag. The hand turns: drag its grip (pointer
  or thumb) or use the keys on it, and it clicks into the 24 dots (a short vibrate tick per dot where the phone has one);
  2.5 s after it is let go it swings home to the real Oslo time the short way round. settTime(h) and slipp() do the same
  from code; parker() brings the block up to date with the hand now.

  DOM: .nan-nkl > .nan-nkl_scene > .nan-nkl_ur > (.nan-nkl_bilde[role=img] > canvas.nan-nkl_lerret, img.nan-nkl_reserve,
       svg.nan-nkl_prikker, img.nan-nkl_kasse, svg.nan-nkl_viser) + .nan-nkl_grep[role=slider] (beside the picture: the
       children of role=img are hidden from screen readers);
       .nan-nkl_scene > canvas.nan-nkl_lys (the light, first, so behind it all);
       .nan-nkl_scene > svg.nan-nkl_buer > a.nan-nkl_bue[href][aria-label] × 6 (the ring), .nan-nkl_tips (one tooltip),
       .nan-nkl_nott > img (the nut); all three on the case's box (px of an S×S case, laid over .nan-nkl_ur);
       .nan-nkl > .nan-nkl_blokk > p.nan-nkl_etikett, p.nan-nkl_glassnavn, p.nan-nkl_linje (built once: its words change
       in place, so a tick never pulls a keyboard user's focus).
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
import { SONER, soneVed, etikett, NOTT_SRC } from "./notteklokka-soner.js";
import { bane, ved, rull } from "./notteklokka-bane.js";
import { lagGlod } from "./notteklokka-glod.js";
import { moerk, stempel } from "./notteklokka-farge.js";

// The approved art, under the site's base: the painted face (already turned, so no code rotation), the case, and the
// two sprites the canvas light draws over the sky (the moon by night, the glitter on the water by day; the sun is drawn
// in code, notteklokka-lys.js).
export const KUNST = {
  skive: "assets/produktunivers/klokke/nan-ill-notteklokka-skive-960.webp",
  kasse: "assets/produktunivers/klokke/nan-ill-notteklokka-kasse-960.webp",
  snu: false,
  maane: "assets/produktunivers/klokke/nan-ill-notteklokka-maane-160.webp",
  glitter: "assets/produktunivers/klokke/nan-ill-notteklokka-glitter-320.webp",
};
export const HVILE_MS = 2500; // let go: the hand rests this long where it was left
export const HJEM_MS = 1200; // then swings home the short way, eased
export const GREP_MIN_PX = 44; // the grip's width; its length is the hand's (0.265 × the case, over 44 px at every size: 56 px at 320, 74 at 390, up to 170 on desktop)
export const SNAP_GRADER = 15; // the hand clicks into the 24 dots (timeFraVinkel)
export const TIKK_MS = 8; // the vibrate tick per dot while dragging (6-10 ms; never on keys)

const FLATE = 1.04; // the face's radius, × the window's: it tucks under the rim
const PRIKK = 0.86; // the studs' circle, × the face's radius
// the hand's length (pivot to tip), × the face box: the almond runs from 50 to 9 in its 100 box, drawn at 95 % round the
// pivot (Lego, 14 Dec 2026: «5% smaller so it does not touch the dots, let it breathe»), so its tip sits at 11.05
const VISER_SKALA = 0.95;
const VISER = 0.41 * VISER_SKALA;
const STOR = "(min-width: 1100px)"; // desktop: the block beside the clock, the ring at its desktop size
const RING = [10, 7]; // px: the ring's line, this far outside the case (desktop, phone)
const STROK = [4, 3]; // px: the arcs' focus stroke is drawn round this (desktop, phone); the nut keeps clear of it
const LYS_UT = [120, 55]; // px: how far outside the case the light may reach (desktop, phone); it has faded out by there
const GAP = 3; // degrees: each arc stops this short of its zone's edges
const TREFF = 24; // px: the arcs' hit stroke (WCAG 2.5.8)
const NOTT_LUFT = 6; // px between the ring's outer edge and the nut
export const SETTLE_MS = 250; // keys: the block is parked this long after the last key
const UT_MS = 300; // a nut tipping out is gone by this at the latest (its animation is 220 ms)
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
// stoppet(): the clock has been stopped, so a late load or error does nothing.
// sprite: a detached picture the canvas draws from (loaded at once, never shown)
function bilde(src, cls, parent, ferdig, stoppet, sprite) {
  const i = lag("img", cls, parent);
  i.alt = "";
  if (!sprite) { i.width = 960; i.height = 960; }
  i.loading = sprite ? "eager" : "lazy"; i.decoding = "async";
  i.crossOrigin = "anonymous";
  i.addEventListener("load", () => { if (!stoppet()) ferdig && ferdig(true); });
  i.addEventListener("error", () => {
    if (stoppet()) return;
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

// the 24 hour studs, large at 00, 06, 12 and 18.
// The studs, glazed enamel set into the ceramic (Lego, 14 Dec 2026: «lets go with B»): an almond bead lit from the upper left
// like the rest of the art, a brown edge, sizes and places a hair uneven, as if set by hand (the same every load). The soft
// brown shadow is the svg's CSS filter. One gradient per clock, so two clocks on a page never share an id.
let perleNr = 0;
function studs(svg) {
  const id = "nan-nkl-perle-" + perleNr++;
  const defs = document.createElementNS(SVG, "defs");
  defs.innerHTML = '<radialGradient id="' + id + '" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="#fbf7f3"/>' +
    '<stop offset=".45" stop-color="#f5e0c6"/><stop offset="1" stop-color="#c49a6c"/></radialGradient>';
  svg.appendChild(defs);
  const g = document.createElementNS(SVG, "g");
  g.setAttribute("class", "nan-nkl_ring");
  studs.id = id; // the hand's pivot bead takes the same glaze
  for (let h = 0; h < 24; h++) {
    const v = (h * 15 * Math.PI) / 180, r = 50 * PRIKK, c = document.createElementNS(SVG, "circle");
    const j = Math.sin(h * 12.9898) * 0.5; // the hand-set unevenness, −0.5…0.5
    c.setAttribute("cx", (50 + r * Math.sin(v) + j * 0.12).toFixed(3));
    c.setAttribute("cy", (50 - r * Math.cos(v)).toFixed(3));
    c.setAttribute("r", ((h % 6 === 0 ? 1.75 : 1.1) * (1 + j * 0.12)).toFixed(3));
    c.setAttribute("fill", "url(#" + id + ")");
    c.setAttribute("stroke", "#5a3a1c");
    c.setAttribute("stroke-width", "0.9");
    c.setAttribute("vector-effect", "non-scaling-stroke");
    g.appendChild(c);
  }
  svg.appendChild(g);
}

// A mount that throws part-way leaves pictures loading whose callbacks would run on half-built state: they are told
// the clock is stopped, and the error goes on to the caller (which shows the static clock).
export function monterNotteklokka(mount, egenSlug, base, opts) {
  const dod = { v: false };
  try { return bygg(mount, egenSlug, base, opts, dod); } catch (e) { dod.v = true; throw e; }
}

function bygg(mount, egenSlug, base, opts, dod) {
  const naa = (opts && opts.naa) || (() => new Date());
  if (mount.__nanKlokke) mount.__nanKlokke.stopp();
  stil();
  mount.textContent = "";
  mount.classList.add("nan-nkl");
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  let stoppet = false;
  const erStoppet = () => stoppet || dod.v;

  const scene = lag("div", "nan-nkl_scene", mount);
  // the alarm light (notteklokka-glod.js), first in the scene, so behind it all
  const glodLerret = lag("canvas", "nan-nkl_lys", scene);
  glodLerret.setAttribute("aria-hidden", "true");
  const glod = lagGlod(glodLerret, reduce);
  const ur = lag("div", "nan-nkl_ur", scene);
  // the picture: everything but the grip (inset 0, so the same box as the case)
  const bildeBoks = lag("div", "nan-nkl_bilde", ur);
  bildeBoks.setAttribute("role", "img");
  const V = VINDU, R = V.r * FLATE;
  // the face box: canvas, reserve face, studs and hand all share it, so they share one centre: the window's
  const boks = "left:" + (V.x - R) * 100 + "%;top:" + (V.y - R) * 100 + "%;width:" + R * 200 + "%;height:" + R * 200 + "%";

  const lerret = lag("canvas", "nan-nkl_lerret", bildeBoks);
  lerret.setAttribute("aria-hidden", "true");
  lerret.style.cssText = boks + ";background:" + himmelRing();
  let skiveFeil = false, lys = null;
  // the sprites: a late one is drawn from the next frame on (redraw once it has loaded). One that only loaded without CORS
  // (the retry) is never handed to the canvas, so it can't taint it.
  const sprites = {};
  for (const navn of ["maane", "glitter"]) {
    const img = bilde(base + KUNST[navn], "nan-nkl_sprite", null, (lastet) => { if (lastet) tegnNaa(); }, erStoppet, true);
    Object.defineProperty(sprites, navn, { enumerable: true, get: () => (img.hasAttribute("crossorigin") ? img : null) });
  }
  const reserve = bilde(base + KUNST.skive, "nan-nkl_reserve", bildeBoks, (lastet) => { if (lastet) { if (lys && lys.ok) lys.storrelse(); } else skiveFeil = true; vise(); tegnNaa(); }, erStoppet);
  reserve.style.cssText = boks + (KUNST.snu ? ";transform:rotate(180deg)" : "");
  const prikker = svgLag("nan-nkl_prikker", bildeBoks);
  prikker.style.cssText = boks;
  studs(prikker);
  bilde(base + KUNST.kasse, "nan-nkl_kasse", bildeBoks, null, erStoppet);
  const viser = svgLag("nan-nkl_viser", bildeBoks);
  viser.style.cssText = boks;
  // the hand, an enamel almond (Lego, 14 Dec 2026: «c»): the kernel at the tip with its seam, a slim stem, a round nut as
  // the counterweight; orange glaze lit from the upper left, a brown edge, the pivot a cream bead in the studs' glaze. Its
  // soft print shadow is the svg's CSS filter, so it falls down-right whichever way the hand points.
  const emalje = "nan-nkl-emalje-" + studs.id.replace(/\D/g, "");
  viser.innerHTML =
    '<defs><linearGradient id="' + emalje + '" x1="0" y1="0" x2="1" y2=".15"><stop offset="0" stop-color="#ffa169"/>' +
    '<stop offset=".45" stop-color="#ff7a2a"/><stop offset="1" stop-color="#cc6121"/></linearGradient></defs>' +
    '<g class="nan-nkl_blad"><g class="nan-nkl_skala" transform="translate(50 50) scale(' + VISER_SKALA + ') translate(-50 -50)">' +
    '<path class="nan-nkl_mandel" d="M50 9 C53.6 14 54.2 20 52.2 24.2 C51.6 25.3 51 25.8 50.8 26.2 L50.8 50 L51 55 A2.9 2.9 0 1 1 49 55 ' +
    'L49.2 50 L49.2 26.2 C49 25.8 48.4 25.3 47.8 24.2 C45.8 20 46.4 14 50 9 Z" fill="url(#' + emalje + ')" stroke="#5a3a1c" ' +
    'stroke-width=".9" stroke-linejoin="round"/>' +
    '<path class="nan-nkl_som" d="M50 12 C51.4 16 51.4 20.5 50 24" fill="none" stroke="#5a3a1c" stroke-width=".55" stroke-linecap="round" opacity=".7"/>' +
    '</g></g>' +
    '<circle class="nan-nkl_nav" cx="50" cy="50" r="3.6" fill="url(#' + studs.id + ')" stroke="#5a3a1c" stroke-width=".9"/>' +
    '<circle cx="50" cy="50" r="1" fill="#c49a6c" stroke="#5a3a1c" stroke-width=".5"/>';
  const blad = viser.querySelector(".nan-nkl_blad");
  // the grip: over the hand's length, turned with it from the pivot; beside the picture, so it stays a slider
  const grep = lag("div", "nan-nkl_grep", ur);
  grep.setAttribute("role", "slider");
  grep.setAttribute("tabindex", "0");
  grep.setAttribute("aria-label", "Viseren");
  grep.setAttribute("aria-valuemin", "0");
  grep.setAttribute("aria-valuemax", "23");
  const L = VISER * R * 2;
  grep.style.cssText = "left:" + V.x * 100 + "%;top:" + (V.y - L) * 100 + "%;height:" + L * 100 + "%;width:" + GREP_MIN_PX + "px;margin-left:" + -GREP_MIN_PX / 2 + "px";

  // the canvas light; without canvas 2D the reserve face shows from the start
  try {
    if (typeof lerret.getContext === "function") lys = lagLys(lerret, reserve, sprites, { reduce, snu: KUNST.snu });
  } catch (e) { lys = null; }
  // canvas or reserve face: the canvas while it can draw (its sky ring shows while the face loads, or if it never
  // comes); the plain colour face when the canvas can't (no canvas 2D, or a picture it can't read)
  function vise() {
    const lerretKan = !!(lys && lys.ok);
    reserve.classList.toggle("is-vist", !skiveFeil && !lerretKan);
    lerret.hidden = !skiveFeil && !lerretKan;
  }
  vise();

  // The ring, unseen: six arcs, clockwise from midnight, each a link to its jar (named for a screen reader, its name in the
  // tooltip on hover and focus). A transparent stroke 24 px wide under each is its hit area; an ink stroke
  // is its focus ring (an outline would box the whole arc). Their paths come in bygRing().
  const buer = document.createElementNS(SVG, "svg");
  buer.setAttribute("class", "nan-nkl_buer");
  scene.appendChild(buer);
  const bue = {};
  SONER.forEach((z) => {
    const a = document.createElementNS(SVG, "a");
    a.setAttribute("class", "nan-nkl_bue");
    a.setAttribute("href", "/produkt/" + z.slug);
    a.setAttribute("data-slug", z.slug);
    a.setAttribute("aria-label", z.navn);
    a.setAttribute("tabindex", "0"); // an SVG link is not in every browser's tab order on its own
    if (z.slug === egenSlug) a.setAttribute("aria-current", "page");
    const treff = document.createElementNS(SVG, "path"), fokus = document.createElementNS(SVG, "path");
    treff.setAttribute("class", "nan-nkl_treff");
    fokus.setAttribute("class", "nan-nkl_fokus");
    a.appendChild(treff); a.appendChild(fokus);
    buer.appendChild(a);
    bue[z.slug] = { a, deler: [treff, fokus], z };
  });
  // one tooltip: the jar's name at its arc's middle, while a pointer is on the arc or it has focus
  const tips = lag("div", "nan-nkl_tips", scene);
  tips.setAttribute("aria-hidden", "true");
  tips.hidden = true;
  let tipsSlug = null;
  function visTips(slug) {
    if (stoppet || !geo) return;
    const z = bue[slug].z, til = z.til < z.fra ? z.til + 24 : z.til, p = ved(geo.ring, (((z.fra + til) / 2) % 24) * 15);
    tipsSlug = slug;
    sett(tips, z.navn);
    // on the case's sides the label reaches in over the clock, not out over the page (or the block beside it)
    tips.setAttribute("data-side", p.x > 0.75 * geo.S ? "h" : p.x < 0.25 * geo.S ? "v" : "m");
    tips.style.left = (geo.ox + p.x).toFixed(1) + "px";
    tips.style.top = (geo.oy + p.y).toFixed(1) + "px";
    tips.style.removeProperty("margin-left");
    tips.hidden = false;
    // kept on the screen: a long name at the side of the case would push past the page's edge
    const q = tips.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth, d = q.left < 4 ? 4 - q.left : q.right > vw - 4 ? vw - 4 - q.right : 0;
    if (d) tips.style.marginLeft = d.toFixed(1) + "px";
  }
  function skjulTips(slug) { if (slug === tipsSlug) { tipsSlug = null; tips.hidden = true; } }
  Object.keys(bue).forEach((slug) => {
    const a = bue[slug].a;
    a.addEventListener("pointerenter", () => visTips(slug));
    a.addEventListener("focus", () => visTips(slug));
    a.addEventListener("pointerleave", () => { if (document.activeElement !== a) skjulTips(slug); });
    a.addEventListener("blur", () => skjulTips(slug));
  });

  // the nut: the zone's sprite, on its track at the hand's angle, rolled by the distance along it
  const nott = lag("div", "nan-nkl_nott", scene);
  nott.setAttribute("aria-hidden", "true");
  let nottImg = null, nottSlug = null, utImg = null, utId = null;
  function nyNott(z, inn) {
    const i = lag("img", inn ? "is-inn" : "", nott);
    i.alt = "";
    i.decoding = "async";
    i.addEventListener("error", () => { i.style.visibility = "hidden"; });
    i.addEventListener("animationend", () => i.classList.remove("is-inn"));
    i.src = base + NOTT_SRC(z.nott);
    return i;
  }
  function fjernUt() {
    clearTimeout(utId); utId = null;
    if (utImg && utImg.parentNode) utImg.parentNode.removeChild(utImg);
    utImg = null;
  }
  // crossing an edge: the old nut tips out, the new pops in; never more than one tipping out (a new swap ends it at once)
  function bytt(z) {
    if (z.slug === nottSlug) return;
    const forste = nottSlug === null;
    nottSlug = z.slug;
    fjernUt();
    if (nottImg) {
      if (reduce) nottImg.parentNode.removeChild(nottImg);
      else {
        const ut = nottImg;
        utImg = ut;
        ut.classList.remove("is-inn");
        ut.classList.add("is-ut");
        ut.addEventListener("animationend", () => { if (ut === utImg) fjernUt(); else if (ut.parentNode) ut.parentNode.removeChild(ut); });
        utId = setTimeout(() => { if (ut === utImg) fjernUt(); }, UT_MS);
      }
    }
    nottImg = nyNott(z, !forste && !reduce);
  }
  // the six sprites fetched once at mount, so a swap pops in a picture that is already there (kept here so none is dropped)
  const nottForhand = SONER.map((z) => { const i = new Image(); i.decoding = "async"; i.src = base + NOTT_SRC(z.nott); return i; });

  // the text block: changed only by parker()
  const blokk = lag("div", "nan-nkl_blokk", mount);
  const etikettP = lag("p", "nan-nkl_etikett", blokk), glassP = lag("p", "nan-nkl_glassnavn", blokk);
  const linjeP = lag("p", "nan-nkl_linje", blokk);
  const tid = lag("span", "nan-nkl_tid", linjeP), midt = document.createTextNode("");
  linjeP.appendChild(midt);
  const lenke2 = lag("a", "nan-nkl_linjelenke", linjeP), slutt = document.createTextNode(".");
  linjeP.appendChild(slutt);

  // The ring and the nut's track, for the case's size now (rebuilt in maal() when it changes). Arcs from fra·15 + 3° to
  // til·15 − 3°, sampled every 0.5°, on a rounded square RING px outside the case; the nut on one just outside the ring.
  const stor = window.matchMedia ? window.matchMedia(STOR) : { matches: false };
  let geo = null, geoNokkel = "";
  function bygRing() {
    const S = ur.offsetWidth;
    if (!S) return false;
    const i = stor.matches ? 0 : 1, ox = ur.offsetLeft, oy = ur.offsetTop, nokkel = [S, i, ox, oy].join(" ");
    if (nokkel === geoNokkel) return false;
    geoNokkel = nokkel;
    const ring = bane(S, RING[i], V), storrelse = Math.max(24, Math.min(40, 0.06 * S));
    geo = { S, ox, oy, ring, storrelse, spor: bane(S, RING[i] + STROK[i] / 2 + NOTT_LUFT + storrelse / 2, V) };
    buer.setAttribute("viewBox", "0 0 " + S + " " + S);
    buer.style.cssText = "left:" + ox + "px;top:" + oy + "px;width:" + S + "px;height:" + S + "px;--nkl-strok:" + STROK[i] + "px;--nkl-treff:" + TREFF + "px";
    Object.keys(bue).forEach((slug) => {
      const z = bue[slug].z, a0 = z.fra * 15 + GAP, a1 = (z.til < z.fra ? z.til + 24 : z.til) * 15 - GAP, d = [];
      for (let q = a0; q <= a1 + 1e-9; q += 0.5) { const p = ved(ring, q % 360); d.push(p.x.toFixed(1) + " " + p.y.toFixed(1)); }
      const path = "M" + d.join(" L");
      bue[slug].deler.forEach((n) => n.setAttribute("d", path));
    });
    // the light's box: the case and LYS_UT round it, never wider than the page
    const ut = Math.max(0, Math.min(LYS_UT[i], (document.documentElement.clientWidth - S) / 2));
    glodLerret.style.cssText = "left:" + (ox - ut).toFixed(1) + "px;top:" + (oy - ut).toFixed(1) + "px;width:" + (S + 2 * ut).toFixed(1) + "px;height:" + (S + 2 * ut).toFixed(1) + "px";
    glod.storrelse(S, ut, V);
    nott.style.width = nott.style.height = storrelse.toFixed(1) + "px";
    if (tipsSlug) visTips(tipsSlug);
    return true;
  }

  // ---- time, modes and drawing ----
  let naaT = 0, naaHhmm = "00:00"; // the real Oslo time
  let modus = "hvile", holdtTime = 0, hjemFra = 0, hjemStart = 0, slippId = null, hjemId = null;
  let rafId = 0, paaSkjerm = true, tikkId = null;
  let rammer = 0, tegninger = 0; // frames run by rAF and calls to the light's tegn (a test hook on mount.__nanKlokke)
  const ms = () => (window.performance && performance.now ? performance.now() : Date.now());
  const kjorer = () => !document.hidden && paaSkjerm;

  function hjemVinkel(t) {
    const p = Math.min(1, Math.max(0, (t - hjemStart) / HJEM_MS));
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease-in-out
    const d = ((vinkelNatt(naaT) - hjemFra + 540) % 360) - 180; // the short way round
    return (hjemFra + d * e + 360) % 360;
  }
  // the hand lands home: at rest, and the block is parked at the real time
  function steg(t) {
    if (modus === "hjem" && t - hjemStart >= HJEM_MS) { modus = "hvile"; clearTimeout(hjemId); hjemId = null; parker(); }
  }
  function vinkelVed(t) {
    if (modus === "holdt") return vinkelNatt(holdtTime);
    if (modus === "hjem") return hjemVinkel(t);
    return vinkelNatt(naaT);
  }

  // the hour the hand shows: held or swinging, the dot it is on ("titt", whole hours); at rest, the real time
  function hvorNaa(t) {
    const a = vinkelVed(t), titt = modus !== "hvile", time = titt ? timeFraVinkel(a) : naaT;
    return { a, titt, time, hhmm: titt ? String(time).padStart(2, "0") + ":00" : naaHhmm };
  }

  // the hand, the light, the nut and the slider's value, for the hand's angle now (every frame; the block is not
  // touched here: it changes only in parker())
  let nottForm = "";
  function vis(t) {
    steg(t);
    const h = hvorNaa(t), a = h.a, l = lysVed(h.time), z = soneVed(h.time);
    blad.setAttribute("transform", "rotate(" + a.toFixed(3) + " 50 50)");
    attr(viser, "data-vinkel", String(Math.round(a * 1000) / 1000));
    grep.style.transform = "rotate(" + a.toFixed(3) + "deg)";
    attr(bildeBoks, "aria-label", "En keramikk-kjøkkenklokke med Oslofjorden i alle døgnets lys; viseren står på " + l.lys + ".");
    glod.vis(a, z.slug, z.aksent);
    // the slider keeps its value through the swing home and takes the real time once, when the hand lands
    if (modus !== "hjem") {
      attr(grep, "aria-valuenow", String(Math.floor(h.time)));
      attr(grep, "aria-valuetext", h.hhmm + ", " + l.lys + ", " + l.navn);
    }
    bytt(z);
    if (geo) {
      const p = ved(geo.spor, a), r = reduce ? 0 : rull(p, geo.storrelse), half = geo.storrelse / 2;
      const f = "translate(" + (geo.ox + p.x - half).toFixed(2) + "px," + (geo.oy + p.y - half).toFixed(2) + "px) rotate(" + r.toFixed(4) + "rad)";
      if (f !== nottForm) { nottForm = f; nott.style.transform = f; }
    }
    return a;
  }
  // the block: the zone's label and jar, and the line, for where the hand is now. Called only when the hand is parked:
  // let go (pointerup, a lost capture, blur, slipp()), the keys settled, home, the minute at rest, and once at mount.
  function parker() {
    if (stoppet) return;
    const h = hvorNaa(ms()), z = soneVed(h.time), ln = klokkeLinje(h.time, h.hhmm, egenSlug, h.titt ? "titt" : "naa");
    // the note card takes the zone's accent; a new zone swaps the card in (reduced motion: the CSS drops the animation)
    if (blokk.dataset.sone !== z.slug) {
      const forste = !blokk.dataset.sone;
      blokk.dataset.sone = z.slug;
      blokk.style.setProperty("--nk-a", z.aksent);
      blokk.style.setProperty("--nk-d", moerk(z.aksent));
      blokk.style.setProperty("--nk-s", stempel(z.aksent));
      if (!forste) { glod.sveip(); blokk.classList.remove("is-ny"); void blokk.offsetWidth; blokk.classList.add("is-ny"); }
    }
    sett(etikettP, etikett(z));
    sett(glassP, z.navn);
    sett(tid, ln.tid);
    sett(midt, " " + ln.tekst);
    lenke2.hidden = !ln.lenke;
    if (ln.lenke) { attr(lenke2, "href", "/produkt/" + ln.lenke.slug); sett(lenke2, ln.lenke.navn); }
  }
  // one frame; more frames only while the trail fades or the hand swings home, and only on screen in a shown tab
  function ramme() {
    rafId = 0;
    if (stoppet) return;
    const t = ms(), a = vis(t);
    if (!kjorer()) return;
    let mer = false;
    if (lys && lys.ok && lys.klar) { tegninger++; mer = !!lys.tegn(a, a / 15, t); }
    if ((mer || modus === "hjem") && window.requestAnimationFrame) rafId = requestAnimationFrame(rafRamme);
  }
  function rafRamme() { rammer++; ramme(); }
  function tegnNaa() {
    if (rafId && window.cancelAnimationFrame) cancelAnimationFrame(rafId);
    ramme();
  }
  function hvil() { if (rafId && window.cancelAnimationFrame) cancelAnimationFrame(rafId); rafId = 0; }

  function oppdater() {
    if (stoppet) return;
    const o = osloTid(naa());
    naaT = o.t; naaHhmm = o.hhmm;
    tegnNaa(); // a held or swinging hand stays where it is; the swing lands on the new minute
    if (modus === "hvile") parker(); // at rest the block follows the minute
  }
  // once a minute, on the minute (Oslo's offset is whole hours, so a UTC minute is an Oslo minute); never while hidden
  function arm() {
    clearTimeout(tikkId); tikkId = null;
    if (document.hidden) return;
    tikkId = setTimeout(() => { if (!stoppet) { oppdater(); arm(); } }, 60000 - (naa().getTime() % 60000) + 50);
  }
  function synlig() {
    if (stoppet) return;
    if (document.hidden) { clearTimeout(tikkId); tikkId = null; hvil(); } else { oppdater(); arm(); }
  }

  // a small settle when the hand clicks into a dot: it overshoots 2° the way it was going and comes back (CSS)
  let settFase = false;
  function settle(fra, til) {
    if (reduce || fra === til) return;
    const d = ((til - fra + 36) % 24) - 12;
    viser.style.setProperty("--nkl-sett", (d > 0 ? 2 : -2) + "deg");
    settFase = !settFase;
    viser.classList.toggle("is-sett-a", settFase); viser.classList.toggle("is-sett-b", !settFase);
  }
  // settTime: like a drag to hour h (the hand held there); slipp: like letting go (the block parks at once)
  function settTime(h) {
    if (stoppet) return;
    clearTimeout(slippId); slippId = null; clearTimeout(hjemId); hjemId = null;
    const fra = modus === "holdt" ? holdtTime : null;
    modus = "holdt";
    holdtTime = ((Math.round(Number(h) || 0) % 24) + 24) % 24;
    if (fra !== null) settle(fra, holdtTime);
    tegnNaa();
  }
  function slipp() {
    if (stoppet || modus !== "holdt") return;
    hvileFra();
    parker();
  }
  // the 2.5 s rest, then home (a key restarts it without parking the block: the settle timer does that)
  function hvileFra() {
    clearTimeout(slippId);
    slippId = setTimeout(() => {
      slippId = null;
      if (stoppet) return;
      if (reduce) { modus = "hvile"; tegnNaa(); parker(); return; } // reduced motion: home at once, no swing
      hjemFra = vinkelNatt(holdtTime); hjemStart = ms(); modus = "hjem";
      hjemId = setTimeout(() => { if (!stoppet) tegnNaa(); }, HJEM_MS + 20); // lands even if no frame runs (off screen, hidden tab)
      tegnNaa();
    }, HVILE_MS);
  }
  function tilstand() {
    const t = ms();
    steg(t);
    return { modus, time: modus === "holdt" ? holdtTime : vinkelVed(t) / 15 };
  }
  // the hour the slider shows now: held, the dot nearest a swinging hand, or the real hour at rest
  function verdi() {
    if (modus === "holdt") return holdtTime;
    if (modus === "hjem") return timeFraVinkel(vinkelVed(ms()));
    return Math.floor(naaT);
  }
  // back to now at once, no swing (the Home key)
  function hjemNaa() {
    clearTimeout(slippId); slippId = null; clearTimeout(hjemId); hjemId = null;
    modus = "hvile";
    tegnNaa();
  }

  // Dragging: Pointer Events on the grip, captured; the angle from the pivot (the measured window centre, as the hand's)
  // snaps to the nearest dot. A press holds the hand at the dot it is nearest; each new dot gives a vibrate tick.
  let draId = null;
  const tikk = () => { try { if (typeof navigator.vibrate === "function") navigator.vibrate(TIKK_MS); } catch (e) { /* no vibrate */ } };
  function vinkelFra(e) {
    const u = ur.getBoundingClientRect(), dx = e.clientX - (u.left + V.x * u.width), dy = e.clientY - (u.top + V.y * u.height);
    if (Math.hypot(dx, dy) < 0.05 * u.width) return null; // on the pivot the angle means nothing
    return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
  }
  function ned(e) {
    if (stoppet || draId !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
    // no preventDefault: the press focuses the grip the browser's own way (so the keys work next, with no focus ring);
    // user-select: none on the grip keeps a drag from selecting text, touch-action: none keeps the page still
    draId = e.pointerId;
    clearTimeout(settleId); settleId = null; // a key's settle would park the block mid-drag; letting go parks it
    try { grep.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ }
    grep.classList.add("is-holdt");
    settTime(modus === "holdt" ? holdtTime : timeFraVinkel(vinkelVed(ms())));
  }
  function flytt(e) {
    if (e.pointerId !== draId) return;
    const a = vinkelFra(e);
    if (a === null) return;
    const h = timeFraVinkel(a);
    if (h !== holdtTime) { settTime(h); tikk(); }
  }
  // letting go: up, cancel, a lost capture, or the window losing focus mid-drag
  function slippGrep(e) {
    if (draId === null || (e && e.pointerId !== undefined && e.pointerId !== draId)) return;
    const id = draId;
    draId = null;
    grep.classList.remove("is-holdt");
    try { if (grep.hasPointerCapture(id)) grep.releasePointerCapture(id); } catch (err) { /* already gone */ }
    slipp();
  }
  const blur = () => slippGrep();
  grep.addEventListener("pointerdown", ned);
  grep.addEventListener("pointermove", flytt);
  grep.addEventListener("pointerup", slippGrep);
  grep.addEventListener("pointercancel", slippGrep);
  grep.addEventListener("lostpointercapture", slippGrep);
  window.addEventListener("blur", blur);

  // Keys: arrows ±1 h (wrapping), PageUp/PageDown ±6 h, Home now. A key holds the hand like a drag and, like letting go,
  // starts the 2.5 s rest again, so the hand goes home 2.5 s after the last key. No vibrate tick.
  // The block is parked 250 ms after the last of these keys (the keyboard's settle).
  const STEG = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 6, PageDown: -6 };
  let settleId = null;
  const settleNaa = () => { clearTimeout(settleId); settleId = setTimeout(() => { settleId = null; parker(); }, SETTLE_MS); };
  grep.addEventListener("keydown", (e) => {
    if (stoppet || draId !== null || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Home") { e.preventDefault(); hjemNaa(); settleNaa(); return; }
    if (!STEG[e.key]) return;
    e.preventDefault();
    settTime((verdi() + STEG[e.key] + 24) % 24);
    hvileFra();
    settleNaa();
  });

  // size: the canvas follows its displayed size (× DPR, capped at 2, in lagLys); the ring and the nut's track follow the
  // case's size (and the desktop/phone ring)
  let sistBredde = -1;
  function maal() {
    if (stoppet) return;
    if (bygRing()) tegnNaa();
    if (lerret.clientWidth !== sistBredde) {
      sistBredde = lerret.clientWidth;
      if (lys && lys.ok) { lys.storrelse(); vise(); tegnNaa(); }
    }
  }
  let ro = null, io = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(maal);
    ro.observe(scene); ro.observe(ur); ro.observe(lerret);
  } else window.addEventListener("resize", maal);
  if (stor.addEventListener) stor.addEventListener("change", maal);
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
  bygRing();
  oppdater(); arm();

  const api = {
    oppdater, settTime, slipp, parker, tilstand,
    // test hook: the six nut sprites fetched at mount
    get notter() { return nottForhand.map((i) => i.src); },
    // test hook: frames run by rAF and calls to the light's tegn
    get tellere() { return { rammer, tegn: tegninger }; },
    stopp() {
      stoppet = true;
      clearTimeout(tikkId); clearTimeout(slippId); clearTimeout(hjemId); clearTimeout(settleId); clearTimeout(utId); hvil(); glod.stopp();
      window.removeEventListener("blur", blur);
      if (ro) ro.disconnect(); else window.removeEventListener("resize", maal);
      if (io) io.disconnect();
      if (stor.removeEventListener) stor.removeEventListener("change", maal);
      document.removeEventListener("visibilitychange", synlig);
    },
  };
  mount.__nanKlokke = api;
  return api;
}
