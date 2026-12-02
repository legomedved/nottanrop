"""Reference render: Mandelykke 250 g in Sturz Rovny 0.277 T.O. 66.
Numbers (mm): Bricol outer diameter 70, height 113 (glass), label band 78 high,
label wrap = pi*70 - 20 = 199.9 mm (seal gap at the back). Label art 1600x624 px.
Camera looks down E degrees; light from upper left."""
import sys, math
import numpy as np
from PIL import Image, ImageFilter

S = sys.argv[1]
OUT = sys.argv[2]
BG = sys.argv[3] if len(sys.argv) > 3 else "cream"   # cream | transparent
lab = np.asarray(Image.open(S + "/etikett-250.webp").convert("RGB")).astype(np.float32) / 255
LH, LW = lab.shape[:2]
WRAP_MM, BAND_MM = 199.9, 78.0

import os
K = float(os.environ.get("K", "1"))
W, H = int(round(1024*K)), int(round(1536*K))
PX = 10.0*K                      # px per mm
E = math.radians(11)           # camera elevation
R = 35.0                       # body radius
R_LID = 34.6
H_BODY_TOP = 95.0              # start of shoulder
H_NECK = 101.0
H_LID0, H_LID1 = 100.5, 115.0  # twist-off lid, sits over the thread
BAND0, BAND1 = 10.0, 10.0 + BAND_MM
FILL = 93.0                    # almond butter level
cx, base_y = W / 2 + float(os.environ.get("DX","0")), 1360.0*K + float(os.environ.get("DY","0"))     # screen position of the base centre (h=0, z=0)

ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
X = (xs - cx) / PX                     # mm
U = (base_y - ys) / PX                 # mm, screen up
ce, se = math.cos(E), math.sin(E)

def radius_at(h):
    r = np.full_like(h, R)
    # rounded heel
    heel = h < 4
    r = np.where(heel, R - (4 - np.clip(h, 0, 4)) ** 2 / 4 * 0.9, r)
    sh = (h > H_BODY_TOP) & (h <= H_NECK)
    t = (h - H_BODY_TOP) / (H_NECK - H_BODY_TOP)
    r = np.where(sh, R - (R - 33.0) * (1 - np.cos(np.clip(t, 0, 1) * math.pi / 2)), r)
    r = np.where(h > H_NECK, 33.0, r)
    return r

img = np.zeros((H, W, 3), np.float32)
alpha = np.zeros((H, W), np.float32)

# background
if BG == "cream":
    g = np.clip(ys / H, 0, 1)[..., None]
    top = np.array([0.95, 0.91, 0.85]); bot = np.array([0.80, 0.68, 0.53])   # warm wall -> oak table
    img[:] = top * (1 - g) + bot * g
    # table edge
    tbl = ys > 1180
    img[tbl] = np.array([0.74, 0.58, 0.41]) * (1 - (ys[tbl, None] - 1180) / 1400)
    alpha[:] = 1
    # contact shadow
    d = ((xs - cx) / (R * PX * 1.25)) ** 2 + ((ys - base_y - 6) / (R * PX * se * 1.6 + 8)) ** 2
    sh = np.clip(1 - d, 0, 1) ** 1.5 * 0.45
    img *= (1 - sh[..., None])

L = np.array([-0.55, 0.45, 0.70]); L /= np.linalg.norm(L)

def shade_cyl(theta):
    n = np.stack([np.sin(theta), np.zeros_like(theta), np.cos(theta)], -1)
    return np.clip((n * L).sum(-1), 0, 1)

# ---- body (front surface of the cylinder) ----
# iterate: guess h from z at radius R, refine with radius_at
xin = np.abs(X) < R
theta = np.arcsin(np.clip(X / R, -1, 1))
z = R * np.cos(theta)
h = (U + z * se) / ce
for _ in range(3):
    r = radius_at(h)
    ok = np.abs(X) < r
    th = np.arcsin(np.clip(X / np.maximum(r, 1e-3), -1, 1))
    z = r * np.cos(th)
    h = (U + z * se) / ce
body = ok & (h >= 0) & (h <= H_LID0 + 1)
lam = shade_cyl(th)
edge = np.abs(X) / np.maximum(r, 1e-3)          # 0 centre .. 1 silhouette

# almond butter seen through glass
butter = np.array([0.55, 0.36, 0.20])
col = butter * (0.55 + 0.55 * lam[..., None])
# glass empty above fill: darker, cooler
empty = h > FILL
col = np.where(empty[..., None], np.array([0.30, 0.24, 0.20]) * (0.6 + 0.6 * lam[..., None]), col)
# label
inband = (h >= BAND0) & (h <= BAND1)
s_mm = th * r                                   # arc length from front centre
lu = np.clip((727 + s_mm / WRAP_MM * LW).astype(int), 0, LW - 1)
lv = np.clip(((BAND1 - h) / BAND_MM * LH).astype(int), 0, LH - 1)
labcol = lab[lv, lu] * (0.62 + 0.42 * lam[..., None]) + 0.03
col = np.where(inband[..., None], labcol, col)
# glass edge darkening + rim refraction
rim = np.clip((edge - 0.93) / 0.07, 0, 1)
col = col * (1 - 0.55 * rim[..., None])
# vertical specular streaks on glass (not on matte paper)
spec = np.exp(-((th + 0.62) / 0.05) ** 2) * 0.55 + np.exp(-((th - 0.95) / 0.03) ** 2) * 0.25
spec = np.where(inband, spec * 0.18, spec)
col = col + spec[..., None]
# glass base: thick bottom
basez = h < 5
col = np.where(basez[..., None], col * 0.75 + 0.12, col)
img = np.where(body[..., None], col, img); alpha = np.where(body, 1, alpha)
if BG == "labelonly":
    m = (body & inband).astype(np.float32)
    lo = lab[lv, lu]
    out = (np.clip(lo, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(np.dstack([out, (m*255).astype(np.uint8)]), "RGBA").save(OUT); print("saved label", OUT); sys.exit(0)

# ---- lid side ----
xl = np.abs(X) < R_LID
thl = np.arcsin(np.clip(X / R_LID, -1, 1))
zl = R_LID * np.cos(thl)
hl = (U + zl * se) / ce
lid = xl & (hl >= H_LID0) & (hl <= H_LID1)
laml = shade_cyl(thl)
lidcol = np.array([0.10, 0.09, 0.085]) * (0.6 + 1.2 * laml[..., None])
# knurl ridges
ridge = 0.5 + 0.5 * np.sin(thl * R_LID * 2.2)
lidcol = lidcol * (0.85 + 0.3 * ridge[..., None])
lidspec = np.exp(-((thl + 0.55) / 0.08) ** 2) * 0.35
lidcol = lidcol + lidspec[..., None]
# rolled bottom edge highlight
lidcol = np.where((hl < H_LID0 + 1.2)[..., None], lidcol + 0.10, lidcol)
img = np.where(lid[..., None], lidcol, img); alpha = np.where(lid, 1, alpha)

# ---- lid top ellipse ----
zz = (H_LID1 * ce - U) / se                   # depth of point on the top plane
top = (X ** 2 + zz ** 2) <= R_LID ** 2
tcol = np.array([0.12, 0.11, 0.105]) + 0.10 * np.clip(-(X / R_LID) * 0.5 + 0.5, 0, 1)[..., None] * np.clip(-zz / R_LID * 0.5 + 0.5, 0, 1)[..., None]
img = np.where(top[..., None], tcol, img); alpha = np.where(top, 1, alpha)

out = (np.clip(img, 0, 1) * 255).astype(np.uint8)
if BG == "transparent":
    a = (alpha * 255).astype(np.uint8)
    im = Image.fromarray(np.dstack([out, a]), "RGBA")
else:
    im = Image.fromarray(out, "RGB")
im.save(OUT)
print("saved", OUT, im.size)
