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
