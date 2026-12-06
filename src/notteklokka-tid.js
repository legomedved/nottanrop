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

// weights 0-1 for the sky: moon by night, glitter by day, sun at the 06 and 18 crossings (linear within 1 h)
export function himmellegeme(t) {
  for (const senter of [6, 18]) {
    const d = t - senter;
    if (Math.abs(d) <= 1) {
      // only the sun shows at the horizon; moon (night side) or glitter (day side) fade in from it
      const naatt = senter === 6 ? d < 0 : d > 0;
      const a = Math.abs(d);
      return { maane: naatt ? a : 0, glitter: naatt ? 0 : a, sol: 1 - a };
    }
  }
  return t > 6 && t < 18 ? { maane: 0, glitter: 1, sol: 0 } : { maane: 1, glitter: 0, sol: 0 };
}

// Is the living clock on? Window flag first, then the URL, then the default.
export function levendeKlokke(loc, w) {
  if (w && typeof w.NAN_KLOKKE_LEVENDE === "boolean") return w.NAN_KLOKKE_LEVENDE;
  return new URLSearchParams((loc && loc.search) || "").get("klokke") === "levende" || LEVENDE_STANDARD;
}
