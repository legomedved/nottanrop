// Unit tests for «Ut av glasset» on /produkter (src/utavglasset/). Run: node --test tools/utavglasset.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { scene, lagVegg, SLAG, LENGDE } from "../src/utavglasset/tid.js";

// --- the timeline
test("the green covers everything before the dots open", () => { for (let p = 0; p <= 1; p += .001) { const s = scene(p); if (s.prikk > 0) assert.equal(s.dykk, 1, "p " + p); } });
test("every movement only goes forward, from 0 to 1", () => {
  let for_ = scene(0); for (const k in for_) assert.equal(for_[k], 0, k);
  for (let p = 0; p <= 1; p += .001) { const s = scene(p); for (const k in s) assert.ok(s[k] >= for_[k], k + " at " + p); for_ = s; }
  const s = scene(1); for (const k in s) assert.equal(s[k], 1, k);
});
test("the lid is off and out of the way before we dive", () => { for (let p = 0; p <= 1; p += .001) { const s = scene(p); if (s.dykk > 0) assert.ok(s.lokk > .97, "p " + p); } });
test("past the page's ends nothing breaks", () => { assert.deepEqual(scene(-3), scene(0)); assert.deepEqual(scene(9), scene(1)); });
test("the room has time to stand whole before scroll brings the wall down", () => assert.ok((SLAG.aapne - SLAG.prikk[1]) * (LENGDE.bred - 100) >= 40));

// --- the wall's will
const til = (v, p, sek = 0) => { v.rull(p); if (sek) v.steg(sek); return v; };
test("a knock opens the wall in about two seconds", () => { const v = til(lagVegg(), .75); v.bank({ x: 1, y: 1 }); v.steg(1); assert.ok(v.t > .3 && v.t < .7, "t " + v.t); v.steg(1.2); assert.equal(v.t, 1); });
test("knocking again does not restart it or move the crack", () => { const v = til(lagVegg(), .75); v.bank({ x: 1, y: 1 }); v.steg(1); const t = v.t; v.bank({ x: 9, y: 9 }); assert.equal(v.t, t); assert.deepEqual(v.opphav, { x: 1, y: 1 }); });
test("scroll alone opens it at the set point and not before", () => { const v = til(lagVegg(), SLAG.aapne - .01, 5); assert.equal(v.t, 0); til(v, SLAG.aapne, 5); assert.equal(v.t, 1); assert.equal(v.opphav, null); });
test("scrolling back to the dive builds it again, faster", () => { const v = til(lagVegg(), .9, 5); til(v, SLAG.bygg + .02, 5); assert.equal(v.t, 1); til(v, SLAG.bygg - .01, .9); assert.equal(v.t, 0); });
test("after it is built again a new knock makes a new crack", () => { const v = til(lagVegg(), .75); v.bank({ x: 1, y: 1 }); v.steg(5); til(v, .3, 5); til(v, .75); v.bank({ x: 5, y: 5 }); v.steg(.1); assert.deepEqual(v.opphav, { x: 5, y: 5 }); assert.ok(v.t > 0); });
test("straks() sets the state without playing it", () => { const v = lagVegg(); v.straks(1); assert.equal(v.t, 1); v.steg(1); assert.equal(v.t, 1); });
test("no knock while the room is not there yet", () => { const v = til(lagVegg(), .4); v.bank({ x: 1, y: 1 }); v.steg(5); assert.equal(v.t, 0); });
