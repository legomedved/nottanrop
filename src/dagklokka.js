/*
  Dagklokka: the day strip as a glazed kitchen clock (spec docs/superpowers/specs/2026-12-05-dagklokka-design.md).
  One fjord view through a whole day on a 24-hour dial (midday at the top, clockwise); one live hand at the real
  time in Europe/Oslo, whatever zone the visitor's device is in.
*/
import { TIMER } from "./timer.js";

const OSLO = new Intl.DateTimeFormat("nb-NO", { timeZone: "Europe/Oslo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

// Oslo wall time: t = hours since Oslo midnight [0, 24), hhmm = "HH:MM"
export function osloTid(d) {
  const p = {};
  OSLO.formatToParts(d).forEach((x) => { p[x.type] = x.value; });
  const h = Number(p.hour) % 24, m = Number(p.minute);
  return { t: h + m / 60, hhmm: String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") };
}

// degrees clockwise from the top: midday 0, 18:00 90, midnight 180, 06:00 270
export function vinkel(t) {
  return (((t - 12) / 24) * 360 + 360) % 360;
}

const avstand = (a, b) => { const d = Math.abs(a - b) % 24; return Math.min(d, 24 - d); };
const iRekke = () => TIMER.slice().sort((a, b) => a.dial - b.dial);

// the light the hand is in: the nearest place; on an exact tie, the light the hand is leaving (counter-clockwise)
export function lysVed(t) {
  let best = null, bd = Infinity;
  TIMER.forEach((l) => {
    const d = avstand(t, l.dial);
    // behind = the light lies counter-clockwise of t (the hand has passed it)
    const bak = (((t - l.dial) % 24) + 24) % 24 <= 12;
    if (d < bd - 1e-9 || (Math.abs(d - bd) < 1e-9 && bak)) { best = l; bd = d; }
  });
  return best;
}

// the next light clockwise after this jar's
export function nesteLys(slug) {
  const r = iRekke(), i = r.findIndex((l) => l.slug === slug);
  return r[(i + 1) % r.length];
}

export function genitiv(navn) {
  return /[sxz]$/i.test(navn) ? navn + "'" : navn + "s";
}

// the live line under the clock. tekst ends where the linked jar name goes; the mount adds the name and the full stop.
export function linje(d, egenSlug) {
  const { t, hhmm } = osloTid(d), l = lysVed(t);
  const klokke = "Klokka er " + hhmm + " ved Oslofjorden.";
  if (l.slug !== egenSlug) return { klokke, tekst: "Nå er det " + l.lys + ": ", lenke: { navn: l.navn, slug: l.slug } };
  const n = nesteLys(l.slug);
  return { klokke, tekst: "Nå er det " + l.lys + ", " + genitiv(l.navn) + " time. Neste: " + n.lys + ", ", lenke: { navn: n.navn, slug: n.slug } };
}

/* ---- the mount: face, case, live hand, the six names, the live line ---- */

// the dial window as fractions of the case image (centre x, y; radius r), measured from the case art (5 Dec 2026)
export const KLOKKE_VINDU = { x: 0.4837, y: 0.5027, r: 0.3125 };
export const KLOKKE_KUNST = {
  skive: "assets/produktunivers/klokke/nan-ill-dagklokka-skive-960.webp",
  kasse: "assets/produktunivers/klokke/nan-ill-dagklokka-kasse-960.webp",
};
const SVG = "http://www.w3.org/2000/svg";
const lag = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; };
const bilde = (src, cls, parent) => {
  const i = lag("img", cls, parent);
  i.src = src; i.alt = ""; i.width = 960; i.height = 960; i.loading = "lazy"; i.decoding = "async";
  i.addEventListener("error", () => { i.hidden = true; });
  return i;
};
// until (or if) the painted face doesn't load: the six skies blended round the dial
function himmelRing() {
  const stopp = TIMER.map((l) => [vinkel(l.dial), l.himmel[0]]).sort((a, b) => a[0] - b[0]);
  const forste = stopp[0], siste = stopp[stopp.length - 1];
  // wrap: the last light again one turn back, the first one turn on, so the blend runs smoothly past the top
  return "conic-gradient(from 0deg, " + [[siste[0] - 360, siste[1]]].concat(stopp, [[forste[0] + 360, forste[1]]]).map(([a, c]) => c + " " + a.toFixed(1) + "deg").join(", ") + ")";
}
// where a name sits on the wall: beside its light on the dial (% of the clock's square), and on which side of the case.
// The case is square, so a name is pushed just clear of its edge (a corner name would otherwise sit on the reliefs).
function plass(a) {
  const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180), R = 62;
  let x = 50 + R * s, y = 50 - R * c;
  const side = s > 0.5 ? "h" : s < -0.5 ? "v" : c > 0 ? "o" : "n";
  if (side === "h") x = Math.max(x, 105); else if (side === "v") x = Math.min(x, -5);
  else if (side === "o") y = Math.min(y, -5); else y = Math.max(y, 105);
  return { side, x, y };
}

export function monterKlokke(mount, egenSlug, base, naa) {
  naa = naa || (() => new Date());
  if (mount.__nanKlokke) mount.__nanKlokke.stopp();
  mount.textContent = "";
  mount.classList.add("nan-klokke");
  const scene = lag("div", "nan-klokke_scene", mount);
  const ur = lag("div", "nan-klokke_ur", scene);
  ur.setAttribute("role", "img");
  const V = KLOKKE_VINDU;
  const vindu = lag("div", "nan-klokke_vindu", ur);
  const boks = "left:" + (V.x - V.r) * 100 + "%;top:" + (V.y - V.r) * 100 + "%;width:" + V.r * 200 + "%;height:" + V.r * 200 + "%";
  vindu.style.cssText = boks + ";background:" + himmelRing();
  bilde(base + KLOKKE_KUNST.skive, "nan-klokke_skive", vindu);
  bilde(base + KLOKKE_KUNST.kasse, "nan-klokke_kasse", ur);
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "nan-klokke_viser");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = boks;
  svg.innerHTML =
    '<g class="nan-klokke_blad"><path d="M50 9 L53.2 50 L50 58 L46.8 50 Z" fill="#ff7a2a" stroke="#1b1108" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M50 9 L53.2 50 L50 58 Z" fill="#cc6121" opacity=".55" transform="translate(.8 .6)"/></g>' +
    '<circle cx="50" cy="50" r="4.2" fill="#c49a6c" stroke="#1b1108" stroke-width="1.3"/><circle cx="49" cy="49" r="1.3" fill="#fbf7f3" opacity=".8"/>';
  ur.appendChild(svg);
  const blad = svg.querySelector(".nan-klokke_blad");

  const ol = lag("ol", "nan-klokke_navn", scene);
  ol.setAttribute("aria-label", "Seks glass, ett døgn");
  const li = {};
  TIMER.slice().sort((a, b) => vinkel(a.dial) - vinkel(b.dial)).forEach((l) => {
    const pl = plass(vinkel(l.dial));
    const item = lag("li", "nan-klokke_glass", ol);
    item.setAttribute("data-dial", String(l.dial));
    item.setAttribute("data-side", pl.side);
    item.style.setProperty("--x", pl.x.toFixed(2) + "%");
    item.style.setProperty("--y", pl.y.toFixed(2) + "%");
    const lenke = lag("a", "nan-klokke_lenke", item);
    lenke.href = "/produkt/" + l.slug;
    if (l.slug === egenSlug) { lenke.setAttribute("aria-current", "page"); item.classList.add("is-egen"); }
    lag("span", "nan-klokke_lys", lenke).textContent = l.lys;
    lag("span", "nan-klokke_glassnavn", lenke).textContent = l.navn;
    li[l.slug] = item;
  });

  // the live line is built once and only its words change, so a tick never pulls focus from a keyboard user
  const linjeP = lag("p", "nan-klokke_linje", mount);
  const tid = lag("span", "nan-klokke_tid", linjeP), midt = document.createTextNode("");
  linjeP.appendChild(midt);
  const a2 = lag("a", "nan-klokke_linjelenke", linjeP);
  linjeP.appendChild(document.createTextNode("."));
  const sett = (n, v) => { if (n.textContent !== v) n.textContent = v; };

  function oppdater() {
    const d = naa(), { t } = osloTid(d), a = vinkel(t), l = lysVed(t), ln = linje(d, egenSlug);
    blad.setAttribute("transform", "rotate(" + a.toFixed(3) + " 50 50)");
    svg.setAttribute("data-vinkel", String(Math.round(a * 1000) / 1000));
    ur.setAttribute("aria-label", "En keramikk-kjøkkenklokke med Oslofjorden i alle døgnets lys; viseren står på " + l.lys + ".");
    Object.keys(li).forEach((s) => li[s].classList.toggle("is-lys-naa", s === l.slug));
    sett(tid, ln.klokke);
    sett(midt, " " + ln.tekst);
    if (a2.getAttribute("href") !== "/produkt/" + ln.lenke.slug) a2.setAttribute("href", "/produkt/" + ln.lenke.slug);
    sett(a2, ln.lenke.navn);
  }
  let id = null;
  // once a minute, on the minute (Oslo's offset is whole hours, so a UTC minute is an Oslo minute); never while hidden
  function arm() {
    clearTimeout(id); id = null;
    if (document.hidden) return;
    id = setTimeout(() => { oppdater(); arm(); }, 60000 - (naa().getTime() % 60000) + 50);
  }
  function synlig() { if (document.hidden) { clearTimeout(id); id = null; } else { oppdater(); arm(); } }
  document.addEventListener("visibilitychange", synlig);
  oppdater(); arm();
  const api = { oppdater, stopp() { clearTimeout(id); document.removeEventListener("visibilitychange", synlig); } };
  mount.__nanKlokke = api;
  return api;
}
