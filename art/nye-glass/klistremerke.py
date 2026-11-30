"""Drip sticker for the product cards: jar cut-out + white border + accent border with drips + dark edge.
Matches the existing nan-<produkt>-klistremerke-820.webp. Run from repo root:
python3 art/nye-glass/klistremerke.py <cutout.png> <accent hex> <dark hex> <out.webp>"""
import sys
from PIL import Image, ImageFilter, ImageDraw
import numpy as np

src, accent, dark, out = sys.argv[1:5]
im = Image.open(src).convert("RGBA")
im = im.crop(im.getbbox())
jw = 600
im = im.resize((jw, round(im.height * jw / im.width)), Image.LANCZOS)
W = 820
H = im.height + 110 + 300  # room for borders and drips
canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ox, oy = (W - jw) // 2, 110
canvas.alpha_composite(im, (ox, oy))
a = canvas.getchannel("A").point(lambda v: 255 if v > 40 else 0)

def grow(mask, r):
    # disc dilation via blur + threshold (smooth, organic edge)
    return mask.filter(ImageFilter.GaussianBlur(r / 2)).point(lambda v: 255 if v > 12 else 0)

white = grow(a, 34)
acc = grow(white, 52)
# drips: rounded columns hanging from the lower edge of the accent shape
d = ImageDraw.Draw(acc)
arr = np.array(acc)
ys = np.where(arr.any(axis=1))[0]
bottom = ys.max()
rng = np.random.default_rng(7)
for x, L, w in [(W * 0.38, 150, 46), (W * 0.52, 230, 40), (W * 0.63, 110, 34)]:
    x = int(x)
    col = np.where(arr[:, x] > 0)[0]
    yb = col.max() if len(col) else bottom
    d.rounded_rectangle([x - w // 2, yb - 30, x + w // 2, yb + L], radius=w // 2, fill=255)
    d.ellipse([x - w // 2 - 6, yb + L - w - 6, x + w // 2 + 6, yb + L + 6], fill=255)
acc = acc.filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 128 else 0)
edge = grow(acc, 12)

def layer(mask, hex_):
    c = Image.new("RGBA", (W, H), hex_)
    c.putalpha(mask)
    return c

outim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
outim.alpha_composite(layer(edge, dark))
outim.alpha_composite(layer(acc, accent))
outim.alpha_composite(layer(white, "#fbf9f5"))
outim.alpha_composite(canvas)
outim = outim.crop(outim.getbbox())
outim.save(out, quality=88)
print(out, outim.size)
