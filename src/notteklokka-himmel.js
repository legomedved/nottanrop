/*
  Nøtteklokka: the sky. The sun and the moon each travel their own arc, behind the treeline traced from the painting.
  Pure maths, no DOM. All positions are fractions of the face box (centre 0.5, radius 0.5); t is the hour the hand shows.
*/
import HORISONT from "./notteklokka-horisont.json" with { type: "json" };

// the treeline's y at x, linear between the traced points (clamped at the ends)
export function ryggY(x) {
  const n = HORISONT.length;
  if (x <= HORISONT[0][0]) return HORISONT[0][1];
  for (let i = 1; i < n; i++) {
    if (x <= HORISONT[i][0]) {
      const [x0, y0] = HORISONT[i - 1], [x1, y1] = HORISONT[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return HORISONT[n - 1][1];
}

// the sun, 05-19: east (right) at 06, highest at 12, west (left) at 18; h is its height 0-1
export function solVed(t) {
  if (t < 5 || t > 19) return null;
  const th = (Math.PI * (t - 6)) / 12, h = Math.sin(th), x = 0.5 + 0.4 * Math.cos(th);
  return { x, y: ryggY(x) - 0.2 * h, h };
}

// the moon, 17-07 (the hour after midnight counts as 24+): rises east at 18, tops at midnight, sets west at 06
export function maaneVed(t) {
  const u = t < 12 ? t + 24 : t;
  if (u < 17 || u > 31) return null;
  const th = (Math.PI * (u - 18)) / 12, x = 0.5 + 0.36 * Math.cos(th);
  return { x, y: ryggY(x) - 0.31 * Math.sin(th) };
}

// the glitter on the water, under the sun, only while the sun is above the horizon
export function glitterVed(t) {
  const s = solVed(t);
  if (!s || !(s.h > 0)) return null;
  return { x: s.x, y: 0.68, alfa: Math.min(1, 2.5 * s.h) };
}
