// Unit tests for the turned dial's time and geometry (src/notteklokka-tid.js). Run: node --test tools/notteklokka.test.mjs
// Also run under a foreign device zone: TZ=Asia/Tokyo node --test tools/notteklokka.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { vinkelNatt, timeFraVinkel, levendeKlokke } from "../src/notteklokka-tid.js";
import { duotone, lagLys, styrke } from "../src/notteklokka-lys.js";
import { SONER, soneVed, etikett, NOTT_SRC } from "../src/notteklokka-soner.js";
import { lysVed } from "../src/dagklokka.js";
import { ryggY, solVed, maaneVed, glitterVed } from "../src/notteklokka-himmel.js";
const HORISONT = JSON.parse(readFileSync(new URL("../src/notteklokka-horisont.json", import.meta.url), "utf8"));

test("vinkelNatt: midnight top, clockwise", () => {
  assert.equal(vinkelNatt(0), 0); assert.equal(vinkelNatt(6), 90); assert.equal(vinkelNatt(12), 180); assert.equal(vinkelNatt(18), 270);
  assert.ok(Math.abs(vinkelNatt(23 + 45 / 60) - 356.25) < 1e-9);
});
test("timeFraVinkel: nearest dot, wrapping", () => {
  assert.equal(timeFraVinkel(0), 0); assert.equal(timeFraVinkel(97), 6); assert.equal(timeFraVinkel(353), 0); assert.equal(timeFraVinkel(-15), 23);
});
const naer = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, m + ": " + a + " vs " + b);
test("solVed: up in the east at 06, half up exactly at its edge hour, highest at 12, gone at night", () => {
  let s = solVed(6); naer(s.x, 0.9, "x at 6"); naer(s.y, ryggY(0.9), "y at 6"); naer(s.h, 0, "h at 6");
  s = solVed(12); naer(s.x, 0.5, "x at 12"); naer(s.y, ryggY(0.5) - 0.2, "y at 12"); naer(s.h, 1, "h at 12");
  s = solVed(18); naer(s.x, 0.1, "x at 18");
  assert.ok(solVed(5) && solVed(19), "the edge hours 5 and 19 are in");
  assert.equal(solVed(0), null); assert.equal(solVed(4.9), null); assert.equal(solVed(19.1), null);
});
test("maaneVed: rises at 18 in the east, top at midnight, sets at 06 in the west, gone at noon", () => {
  let m = maaneVed(18); naer(m.x, 0.86, "x at 18"); naer(m.y, ryggY(0.86), "y at 18");
  m = maaneVed(0); naer(m.x, 0.5, "x at 0"); naer(m.y, ryggY(0.5) - 0.31, "y at 0");
  m = maaneVed(6); naer(m.x, 0.14, "x at 6");
  assert.ok(maaneVed(17) && maaneVed(7), "17 and 07 are in");
  assert.equal(maaneVed(12), null); assert.equal(maaneVed(16.9), null); assert.equal(maaneVed(7.1), null);
});
test("glitterVed follows the sun's x and is absent at night", () => {
  const g = glitterVed(9), s = solVed(9);
  naer(g.x, s.x, "x"); naer(g.y, 0.68, "y"); naer(g.alfa, Math.min(1, 2.5 * s.h), "alfa");
  naer(glitterVed(12).alfa, 1, "full at noon");
  assert.equal(glitterVed(6), null, "h is 0 at 06");
  assert.equal(glitterVed(0), null); assert.equal(glitterVed(22), null);
});
test("the treeline: 25 points, x from 0 to 1, y between 0.40 and 0.48", () => {
  assert.equal(HORISONT.length, 25);
  assert.equal(HORISONT[0][0], 0); assert.equal(HORISONT[24][0], 1);
  for (const [x, y] of HORISONT) assert.ok(y >= 0.4 && y <= 0.48, "y " + y);
  naer(ryggY(0), HORISONT[0][1], "ryggY at 0"); naer(ryggY(1), HORISONT[24][1], "ryggY at 1");
  naer(ryggY((HORISONT[3][0] + HORISONT[4][0]) / 2), (HORISONT[3][1] + HORISONT[4][1]) / 2, "linear between points");
});
test("levendeKlokke: flag, URL, default on (gate: the living clock is the default; NAN_KLOKKE_LEVENDE=false shows the static one)", () => {
  const L = (s) => ({ hostname: "nottanrop-staging.webflow.io", protocol: "https:", search: s });
  assert.equal(levendeKlokke(L(""), {}), true);
  assert.equal(levendeKlokke(L(""), { NAN_KLOKKE_LEVENDE: false }), false);
  assert.equal(levendeKlokke(L("?klokke=levende"), {}), true);
  assert.equal(levendeKlokke(L(""), { NAN_KLOKKE_LEVENDE: true }), true);
  assert.equal(levendeKlokke(L("?klokke=levende"), { NAN_KLOKKE_LEVENDE: false }), false);
});

test("art: the window in the code is the window in the case", () => {
  const KASSE = "assets/produktunivers/klokke/nan-ill-notteklokka-kasse-960.webp";
  const maalt = JSON.parse(execFileSync("python3", ["-I", "tools/notteklokka-kunst.py", "maal", KASSE], { encoding: "utf8" }));
  const lagret = JSON.parse(readFileSync("src/notteklokka-vindu.json", "utf8"));
  for (const k of ["x", "y", "r"]) assert.ok(Math.abs(maalt[k] - lagret[k]) <= 0.0005, `${k}: measured ${maalt[k]} vs stored ${lagret[k]}`);
  assert.ok(Math.abs(maalt.x - 0.4839) <= 0.0005, `x ${maalt.x} should be 0.4839`); // the approved case, measured by maal (ruling R2: the measured JSON replaces the old pin)
});

test("duotone: black -> ink, white -> cream, mid grey between, alpha kept", () => {
  const src = { data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 128, 128, 128, 128, 77]), width: 3, height: 1 };
  const ut = duotone(src);
  assert.equal(ut.width, 3); assert.equal(ut.height, 1);
  // ink #1b1108 = 27,17,8; cream #fbf7f3 = 251,247,243; grey 128 -> L = 128/255
  assert.deepEqual(Array.from(ut.data), [27, 17, 8, 255, 251, 247, 243, 128, 139, 132, 126, 77]);
  assert.deepEqual(Array.from(src.data.slice(0, 4)), [0, 0, 0, 255], "the source is left alone");
});

// A stand-in for canvas 2D in node: every method is logged, drawImage throws on a broken picture like a browser does,
// getImageData throws when the picture is tainted.
function falskLerret(miljo, clientWidth = 0) {
  const logg = [];
  const c = { width: 300, height: 150, clientWidth, logg };
  const mal = { canvas: c };
  const ctx = new Proxy(mal, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === "getImageData") return (x, y, w, h) => {
        if (miljo.tainted) throw new Error("SecurityError");
        return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h };
      };
      if (k === "createConicGradient" || k === "createRadialGradient") return () => ({ addColorStop() {} });
      if (k === "drawImage") return (img, ...rest) => {
        if ("naturalWidth" in img && !img.naturalWidth) throw new Error("InvalidStateError");
        logg.push(["drawImage", img, ...rest]);
      };
      return (...args) => logg.push([k, ...args]);
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  c.getContext = () => ctx;
  return c;
}
function medDokument(miljo, fn) {
  const for_ = globalThis.document;
  globalThis.document = { createElement: () => falskLerret(miljo) };
  try { return fn(); } finally { if (for_ === undefined) delete globalThis.document; else globalThis.document = for_; }
}
const bilde = (w) => ({ naturalWidth: w, naturalHeight: w, width: 480, height: 480, complete: true });

test("lagLys: no 2D context (null or throwing) gives ok false and nothing throws", () => {
  medDokument({}, () => {
    for (const getContext of [() => null, () => { throw new Error("no canvas"); }]) {
      const l = lagLys({ clientWidth: 100, getContext }, bilde(960), {}, { reduce: false });
      assert.equal(l.ok, false); assert.equal(l.klar, false);
      assert.doesNotThrow(() => l.storrelse()); assert.equal(l.tegn(10, 1, 0), false);
    }
  });
  // no document at all (no offscreen canvases)
  const l = lagLys(falskLerret({}, 100), bilde(960), {}, { reduce: false });
  assert.equal(l.ok, false); assert.equal(l.tegn(10, 1, 0), false);
});

test("lagLys: a broken face (naturalWidth 0, width 480) is not ready, no throw; a face that loads later is", () => {
  medDokument({}, () => {
    const face = bilde(0);
    const l = lagLys(falskLerret({}, 100), face, {}, { reduce: false });
    assert.equal(l.ok, true); assert.equal(l.klar, false);
    assert.equal(l.tegn(10, 1, 0), false);
    face.naturalWidth = face.naturalHeight = 960; // it loads
    assert.equal(l.klar, false, "not ready until storrelse() runs again");
    l.storrelse();
    assert.equal(l.klar, true); assert.equal(l.ok, true);
  });
});

test("lagLys: a tainted face gives ok false, klar false, tegn false", () => {
  medDokument({ tainted: true }, () => {
    const l = lagLys(falskLerret({}, 100), bilde(960), {}, { reduce: false });
    assert.equal(l.ok, false); assert.equal(l.klar, false); assert.equal(l.tegn(10, 1, 0), false);
  });
});

test("lagLys: a broken sprite draws its placeholder and never throws", () => {
  medDokument({}, () => {
    const maane = bilde(0), canvas = falskLerret({}, 100);
    const l = lagLys(canvas, bilde(960), { maane }, { reduce: false });
    assert.doesNotThrow(() => l.tegn(0, 0, 0));
    assert.ok(!canvas.logg.some((x) => x[0] === "drawImage" && x[1] === maane), "the broken sprite is not drawn");
    const moon = canvas.logg.filter((x) => x[0] === "arc" && Math.abs(x[3] - 0.1 * 50) < 1e-9);
    assert.equal(moon.length, 1, "the moon placeholder disc is drawn");
  });
});

test("tegn: a 0.25 degree tick is not a move; a 5 degree step is", () => {
  medDokument({}, () => {
    const l = lagLys(falskLerret({}, 100), bilde(960), {}, { reduce: false });
    assert.equal(l.tegn(100, 6.6, 0), false);
    assert.equal(l.tegn(100.25, 6.68, 60000), false, "minute tick");
    assert.equal(l.tegn(105.25, 7, 60016), true, "a real move");
    const m = lagLys(falskLerret({}, 100), bilde(960), {}, { reduce: false });
    m.tegn(359.9, 23.99, 0);
    assert.equal(m.tegn(0.1, 0.01, 60000), false, "359.9 to 0.1 is a 0.2 degree step through midnight");
  });
});

// The line under the living clock (src/klokke-tekst.js): two voices, and never a link to the page it is on.
import { klokkeLinje } from "../src/klokke-tekst.js";
import { nesteLys } from "../src/dagklokka.js";
import { TIMER } from "../src/timer.js";
test("klokkeLinje: now and peek voices, never this page", () => {
  const naa = klokkeLinje(23.75, "23:45", "mandelykke", "naa");
  assert.equal(naa.tid, "Klokka er 23:45 ved Oslofjorden.");
  assert.equal(naa.tekst, "Natt, de små timer. Du trenger ikke noe, du har bare lyst: ");
  assert.deepEqual(naa.lenke, { navn: "Cashewdrøm", slug: "cashewdrom" });
  const titt = klokkeLinje(6, "06:00", "mandelykke", "titt");
  assert.equal(titt.tid, "Klokka 06 ved Oslofjorden.");
  assert.equal(titt.lenke.slug, "cashewdrom-med-matcha"); // 06: morgentåke (5.5) is nearer than morgen (8.5)
  // the own jar's light (skumring, 19.5): named without a link, the link points on to the next light's jar
  for (const modus of ["naa", "titt"]) {
    const egen = klokkeLinje(19.5, "19:30", "mandelykke", modus);
    assert.equal(egen.lenke.slug, nesteLys("mandelykke").slug);
    assert.match(egen.tekst, /Mandelykkes time/);
  }
  // off a product page there is no own jar: the light's own jar is the link
  assert.equal(klokkeLinje(19.5, "19:30", null, "naa").lenke.slug, "mandelykke");
  assert.equal(klokkeLinje(19.5, "19:30", null, "naa").tekst, "Skumring. Om natten går mandlene på stein i elleve timer, i en gammel iskiosk ved fjorden: ");
  // every hour, every jar, both voices: the link never names the page it is on
  for (const egenSlug of TIMER.map((l) => l.slug).concat([null])) {
    for (let h = 0; h < 24; h++) for (const modus of ["naa", "titt"]) {
      const hh = String(h).padStart(2, "0") + ":00", ln = klokkeLinje(h, hh, egenSlug, modus);
      assert.ok(ln.lenke && ln.lenke.slug !== egenSlug, `${egenSlug} ${hh} ${modus}`);
      assert.equal(ln.tid, modus === "naa" ? "Klokka er " + hh + " ved Oslofjorden." : "Klokka " + hh.slice(0, 2) + " ved Oslofjorden.");
    }
  }
});

// Lego's approved words (6 Dec), docs/produktunivers/notteklokka-tekst.md §1: verbatim, never reworded.
test("nøtteklokka: the approved words", () => {
  const n = klokkeLinje(23.75, "23:45", "mandelykke", "naa");
  assert.equal(n.tekst, "Natt, de små timer. Du trenger ikke noe, du har bare lyst: ");
  assert.equal(n.lenke.navn, "Cashewdrøm");
  const ord = {
    "cashewdrom": [0, "Natt, de små timer. Du trenger ikke noe, du har bare lyst: "],
    "cashewdrom-med-matcha": [5.5, "Morgentåke. Fjorden er ikke våken ennå, og det er ikke du heller: "],
    "sunntella": [8.5, "Morgen. Vafler før turen, og glasset er vårt eget: "],
    "cashewdrom-med-jordbaer": [12, "Midt på dagen. Sola står høyest, fjorden blinker, og skjeen er allerede i glasset: "],
    "pistasjel": [16, "Gyllen time. Ta glasset bort til vinduet og se på fargen: "],
    "mandelykke": [19.5, "Skumring. Om natten går mandlene på stein i elleve timer, i en gammel iskiosk ved fjorden: "],
  };
  for (const [slug, [t, tekst]] of Object.entries(ord)) {
    const l = klokkeLinje(t, "00:00", null, "naa");
    assert.equal(l.lenke.slug, slug, "t=" + t);
    assert.equal(l.tekst, tekst, slug);
  }
  // this page's own light: the light's name capitalised, the jar's genitive, then on to the next light
  const egen = klokkeLinje(20.2, "20:12", "mandelykke", "naa");
  assert.equal(egen.tid, "Klokka er 20:12 ved Oslofjorden.");
  assert.equal(egen.tekst + egen.lenke.navn + ".", "Skumring, Mandelykkes time. Neste: natt, Cashewdrøm.");
});

test("soner: six, clockwise from midnight, edges from the dial midpoints", () => {
  assert.deepEqual(SONER.map((s) => [s.slug, s.fra, s.til]), [["cashewdrom", 22.5, 3.5], ["cashewdrom-med-matcha", 3.5, 7], ["sunntella", 7, 10.5],
    ["cashewdrom-med-jordbaer", 10.5, 14.5], ["pistasjel", 14.5, 18], ["mandelykke", 18, 22.5]]);
});
test("soner agree with lysVed at every quarter hour and at the edges", () => {
  for (let t = 0; t < 24; t += 0.25) assert.equal(soneVed(t).slug, lysVed(t).slug, "t=" + t);
  assert.equal(soneVed(18).slug, "pistasjel"); assert.equal(soneVed(7).slug, "cashewdrom-med-matcha");
});
test("etikett: Norwegian zone hours", () => {
  const e = (s) => etikett(SONER.find((z) => z.slug === s));
  assert.equal(e("mandelykke"), "skumring · 18–22.30"); assert.equal(e("cashewdrom"), "natt · 22.30–03.30"); assert.equal(e("sunntella"), "morgen · 07–10.30");
});
test("every zone has a brand accent and a nut sprite on disk", () => {
  for (const s of SONER) { assert.match(s.aksent, /^#[0-9A-F]{6}$/); assert.ok(existsSync(NOTT_SRC(s.nott)), s.nott); }
});

// ---- the track (src/notteklokka-bane.js) ----
import { bane, ved, rull } from "../src/notteklokka-bane.js";
const VINDU = JSON.parse(readFileSync(new URL("../src/notteklokka-vindu.json", import.meta.url), "utf8"));
{
  const S = 520, g = 10, k0 = 0.075 * S;
  // distance from a point to the rounded case box (corner radius 0.075*S)
  const avstand = (p) => {
    const dx = Math.max(k0 - p.x, p.x - (S - k0), 0), dy = Math.max(k0 - p.y, p.y - (S - k0), 0);
    return Math.hypot(dx, dy) - k0;
  };
  test("bane: every point at least g outside the case box, and the arc length grows", () => {
    const b = bane(S, g, VINDU);
    assert.equal(b.length, 4 * 200 + 4 * 60);
    for (const p of b) assert.ok(avstand(p) >= g - 1e-6, "point " + p.x + "," + p.y + " is " + avstand(p));
    assert.equal(b[0].s, 0);
    for (let i = 1; i < b.length; i++) assert.ok(b[i].s > b[i - 1].s, "s grows at " + i);
    assert.ok(Math.abs(b[0].x - (-g + 0.075 * S + g)) < 1e-9 && Math.abs(b[0].y + g) < 1e-9, "starts at the top-left straight");
  });
  test("ved(…, 0) is on the top edge above the window centre; ved(…, 90) on the right edge", () => {
    const b = bane(S, g, VINDU);
    const up = ved(b, 0), right = ved(b, 90);
    assert.ok(Math.abs(up.y + g) < 1e-9, "top edge y");
    assert.ok(Math.abs(up.x - VINDU.x * S) < 3, "above the window centre: " + up.x);
    assert.ok(Math.abs(right.x - (S + g)) < 1e-9, "right edge x");
    assert.ok(Math.abs(right.y - VINDU.y * S) < 3, "level with the window centre: " + right.y);
    assert.ok(Math.abs(ved(b, 360).y - up.y) < 1e-9 && Math.abs(ved(b, -360).x - up.x) < 1e-9, "wraps at 360");
  });
  test("rull: one full turn per 2π·(size/2) of track", () => {
    const naerT = (a, c) => assert.ok(Math.abs(a - c) < 1e-9, a + " vs " + c);
    naerT(rull({ s: 0 }, 40), 0);
    naerT(rull({ s: Math.PI * 40 }, 40), 2 * Math.PI);
    naerT(rull({ s: 100 }, 40), 5);
  });
}

test("the light is wide (Lego, 15 Dec: 16/48): full colour 16° each side of the hand, gone by 48°", () => {
  assert.equal(styrke(0), 1);
  assert.equal(styrke(16), 1);
  assert.ok(styrke(17) < 1 && styrke(17) > 0.99);
  assert.ok(styrke(32) > 0.4 && styrke(32) < 0.6);
  assert.ok(styrke(47) > 0 && styrke(47) < 0.02);
  assert.equal(styrke(48), 0);
});

test("the note card's time stamp reads at 4.5:1 or better in every zone, and stays the accent where it already does", async () => {
  const { stempel, kontrast } = await import("../src/notteklokka-farge.js");
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  for (const a of ["#FF7A2A", "#E23C2E", "#7FA233", "#E2506E", "#B8BE6E", "#98B8AF"]) assert.ok(kontrast(rgb(stempel(a)), [251, 247, 243]) >= 4.5, a + " → " + stempel(a));
  assert.equal(stempel("#5A3A1C").toLowerCase(), "#5a3a1c");
});
