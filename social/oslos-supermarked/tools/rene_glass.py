"""Strip the baked-in coloured drip border from the jar stickers → clean cut-outs (jar + white die-cut edge).
Run: python3 -I tools/rene_glass.py   (from social/oslos-supermarked)"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageOps

ACCENT = {"mandelykke": (255, 122, 42), "sunntella": (226, 60, 46), "cashewdrom": (190, 230, 219),
          "jordbaer": (226, 80, 110), "matcha": (127, 162, 51), "pistasj": (184, 190, 110)}
for name, acc in ACCENT.items():
    im = Image.open(f"art/nan-{name}-klistremerke-820.webp").convert("RGBA")
    w, h = im.size
    px = im.load()
    passable = Image.new("L", (w + 2, h + 2), 255)   # 1 px transparent moat so the fill reaches every side
    pp = passable.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            near = abs(r - acc[0]) + abs(g - acc[1]) + abs(b - acc[2]) < 70
            pp[x + 1, y + 1] = 255 if (a < 40 or near) else 0
    ImageDraw.floodfill(passable, (0, 0), 128)
    outside = passable.point(lambda v: 255 if v == 128 else 0).crop((1, 1, w + 1, h + 1))
    solid = ImageOps.invert(outside).filter(ImageFilter.MinFilter(5))
    ImageDraw.floodfill(solid, (w // 2, h // 3), 128)          # keep only the jar itself, not stray shadow lines
    keep = solid.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.GaussianBlur(1.2))
    im.putalpha(ImageChops.multiply(keep, im.getchannel("A")))
    im = im.crop(im.getbbox())
    out = f"art/nan-{name}-glass-ren-{im.width}.webp"
    im.save(out, quality=92)
    print(out, im.size)
