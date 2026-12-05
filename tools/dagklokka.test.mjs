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
