/*
  Nøtteklokka: the words of the line under the clock (spec 2026-12-05-notteklokka-levende-design.md, 2.7).
  Two voices, one sentence per light:
    now  «Klokka er 23:45 ved Oslofjorden.» + the light's sentence + the jar's name (the link)
    peek «Klokka 06 ved Oslofjorden.» (whole hours, from the snap) + the same sentence, while the hand is held or swinging home
  The line never links to the page it is on: on this page's own light it names its jar without a link and points on to the
  next light's jar. The mount adds the linked name and the full stop.
*/
import { lysVed, nesteLys, genitiv } from "./dagklokka.js";
import { TIMER } from "./timer.js";

// Placeholders: today's lys phrasing (the static clock's line). Lego's approved words replace them (plan, Task 7).
// Each ends where the jar's linked name goes.
export const SETNING = {};
TIMER.forEach((l) => { SETNING[l.slug] = "Nå er det " + l.lys + ": "; });
// on this page's own light: the jar named without a link, then on to the next light's jar (the link)
const egenSetning = (l, n) => "Nå er det " + l.lys + ", " + genitiv(l.navn) + " time. Neste: " + n.lys + ", ";

// t: the hour the hand shows [0, 24); hhmm: "HH:MM"; modus "naa" (the real time) or "titt" (the hand is held elsewhere)
export function klokkeLinje(t, hhmm, egenSlug, modus) {
  const tid = modus === "titt" ? "Klokka " + hhmm.slice(0, 2) + " ved Oslofjorden." : "Klokka er " + hhmm + " ved Oslofjorden.";
  const l = lysVed(t);
  if (l.slug !== egenSlug) return { tid, tekst: SETNING[l.slug], lenke: { navn: l.navn, slug: l.slug } };
  const n = nesteLys(l.slug);
  return { tid, tekst: egenSetning(l, n), lenke: { navn: n.navn, slug: n.slug } };
}
