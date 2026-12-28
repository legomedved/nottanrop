# Builds the Dagklokka case and face WebPs from the Magnific renders (kasse-b.png, skive-a.png in DIR).
# Run: python3 -I tools/dagklokka-kunst.py DIR assets/produktunivers/klokke 72 45 3   (case q, face q, case median)
import sys, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
D = sys.argv[1]; OUT = sys.argv[2]
# ---- case ----
im = Image.open(D + "/kasse-b.png").convert("RGB"); a = np.asarray(im).astype(int); H, W = a.shape[:2]
R, G, B = a[..., 0], a[..., 1], a[..., 2]
gronn = (G > 150) & (G - R > 80) & (G - B > 80)
ys, xs = np.nonzero(gronn); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; r = max(xs.max() - xs.min(), ys.max() - ys.min()) / 2 + 4
print("window px", round(cx, 1), round(cy, 1), round(r, 1), "spread x", xs.min(), xs.max(), "y", ys.min(), ys.max())
# background: flood from the corners over paper-coloured pixels (light, low saturation)
lys = (R + G + B) / 3
mx = np.maximum(np.maximum(R, G), B); mn = np.minimum(np.minimum(R, G), B)
papir = (R > 225) & (G > 185) & (B > 130)
from collections import deque
bak = np.zeros((H, W), bool); q = deque()
for (x, y) in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]:
    q.append((y, x)); bak[y, x] = True
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and not bak[ny, nx] and papir[ny, nx]:
            bak[ny, nx] = True; q.append((ny, nx))
ys2, xs2 = np.nonzero(~bak); x0, x1, y0, y1 = xs2.min(), xs2.max(), ys2.min(), ys2.max()
print("clock bounds", x0, x1, y0, y1)
alpha = np.where(bak, 0, 255).astype(np.uint8)
# the window: an exact circle, a hair larger than the green, so no green fringe survives
win = Image.new("L", (W, H), 0); ImageDraw.Draw(win).ellipse([cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3], fill=255)
g = Image.fromarray((gronn * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
alpha = np.where((np.asarray(win) > 0) | (np.asarray(g) > 0), 0, alpha).astype(np.uint8)
A = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(1.2))
case = im.copy(); case.putalpha(A)
# crop square round the clock with a small margin, centred on the clock body
side = max(x1 - x0, y1 - y0) + 24; mx_c = (x0 + x1) / 2; my_c = (y0 + y1) / 2
box = (int(mx_c - side / 2), int(my_c - side / 2), int(mx_c - side / 2) + side, int(my_c - side / 2) + side)
case = case.crop(box).resize((960, 960), Image.LANCZOS)
if len(sys.argv) > 5: rgb = case.convert("RGB").filter(ImageFilter.MedianFilter(int(sys.argv[5]))); rgb.putalpha(case.getchannel("A")); case = rgb
V = ((cx - box[0]) / side, (cy - box[1]) / side, r / side)
print("KLOKKE_VINDU", {"x": round(V[0], 4), "y": round(V[1], 4), "r": round(V[2], 4)})
case.save(OUT + "/nan-ill-dagklokka-kasse-960.webp", "WEBP", quality=int(sys.argv[3]), alpha_quality=50, method=6)
# ---- face: the day painting, with the dial ring printed in ----
f0 = Image.open(D + "/skive-a.png").convert("RGB"); m = int(f0.width * 0.035)
f = f0.crop((m, m, f0.width - m, f0.height - m)).resize((960, 960), Image.LANCZOS)
d = ImageDraw.Draw(f); C = 480; Rr = 480 * 0.86
for k in range(24):
    ang = math.radians(k * 15)            # 0 = top (midday), clockwise
    x, y = C + Rr * math.sin(ang), C - Rr * math.cos(ang)
    s = 11 if k % 3 == 0 else 6
    d.ellipse([x - s + 2, y - s + 2, x + s + 2, y + s + 2], fill=(27, 17, 8))      # ink plate, offset down-right
    d.ellipse([x - s, y - s, x + s, y + s], fill=(251, 247, 243), outline=(27, 17, 8), width=2)
f.save(OUT + "/nan-ill-dagklokka-skive-960.webp", "WEBP", quality=int(sys.argv[4]), method=6)
