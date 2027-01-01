/*
  «Snu på glasset»: a section where the visitor turns the real jar in 3D (Lego 31 Dec 2026). It stands right before the label facts.
  On the two gift pack pages it is «Snu på esken», with the box (Lego 1 Jan 2027: "Build boxes on staging").
  The section shows a still picture first; the 3D (dist/glass3d.min.js, same commit as this bundle) loads when the reader is close.
  Without WebGL, or if anything fails, the still stays and the buttons never show.
*/
import { SRI } from "./glass3d-sri.js";
const MAPPE = "assets/glass3d/nan-3d-";
export const SNU = {
  mandelykke: { alt: "Et glass Mandelykke, 350 g, med oransje bånd og sløyfe. Dra, eller bruk piltastene, for å snu det." },
  cashewdrom: { alt: "Et glass Cashewdrøm, 350 g, med oransje bånd og sløyfe. Dra, eller bruk piltastene, for å snu det." },
  "cashewdrom-med-jordbaer": { alt: "Et glass Cashewdrøm Jordbær, 230 g, med oransje bånd og sløyfe. Dra, eller bruk piltastene, for å snu det." },
  "cashewdrom-med-matcha": { alt: "Et glass Cashewdrøm Matcha, 230 g, med oransje bånd og sløyfe. Dra, eller bruk piltastene, for å snu det." },
  pistasjel: { alt: "Et glass Pistasjel, 100 g, med oransje bånd og sløyfe. Dra, eller bruk piltastene, for å snu det." },
  sunntella: { alt: "Et glass Sunntella, 350 g, med oransje bånd og sløyfe. Dra, eller bruk piltastene, for å snu det." },
  gledespakke: { eske: true, alt: "Gaveesken med tre glass på 230 g: Sunntella, Mandelykke og Cashewdrøm. Dra, eller bruk piltastene, for å snu den." },
  "gledespakke-cashew": { eske: true, alt: "Gaveesken med tre glass på 230 g: Cashewdrøm Matcha, Original og Jordbær. Dra, eller bruk piltastene, for å snu den." },
};
const ORD = {
  glass: ["Snu på glasset", "Se det fra alle kanter. Batch og best før skriver vi for hånd på lokket, og forseglingen går bak.", [["Forfra", "front"], ["Lokket", "lid"], ["Forseglingen", "back"]], [900, 1200]],
  eske: ["Snu på esken", "Se den fra alle kanter. Her er den med tre glass på 230 g, og på baksiden står det hva som er inni.", [["Forfra", "front"], ["Siden", "side"], ["Baksiden", "back"]], [1120, 896]],
};
function el(tag, cls, parent, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; if (parent) parent.appendChild(n); return n; }
let lastet;
function hent(base) {
  if (!lastet) lastet = window.NanGlass3D ? Promise.resolve() : new Promise((ok, nei) => {
    const s = document.createElement("script"); s.src = base + "dist/glass3d.min.js"; s.crossOrigin = "anonymous"; if (SRI) s.integrity = SRI;
    s.onload = ok; s.onerror = nei; document.head.appendChild(s);
  });
  return lastet;
}
export function snu(root, slug, base) {
  const c = SNU[slug], foer = root.querySelector(".section-produkt-fakta");
  if (!c || !foer || root.querySelector(".nan-snu")) return null;
  const fil = base + MAPPE + slug, [tittel, ingress, visninger, [bb, bh]] = ORD[c.eske ? "eske" : "glass"];
  const s = el("section", "nan-snu" + (c.eske ? " nan-snu--eske" : "")); s.setAttribute("aria-labelledby", "nan-snu-tittel");
  const boks = el("div", "section-produkt_container nan-snu_rad", s), tekst = el("div", "nan-snu_tekst", boks);
  const h = el("h2", "section-produkt_heading", tekst, tittel); h.id = "nan-snu-tittel";
  el("p", "section-produkt_big-text", tekst, ingress);
  const knapper = el("div", "nan-snu_knapper", tekst); knapper.hidden = true;
  const scene = el("div", "nan-snu_scene", boks);
  const bilde = el("img", "nan-snu_bilde", scene); bilde.alt = c.alt.split(". ")[0] + "."; bilde.loading = "lazy"; bilde.decoding = "async"; bilde.width = bb; bilde.height = bh;
  bilde.src = fil + ".webp";
  foer.before(s);
  let gang = false;
  const start = async () => {
    if (gang) return; gang = true;
    const cv = el("canvas", "nan-snu_lerret");
    const bort = () => { cv.remove(); knapper.hidden = true; s.classList.remove("nan-snu--paa"); bilde.alt = c.alt.split(". ")[0] + "."; };
    try {
      await hent(base);
      cv.tabIndex = 0; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", c.alt); scene.appendChild(cv);
      const g = await window.NanGlass3D.mount(cv, { ...(c.eske ? { eske: window.NanGlass3D.eske(slug, base + MAPPE) } : { etikett: fil + "-etikett.webp", lokk: fil + "-lokk.webp", farger: window.NanGlass3D.FARGER[slug] }), sving: 5, skjult: bort });
      visninger.forEach(([t, v]) => { const b = el("button", "nan-snu_knapp", knapper, t); b.type = "button"; b.onclick = () => g.til(v); });
      knapper.hidden = false; bilde.alt = ""; s.classList.add("nan-snu--paa"); s.__nanGlass = g;
    } catch (e) { bort(); }
  };
  if (!("IntersectionObserver" in window)) return s;
  // near enough that it is ready when the reader arrives, far enough that a visitor who never scrolls here never loads it
  const io = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: "500px 0px" });
  io.observe(scene);
  return s;
}
