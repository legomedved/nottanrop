/*
  Produktuniverset: each product page is a small world (spec: docs/superpowers/specs/2026-12-02-produktunivers-design.md).
  Webflow renders the sections and the CMS text; this script builds the jar's layered hero scene.
  DOM contract (product template /product/<slug>):
    .section-produkt-hero[data-nan-produkt]          (slug; falls back to the last path segment)
      .section-produkt-hero_text                     (name, line, .section-produkt-hero_button)
      .section-produkt-hero_media img                (the drip sticker: the fallback when there is no config)
  A jar without an entry in src/produkter.js is left untouched.
*/
import css from "./produktunivers.css";
import { PRODUKTER } from "./produkter.js";
import { AAPNINGER, finalFrame, ryddLost } from "./aapninger.js";
import { legg as leggPlate, byggLag } from "./plate.js";

const scriptSrc = document.currentScript && document.currentScript.src;
const BASE = () => window.NAN_PU_BASE || (scriptSrc ? scriptSrc.replace(/dist\/[^/]*$/, "") : "");
const MOBIL = "(max-width: 767px)";
const VENT_MS = 2500;

function el(tag, cls, parent) { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }

function crop() { return window.matchMedia(MOBIL).matches ? "mobil" : "desktop"; }

// size the plate like object-fit: cover, anchored at the jar's focus point
function legg(stage, plate, cfg, hvilken) { leggPlate(stage, plate, cfg.format[hvilken], cfg.fokus[hvilken]); }

function bygg(stage, cfg, hvilken) {
  stage.textContent = "";
  const plate = el("div", "nan-pu-plate", stage);
  legg(stage, plate, cfg, hvilken);
  const { layers, loaded } = byggLag(plate, cfg.lag[hvilken], BASE());
  return { plate, layers, loaded };
}

export function mountHero(section, cfg, opts) {
  if (!document.getElementById("nan-pu-css")) { const s = el("style"); s.id = "nan-pu-css"; s.textContent = css; document.head.appendChild(s); }
  section.classList.add("nan-pu");
  const stage = el("div", "nan-pu-stage");
  stage.setAttribute("role", "img");
  stage.setAttribute("aria-label", cfg.alt);
  section.insertBefore(stage, section.firstChild);
  let naa = crop();
  const first = bygg(stage, cfg, naa);
  const api = { stage, plate: first.plate, layers: first.layers, crop: naa, reduce: !!(opts && opts.reduce) };
  api.ready = Promise.race([first.loaded, new Promise((r) => setTimeout(r, VENT_MS))]);
  const aapning = !api.reduce && window.gsap && cfg.aapning && AAPNINGER[cfg.aapning];
  if (aapning) {
    api.tl = aapning(stage, api.layers, cfg, { base: BASE() });
    api.ready.then(() => { if (api.tl) api.tl.play(); });
  } else finalFrame(api.layers, cfg);
  // a resize stops the opening and shows the final frame for the new size
  window.addEventListener("resize", () => {
    if (api.tl) { api.tl.kill(); api.tl = null; if (window.gsap) window.gsap.killTweensOf(stage.querySelectorAll(".nan-pu-agn, .nan-pu-mandel")); ryddLost(stage); }
    const ny = crop();
    if (ny !== naa) { naa = ny; api.crop = ny; const b = bygg(stage, cfg, ny); api.plate = b.plate; api.layers = b.layers; }
    else legg(stage, api.plate, cfg, ny);
    if (window.gsap) window.gsap.set(Object.values(api.layers), { clearProps: "transform,opacity" });
    finalFrame(api.layers, cfg);
  });
  return api;
}

export function boot() {
  const hero = document.querySelector(".section-produkt-hero"); if (!hero || hero.__nanPu) return null;
  const slug = (hero.getAttribute("data-nan-produkt") || location.pathname.split("/").filter(Boolean).pop() || "").toLowerCase();
  const cfg = PRODUKTER[slug]; if (!cfg) return null;
  hero.__nanPu = true;
  return mountHero(hero, cfg, { reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
}

window.NanProduktunivers = { boot, mountHero, produkter: PRODUKTER, get hvile() { const h = document.querySelector(".section-produkt-hero[data-nan-produkt]"); const c = h && PRODUKTER[h.getAttribute("data-nan-produkt")]; return c ? c.hvile : null; } };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
