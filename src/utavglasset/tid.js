/*
  «Ut av glasset», the clock. Scroll moves the jar and the dive; the wall has a will of its own: scroll or a knock only decides
  when it opens, the fall itself always plays in time (a wall scrubbed by scroll looks weightless).
  p: how far the reader is through the section, 0..1.
*/
export const LENGDE = { bred: 420, mobil: 380 }; // the section's height in vh: the scene stays on screen for this minus 100

// the one place to retune: [from, to] in p. The jar eases its own movements, so these run straight.
export const SLAG = {
  segl: [.02, .17], // the jar turns its back to us and the seal tears
  lokk: [.15, .37], // the lid comes off and lands
  tipp: [.33, .47], // we look into the mouth
  dykk: [.43, .60], // down into the green
  prikk: [.60, .71], // the green breaks into dots, the room is behind it
  aapne: .86, // here the scroll brings the wall down, if nobody has knocked
  bygg: .705, // scrolling back above this builds it again, just before the dots close
};
const DELER = ["segl", "lokk", "tipp", "dykk", "prikk"];
const klem = (x) => Math.min(1, Math.max(0, x));

export const scene = (p) => Object.fromEntries(DELER.map((k) => { const [a, b] = SLAG[k]; return [k, p >= b ? 1 : klem((p - a) / (b - a))]; }));

// the wall: t 0 = whole, 1 = open. ned / opp: seconds to fall and to be built again. opphav: where it was knocked on, or null
export function lagVegg({ ned = 2.1, opp = .9 } = {}) {
  let t = 0, maal = 0, p = 0, opphav = null;
  const aapne = (o) => { if (maal) return; maal = 1; if (t === 0) opphav = o; };
  return {
    get t() { return t; }, get aapen() { return maal === 1; }, get opphav() { return opphav; },
    get klar() { return !maal && p >= SLAG.prikk[1] - .02; }, // can be knocked on
    bank(o) { if (this.klar) aapne(o || null); },
    rull(ny) { p = ny; if (p >= SLAG.aapne) aapne(null); else if (p < SLAG.bygg) maal = 0; },
    steg(dt) { t = klem(maal ? t + dt / ned : t - dt / opp); return t; },
    straks(ny) { maal = ny ? 1 : 0; t = maal; if (!maal) opphav = null; },
  };
}
