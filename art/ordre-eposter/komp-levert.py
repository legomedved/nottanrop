"""Levert panel B: real Mandelykke front panel on the jar (codex 5d), then the riso unify pass.
Works on the 2x Magnific upscale (1792 x 2400). Outputs a 2160 x 2880 master and a 1080 x 1440 panel."""
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

D = '/tmp/claude-0/s/087225324920/scratchpad/'
src = Image.open(D + 'levert/up.jpg').convert('RGB')
Wi, Hi = src.size
lab = Image.open(D + 'etikett/label700.png').convert('RGB')
front = lab.crop((335, 24, 765, 236))

# --- label canvas, cylinder warp, slight sag so it follows the jar's ellipse ---
W, H = 600, 380
canvas = Image.new('RGB', (W, H), (255, 255, 255))
f2 = front.resize((460, round(460 * front.height / front.width)), Image.LANCZOS)
canvas.paste(f2, ((W - f2.width) // 2, (H - f2.height) // 2))
a = np.asarray(canvas).astype(float); out = np.full_like(a, 255.)
span = 0.62
for x in range(W):
    t = (x / (W - 1)) * 2 - 1
    u = np.arcsin(np.clip(t, -1, 1)) / (np.pi / 2) * span
    sx = (u / span + 1) / 2 * (W - 1)
    x0 = int(np.floor(sx)); x1 = min(x0 + 1, W - 1); f = sx - x0
    col = a[:, x0] * (1 - f) + a[:, x1] * f
    dy = int(round(12 * (1 - t * t)))
    out[dy:, x] = col[:H - dy] if dy else col
canvas = Image.fromarray(out.astype('uint8'))

QX0, QX1, QY0, QY1 = 620, 960, 1397, 1611
quad = [(QX0, QY0), (QX1, QY0), (QX1, QY1), (QX0, QY1)]


def coeffs(dst, srcq):
    M = []; B = []
    for (x, y), (u, v) in zip(dst, srcq):
        M.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        M.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(M, float), np.array(B, float))


S = 2
c = coeffs([(x * S, y * S) for x, y in quad], [(0, 0), (W, 0), (W, H), (0, H)])
warp = canvas.transform((Wi * S, Hi * S), Image.PERSPECTIVE, tuple(c), Image.BICUBIC, fillcolor=(255, 255, 255))
warp = warp.resize((Wi, Hi), Image.LANCZOS)

A = np.asarray(src).astype(float)
Lb = np.asarray(warp).astype(float)
cream = np.array([241, 223, 174.])
d = np.sqrt(((A - cream) ** 2).sum(-1))
mask = np.clip((45 - d) / 18, 0, 1)
# glass highlight (lighter than the cream): the label still reads through it, a little washed
Lum = A @ [0.299, 0.587, 0.114]
mask = np.maximum(mask, np.clip((Lum - 222) / 12, 0, 1) * 0.8)
box = np.zeros_like(mask); box[QY0 - 10:QY1 + 10, QX0 - 10:QX1 + 10] = 1
mask = (mask * box)[..., None]
R = A * (1 - mask) + (A * Lb / 255.) * mask
Image.fromarray(R.clip(0, 255).astype('uint8')).save(D + 'levert/b-etikett.png')

# protect the printed label from the colour-plate slip
ink_on_label = ((255 - Lb.mean(-1)) / 255.) * mask[..., 0]
LABEL = np.array(Image.fromarray((np.clip(ink_on_label * 6, 0, 1) * 255).astype('uint8'))
                 .filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255

# --- riso unify pass (5d), scaled from 2528 px to 1792 px ---
INK = np.array([0x1B, 0x11, 0x08], float)
o = R.copy()
L = o @ [0.299, 0.587, 0.114]
k = np.clip((70 - L) / 70, 0, 1)[..., None]
o = o * (1 - k) + INK * k
PAPER = np.array([251, 247, 243], float)
o = o * 0.94 + PAPER * 0.06
rng = np.random.default_rng(7)
lf = Image.fromarray((rng.random((Hi // 64 + 2, Wi // 64 + 2)) * 255).astype('uint8')).resize((Wi, Hi), Image.BICUBIC)
lf = (np.array(lf).astype(float) / 255 - 0.5) * 0.08
o *= (1 + lf[..., None])
o_pre = o.copy()
Lo = o @ [0.299, 0.587, 0.114]
ink_a = np.clip((68 - Lo) / 35, 0, 1)
fills = Image.fromarray(o.clip(0, 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MedianFilter(3))
fills = np.array(fills).astype(float)
fills = np.roll(np.roll(fills, 3, axis=1), 1, axis=0)
o = fills * (1 - ink_a[..., None]) + (fills * INK / 255 * 0.35 + INK * 0.65) * ink_a[..., None]
o = o * (1 - LABEL) + o_pre * LABEL
gr = rng.normal(0, 1, (Hi, Wi))
gr = np.array(Image.fromarray(((gr * 40) + 128).clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.9))).astype(float)
gr = (gr - 128) / 40
o *= (1 + gr[..., None] * 0.05)
res = Image.fromarray(o.clip(0, 255).astype('uint8'))

# keep the cream paper border clean
PANEL = (76, 80, 1724, 2304)
border = Image.new('L', (Wi, Hi), 255)
ImageDraw.Draw(border).rectangle([PANEL[0] + 6, PANEL[1] + 6, PANEL[2] - 6, PANEL[3] - 6], fill=0)
res.paste(src, (0, 0), border)

# 3:4 crop (source is 0.7467), then export
th = round(Wi * 4 / 3)  # 2389
top = (Hi - th) // 2
res = res.crop((0, top, Wi, top + th))
res.resize((2160, 2880), Image.LANCZOS).save(D + 'levert/nan-ill-ordre-levert-2160.png')
small = res.resize((1080, 1440), Image.LANCZOS)
small.save(D + 'levert/nan-ill-ordre-levert-1080.png')
small.save(D + 'levert/nan-ill-ordre-levert-1080.webp', quality=88, method=6)
small.crop((300, 520, 700, 1000)).resize((800, 960), Image.LANCZOS).save(D + 'levert/check-jar.png')
print('ok', res.size)
