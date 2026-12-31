// Unit tests for the spine's printed figures (src/pynt.js). Run: node --test tools/pynt.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { timer } from "../src/pynt.js";

const fylte = (s) => (s.match(/stroke-width="2\.5" stroke-linejoin/g) || []).length;
const tomme = (s) => (s.match(/stroke-dasharray/g) || []).length;

test("Mandelykke's eleven night hours: a ring of twelve, eleven printed, a moon, 'om natten'", () => {
  const s = timer({ timer: 11 });
  assert.equal(fylte(s), 11); assert.equal(tomme(s), 1);
  assert.match(s, /PÅ STEIN · OM NATTEN/); assert.match(s, /a22 22/);
});

test("Sunntella's 24 hours: a ring of twenty-four, all printed, no moon, no 'om natten'", () => {
  const s = timer({ timer: 24, natt: false });
  assert.equal(fylte(s), 24); assert.equal(tomme(s), 0);
  assert.doesNotMatch(s, /OM NATTEN/); assert.doesNotMatch(s, /a22 22/); assert.match(s, />PÅ STEIN</);
});

test("Cashewdrøm's 14 hours: a day ring, fourteen printed, ten left open, in its own plate colour", () => {
  const s = timer({ timer: 14, natt: false, plate: "#98b8af" });
  assert.equal(fylte(s), 14); assert.equal(tomme(s), 10);
  assert.match(s, /#98b8af/);
});
