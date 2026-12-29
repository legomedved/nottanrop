"""Produkter-hero «klipp og lim»: turns real photos into 1960s newspaper clippings for the collage.

Each clipping: two-ink riso (brown-black key + one spot ink) with a real 45° halftone screen, the spot plate 2 px out of
register, on cream paper, cut out with a torn (or scissor-cut) edge and a narrow paper border. Product jars are NOT
treated: the drip stickers stay in full colour (codex §8: risograph suits photos, not product shots).

Run from a folder holding ./raw (sources below):  python3 path/to/tools/produkt-collage.py
Sources: Om oss photos (omoss-10-ferdig-1, omoss-08-tregere-1, omoss-11-lego-1), the Kiosken illustration
(nan-hero-produkter-fjord-vinter-2x), the three drip stickers (nan-*-klistremerke.png).
"""
import os, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototype', 'produkt'); os.makedirs(OUT, exist_ok=True)
PAPER, INK = np.array([251, 247, 243]), np.array([27, 17, 8])
SPOT = {'orange': np.array([255, 122, 42]), 'red': np.array([226, 60, 46]), 'aqua': np.array([152, 184, 175]), 'camel': np.array([196, 154, 108])}
rng = np.random.default_rng(1965)

def halftone(dark, cell, angle, ss=3):
    """dark: HxW 0..1 -> coverage 0..1 of round dots on a rotated screen (supersampled, so dots are smooth)."""
    H, W = dark.shape
    D = int(math.hypot(H, W)) + cell * 2
    big = np.zeros((D, D), np.float32); oy, ox = (D - H) // 2, (D - W) // 2; big[oy:oy+H, ox:ox+W] = dark
    M = cv2.getRotationMatrix2D((D/2, D/2), angle, 1); rot = cv2.warpAffine(big, M, (D, D))
    g = D // cell; cells = cv2.resize(rot[:g*cell, :g*cell], (g, g), interpolation=cv2.INTER_AREA)
    canvas = Image.new('L', (g*cell*ss, g*cell*ss), 0); dr = ImageDraw.Draw(canvas)
    for j in range(g):
        for i in range(g):
            v = cells[j, i]
            if v < .04: continue
            r = cell * ss * .5 * math.sqrt(min(v, 1)) * 1.18
            cx, cy = (i + .5) * cell * ss, (j + .5) * cell * ss
            dr.ellipse([cx-r, cy-r, cx+r, cy+r], fill=255)
    cov = np.asarray(canvas.resize((g*cell, g*cell), Image.LANCZOS)).astype(np.float32) / 255
    full = np.zeros((D, D), np.float32); full[:g*cell, :g*cell] = cov
    Mi = cv2.getRotationMatrix2D((D/2, D/2), -angle, 1); back = cv2.warpAffine(full, Mi, (D, D))
    return back[oy:oy+H, ox:ox+W]

def riso(img, spot, cell=6, contrast=1.25, spot_amt=.9, reg=(2, 1), lift=1.0):
    a = np.asarray(img.convert('RGB')).astype(np.float32) / 255
    lum = (a @ [.299, .587, .114])
    lo, hi = np.percentile(lum, 2), np.percentile(lum, 98)                # levels: use the full range
    lum = np.clip((lum - lo) / max(hi - lo, 1e-3), 0, 1)
    lum = np.clip((lum - .5) * contrast + .5, 0, 1) ** lift              # lift < 1 opens up dark photos
    # key plate: only shadows and line; spot plate: the mid-tones and the warm colours of the photo
    key = np.clip((.58 - lum) / .58, 0, 1) ** 1.15
    hsv = cv2.cvtColor((a*255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    sat = hsv[..., 1] / 255
    spotv = np.clip((1 - lum) ** .85 * .8 + sat * .3, 0, 1) * spot_amt
    k = halftone(key, cell, 45); s = halftone(spotv, cell, 15)
    s = np.roll(np.roll(s, reg[1], 0), reg[0], 1)                       # misregistration, one direction per image
    out = np.ones(a.shape, np.float32) * PAPER / 255
    out = out * (1 - s[..., None] * (1 - SPOT[spot] / 255))            # multiply the spot ink
    out = out * (1 - k[..., None] * (1 - INK / 255))                    # then the key ink
    # paper grain, constant everywhere
    n = rng.normal(0, 1, a.shape[:2]).astype(np.float32); n = cv2.GaussianBlur(n, (0, 0), .7)
    out = np.clip(out * (1 + n[..., None] * .035), 0, 1)
    return Image.fromarray((out * 255).astype(np.uint8))

def torn_mask(w, h, rough=9, seed=0, scissor=False):
    """alpha mask with a torn (or cleaner scissor) edge, inset so the edge has room to wander."""
    r = np.random.default_rng(seed); m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
    inset = rough * 2; pts = []
    def edge(n, f):
        v, out = 0., []
        for i in range(n+1):
            v = v * (.55 if not scissor else .85) + r.normal(0, rough * (.35 if scissor else 1))
            out.append(f(i / n, v))
        return out
    st = 6 if scissor else 3
    pts += edge(w // st, lambda t, v: (inset + t * (w - 2*inset), inset + v))
    pts += edge(h // st, lambda t, v: (w - inset + v, inset + t * (h - 2*inset)))
    pts += edge(w // st, lambda t, v: (w - inset - t * (w - 2*inset), h - inset + v))
    pts += edge(h // st, lambda t, v: (inset + v, h - inset - t * (h - 2*inset)))
    d.polygon(pts, fill=255)
    return m.filter(ImageFilter.GaussianBlur(.6))

def circle_mask(w, h, seed=0):
    r = np.random.default_rng(seed); m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
    cx, cy, R = w/2, h/2, min(w, h)/2 - 8; pts = []; v = 0
    for i in range(360):
        v = v * .9 + r.normal(0, .9); a = math.radians(i); pts.append((cx + (R+v)*math.cos(a), cy + (R+v)*math.sin(a)))
    d.polygon(pts, fill=255); return m.filter(ImageFilter.GaussianBlur(.6))

def clipping(src, box, width, name, spot='orange', cell=6, border=12, shape='torn', seed=0, **kw):
    im = Image.open(src).convert('RGB').crop(box)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    pr = riso(im, spot, cell, **kw) if spot else im
    W, H = pr.width + border*2, pr.height + border*2
    sheet = Image.new('RGBA', (W, H), tuple(PAPER) + (255,)); sheet.paste(pr, (border, border))
    if shape == 'circle':
        inner = circle_mask(pr.width, pr.height, seed); outer = circle_mask(W, H, seed + 7)
        img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); paper = Image.new('RGBA', (W, H), tuple(PAPER) + (255,))
        img.paste(paper, (0, 0), outer); prA = pr.convert('RGBA'); prA.putalpha(inner); img.alpha_composite(prA, (border, border))
    else:
        img = sheet; img.putalpha(torn_mask(W, H, rough=8, seed=seed, scissor=(shape == 'scissor')))
        # the torn edge shows the paper's fibre: a lighter rim where the photo meets the tear
    img.save(f'{OUT}/{name}.webp', quality=78, method=6)
    img.save(f'{OUT}/{name}.avif', quality=52, speed=4)
    print(name, img.size)

R = 'raw/'
# 1 · the nuts, roasted and coarse-ground (Om oss: «De stekes i ovnen … forkverner vi dem»)
clipping(R+'omoss-08-tregere-1.jpg', (0, 300, 900, 1300), 380, 'klipp-notter', spot='orange', cell=4, seed=3, spot_amt=.75)
# 2 · the melanger: steel drum, granite, the butter folding over (round, scissor-cut)
clipping(R+'omoss-08-tregere-3.jpg', (0, 260, 1200, 1460), 580, 'klipp-melanger', spot='orange', cell=5, shape='circle', seed=11, border=16, contrast=1.05)
# 3 · Lego at the night shift
clipping(R+'omoss-11-lego-1.jpg', (0, 380, 900, 1500), 320, 'klipp-lego', spot='aqua', cell=4, seed=5, shape='scissor', contrast=1.1)
# Kiosken på Nesset: our own illustration, cut out of the poster (no riso: it is already printed art)
k = Image.open(R + 'kiosk-full.webp').convert('RGB').crop((1010, 200, 2010, 1080))
k.save('raw/kiosk-crop.png')
clipping('raw/kiosk-crop.png', (0, 0, 1000, 880), 600, 'klipp-kiosken', spot=None, seed=8, border=14)
# the jars: full-colour drip stickers, trimmed
for n in ('mandelykke', 'sunntella', 'cashewdrom'):
    s = Image.open(R + f'st-{n}.png').convert('RGBA'); s = s.crop(s.getbbox())
    s = s.resize((340, round(s.height * 340 / s.width)), Image.LANCZOS)   # shown ≤ 170 css px wide
    s.save(f'{OUT}/glass-{n}.webp', quality=86, method=6); s.save(f'{OUT}/glass-{n}.avif', quality=58, speed=4)
    print('glass', n, s.size)

# ---- Anmeldelser (reader letters) on /produkter: the real stall instead of the illustration ----
# Lego behind the stall at a Christmas market, under bare bulbs (nottanrop-1-7)
clipping(R+'nottanrop-1-7.webp', (240, 520, 1365, 1900), 560, 'anm-bod', spot='orange', cell=5, seed=21, border=16, contrast=1.0, lift=.62, spot_amt=.8)
# the tasting tray: Mandelykke, Sunntella, Cashewdrøm and the «Smaksprøve» sign (omoss-06-hand-til-hand-1)
# a product shot: natural colour, cut out like a magazine photo (codex §8)
clipping(R+'omoss-06-hand-til-hand-1.jpg', (60, 160, 1560, 1068), 460, 'anm-smak', spot=None, seed=23, shape='scissor')
