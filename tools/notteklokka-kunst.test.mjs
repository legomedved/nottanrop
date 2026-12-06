// Tests for the new Nøtteklokka art (turned face, moon, glitter, sun, retouched case). Run: node --test tools/notteklokka-kunst.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";

const MAPPE = "assets/produktunivers/klokke/";
const F = (n) => `${MAPPE}nan-ill-notteklokka-${n}.webp`;
const kb = (sti) => statSync(sti).size / 1024;

// Luminance statistics of a WebP, decoded with PIL (python3 -I, nothing read from the cwd).
const PY = `
import sys, json
from PIL import Image
import numpy as np
im = Image.open(sys.argv[1]).convert("RGBA")
a = np.asarray(im).astype(float) / 255
L = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
H = L.shape[0]; n = int(H * 0.2)
print(json.dumps({"w": im.width, "h": im.height,
  "lysTopp": float((L[:H // 2] > 0.92).mean()),
  "snittOver": float(L[:n].mean()), "snittUnder": float(L[H - n:].mean()),
  "alfaMin": float(a[..., 3].min())}))
`;
const les = (sti) => JSON.parse(execFileSync("python3", ["-I", "-c", PY, sti], { encoding: "utf8" }));

test("art (alive): budgets", () => {
  assert.ok(kb(F("skive-960")) <= 150, `face ${kb(F("skive-960"))} KB`);
  assert.ok(kb(F("kasse-960")) <= 120, `case ${kb(F("kasse-960"))} KB`);
  const lys = kb(F("maane-160")) + kb(F("glitter-320")) + kb(F("sol-160"));
  assert.ok(lys <= 40, `moon+glitter+sun ${lys} KB`);
  for (const n of ["skive-960", "kasse-960"]) { const s = les(F(n)); assert.equal(s.w, 960); assert.equal(s.h, 960); }
  assert.ok(les(F("kasse-960")).alfaMin === 0, "the case has transparency");
});

test("art (alive): the face has no painted sun, moon or numerals", () => {
  const s = les(F("skive-960"));
  assert.ok(s.lysTopp <= 0.002, `${(s.lysTopp * 100).toFixed(3)} % of the top half is brighter than L 0.92`);
});

test("art (alive): night above, day below", () => {
  const s = les(F("skive-960"));
  assert.ok(s.snittOver < 0.6 * s.snittUnder, `top ${s.snittOver.toFixed(3)} vs bottom ${s.snittUnder.toFixed(3)}`);
});

test("art (alive): the window in the new case is found, centred, r about 0.31", () => {
  const m = JSON.parse(execFileSync("python3", ["-I", "tools/notteklokka-kunst.py", "maal", F("kasse-960")], { encoding: "utf8" }));
  assert.ok(Math.abs(m.x - 0.5) <= 0.03 && Math.abs(m.y - 0.5) <= 0.03, `centre ${m.x},${m.y}`);
  assert.ok(Math.abs(m.r - 0.31) <= 0.02, `r ${m.r}`);
});
