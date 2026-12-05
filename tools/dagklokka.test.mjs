// Unit tests for the clock's time maths (src/dagklokka.js). Run: node --test tools/dagklokka.test.mjs
// Also run under a foreign device zone: TZ=Asia/Tokyo node --test tools/dagklokka.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { osloTid, vinkel, lysVed, nesteLys, genitiv, linje } from "../src/dagklokka.js";
import { TIMER } from "../src/timer.js";

test("osloTid: winter and summer offsets", () => {
  assert.equal(osloTid(new Date("2026-12-05T20:40:00Z")).hhmm, "21:40");
  assert.equal(osloTid(new Date("2026-06-21T10:30:00Z")).hhmm, "12:30");
  assert.equal(osloTid(new Date("2026-12-05T20:40:00Z")).t, 21 + 40 / 60);
});
test("osloTid: DST days", () => {
  assert.equal(osloTid(new Date("2026-03-29T00:59:00Z")).hhmm, "01:59");
  assert.equal(osloTid(new Date("2026-03-29T01:00:00Z")).hhmm, "03:00");
  assert.equal(osloTid(new Date("2026-10-25T00:30:00Z")).hhmm, "02:30");
  assert.equal(osloTid(new Date("2026-10-25T01:30:00Z")).hhmm, "02:30");
});
test("osloTid: midnight is 0, never 24", () => {
  const o = osloTid(new Date("2026-12-05T23:00:00Z"));
  assert.equal(o.hhmm, "00:00"); assert.equal(o.t, 0);
});
test("vinkel: midday top, clockwise, midnight bottom", () => {
  assert.equal(vinkel(12), 0); assert.equal(vinkel(18), 90); assert.equal(vinkel(0), 180); assert.equal(vinkel(6), 270);
  assert.ok(Math.abs(vinkel(21 + 40 / 60) - 145) < 1e-9);
});
test("lysVed: places, midnight wrap, ties", () => {
  assert.equal(lysVed(21 + 40 / 60).slug, "mandelykke");
  assert.equal(lysVed(23.9).slug, "cashewdrom"); assert.equal(lysVed(0.1).slug, "cashewdrom");
  assert.equal(lysVed(22.5).slug, "mandelykke"); // tie: the light being left
  assert.equal(lysVed(3.5).slug, "cashewdrom");
  for (const t of TIMER) assert.equal(lysVed(t.dial).slug, t.slug);
});
test("nesteLys: clockwise by dial, wrapping", () => {
  assert.equal(nesteLys("mandelykke").slug, "cashewdrom");
  assert.equal(nesteLys("cashewdrom").slug, "cashewdrom-med-matcha");
  assert.equal(nesteLys("sunntella").slug, "cashewdrom-med-jordbaer");
});
test("genitiv", () => {
  assert.equal(genitiv("Mandelykke"), "Mandelykkes");
  assert.equal(genitiv("Hans"), "Hans'");
});
test("linje: another jar's page", () => {
  const l = linje(new Date("2026-12-05T20:40:00Z"), "pistasjel");
  assert.equal(l.klokke, "Klokka er 21:40 ved Oslofjorden.");
  assert.equal(l.tekst + l.lenke.navn + ".", "Nå er det skumring: Mandelykke.");
  assert.equal(l.lenke.slug, "mandelykke");
});
test("linje: own light points on", () => {
  const l = linje(new Date("2026-12-05T20:40:00Z"), "mandelykke");
  assert.equal(l.tekst + l.lenke.navn + ".", "Nå er det skumring, Mandelykkes time. Neste: natt, Cashewdrøm.");
  assert.equal(l.lenke.slug, "cashewdrom");
});
test("TIMER: six lights, unique dials, neutral names", () => {
  assert.deepEqual(TIMER.map((t) => t.lys), ["morgen", "morgentåke", "midt på dagen", "gyllen time", "skumring", "natt"]);
  assert.deepEqual(TIMER.map((t) => t.dial), [8.5, 5.5, 12.5, 16.5, 19.5, 1.5]);
});

// ---- the art (Task 4): weight budgets and the case's see-through window ----
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { KLOKKE_VINDU, KLOKKE_KUNST } from "../src/dagklokka.js";
const ROT = new URL("../", import.meta.url).pathname;
const alfa = (fil, fx, fy) => Number(execFileSync("python3", ["-I", "-c",
  "import sys; from PIL import Image; im = Image.open(sys.argv[1]).convert('RGBA'); w, h = im.size; print(im.getpixel((min(w - 1, int(float(sys.argv[2]) * w)), min(h - 1, int(float(sys.argv[3]) * h))))[3])",
  fil, String(fx), String(fy)]).toString().trim());
test("art: the face is a 960 square, ≤ 150 KB", () => {
  const f = ROT + KLOKKE_KUNST.skive;
  assert.ok(fs.statSync(f).size <= 150 * 1024, fs.statSync(f).size);
  assert.equal(execFileSync("python3", ["-I", "-c", "import sys; from PIL import Image; print(Image.open(sys.argv[1]).size)", f]).toString().trim(), "(960, 960)");
});
test("art: the case is ≤ 120 KB, see-through in the window, solid on the rim", () => {
  const f = ROT + KLOKKE_KUNST.kasse, V = KLOKKE_VINDU;
  assert.ok(fs.statSync(f).size <= 120 * 1024, fs.statSync(f).size);
  assert.equal(alfa(f, V.x, V.y), 0);
  assert.equal(alfa(f, V.x + V.r * 0.9, V.y), 0);
  assert.equal(alfa(f, V.x + V.r + 0.04, V.y), 255);
  assert.equal(alfa(f, V.x, V.y - V.r - 0.04), 255);
});
