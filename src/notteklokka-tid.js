// Nøtteklokka: time and geometry for the turned dial (midnight at the top). Pure maths, no DOM.
// The static clock (dagklokka.js) keeps midday at the top; this dial is turned half a revolution.

// The living clock is the default (where aktiv() lets the universe run); window.NAN_KLOKKE_LEVENDE = false shows the static one.
export const LEVENDE_STANDARD = true;

// degrees clockwise from the top: midnight 0, 06:00 90, midday 180, 18:00 270
export function vinkelNatt(t) {
  return (((t / 24) * 360) % 360 + 360) % 360;
}

// the whole hour (0-23) of the nearest dot to an angle in degrees
export function timeFraVinkel(a) {
  return ((Math.round(a / 15) % 24) + 24) % 24;
}

// Is the living clock on? Window flag first, then the URL, then the default.
export function levendeKlokke(loc, w) {
  if (w && typeof w.NAN_KLOKKE_LEVENDE === "boolean") return w.NAN_KLOKKE_LEVENDE;
  return new URLSearchParams((loc && loc.search) || "").get("klokke") === "levende" || LEVENDE_STANDARD;
}
