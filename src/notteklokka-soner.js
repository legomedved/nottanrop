/*
  Nøtteklokka's six zones of the day: pure maths, no DOM. A zone is the light the hand is in (lysVed), so each runs from
  `fra` (exclusive) to `til` (inclusive): at an exact edge the earlier zone wins (18:00 is gyllen time).
  Edges are the midpoints between neighbouring dials in TIMER, clockwise from midnight.
*/
import { TIMER } from "./timer.js";
import { lysVed } from "./dagklokka.js";

const rekke = TIMER.slice().sort((a, b) => a.dial - b.dial);

export const SONER = rekke.map((l, i) => {
  const bak = rekke[(i + rekke.length - 1) % rekke.length], frem = rekke[(i + 1) % rekke.length];
  const midt = (a, b) => ((a + b + (b < a ? 24 : 0)) / 2) % 24;
  return { slug: l.slug, navn: l.navn, lys: l.lys, fra: midt(bak.dial, l.dial), til: midt(l.dial, frem.dial), aksent: l.aksent, nott: l.nott };
});

// the zone the hand is in: the one lysVed names
export function soneVed(t) {
  const slug = lysVed(t).slug;
  return SONER.find((s) => s.slug === slug);
}

// 22.5 -> "22.30", 7 -> "07"
const time = (h) => {
  const hh = String(Math.floor(h)).padStart(2, "0"), mm = Math.round((h % 1) * 60);
  return mm ? hh + "." + String(mm).padStart(2, "0") : hh;
};

// "skumring · 18–22.30" (lower case; CSS sets the capitals)
export const etikett = (sone) => sone.lys + " · " + time(sone.fra) + "–" + time(sone.til);

// the nut sprite, relative to the base
export const NOTT_SRC = (nott) => "assets/nan-ill-" + nott + "-160.webp";
