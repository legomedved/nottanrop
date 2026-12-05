// Unit tests for the turned dial's time and geometry (src/notteklokka-tid.js). Run: node --test tools/notteklokka.test.mjs
// Also run under a foreign device zone: TZ=Asia/Tokyo node --test tools/notteklokka.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { vinkelNatt, timeFraVinkel, himmellegeme, levendeKlokke } from "../src/notteklokka-tid.js";
import { duotone } from "../src/notteklokka-lys.js";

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

test("art: the window in the code is the window in the case", () => {
  const KASSE = "assets/produktunivers/klokke/nan-ill-dagklokka-kasse-960.webp";
  const maalt = JSON.parse(execFileSync("python3", ["-I", "tools/notteklokka-kunst.py", "maal", KASSE], { encoding: "utf8" }));
  const lagret = JSON.parse(readFileSync("src/notteklokka-vindu.json", "utf8"));
  for (const k of ["x", "y", "r"]) assert.ok(Math.abs(maalt[k] - lagret[k]) <= 0.0005, `${k}: measured ${maalt[k]} vs stored ${lagret[k]}`);
  assert.ok(Math.abs(maalt.x - 0.4839) <= 0.0005, `x ${maalt.x} should be 0.4839`); // today's case, measured by maal on 5 Dec; the hole, rim band and pale ring are concentric
});

test("duotone: black -> ink, white -> cream, mid grey between, alpha kept", () => {
  const src = { data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 128, 128, 128, 128, 77]), width: 3, height: 1 };
  const ut = duotone(src);
  assert.equal(ut.width, 3); assert.equal(ut.height, 1);
  // ink #1b1108 = 27,17,8; cream #fbf7f3 = 251,247,243; grey 128 -> L = 128/255
  assert.deepEqual(Array.from(ut.data), [27, 17, 8, 255, 251, 247, 243, 128, 139, 132, 126, 77]);
  assert.deepEqual(Array.from(src.data.slice(0, 4)), [0, 0, 0, 255], "the source is left alone");
});
