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
test("the room has time to stand whole before scroll brings the wall down", () => { for (const l of Object.values(LENGDE)) assert.ok((SLAG.aapne - SLAG.prikk[1]) * (l - 100) >= 29); });
test("and after that there is scroll left to see it fall and read the card", () => { for (const l of Object.values(LENGDE)) assert.ok((1 - SLAG.aapne) * (l - 100) >= 75, "vh left: " + (1 - SLAG.aapne) * (l - 100)); });

test("scrolling back, the wall is built while the room can still be seen", () => { assert.ok(SLAG.bygg < SLAG.prikk[1] && scene(SLAG.bygg).prikk > .9); });

// --- the wall's will
const ROM = (SLAG.prikk[1] + SLAG.aapne) / 2; // the room stands whole
const til = (v, p, sek = 0) => { v.rull(p); if (sek) v.steg(sek); return v; };
test("a knock opens the wall in about two seconds", () => { const v = til(lagVegg(), ROM); v.bank({ x: 1, y: 1 }); v.steg(1); assert.ok(v.t > .3 && v.t < .7, "t " + v.t); v.steg(1.2); assert.equal(v.t, 1); });
test("knocking again does not restart it or move the crack", () => { const v = til(lagVegg(), ROM); v.bank({ x: 1, y: 1 }); v.steg(1); const t = v.t; v.bank({ x: 9, y: 9 }); assert.equal(v.t, t); assert.deepEqual(v.opphav, { x: 1, y: 1 }); });
test("scroll alone opens it at the set point and not before", () => { const v = til(lagVegg(), SLAG.aapne - .01, 5); assert.equal(v.t, 0); til(v, SLAG.aapne, 5); assert.equal(v.t, 1); assert.equal(v.opphav, null); });
test("scrolling back to the dive builds it again, faster", () => { const v = til(lagVegg(), .9, 5); til(v, SLAG.bygg + .02, 5); assert.equal(v.t, 1); til(v, SLAG.bygg - .01, .9); assert.equal(v.t, 0); });
test("after it is built again a new knock makes a new crack", () => { const v = til(lagVegg(), ROM); v.bank({ x: 1, y: 1 }); v.steg(5); til(v, .3, 5); til(v, ROM); v.bank({ x: 5, y: 5 }); v.steg(.1); assert.deepEqual(v.opphav, { x: 5, y: 5 }); assert.ok(v.t > 0); });
test("straks() sets the state without playing it", () => { const v = lagVegg(); v.straks(1); assert.equal(v.t, 1); v.steg(1); assert.equal(v.t, 1); });
test("it knows whether scroll or a knock opened it", () => { const a = til(lagVegg(), 1, .1), b = til(lagVegg(), ROM); b.bank(null); b.steg(.1); assert.equal(a.rullet, true); assert.equal(b.rullet, false); til(b, 1, .1); assert.equal(b.rullet, false, "a knock stays a knock"); });
test("a reader who keeps scrolling has the wall open before the scene lets go", () => { const v = lagVegg(); let p = SLAG.aapne - .02; while (p < 1) { p += (1 / 60) / ((LENGDE.bred - 100) / 100); til(v, Math.min(1, p), 1 / 60); } assert.ok(v.t > .72, "t " + v.t); });
test("but it is never yanked down: at least three quarters of a second, however fast the scroll", () => { const v = til(lagVegg(), 1); let n = 0; while (v.t < 1) { v.steg(1 / 60); n++; } assert.ok(n / 60 >= .75, n / 60 + " s"); });
test("no knock while the room is not there yet", () => { const v = til(lagVegg(), .4); v.bank({ x: 1, y: 1 }); v.steg(5); assert.equal(v.t, 0); });

// --- the wall in pieces
import { del, stilling, tegn, SKJELV } from "../src/utavglasset/vegg.js";
const V = { w: 2400, h: 900, flis: 100, planker: [[0, 700, 2400, 100], [0, 800, 2400, 100]], hyller: [[300, 200, 700, 200]] }, O = { x: 1700, y: 350 };
// a wall where nothing lines up with the tiles, as a drawn one
const SKEIV = { w: 1080, h: 733, flis: 92, planker: [[0, 640, 1080, 93]], hyller: [[130, 155, 410, 61]] };
const hel = { x: 0, y: 0, r: 0, s: 1, f: 0, borte: false }, flyttet = (b, t, o = O, v = V) => { const s = stilling(b, t, o, v); return s.y > 0 || s.r !== 0; };
const median = (a) => a.sort((x, y) => x - y)[a.length >> 1], forst = (b) => { for (let t = 0; t <= 1; t += .005) if (flyttet(b, t)) return t; return 9; };
for (const [navn, v] of [["even", V], ["uneven", SKEIV]]) test(`the pieces cover the ${navn} wall exactly once`, () => {
  const B = del(v).filter((b) => b.slag !== "hylle"); assert.ok(Math.abs(B.reduce((s, b) => s + b.w * b.h, 0) - v.w * v.h) < 1e-6);
  for (const b of del(v)) assert.ok(b.w > 0 && b.h > 0 && b.x >= 0 && b.y >= 0 && b.x + b.w <= v.w + 1e-9 && b.y + b.h <= v.h + 1e-9);
  B.forEach((a, i) => B.slice(i + 1).forEach((b) => assert.ok(a.x + a.w <= b.x + 1e-9 || b.x + b.w <= a.x + 1e-9 || a.y + a.h <= b.y + 1e-9 || b.y + b.h <= a.y + 1e-9, a.id + " and " + b.id)));
});
test("whole at 0, every piece gone at 1", () => { for (const v of [V, SKEIV]) for (const b of del(v)) { assert.deepEqual(stilling(b, 0, O, v), hel); assert.ok(stilling(b, 1, O, v).borte, b.id); } });
test("it starts where you knocked", () => {
  const B = del(V).filter((b) => b.slag === "flis"), d = (b) => Math.hypot(b.x + b.w / 2 - O.x, b.y + b.h / 2 - O.y), n = B.reduce((a, b) => (d(b) < d(a) ? b : a)), f = B.reduce((a, b) => (d(b) > d(a) ? b : a));
  assert.ok(flyttet(n, .08)); assert.ok(!flyttet(f, .08));
});
test("tiles first, then planks, then the shelf", () => { const m = (k) => median(del(V).filter((b) => b.slag === k).map(forst)); assert.ok(m("flis") < m("planke")); assert.ok(m("planke") < m("hylle")); });
test("down, never up", () => { for (const b of del(V)) { let y = 0; for (let t = 0; t <= 1; t += .01) { const s = stilling(b, t, O, V); assert.ok(s.y >= y, b.id); y = s.y; } } });
test("nobody knocked: it starts at the trembling tile", () => { for (const b of del(V).slice(0, 40)) assert.deepEqual(stilling(b, .5, null, V), stilling(b, .5, SKJELV(V), V)); });
test("the drawing may say which tile trembles", () => assert.deepEqual(SKJELV({ ...V, skjelv: { x: 5, y: 6 } }), { x: 5, y: 6 }));
test("a shelf hangs in front of the tiles, one piece each", () => { const v = { ...V, hyller: [[300, 200, 700, 200], [1500, 100, 300, 250]] }, B = del(v), h = B.filter((b) => b.slag === "hylle"); assert.deepEqual(h.map((b) => [b.x, b.y, b.w, b.h]), v.hyller); assert.deepEqual(B.slice(-2), h, "drawn last"); assert.ok(B.some((b) => b.slag === "flis" && b.x === 500 && b.y === 300)); });
test("the drawing: wall and shelf whole at 0; tiles gone but the shelf still hanging at .6; nothing left at 1", () => {
  const brukt = (t) => { const sett = [], c = new Proxy({}, { get: (_, k) => (k === "drawImage" ? (b, ...a) => sett.push([b.navn, a.length]) : () => {}), set: () => true }); tegn(c, { navn: "vegg", width: 2400, height: 900 }, del(V), t, O, V, [{ navn: "hylle", width: 700, height: 200 }]); return sett; };
  assert.deepEqual(brukt(0), [["vegg", 4], ["hylle", 4]]);
  assert.deepEqual(brukt(.55).at(-1), ["hylle", 4], "still hanging where it was");
  assert.deepEqual(brukt(1), []);
});

// --- the small things that live
import { strom, haar, skjelv, flater } from "../src/utavglasset/liv.js";
import { KUNST } from "../src/utavglasset/kunst.js";
for (const [navn, K] of Object.entries(KUNST)) {
  const L = K.liv.strom;
  test(`${navn}: the stream loops without a seam every three seconds`, () => { const a = strom(0, L), b = strom(3, L); assert.ok(a.length > 12); assert.equal(a.length, b.length); a.forEach((g, i) => { for (const k of ["x", "y", "r"]) assert.ok(Math.abs(g[k] - b[i][k]) < 1e-6, k + i); }); });
  test(`${navn}: every grain is between the scoop and the bowl, and falls`, () => { for (let s = 0; s < 3; s += .05) strom(s, L).forEach((g) => { assert.ok(g.y >= L.fra[1] - .01 && g.y <= L.til[1] + .01); assert.ok(g.x >= Math.min(L.fra[0], L.til[0]) - L.b && g.x <= Math.max(L.fra[0], L.til[0]) + L.b); }); const a = strom(1, L), b = strom(1.02, L); assert.ok(a.filter((g, i) => b[i].y > g.y).length > a.length * .9); });
}
test("the hair moves a little and comes back", () => { const v = []; for (let s = 0; s < 12; s += .1) v.push(haar(s)); assert.ok(Math.max(...v) - Math.min(...v) > .05); assert.ok(Math.max(...v.map(Math.abs)) < .25); });
test("the tile shivers for .4 s every 5 s, and only then", () => { assert.equal(skjelv(0), 0); assert.equal(skjelv(3), 0); assert.ok([4.65, 4.7, 4.75, 4.8].some((s) => skjelv(s) !== 0)); assert.equal(skjelv(5.05), 0); assert.ok([9.65, 9.7, 9.75, 9.8].some((s) => skjelv(s) !== 0)); });

// Lego, 1 Jan 2027: «it looks like it spins but it shouldnt»
test("only the pistachio and the strand of hair live in the room; the melanger stands still", () => { for (const K of Object.values(KUNST)) assert.deepEqual(flater(K).map((f) => f.navn), ["strom", "haar"]); });

// every picture stands in the scene with its own proportions: new art with old numbers fails here
import { readFileSync } from "node:fs";
const maal = (f) => { const b = readFileSync(new URL("../" + f, import.meta.url)), k = b.toString("latin1", 12, 16); return k === "VP8X" ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : k === "VP8L" ? [1 + (b.readUInt32LE(21) & 16383), 1 + ((b.readUInt32LE(21) >> 14) & 16383)] : [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; };
for (const [navn, K] of Object.entries(KUNST)) test(`${navn}: the numbers fit the pictures`, () => {
  const alle = [K.rom, K.lego, K.vegg, ...K.vegg.hyllesrc.map((src, i) => ({ src, w: K.vegg.hyller[i][2], h: K.vegg.hyller[i][3] }))];
  for (const { src, w, h } of alle) { const [a, b] = maal(src); assert.ok(Math.abs((a / b) / (w / h) - 1) < .02, `${src}: ${a} x ${b} is set as ${w} x ${h}`); }
});

// the final pictures: named and placed like the rest of the site's drawings, light enough for a phone, and the whole repository inside what jsDelivr serves (50 MB)
import { statSync } from "node:fs";
import { execFileSync } from "node:child_process";
const rot = new URL("..", import.meta.url), tynge = (f) => statSync(new URL(f, rot)).size;
const alleBilder = (K) => [K.verden, K.helt, K.skrike, K.vegg, K.rom, K.lego].map((r) => r.src).concat(K.vegg.hyllesrc);
for (const [navn, K] of Object.entries(KUNST)) test(`${navn}: the pictures are the final ones`, () => { for (const f of alleBilder(K)) { assert.match(f, /^assets\/ut-av-glasset\/nan-ill-[a-z-]+\.webp$/); assert.ok(tynge(f) > 1000, f); } });
test("the phone's pictures are under 500 kB together", () => { const sum = alleBilder(KUNST.mobil).reduce((a, f) => a + tynge(f), 0) / 1024; assert.ok(sum < 500, sum + " kB"); });
test("the repository is under jsDelivr's 50 MB", () => { const sum = execFileSync("git", ["ls-files", "-z"], { cwd: rot }).toString().split("\0").filter(Boolean).reduce((a, f) => { try { return a + tynge(encodeURI(f)); } catch { return a; } }, 0) / 1e6; assert.ok(sum < 50, sum.toFixed(2) + " MB"); });
