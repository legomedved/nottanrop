/*
  Produktuniverset: each product page is a small world (spec: docs/superpowers/specs/2026-12-02-produktunivers-design.md).
  Webflow renders the sections and the CMS text; this script builds the jar's layered hero scene.
  DOM contract (product template /produkt/<slug>, the "Produkter" CMS collection; /product/<slug> is the old ecommerce template):
    .section-produkt-hero[data-nan-produkt]          (slug; falls back to the last path segment)
      .section-produkt-hero_text                     (name, line, .section-produkt-hero_button)
      .section-produkt-hero_media img                (the drip sticker: the fallback when there is no config)
    [data-nan-slot="<name>"]                          (the spine's sections; a name outside cfg.slots is hidden)
      [data-nan-kilde="<url>"]                        (on a slot whose fact needs a source: empty = hidden)
    [data-nan-timer]                                  (an empty element, inside the "time" slot: the clock, Dagklokka, is drawn here;
                                                       Nøtteklokka, the living one, behind ?klokke=levende)
    [data-nan-univers="<slug>"]                       (one per item of the "Produktunivers" CMS collection, rendered in a list
                                                       on every product page; holds that jar's spine sections. Only the
                                                       page's own item is kept, its slots are moved into spine order)
    .nan-pu-ny                                        (Webflow class with display:none on every new section and on the list:
                                                       without this script, on the live domains or for a jar without config,
                                                       nothing new shows; the script removes it from the slots it shows)
  A jar without an entry in src/produkter.js is left untouched (its slots too).
  Until Lego's yes the script only runs where aktiv() says so: the Webflow staging domain and local test pages.
*/
import css from "./produktunivers.css";
import { PRODUKTER, PAKKER } from "./produkter.js";
import { TIMER } from "./timer.js";
import { AAPNINGER, finalFrame, ryddLost } from "./aapninger.js";
import { legg as leggPlate, byggLag } from "./plate.js";
import { monterRekk } from "./rekk.js";
import { pynt } from "./pynt.js";
import { monterKlokke } from "./dagklokka.js";
import { monterNotteklokka } from "./notteklokka.js";
import { levendeKlokke } from "./notteklokka-tid.js";
import { aktiv } from "./aktiv.js";
import { heroFarger, luminans } from "./herofarge.js";
export { aktiv };

const scriptSrc = document.currentScript && document.currentScript.src;
const BASE = () => window.NAN_PU_BASE || (scriptSrc ? scriptSrc.replace(/dist\/[^/]*$/, "") : "");
const MOBIL = "(max-width: 767px)";
const TABLET = "(min-width: 768px) and (max-width: 1199px)"; // same as in produktunivers.css
const VENT_MS = 2500;

function el(tag, cls, parent) { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }

function crop() { return window.matchMedia(MOBIL).matches ? "mobil" : "desktop"; }

// size the plate like object-fit: cover, anchored at the jar's focus point
// (cfg.tablet: on a tablet the desktop art may need its own focus point, so the jar stands clear of the shop's text)
function legg(stage, plate, cfg, hvilken) {
  const tablet = cfg.tablet && window.matchMedia(TABLET).matches;
  leggPlate(stage, plate, cfg.format[hvilken], tablet ? cfg.tablet.fokus : cfg.fokus[hvilken]);
}

// hazes over the art: behind the menu, and (cfg.dis) behind text that would stand on busy ink
function dis(stage, cfg) {
  if (cfg.dis) {
    const s = el("div", "nan-pu-dis", stage).style;
    s.setProperty("--dis", cfg.dis);
    if (cfg.tablet && cfg.tablet.dis) s.setProperty("--dis-tablet", cfg.tablet.dis);
    if (cfg.tablet && cfg.tablet.menyHoyde) stage.style.setProperty("--dis-meny-tablet", cfg.tablet.menyHoyde);
  }
  if (!cfg.meny) return;
  const i = cfg.meny.dis.lastIndexOf(","), rgb = cfg.meny.dis.slice(0, i), a = cfg.meny.dis.slice(i + 1);
  el("div", "nan-pu-dis nan-pu-dis--meny", stage).style.background = `linear-gradient(180deg, rgba(${rgb},${a}) 0%, rgba(${rgb},${a}) 86%, rgba(${rgb},0) 100%)`;
}

function bygg(stage, cfg, hvilken) {
  stage.textContent = "";
  const plate = el("div", "nan-pu-plate", stage);
  legg(stage, plate, cfg, hvilken);
  const { layers, loaded } = byggLag(plate, cfg.lag[hvilken], BASE());
  if (hvilken === "desktop") dis(stage, cfg);
  document.documentElement.setAttribute("data-nan-meny", hvilken === "desktop" && cfg.meny ? cfg.meny.blekk : "mork");
  return { plate, layers, loaded };
}

export function mountHero(section, cfg, opts) {
  stil();
  section.classList.add("nan-pu");
  if (cfg.himmel) section.style.background = cfg.himmel;
  const stage = el("div", "nan-pu-stage");
  stage.setAttribute("role", "img");
  stage.setAttribute("aria-label", cfg.alt);
  section.insertBefore(stage, section.firstChild);
  heroBlekk(section, cfg);
  let naa = crop();
  const first = bygg(stage, cfg, naa);
  const api = { stage, plate: first.plate, layers: first.layers, crop: naa, reduce: !!(opts && opts.reduce) };
  api.ready = Promise.race([first.loaded, new Promise((r) => setTimeout(r, VENT_MS))]);
  // Helt Nøtta hands the jar over (cfg.rekk): its layers load once the scene and the page are in, so the first view never waits
  const rekk = () => {
    if (api.rekk) api.rekk.fjern();
    api.rekk = cfg.rekk && cfg.rekk[api.crop] ? monterRekk(section, stage, api.plate, cfg.rekk, api.crop, BASE()) : null;
    if (api.rekk) sideInne().then(api.rekk.last);
  };
  const aapning = !api.reduce && window.gsap && cfg.aapning && AAPNINGER[cfg.aapning];
  if (aapning) {
    // the hand-over's layers lie still on the plate, so they wait until the opening has put him on his feet
    api.tl = aapning(stage, api.layers, cfg, { base: BASE(), crop: naa, ferdig: () => { api.tl = null; rekk(); } });
    api.ready.then(() => { if (api.tl) api.tl.play(); });
  } else { finalFrame(api.layers, cfg); api.ready.then(rekk); }
  // the hero can grow after mount (the shop's size buttons arrive later, fonts swap): keep the plate covering the stage
  if (window.ResizeObserver) {
    let sist = [stage.clientWidth, stage.clientHeight];
    new ResizeObserver(() => {
      const naaMaal = [stage.clientWidth, stage.clientHeight];
      if (Math.abs(naaMaal[0] - sist[0]) < 1 && Math.abs(naaMaal[1] - sist[1]) < 1) return;
      sist = naaMaal; legg(stage, api.plate, cfg, api.crop); if (api.rekk) api.rekk.legg();
    }).observe(stage);
  }
  // a resize stops the opening and shows the final frame for the new size
  window.addEventListener("resize", () => {
    const avbrutt = !!api.tl;
    if (avbrutt) { api.tl.kill(); api.tl = null; window.gsap.killTweensOf(stage.querySelectorAll(".nan-pu-agn, .nan-pu-mandel")); ryddLost(stage); }
    const ny = crop();
    if (ny !== naa) { naa = ny; api.crop = ny; const b = bygg(stage, cfg, ny); api.plate = b.plate; api.layers = b.layers; if (api.rekk) rekk(); }
    else { legg(stage, api.plate, cfg, ny); if (api.rekk) api.rekk.legg(); }
    if (window.gsap) window.gsap.set(Object.values(api.layers), { clearProps: "transform,opacity" });
    finalFrame(api.layers, cfg);
    if (avbrutt) rekk();
    heroBlekk(section, cfg);
  });
  return api;
}

// the page has loaded and the browser has a quiet moment
function sideInne() {
  return new Promise((res) => {
    const ro = () => (window.requestIdleCallback ? window.requestIdleCallback(res, { timeout: 2000 }) : setTimeout(res, 300));
    if (document.readyState === "complete") ro(); else window.addEventListener("load", ro, { once: true });
  });
}

function stil() { if (!document.getElementById("nan-pu-css")) { const s = el("style"); s.id = "nan-pu-css"; s.textContent = css; document.head.appendChild(s); } }

// The spine: show only the jar's slots, and none whose source is missing (data-nan-kilde present but empty).
// Hidden = the hidden attribute (out of layout and out of the accessibility tree); the CSS makes it win over Webflow's display.
export function applySlots(root, cfg) {
  stil();
  const res = { shown: [], hidden: [] };
  root.querySelectorAll("[data-nan-slot]").forEach((n) => {
    const navn = n.getAttribute("data-nan-slot");
    const utenKilde = n.hasAttribute("data-nan-kilde") && !n.getAttribute("data-nan-kilde").trim();
    const skjul = cfg.slots.indexOf(navn) < 0 || utenKilde;
    n.hidden = skjul;
    if (!skjul) n.classList.remove("nan-pu-ny");
    res[skjul ? "hidden" : "shown"].push(navn);
  });
  return res;
}

// The template's own sections, kept for a jar whose Produktunivers CMS item is not there yet.
export const UTEN_UNIVERS = ["hero", "ingredienser", "historie"];

// The jar's copy comes from the "Produktunivers" CMS collection, listed on every product page.
// Keep this page's item, drop the others (so their sections can never show here).
export function velgUnivers(root, slug) {
  let eget = null;
  root.querySelectorAll("[data-nan-univers]").forEach((n) => {
    if (!eget && (n.getAttribute("data-nan-univers") || "").trim().toLowerCase() === slug) eget = n; else n.remove();
  });
  return eget;
}

// Spine order: the jar's slots straight after the hero, in the order of cfg.slots. Sections without a slot
// (Kort sagt, the label facts) keep their place after the spine.
export function ordne(hero, cfg, root) {
  let anker = hero;
  cfg.slots.forEach((navn) => {
    if (navn === "hero") return;
    const n = root.querySelector('[data-nan-slot="' + navn + '"]');
    if (n) { anker.after(n); anker = n; }
  });
}

// A shown slot with a source gets a small link to it, so the reader can check the fact.
export function kildeLenker(root) {
  root.querySelectorAll("[data-nan-slot][data-nan-kilde]").forEach((n) => {
    const href = (n.getAttribute("data-nan-kilde") || "").trim();
    if (n.hidden || !/^https?:\/\//.test(href) || n.querySelector(".nan-pu-kilde")) return;
    const p = el("p", "nan-pu-kilde");
    const a = el("a", null, p);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    a.textContent = "Kilde: " + new URL(href).hostname.replace(/^www\./, "");
    (n.querySelector(".section-produkt_container") || n).appendChild(p);
  });
}

// The world band (prosess) takes the jar's world colour. Brown ink holds on a light world; on a dark one
// (blåbær, solbær) the ink turns cream. Measured, not listed, so a new world needs nothing here.
export function lysstyrke(farge) {
  const m = String(farge).match(/rgba?\(([^)]+)\)/), c = String(farge).match(/color\(srgb ([^)]+)\)/);
  const v = m ? m[1].split(/[ ,]+/).slice(0, 3).map((x) => +x / 255) : c ? c[1].split(" ").slice(0, 3).map(Number) : null;
  if (!v || v.some(isNaN)) return null;
  const lin = v.map((x) => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
// WCAG contrast of an ink (relative luminance) on a band
const kontrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const BRUN = 0.0065, KREM = 0.9350; // #1b1108, #fbf7f3
export function blekk(root, cfg) {
  root.querySelectorAll('.nan-pu-seksjon[data-nan-slot="prosess"]').forEach((n) => {
    let l = lysstyrke(getComputedStyle(n).backgroundColor);
    // a world neither ink reads on at 4.5:1 (Sunntella red) prints the band in the jar's darker step
    if (l !== null && cfg && cfg.verdenMoerk && Math.max(kontrast(l, BRUN), kontrast(l, KREM)) < 4.5) {
      n.style.backgroundColor = cfg.verdenMoerk; l = lysstyrke(getComputedStyle(n).backgroundColor);
    }
    // whichever ink gives more contrast: brown-darkest and cream cross at a band luminance of about .185
    if (l !== null && l < 0.185) n.setAttribute("data-nan-blekk", "lys"); else n.removeAttribute("data-nan-blekk");
  });
}

// The hero's text on its sky: the same measure and the same crossing as the band. A night sky (Cashewdrøm's two
// o'clock) turns the hero's ink cream, but only where the scene sits behind the text. On desktop the stage covers the
// whole hero and the text reads on the art; on a phone the text sits below the scene band, on the section's own
// colour (the jar's Webflow world, which wins over our sky on the live site: light aqua for Cashewdrøm, where cream
// read 1.2:1), and the template's own ink stays. Measured, not assumed: called again on every resize.
// is the sky behind the hero's text? Yes where the scene stage covers the text (desktop), or where our sky gradient is
// what paints the section (the prototype; on the live site the jar's Webflow world paints it). True with nothing to
// measure yet.
export function himmelBak(section, cfg) {
  const stage = section.querySelector(".nan-pu-stage"), text = section.querySelector(".section-produkt-hero_text");
  if (!stage || !text || !section.isConnected) return true;
  const s = stage.getBoundingClientRect(), t = text.getBoundingClientRect();
  if (s.top <= t.top + 1 && s.bottom >= t.bottom - 1 && s.left <= t.left + 1 && s.right >= t.right - 1) return true;
  const h = String((cfg && cfg.himmel) || "").match(/#[0-9a-f]{6}\b/i);
  return !!h && getComputedStyle(section).backgroundImage.indexOf("rgb(" + [1, 3, 5].map((i) => parseInt(h[0].substr(i, 2), 16)).join(", ") + ")") > -1;
}
export function heroBlekk(section, cfg) {
  const hex = String((cfg && cfg.himmel) || "").match(/#[0-9a-f]{6}\b/gi) || [];
  const ls = hex.map((h) => lysstyrke("rgb(" + [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)).join(",") + ")"));
  const l = ls.length ? ls.reduce((x, y) => x + y, 0) / ls.length : null;
  if (l !== null && l < 0.185 && himmelBak(section, cfg)) { section.setAttribute("data-nan-blekk", "lys"); heroFarge(section, cfg, ls); return l; }
  section.removeAttribute("data-nan-blekk");
  // the other way round (28 Dec, Cashewdrøm Jordbær): a dark world (pink) gives the template a cream ink, which reads
  // on the phone's pink band but not on a light sky. Where the stage covers the text and the sky is light, and the
  // template's ink measures light, the hero prints brown. Jars whose template ink is already dark are left alone.
  const label = section.querySelector(".nan-kjop_label");
  // the buy block can arrive after the hero (webflow/butikk): measure again once it is there
  if (!label && !section.__nanVent && typeof MutationObserver !== "undefined") {
    section.__nanVent = new MutationObserver(() => { if (section.querySelector(".nan-kjop_label")) { section.__nanVent.disconnect(); heroBlekk(section, cfg); } });
    section.__nanVent.observe(section, { childList: true, subtree: true });
  }
  const blekkL = label ? lysstyrke(getComputedStyle(label).color) : null;
  if (l !== null && l >= 0.185 && blekkL !== null && blekkL > 0.5 && dekker(section)) section.setAttribute("data-nan-blekk", "mork");
  heroFarge(section, cfg, ls);
  return l;
}
// The title and the buy button in the jar's own colour (herofarge.js), measured against what is behind the text: the
// sky's stops where the scene covers it (desktop), else the world band's colours (a phone, or a jar without a sky).
function bandLys(section) {
  const cs = getComputedStyle(section), ut = [];
  ["--w-top", "--w-mid", "--_verdener---verden-topp", "--_verdener---verden-midt"].forEach((k) => {
    const v = cs.getPropertyValue(k).trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) ut.push(luminans(v)); else if (v) { const x = lysstyrke(v); if (x !== null) ut.push(x); }
  });
  if (ut.length) return ut.slice(0, 2);
  const m = maling(section), x = m ? lysstyrke(m) : null;
  return x === null ? [] : [x];
}
// the subtitle's last words (cfg.poeng) in a span of their own, for the brush stroke under them. The text itself is the CMS's.
function poeng(section, cfg) {
  const p = section.querySelector(".section-produkt-hero_lead"), o = cfg && cfg.poeng;
  if (!p || !o || p.querySelector(".nan-poeng") || p.childElementCount) return;
  const t = p.textContent.replace(/\s+$/, "");
  if (!t.endsWith(o)) return;
  const s = document.createElement("span"); s.className = "nan-poeng"; s.textContent = o;
  p.textContent = t.slice(0, -o.length); p.appendChild(s);
}
// the price tag follows the chosen size (Lego 31 Dec 2026): «Fra 84 kr» until the reader picks one, then «230 g 139 kr», copied from
// the size button itself (webflow/butikk/handlekurv.js) so the two never disagree. It swings once from its hole.
function prislapp(section) {
  if (section.__nanPris) return;
  section.__nanPris = true;
  section.addEventListener("change", (e) => {
    const r = e.target, chip = r && r.closest && r.closest(".nan-kjop_size"), lapp = section.querySelector(".section-produkt-hero_price");
    const s = chip && chip.querySelector("span"), pris = s && s.querySelector("small"), verdi = lapp && lapp.querySelector(".section-produkt-hero_price-value");
    if (!r.checked || !pris || !verdi || !s.firstChild || s.firstChild === pris || !lapp.firstElementChild || lapp.firstElementChild === verdi) return;
    lapp.firstElementChild.textContent = s.firstChild.textContent.trim();
    verdi.textContent = pris.textContent.replace(/\s*kr\s*$/i, "");
    if (section.__nanSving) section.__nanSving.cancel();
    if (!lapp.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    section.__nanSving = lapp.animate([-2, 5, -6, 1, -3, -2].map((g) => ({ transform: "rotate(" + g + "deg)", transformOrigin: "18px 50%" })), { duration: 620, easing: "ease-in-out" });
  });
}
export function heroFarge(section, cfg, ls) {
  const bak = ls && ls.length && himmelBak(section, cfg) ? ls : bandLys(section);
  const f = heroFarger(cfg && cfg.aksent, bak, cfg && cfg.tittelfarger, cfg && cfg.knappfarger);
  const sett = (k, v) => (v ? section.style.setProperty(k, v) : section.style.removeProperty(k));
  sett("--nan-tittel", f && f.tittel); sett("--nan-tittel-skygge", f && f.skygge);
  sett("--nan-knapp", f && f.knapp); sett("--nan-knapp-skygge", f && f.knappSkygge);
  sett("--nan-knapp-tekst", f && f.knappTekst); sett("--nan-merke", f && f.merke); sett("--nan-merke-tekst", f && f.merkeTekst);
  section.toggleAttribute("data-nan-tittel", !!(f && f.tittel));
  // "lys": a light button with a dark label, whose printed grain has to be dark to show
  if (f && f.knapp) section.setAttribute("data-nan-knapp", luminans(f.knapp) > 0.4 ? "lys" : ""); else section.removeAttribute("data-nan-knapp");
  poeng(section, cfg); prislapp(section);
  return f;
}
function dekker(section) {
  const stage = section.querySelector(".nan-pu-stage"), text = section.querySelector(".section-produkt-hero_text");
  if (!stage || !text || !section.isConnected) return false;
  const s = stage.getBoundingClientRect(), t = text.getBoundingClientRect();
  return s.top <= t.top + 1 && s.bottom >= t.bottom - 1 && s.left <= t.left + 1 && s.right >= t.right - 1;
}

// Dagklokka: the clock (the "time" slot) leaves the top of the spine and sits directly above the related products, so the
// clock and the cards make one invitation (spec 2026-12-05-dagklokka-design.md §3). It takes the paper that actually paints
// the cards (the section is see-through on the template), so no seam falls between them. Without the cards section (a
// template change), it closes the spine instead.
// The cards arrive late on the live template: webflow/butikk/produktside.js builds section.nan-relatert only when the
// reader nears the facts (an IntersectionObserver, 1200 px ahead), and never for a jar without related products. So the
// clock waits where they will land and steps above them when they appear (off-screen, ahead of the reader). Never give
// the clock a class containing "section-produkt": produktside.js would anchor the cards after it.
export const RELATERT = "section.nan-relatert";
function maling(n) {
  for (let m = n; m; m = m.parentElement) { const c = getComputedStyle(m).backgroundColor; if (c && c !== "transparent" && c !== "rgba(0, 0, 0, 0)") return c; }
  return null;
}
export function flyttKlokke(root) {
  const t = root.querySelector('[data-nan-slot="time"]');
  if (!t || t.hidden) return null;
  if (root.__nanKlokkeVakt) { root.__nanKlokkeVakt.disconnect(); root.__nanKlokkeVakt = null; }
  // move and paint in one go, so drips.js (which redraws its seams on this move) reads the right colour. The clock's own
  // section moves only when it must: taking it out of the page, even to put it straight back, drops a held hand's pointer
  // capture and the keyboard focus. Already right above the cards: stay. The cards landed above it (they come after the
  // facts, where the clock waits), maybe with something that stepped in right behind them («Mens Hasselhoff venter»,
  // venter.js, places itself once, behind the cards): the cards and what came with them step down below the clock, in
  // their order. Anything else between them (a template or spine section) or cards below the clock: the clock goes to them.
  const SEKSJON = '[data-nan-slot], section[class*="section-produkt"]';
  const over = (rel) => {
    if (t.nextElementSibling !== rel) {
      const med = [];
      for (let n = rel; n && n !== t; n = n.nextElementSibling) med.push(n);
      const ned = med.length && med[med.length - 1].nextElementSibling === t && !med.slice(1).some((n) => n.matches(SEKSJON));
      if (ned) t.after(...med); else rel.before(t);
    }
    const c = maling(rel); if (c) t.style.backgroundColor = c;
  };
  const rel = root.querySelector(RELATERT);
  if (rel) { over(rel); return "relatert"; }
  // wait where the cards will land (produktside.js puts them after the last .page_wrapper > section.section-produkt*),
  // so the clock never jumps over the template's closing sections when they come; at least after the spine's last slot
  const vist = [...root.querySelectorAll("[data-nan-slot]")].filter((n) => n !== t && !n.hidden);
  const mal = [...root.querySelectorAll('.page_wrapper > section[class*="section-produkt"]')].filter((n) => n !== t);
  const a = vist[vist.length - 1], b = mal[mal.length - 1];
  const anker = !a ? b : !b ? a : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? b : a;
  if (anker) anker.after(t);
  const vakt = new MutationObserver(() => {
    const r = root.querySelector(RELATERT);
    if (r) { vakt.disconnect(); root.__nanKlokkeVakt = null; over(r); }
  });
  vakt.observe(root.querySelector(".page_wrapper") || root.body || root, { childList: true });
  root.__nanKlokkeVakt = vakt;
  return "slutt";
}

// a gift pack has no scene, but the same hero text as the jars: nut breadcrumb, brush stroke, price tag (Lego 31 Dec 2026)
function lappHero(hero, cfg) {
  hero.__nanPu = true; stil();
  hero.classList.add("nan-pakkehero"); // not nan-lapp: webflow/site/lapp-og-lys.js owns that name for its price tag
  poeng(hero, cfg); prislapp(hero); eske(hero, cfg);
  return hero;
}
// the box pops up off the page (Lego 31 Dec 2026): mouse over, tap, or Tab and Enter; it leans a little after the mouse.
// Reduced motion: no button, a calm still. The picture itself comes from «Hero plass» in the head (assets/gavepakke).
function eske(hero, cfg) {
  const media = hero.querySelector(".section-produkt-hero_media"), bilde = media && media.querySelector(".section-produkt-hero_image");
  if (!bilde || !document.documentElement.classList.contains("nan-lapp-plass")) return;
  bilde.alt = cfg.alt;
  const skygge = document.createElement("span"); skygge.className = "nan-eske_skygge"; skygge.setAttribute("aria-hidden", "true"); bilde.before(skygge);
  const knapp = document.createElement("button"); knapp.type = "button"; knapp.className = "nan-eske_knapp";
  knapp.setAttribute("aria-label", "Løft gaveesken"); knapp.setAttribute("aria-pressed", "false"); media.append(knapp);
  let mus = false, oppe = false;
  const len = (x, y) => { media.style.setProperty("--len-x", x.toFixed(2)); media.style.setProperty("--len-y", y.toFixed(2)); };
  const sett = (paa) => { oppe = paa; media.classList.toggle("er-oppe", paa); knapp.setAttribute("aria-pressed", String(paa)); if (!paa) len(0, 0); };
  knapp.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { mus = true; sett(true); } });
  knapp.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { mus = false; sett(false); } });
  knapp.addEventListener("pointermove", (e) => { if (!mus) return; const r = knapp.getBoundingClientRect(); len((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  knapp.addEventListener("click", (e) => { if (!mus || e.detail === 0) sett(!oppe); });
  knapp.addEventListener("keydown", (e) => { if (e.key === "Escape") sett(false); });
  knapp.addEventListener("blur", () => { if (!mus) sett(false); });
}
export function boot() {
  if (!aktiv(location, window)) return null;
  const hero = document.querySelector(".section-produkt-hero"); if (!hero || hero.__nanPu) return null;
  const slug = (hero.getAttribute("data-nan-produkt") || location.pathname.split("/").filter(Boolean).pop() || "").toLowerCase();
  const cfg = PRODUKTER[slug]; if (!cfg) return PAKKER[slug] ? lappHero(hero, PAKKER[slug]) : null;
  hero.__nanPu = true;
  // no CMS item for the jar yet (its copy not approved): the new hero, and the template's own sections as they were
  const spine = velgUnivers(document, slug) ? cfg : Object.assign({}, cfg, { slots: UTEN_UNIVERS });
  applySlots(document, spine);
  ordne(hero, spine, document);
  flyttKlokke(document);
  kildeLenker(document);
  blekk(document, cfg);
  stil();
  // the living clock (Nøtteklokka) behind its own switch (?klokke=levende or NAN_KLOKKE_LEVENDE), else the static one
  const monter = levendeKlokke(location, window) ? monterNotteklokka : monterKlokke;
  // a living mount that fails must not take the hero down: that mount gets the static clock and boot goes on
  document.querySelectorAll("[data-nan-timer]").forEach((m) => {
    try { monter(m, slug, BASE()); } catch (e) { m.classList.remove("nan-nkl"); monterKlokke(m, slug, BASE()); }
  });
  // ornaments only on the universe's own spine (not on the template's sections, while a jar waits for its CMS item)
  if (spine === cfg) pynt(document, cfg, BASE());
  return mountHero(hero, cfg, { reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
}

// produkt-hero.js (the older hero for every jar) runs deferred, after this file. Where the universe runs, it steps
// aside for the jars that have a config here, through its own allow-list hook (NAN_PH_ONLY: indexOf < 0 = skip).
if (aktiv(location, window) && !window.NAN_PH_ONLY) window.NAN_PH_ONLY = { indexOf: (s) => (PRODUKTER[s] ? -1 : 0) };

window.NanProduktunivers = { boot, UTEN_UNIVERS, mountHero, applySlots, monterKlokke, monterNotteklokka, flyttKlokke, aktiv, velgUnivers, ordne, kildeLenker, blekk, heroBlekk, himmelBak, lysstyrke, pynt, timer: TIMER, produkter: PRODUKTER, get hvile() { const h = document.querySelector(".section-produkt-hero[data-nan-produkt]"); const c = h && PRODUKTER[h.getAttribute("data-nan-produkt")]; return c ? c.hvile : null; } };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
