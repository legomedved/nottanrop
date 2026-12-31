/*
  Nøtteklokka: the words of the line under the clock (spec 2026-12-05-notteklokka-levende-design.md, 2.7).
  Two voices, one sentence per light:
    now  «Klokka er 23:45 ved Oslofjorden.» + the light's sentence + the jar's name (the link)
    peek «Klokka 06 ved Oslofjorden.» (whole hours, from the snap) + the same sentence, while the hand is held or swinging home
  The line never links to the page it is on: on this page's own light it names its jar without a link and points on to the
  next light's jar. The mount adds the linked name and the full stop.
*/
import { lysVed, nesteLys, genitiv } from "./dagklokka.js";

// Lego's approved words (6 Dec), source docs/produktunivers/notteklokka-tekst.md §1. Never reword them.
// Each ends where the jar's linked name goes.
export const SETNING = {
  "cashewdrom": "Natt, de små timer. Du trenger ikke noe, du har bare lyst: ",
  "cashewdrom-med-matcha": "Morgentåke. Fjorden er ikke våken ennå, og det er ikke du heller: ",
  "sunntella": "Morgen. Vafler før turen, og glasset er vårt eget: ",
  "cashewdrom-med-jordbaer": "Midt på dagen. Sola står høyest, fjorden blinker, og skjeen er allerede i glasset: ",
  "pistasjel": "Gyllen time. Ta glasset bort til vinduet og se på fargen: ",
  "mandelykke": "Skumring. Om natten går mandlene på stein i elleve timer, i en gammel iskiosk ved fjorden: ",
};
// on this page's own light: the light's name, then the jar named without a link, then on to the next light's jar (the link)
const egenSetning = (l, n) => l.lys.charAt(0).toUpperCase() + l.lys.slice(1) + ", " + genitiv(l.navn) + " time. Neste: " + n.lys + ", ";

// t: the hour the hand shows [0, 24); hhmm: "HH:MM"; modus "naa" (the real time) or "titt" (the hand is held elsewhere)
export function klokkeLinje(t, hhmm, egenSlug, modus) {
  const tid = modus === "titt" ? "Klokka " + hhmm.slice(0, 2) + " ved Oslofjorden." : "Klokka er " + hhmm + " ved Oslofjorden.";
  const l = lysVed(t);
  if (l.slug !== egenSlug) return { tid, tekst: SETNING[l.slug], lenke: { navn: l.navn, slug: l.slug } };
  const n = nesteLys(l.slug);
  return { tid, tekst: egenSetning(l, n), lenke: { navn: n.navn, slug: n.slug } };
}
