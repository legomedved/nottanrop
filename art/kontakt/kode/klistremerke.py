"""Cut-out jar -> sticker like the old Kontakt image: white die-cut border + offset brown shadow, transparent around.
Output 1226x1894 (2x of the old 613x947)."""
import sys, numpy as np
from PIL import Image, ImageFilter, ImageChops
src, alpha_src, out = sys.argv[1], sys.argv[2], sys.argv[3]
rgb = Image.open(src).convert('RGB')
a = Image.open(alpha_src).split()[-1]
jar = rgb.copy(); jar.putalpha(a)
jar = jar.crop(a.getbbox())
TW, TH = 1226, 1894
BORDER, PAD = 26, 40
scale = (TH - 2 * (BORDER + PAD)) / jar.height
jar = jar.resize((round(jar.width * scale), round(jar.height * scale)), Image.LANCZOS)
canvas = Image.new('RGBA', (TW, TH), (0, 0, 0, 0))
x0 = (TW - jar.width) // 2 - 6; y0 = (TH - jar.height) // 2 - 6
ja = Image.new('L', (TW, TH), 0); ja.paste(jar.split()[-1], (x0, y0))
# die-cut outline: dilate the jar alpha, smooth it
ring = ja.filter(ImageFilter.MaxFilter(2 * (BORDER // 2) + 1)).filter(ImageFilter.MaxFilter(2 * (BORDER // 2) + 1))
ring = ring.filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.GaussianBlur(1))
# hard offset shadow (brand: drop-shadow in nan-brown), soft edge
sh = Image.new('L', (TW, TH), 0); sh.paste(ring, (10, 14)); sh = sh.filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * 0.30))
shadow = Image.new('RGBA', (TW, TH), (90, 58, 28, 0)); shadow.putalpha(sh)
white = Image.new('RGBA', (TW, TH), (251, 247, 243, 0)); white.putalpha(ring)
canvas = Image.alpha_composite(canvas, shadow)
canvas = Image.alpha_composite(canvas, white)
layer = Image.new('RGBA', (TW, TH), (0, 0, 0, 0)); layer.paste(jar, (x0, y0), jar)
canvas = Image.alpha_composite(canvas, layer)
canvas.save(out, 'WEBP', quality=86, method=6)
print('saved', out, canvas.size)
