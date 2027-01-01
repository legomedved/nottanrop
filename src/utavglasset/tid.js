/*
  «Ut av glasset», the clock. Scroll moves the jar and the dive; the wall has a will of its own: scroll or a knock only decides
  when it opens, the fall itself always plays in time (a wall scrubbed by scroll looks weightless).
  p: how far the reader is through the section, 0..1.
*/
export const LENGDE = { bred: 440, mobil: 400 }; // the section's height in vh: the scene stays on screen for this minus 100

// the one place to retune: [from, to] in p. The jar eases its own movements, so these run straight.
export const SLAG = {
  segl: [.02, .15], // the jar turns its back to us and the seal tears
  lokk: [.13, .33], // the lid comes off and lands
  tipp: [.29, .42], // we look into the mouth
  dykk: [.38, .54], // down into the green
  prikk: [.54, .64], // the green breaks into dots, the room is behind it
  aapne: .74, // here the scroll brings the wall down, if nobody has knocked; the rest is for seeing it and reading the card
  bygg: .635, // scrolling back above this builds it again, just before the dots close
};
const DELER = ["segl", "lokk", "tipp", "dykk", "prikk"];
const klem = (x) => Math.min(1, Math.max(0, x));

export const scene = (p) => Object.fromEntries(DELER.map((k) => { const [a, b] = SLAG[k]; return [k, p >= b ? 1 : klem((p - a) / (b - a))]; }));

// the wall: t 0 = whole, 1 = open. ned / opp: seconds to fall and to be built again. opphav: where it was knocked on, or null.
// rullet: scroll opened it, not a knock. A reader who scrolls on is never left behind: then it falls faster, at most `rask` times
export function lagVegg({ ned = 2.1, opp = .9, rask = 2.5 } = {}) {
  let t = 0, maal = 0, p = 0, opphav = null, rullet = false;
  const aapne = (o, r) => { if (maal) return; maal = 1; rullet = r; if (t === 0) opphav = o; };
  return {
    get t() { return t; }, get aapen() { return maal === 1; }, get opphav() { return opphav; }, get rullet() { return rullet; },
    get klar() { return !maal && p >= SLAG.prikk[1] - .02; }, // can be knocked on
    bank(o) { if (this.klar) aapne(o || null, false); },
    rull(ny) { p = ny; if (p >= SLAG.aapne) aapne(null, true); else if (p < SLAG.bygg) maal = 0; },
    steg(dt) { const etter = t < (p - SLAG.aapne) / (.97 - SLAG.aapne); t = klem(maal ? t + (dt / ned) * (etter ? rask : 1) : t - dt / opp); return t; },
    straks(ny) { maal = ny ? 1 : 0; t = maal; rullet = !!maal; if (!maal) opphav = null; },
  };
}
