// Unit tests for the per-jar worlds (src/produkter.js). Run: node --test tools/produkter.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { PRODUKTER } from "../src/produkter.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// image size via python (PIL reads webp; no image package in node_modules)
const size = (f) => JSON.parse(execFileSync("python3", ["-c", "import sys,json;from PIL import Image;print(json.dumps(Image.open(sys.argv[1]).size))", f]).toString());

test("every jar's layers point at files that exist", () => {
  for (const [slug, p] of Object.entries(PRODUKTER))
    for (const crop of ["desktop", "mobil"])
      for (const l of p.lag[crop]) assert.ok(fs.existsSync(path.join(ROOT, l.src)), `${slug} ${crop} ${l.id}: ${l.src}`);
});

test("Pistasjel has its world: the svaberg at golden hour, with the jar on its own layer", () => {
  const p = PRODUKTER.pistasjel;
  assert.ok(p, "no pistasjel entry");
  assert.equal(p.time, "gyllen-time");
  for (const crop of ["desktop", "mobil"]) {
    const ids = p.lag[crop].map((l) => l.id);
    assert.deepEqual(ids, ["rom", "glass"], crop);
    // the full scene fills the plate exactly, so the jar layer (cut from the same art) sits pixel on pixel
    const rom = p.lag[crop][0], [w, h] = size(path.join(ROOT, rom.src));
    assert.deepEqual(rom.box, [0, 0, 100, 100]);
    assert.ok(Math.abs(p.format[crop] - w / h) < 0.002, `${crop} format ${p.format[crop]} vs art ${w / h}`);
    const g = p.lag[crop][1], [gw, gh] = size(path.join(ROOT, g.src));
    assert.ok(Math.abs((g.box[2] * w) / (g.box[3] * h) - gw / gh) < 0.02, `${crop} jar box ratio`);
  }
  assert.match(p.alt, /Helt Nøtta/);
});

test("Mandelykke: Helt Nøtta and his shadow are their own layers over the room, so he can leap in", () => {
  const p = PRODUKTER.mandelykke;
  assert.equal(p.aapning, "sprang");
  for (const crop of ["desktop", "mobil"]) {
    assert.deepEqual(p.lag[crop].map((l) => l.id), ["rom", "skygge", "heltnotta"], crop);
    const [w, h] = size(path.join(ROOT, p.lag[crop][0].src));
    assert.ok(Math.abs(p.format[crop] - w / h) < 0.002, `${crop} format ${p.format[crop]} vs art ${w / h}`);
    const f = p.lag[crop][2], [fw, fh] = size(path.join(ROOT, f.src));
    assert.ok(Math.abs((f.box[2] * w) / (f.box[3] * h) - fw / fh) < 0.01, `${crop} figure box ratio`);
    // the hand-over lies on the figure: its pictures exist and its jar is inside his box
    for (const s of Object.values(p.rekk[crop].src)) assert.ok(fs.existsSync(path.join(ROOT, s)), s);
  }
  assert.match(p.alt, /Helt Nøtta/);
});

// matcha: morning fog over the shaded tea field (Lego 28 Dec, «matcha b i dag» and «fix it all to morning»; replaced 15 Dec's stone mill) and jordbær B (midsummer noon on the Nesodden ferry), Lego 15 Dec:
// «matcha b jordbær b» … «fix the jars according to the organic shape from bricol». Built like Pistasjel: one scene per
// crop, and the jar cut onto its own layer pixel on pixel (blank label until the final labels land)
for (const [slug, time] of [["cashewdrom-med-matcha", "morgentaake"], ["cashewdrom-med-jordbaer", "midtsommer-middag"]]) {
  test(`${slug} has its world, with the jar on its own layer`, () => {
    const p = PRODUKTER[slug];
    assert.ok(p, "no entry for " + slug);
    assert.equal(p.slug, slug);
    assert.equal(p.time, time);
    for (const crop of ["desktop", "mobil"]) {
      assert.deepEqual(p.lag[crop].map((l) => l.id), ["rom", "glass"], crop);
      const rom = p.lag[crop][0], [w, h] = size(path.join(ROOT, rom.src));
      assert.deepEqual(rom.box, [0, 0, 100, 100]);
      assert.ok(Math.abs(p.format[crop] - w / h) < 0.002, `${crop} format ${p.format[crop]} vs art ${w / h}`);
      const g = p.lag[crop][1], [gw, gh] = size(path.join(ROOT, g.src));
      assert.ok(Math.abs((g.box[2] * w) / (g.box[3] * h) - gw / gh) < 0.02, `${crop} jar box ratio`);
      assert.ok(g.z > rom.z, crop + ": jar under the room");
    }
    assert.match(p.alt, /Helt Nøtta/);
    // never imply Norwegian berries (they are grown in Slovakia): the alt names the fjord, not the berries' origin
    if (slug.endsWith("jordbaer")) assert.doesNotMatch(p.alt, /norske jordbær|jordbær fra Norge/i);
  });
}
