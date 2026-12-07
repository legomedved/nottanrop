"""Exports the Nøtteverden film's final stills into assets/notteverden-film/ (plan Task 6).

Masters: the approved sketches upscaled 2x with Magnific (ultra-sublime, grain 0) and two empty-sky plates for Helt Nøtta's
shot; their ids are in art/notteverden-film/manifest.json. Download them into one folder, named
  bie-{d,m}.jpg  brod-{d,m}.jpg  heltnotta-{d,m}.jpg  bak-{d,m}.jpg  ut-{d,m}.png (the background-removal cut-outs, 1x)
Each still is written twice: AVIF (what every current browser gets) and a WebP fallback, both <= MAKS_KB.
  AVIF: the highest quality from 64 down to 50 that fits (below ~50 the halftone smears).
  WebP: quality 60, the widest size that fits (the fallback may be smaller; it is only for old browsers).
Helt Nøtta (motiv) is cut out of his own upscaled sketch with the cut-out's mask: the largest piece above the orchard
(the cut-out kept the ground), scaled 2x, cropped to his box. The script prints that box as % of the plate: it is the
motiv layer's box in src/film/skudd.js.

Run: python3 tools/film-finale.py <masters-folder>
"""
import io
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
UT = os.path.join(ROOT, "assets", "notteverden-film")
MAKS_KB = 195
BREDDE = {"d": 1600, "m": 900}
NAVN = {"d": "desktop", "m": "mobil"}


def storrelse(im, fmt, **kw):
    b = io.BytesIO()
    im.save(b, fmt, **kw)
    return b.getvalue()


def skriv(im, navn):
    """im at final size -> navn.avif + navn.webp, each <= MAKS_KB."""
    for q in range(64, 49, -2):
        avif = storrelse(im, "AVIF", quality=q)
        if len(avif) <= MAKS_KB * 1024:
            break
    else:
        raise SystemExit(f"{navn}.avif: over {MAKS_KB} KB even at q50")
    w = im.width
    while True:
        r = im if w == im.width else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        webp = storrelse(r, "WEBP", quality=60, method=6)
        if len(webp) <= MAKS_KB * 1024:
            break
        w = int(w * 0.92)
    open(os.path.join(UT, navn + ".avif"), "wb").write(avif)
    open(os.path.join(UT, navn + ".webp"), "wb").write(webp)
    print(f"{navn}: avif {im.size} q{q} {len(avif) // 1024} KB | webp {r.size} {len(webp) // 1024} KB")


def skaler(im, k):
    w = BREDDE[k]
    return im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)


def motiv(mappe, k):
    """Helt Nøtta alone (RGBA), cropped to his box, and that box in % of the plate."""
    ut = np.array(Image.open(os.path.join(mappe, f"ut-{k}.png")).convert("RGBA"))
    a = ut[..., 3] > 128
    H, W = a.shape
    over = a.copy()
    for x in range(W):  # drop the ground: the opaque run from the bottom edge up, per column
        y = H - 1
        while y >= 0 and a[y, x]:
            y -= 1
        over[y + 1:, x] = False
    lab, n = ndimage.label(over)
    storst = 1 + int(np.argmax(ndimage.sum(over, lab, range(1, n + 1))))
    m = ndimage.binary_fill_holes(lab == storst)
    maske = Image.fromarray(np.where(m, ut[..., 3], 0).astype("uint8"))
    kilde = Image.open(os.path.join(mappe, f"heltnotta-{k}.jpg")).convert("RGB")
    maske = maske.resize(kilde.size, Image.LANCZOS)
    rgba = kilde.copy()
    rgba.putalpha(maske)
    rgba = skaler(rgba, k)
    x0, y0, x1, y1 = rgba.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    pad = 4
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(rgba.width, x1 + pad), min(rgba.height, y1 + pad)
    box = [round(100 * x0 / rgba.width, 3), round(100 * y0 / rgba.height, 3),
           round(100 * (x1 - x0) / rgba.width, 3), round(100 * (y1 - y0) / rgba.height, 3)]
    return rgba.crop((x0, y0, x1, y1)), box


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    mappe = sys.argv[1]
    for k in "dm":
        for navn in ("bie", "brod"):
            skriv(skaler(Image.open(os.path.join(mappe, f"{navn}-{k}.jpg")).convert("RGB"), k), f"nan-film-{navn}-{NAVN[k]}")
        skriv(skaler(Image.open(os.path.join(mappe, f"bak-{k}.jpg")).convert("RGB"), k), f"nan-film-heltnotta-bak-{NAVN[k]}")
        bilde, box = motiv(mappe, k)
        skriv(bilde, f"nan-film-heltnotta-motiv-{NAVN[k]}")
        print(f"  motiv box ({NAVN[k]}, % of the plate): {box}")


if __name__ == "__main__":
    main()
