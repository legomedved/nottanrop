"""
Nøttekjøkkenet hero: the print stack, applied by us rather than left to the AI.

  python3 art/nottekjokkenet/trykk.py <upscaled-master.(jpg|png)> <out-dir>

1. Downscale the Magnific master (11008 px) with Lanczos to the web sizes.
2. Snap stray pure black / pure white to key ink #1B1108 and paper #FBF7F3.
3. Misregistration: the colour plate is printed +2 px right, +1 px down (at 1080 px width, scaled per size)
   against the ink. Ink = the dark brown-black linework; it stays put, the colour moves under it.
4. Export WebP. Grain is NOT baked in: it's a tiled overlay in CSS (grain is expensive in WebP and must be
   the same strength on every asset, art direction §2).

Also writes the grain tile (nan-bg-korn-192.webp): monochrome noise, used at ~8 % multiply.
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
KEY = np.array([0x1B, 0x11, 0x08], np.float32)
PAPER = np.array([0xFB, 0xF7, 0xF3], np.float32)

def stack(im, width, crop=None):
    if crop:  # crop box as fractions of the master (l, t, r, b)
        W, H = im.size
        im = im.crop((int(crop[0] * W), int(crop[1] * H), int(crop[2] * W), int(crop[3] * H)))
    h = round(im.size[1] * width / im.size[0])
    im = im.resize((width, h), Image.LANCZOS)
    a = np.asarray(im.convert("RGB"), np.float32)
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    # 2. no pure black, no pure white
    a = np.where((lum < 18)[..., None], KEY, a)
    a = np.where((lum > 250)[..., None], PAPER, a)
    # 3. ink mask: dark and low-saturation-ish brown-black lines
    ink = (lum < 62).astype(np.float32)
    ink = np.asarray(Image.fromarray((ink * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
    dx = max(1, round(2 * width / 1080)); dy = max(1, round(1 * width / 1080))
    col = np.roll(a, (dy, dx), axis=(0, 1))
    col[:dy, :] = a[:dy, :]; col[:, :dx] = a[:, :dx]
    # colour plate under the ink: where the original had ink, keep ink; elsewhere show the shifted colour,
    # but the shifted plate must not carry the ink with it (it would double the lines): replace shifted ink by its surroundings
    col_ink = np.roll(ink, (dy, dx), axis=(0, 1))[..., None]
    out = a * ink[..., None] + np.where(col_ink > 0.5, a, col) * (1 - ink[..., None])
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def grain(path, size=192, seed=7):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, 1, (size, size)).astype(np.float32)
    n = (np.clip(n * 0.5 + 0.5, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(n, "L").save(path, "WEBP", quality=55, method=6)

if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    m = Image.open(src).convert("RGB")
    jobs = [
        ("nan-hero-nottekjokkenet-trykk-2400.webp", 2400, None, 68),
        ("nan-hero-nottekjokkenet-trykk-1600.webp", 1600, None, 72),
        # phones: the right window pane, the jars and the radio, portrait 4:5
        ("nan-hero-nottekjokkenet-trykk-mobil-1080.webp", 1080, (0.47, 0.0, 0.47 + 0.4464, 1.0), 74),
    ]
    for name, w, crop, q in jobs:
        img = stack(m, w, crop)
        img.save(os.path.join(out, name), "WEBP", quality=q, method=6)
        print(name, img.size, os.path.getsize(os.path.join(out, name)) // 1024, "KB")
    grain(os.path.join(out, "nan-bg-korn-192.webp"))
