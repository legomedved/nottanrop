/*
  Nøtteverden film: from one almond blossom to the whole world. Plays once per visit before the Nøtteverden hero.
  Spec: docs/superpowers/specs/2026-12-02-notteverden-film-design.md · Plan: docs/superpowers/plans/2026-12-02-notteverden-film.md
  Webflow: the head snippet (webflow/notteverden-film/head.html) in the page head, this script before </body>.
  DOM it reads (the live hero, not edited): section.nh-nv > .nh-nv__art > img.nh-nv__img + .w-embed svg (routes).
*/
import css from "./film/film.css";
import { skalSpille, merkSett } from "./film/vakt.js";
import { spillFilm } from "./film/motor.js";
import { SKUDD } from "./film/skudd.js";
import { bosettHeltNotta } from "./film/heltnotta.js";
import { bosettNotteskrike } from "./film/notteskrike.js";

const VERSJON = "0.1.0";
const scriptSrc = document.currentScript && document.currentScript.src;
const BASE = () => window.NAN_FILM_BASE || (scriptSrc ? scriptSrc.replace(/dist\/[^/]*$/, "") : "");
const HOPP_TASTER = ["Escape", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"];

function slippTeppe() { document.documentElement.classList.remove("nvf-venter"); }

function el(tag, cls, parent) { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }

// Helt Nøtta lives in the hero whether the film plays, is skipped or never runs. ?lek=leken (or window.NAN_HELTNOTTA_LEK)
// picks the variant; leken (Lego, gate 1, 2026-12-02).
function bosett(hero, etter) {
  const svg = hero && hero.querySelector(".nh-nv__art svg");
  if (!svg || svg.querySelector(".nvf-heltnotta")) return null;
  const lek = new URLSearchParams(location.search).get("lek") || window.NAN_HELTNOTTA_LEK || "leken";
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const helt = bosettHeltNotta(svg, { base: BASE(), reduce, lek, etter });
  bosettNotteskrike(svg, { base: BASE(), reduce }); // nøtteskrika keeps watch over Vinterbro
  return helt;
}

export function boot() {
  if (document.getElementById("nvf")) return null;
  const hero = document.querySelector(".nh-nv");
  if (!hero || !window.gsap || !skalSpille(window)) { bosett(hero); slippTeppe(); return null; }
  if (!document.getElementById("nvf-css")) { const s = el("style"); s.id = "nvf-css"; s.textContent = css; document.head.appendChild(s); }

  const rot = el("div");
  rot.id = "nvf";
  el("div", "nvf-scene", rot).setAttribute("aria-hidden", "true");
  const knapp = el("button", "nvf-hopp", rot);
  knapp.type = "button";
  knapp.textContent = "Hopp over";
  document.body.insertBefore(rot, document.body.firstChild);
  slippTeppe();
  merkSett(window); // at the start, so a reload or back-navigation after a skip doesn't replay it

  const api = spillFilm(rot, SKUDD, {
    base: BASE(), hero,
    heroImg: hero.querySelector(".nh-nv__img"),
    svg: hero.querySelector(".nh-nv__art svg"),
  });
  bosett(hero, api.ferdig);
  const hopp = () => api.hopp();
  const tast = (e) => { if (HOPP_TASTER.includes(e.key) || (e.key === " " && e.target !== knapp)) hopp(); };
  knapp.addEventListener("click", hopp);
  window.addEventListener("keydown", tast);
  window.addEventListener("wheel", hopp, { passive: true });
  window.addEventListener("touchmove", hopp, { passive: true });
  api.ferdig.then(() => {
    window.removeEventListener("keydown", tast);
    window.removeEventListener("wheel", hopp);
    window.removeEventListener("touchmove", hopp);
  });
  return api;
}

window.NanFilm = { boot, versjon: VERSJON };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
