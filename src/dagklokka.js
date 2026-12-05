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
