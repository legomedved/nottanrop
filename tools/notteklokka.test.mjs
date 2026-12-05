// Unit tests for the turned dial's time and geometry (src/notteklokka-tid.js). Run: node --test tools/notteklokka.test.mjs
// Also run under a foreign device zone: TZ=Asia/Tokyo node --test tools/notteklokka.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { vinkelNatt, timeFraVinkel, himmellegeme, levendeKlokke } from "../src/notteklokka-tid.js";

test("vinkelNatt: midnight top, clockwise", () => {
  assert.equal(vinkelNatt(0), 0); assert.equal(vinkelNatt(6), 90); assert.equal(vinkelNatt(12), 180); assert.equal(vinkelNatt(18), 270);
  assert.ok(Math.abs(vinkelNatt(23 + 45 / 60) - 356.25) < 1e-9);
});
test("timeFraVinkel: nearest dot, wrapping", () => {
  assert.equal(timeFraVinkel(0), 0); assert.equal(timeFraVinkel(97), 6); assert.equal(timeFraVinkel(353), 0); assert.equal(timeFraVinkel(-15), 23);
});
test("himmellegeme: moon by night, glitter by day, sun at the crossings", () => {
  assert.deepEqual(himmellegeme(0), { maane: 1, glitter: 0, sol: 0 });
  assert.deepEqual(himmellegeme(12), { maane: 0, glitter: 1, sol: 0 });
  assert.deepEqual(himmellegeme(6), { maane: 0.5, glitter: 0.5, sol: 1 });
  assert.deepEqual(himmellegeme(5.5), { maane: 0.75, glitter: 0.25, sol: 0.5 });
  assert.deepEqual(himmellegeme(18.5), { maane: 0.75, glitter: 0.25, sol: 0.5 });
  assert.deepEqual(himmellegeme(17.5), { maane: 0.25, glitter: 0.75, sol: 0.5 });
});
test("levendeKlokke: flag, URL, default off", () => {
  const L = (s) => ({ hostname: "nottanrop-staging.webflow.io", protocol: "https:", search: s });
  assert.equal(levendeKlokke(L(""), {}), false);
  assert.equal(levendeKlokke(L("?klokke=levende"), {}), true);
  assert.equal(levendeKlokke(L(""), { NAN_KLOKKE_LEVENDE: true }), true);
  assert.equal(levendeKlokke(L("?klokke=levende"), { NAN_KLOKKE_LEVENDE: false }), false);
});
