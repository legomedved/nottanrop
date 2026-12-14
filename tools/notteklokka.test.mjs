// Unit tests for the turned dial's time and geometry (src/notteklokka-tid.js). Run: node --test tools/notteklokka.test.mjs
// Also run under a foreign device zone: TZ=Asia/Tokyo node --test tools/notteklokka.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { vinkelNatt, timeFraVinkel, himmellegeme, levendeKlokke } from "../src/notteklokka-tid.js";
import { duotone, lagLys } from "../src/notteklokka-lys.js";
import { SONER, soneVed, etikett, NOTT_SRC } from "../src/notteklokka-soner.js";
import { lysVed } from "../src/dagklokka.js";

test("vinkelNatt: midnight top, clockwise", () => {
  assert.equal(vinkelNatt(0), 0); assert.equal(vinkelNatt(6), 90); assert.equal(vinkelNatt(12), 180); assert.equal(vinkelNatt(18), 270);
  assert.ok(Math.abs(vinkelNatt(23 + 45 / 60) - 356.25) < 1e-9);
});
test("timeFraVinkel: nearest dot, wrapping", () => {
  assert.equal(timeFraVinkel(0), 0); assert.equal(timeFraVinkel(97), 6); assert.equal(timeFraVinkel(353), 0); assert.equal(timeFraVinkel(-15), 23);
});
test("himmellegeme: moon by night, glitter by day, only the sun at the horizon", () => {
  const eq = (t, e) => assert.deepEqual(himmellegeme(t), e, "t=" + t);
  eq(0, { maane: 1, glitter: 0, sol: 0 });
  eq(12, { maane: 0, glitter: 1, sol: 0 });
  eq(5, { maane: 1, glitter: 0, sol: 0 });
  eq(5.5, { maane: 0.5, glitter: 0, sol: 0.5 });
  eq(6, { maane: 0, glitter: 0, sol: 1 });
  eq(6.5, { maane: 0, glitter: 0.5, sol: 0.5 });
  eq(7, { maane: 0, glitter: 1, sol: 0 });
  eq(17, { maane: 0, glitter: 1, sol: 0 });
  eq(17.5, { maane: 0, glitter: 0.5, sol: 0.5 });
  eq(18, { maane: 0, glitter: 0, sol: 1 });
  eq(18.5, { maane: 0.5, glitter: 0, sol: 0.5 });
  eq(19, { maane: 1, glitter: 0, sol: 0 });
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
      if (k === "createConicGradient") return () => ({ addColorStop() {} });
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
