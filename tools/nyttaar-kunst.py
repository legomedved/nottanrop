#!/usr/bin/env python3
"""Midnight art for the New Year hero, baked from the live dusk hero (no new illustrations).
Run: python3 tools/nyttaar-kunst.py <folder with d-land-2880.webp, m-land-1200.webp, {d,m}-lys-{0,1,2}.webp>
(those files: webflow/hjem-hero/img/ at the commit the site is pinned to)"""
import sys, os
import numpy as np
from PIL import Image
SRC = sys.argv[1]; HER = os.path.join(os.path.dirname(__file__), ".."); UT = os.path.join(HER, "webflow/nyttaar/img")
INK, PLUM = np.array([0x1B, 0x11, 0x08]) / 255, np.array([0x25, 0x0E, 0x1F]) / 255  # brown-darkest, solbaer-darkest
def rgba(f): return np.asarray(Image.open(os.path.join(SRC, f)).convert("RGBA")).astype(float) / 255
def lagre(a, navn, q=(48, 74)):
    im = Image.fromarray((a.clip(0, 1) * 255).round().astype("uint8"), "RGBA")
    im.save(f"{UT}/{navn}.avif", quality=q[0], speed=6); im.save(f"{UT}/{navn}.webp", quality=q[1], method=6)
    print(navn, im.size, os.path.getsize(f"{UT}/{navn}.avif") // 1024, "KB avif", os.path.getsize(f"{UT}/{navn}.webp") // 1024, "KB webp")
def natt(p, land):
    a = rgba(land); c, al = a[..., :3], a[..., 3:]
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    L = (c @ [.3, .59, .11])[..., None]
    n = (c * .55 + L * .45) * np.array([.44, .38, .52]) + PLUM * .55          # the night plate: one plum ink over everything
    vann = ((g > r + .07) & (b > r + .02) & (L[..., 0] > .3))[..., None]
    n = np.where(vann, L * np.array([.19, .36, .40]) + PLUM * .55, n)          # the fjord stays aqua, only darker
    lys = np.max([rgba(f"{p}-lys-{i}.webp")[..., 3] for i in range(3)], axis=0)
    if lys.shape != L.shape[:2]: lys = np.asarray(Image.fromarray((lys * 255).astype("uint8")).resize(L.shape[1::-1])) / 255.
    varm = ((r > .75) & (r - b > .30) & (g > .45))                             # lit windows and lamps in the drawing itself
    H = L.shape[0]; y = np.arange(H)[:, None] / H
    by = varm & ((lys > .1) | (y < (.52 if p == "d" else .64))) & (y > (.468 if p == "d" else .598))
    glod = np.maximum(lys * .9, by * .95)[..., None]
    n = n * (1 - glod) + np.array([1, .72, .36]) * glod
    return np.concatenate([n, al], -1), vann
for p, land, st in (("d", "d-land-2880.webp", [2880, 1600]), ("m", "m-land-1200.webp", [1200])):
    ut, vann = natt(p, land); im = Image.fromarray((ut.clip(0, 1) * 255).astype("uint8"), "RGBA")
    for w in st:
        i = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if w != im.width else im
        lagre(np.asarray(i) / 255., f"{p}-natt-{w}")
    m = Image.fromarray((vann[..., 0] * 255).astype("uint8")).resize((600, round(600 * im.height / im.width)), Image.LANCZOS)
    w = Image.new("RGBA", m.size, (0, 0, 0, 0)); w.putalpha(m); w.save(f"{UT}/{p}-vann.webp", quality=60, method=6)
f = Image.open(f"{HER}/carousel/art/nan-ill-heltnotta-flyr-tom-1024.webp").convert("RGBA")
lagre(np.asarray(f) / 255., "heltnotta-flyr-1024"); lagre(np.asarray(f.resize((560, round(f.height * 560 / f.width)), Image.LANCZOS)) / 255., "heltnotta-flyr-560")
Image.open(f"{HER}/art/nye-glass/src/logo-mark.png").convert("RGBA").save(f"{UT}/merke.webp", quality=85, method=6)
# the branch after he lets go: the paw is replaced by a mirrored piece of the same branch (needs ekorn-1100.webp in SRC)
from PIL import ImageDraw, ImageOps
e = Image.open(os.path.join(SRC, "ekorn-1100.webp")).convert("RGBA"); W, H = e.size
P = [(0, 0), (100, 0), (100, 21), (54, 21), (53, 14.4), (44, 14.4), (44, 16.8), (33, 16.8), (33, 23), (29.5, 23), (29.5, 28), (0, 28)]  # .nt-gren's own cut, a little lower at the paw
klipp = Image.new("L", e.size, 0); ImageDraw.Draw(klipp).polygon([(x * W / 100, y * H / 100) for x, y in P], fill=255)
g = np.asarray(e).copy(); g[..., 3] = np.minimum(g[..., 3], np.asarray(klipp)); g = Image.fromarray(g, "RGBA")
x0, x1, y0, y1 = 494, 576, 130, 219
lapp = ImageOps.mirror(e.crop((x1 + 1, y0, x1 + 1 + (x1 - x0), y1)))
fj = np.ones((y1 - y0, x1 - x0)); fj[:, :5] = np.linspace(0, 1, 5); fj = fj[..., None]
u = np.asarray(g).astype(float); u[y0:y1, x0:x1] = np.asarray(lapp) * fj + u[y0:y1, x0:x1] * (1 - fj)
g = Image.fromarray(u.astype("uint8"), "RGBA").crop((0, 0, W, round(H * .29))); g.save(f"{UT}/gren-tom.webp", quality=80, method=6)
