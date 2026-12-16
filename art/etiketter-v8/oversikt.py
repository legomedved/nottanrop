"""Oversikt v8: the pictures for the one-screen system board on the Emballasjesystem canvas.
Builds, from the rendered labels in out/ (run etiketter.js, lokk.js, gave.js, segl.js first):
  out/oversikt/glass.webp      seven jars to scale, front (label) and back (seal strip in the label gap)
  out/oversikt/lokk.webp       the four lids from above with lid label and the strip's end, plus flat art
  out/oversikt/rad-<id>.webp   one row per flavour: 85 · 120 · 230 · 250 · 350 · 400 · 700 g, to scale
  out/oversikt/gave-<ed>.webp  one row per gift edition: 3 × 85 … 400 g
The jar and lid shapes are schematic (glass, shoulder and lid drawn from Bricol's main dimensions);
the label sits on a true cylinder projection. Run from this folder:  python3 oversikt.py"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, "out")
O = os.path.join(OUT, "oversikt")
os.makedirs(O, exist_ok=True)
PXMM = 300 / 25.4  # label renders are 300 dpi

IDS = ["mandelykke", "sunntella", "cashewdrom", "jordbaer", "matcha", "pistasjel", "kastanjetta", "hjernetrim", "chillimangaro", "solbaer"]
G = [85, 120, 230, 250, 350, 400, 700]
# d, H (glass), panel, lid Ø, lid skirt, lid finish
STR = {85: (59.8, 60, 40.6, 68, 9, "sort"), 120: (69.3, 53.2, 28.8, 69, 15, "kobber"), 230: (63.2, 113, 87.4, 68, 9, "sort"),
       250: (85.4, 68.9, 42.9, 85, 15, "kobber"), 350: (77.3, 114.5, 93, 85, 11, "sort"), 400: (85.4, 94.5, 66, 85, 15, "kobber"),
       700: (85.4, 154.8, 126.5, 85, 15, "kobber")}
HAEL = 5.0  # mm from the base to the straight panel (inference)
INNHOLD = {"mandelykke": (168, 105, 58), "sunntella": (92, 50, 32), "cashewdrom": (228, 208, 172), "jordbaer": (232, 176, 178),
           "matcha": (170, 186, 120), "pistasjel": (146, 156, 84), "kastanjetta": (122, 74, 46), "hjernetrim": (138, 106, 72),
           "chillimangaro": (224, 160, 80), "solbaer": (107, 48, 80)}
FRONT = ["mandelykke", "pistasjel", "sunntella", "jordbaer", "hjernetrim", "chillimangaro", "solbaer"]  # one flavour per size

lab = lambda i, g: Image.open(os.path.join(OUT, f"nan-etikett-v8-{i}-{g}g.png")).convert("RGB")
segl = Image.open(os.path.join(OUT, "nan-segl-v8-12x60.png")).convert("RGB")


def lokkfarge(f, w, h):
    """lid skirt as a horizontal gradient strip"""
    x = np.linspace(-1, 1, w)
    if f == "sort":
        c0, c1 = np.array([24, 22, 21]), np.array([92, 88, 84])
    else:
        c0, c1 = np.array([110, 56, 28]), np.array([232, 166, 120])
    t = np.clip(1 - np.abs(x + 0.35) ** 0.8, 0, 1)[:, None]
    row = (c0 + (c1 - c0) * t).astype(np.uint8)
    return Image.fromarray(np.repeat(row[None], h, axis=0))


def glass(i, g, phi, S):
    """phi = how far the jar is turned, in degrees: 0 front, 90 one side, 180 back (seam and strip), 270 the other side"""
    """one jar in elevation at S px/mm; returns RGBA"""
    d, H, panel, LD, LH, LF = STR[g]
    r = d / 2
    lab_im = lab(i, g)
    b, h = lab_im.width / PXMM, lab_im.height / PXMM
    W = max(d, LD) + 4
    Ht = H + 3 + 2
    im = Image.new("RGBA", (round(W * S), round(Ht * S)), (0, 0, 0, 0))
    cx = W / 2
    y0 = lambda y: round((Ht - y) * S)  # mm from the base → px from the top
    # glass body (content colour seen through glass), shoulder and neck
    nakke = min(LD - 4, d)
    skulder = HAEL + panel + 2
    body = Image.new("RGBA", im.size, (0, 0, 0, 0))
    dr = ImageDraw.Draw(body)
    c = INNHOLD[i] + (255,)
    dr.rounded_rectangle([round((cx - r) * S), y0(skulder + 2), round((cx + r) * S), y0(0)], radius=round(5 * S), fill=c)
    dr.polygon([(round((cx - r) * S), y0(skulder)), (round((cx + r) * S), y0(skulder)), (round((cx + nakke / 2) * S), y0(H - LH + 2)), (round((cx - nakke / 2) * S), y0(H - LH + 2))], fill=c)
    dr.rectangle([round((cx - nakke / 2) * S), y0(H), round((cx + nakke / 2) * S), y0(H - LH + 2)], fill=(200, 196, 188, 255))
    # cylindrical shading over the body
    arr = np.array(body).astype(np.float32)
    xs = (np.arange(im.width) / S - cx) / r
    sh = np.where(np.abs(xs) < 1, 0.62 + 0.38 * np.sqrt(np.clip(1 - xs ** 2, 0, 1)), 1)
    arr[..., :3] *= sh[None, :, None]
    body = Image.fromarray(arr.clip(0, 255).astype(np.uint8))
    im.alpha_composite(body)
    # the label on a true cylinder: column x ↔ arc u = rθ (front) or πr + rθ (back)
    C = 2 * math.pi * r
    ly1 = HAEL + (panel - h) / 2  # label bottom, centred in the panel
    px = np.arange(round((cx - r) * S), round((cx + r) * S))
    xm = np.clip((px / S - cx) / r, -0.9999, 0.9999)
    th = np.arcsin(xm)
    u = r * th + r * math.radians(phi)
    xl = (b / 2 + u) % C
    ok = xl < b
    la = np.array(lab_im)
    rows = np.arange(y0(ly1 + h), y0(ly1))
    ly = ((rows / S) - (Ht - ly1 - h)) * PXMM
    ly = np.clip(ly.astype(int), 0, la.shape[0] - 1)
    lx = np.clip((xl * PXMM).astype(int), 0, la.shape[1] - 1)
    patch = la[ly][:, lx].astype(np.float32)
    shade = (0.7 + 0.3 * np.cos(th))[None, :, None]
    spec = np.exp(-((xm + 0.42) / 0.09) ** 2)[None, :, None] * 60
    patch = (patch * shade + spec).clip(0, 255).astype(np.uint8)
    alpha = np.where(ok, 255, 0).astype(np.uint8)[None, :].repeat(len(rows), 0)
    lp = Image.fromarray(np.dstack([patch, alpha]), "RGBA")
    im.alpha_composite(lp, (int(px[0]), int(rows[0])))
    # glass highlight
    hl = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(hl).rounded_rectangle([round((cx - r * 0.62) * S), y0(skulder - 4), round((cx - r * 0.5) * S), y0(6)], radius=round(2 * S), fill=(255, 255, 255, 60))
    im.alpha_composite(hl.filter(ImageFilter.GaussianBlur(S * 0.8)))
    # lid
    lt = H + 3
    skj = lokkfarge(LF, round(LD * S), round(LH * S))
    mask = Image.new("L", skj.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, skj.width - 1, skj.height - 1], radius=round(1.6 * S), fill=255)
    im.paste(skj, (round((cx - LD / 2) * S), y0(lt)), mask)
    ribb = ImageDraw.Draw(im)
    for k in range(1, int(LD / 1.6)):
        x = round((cx - LD / 2 + k * 1.6) * S)
        ribb.line([(x, y0(lt) + round(1.5 * S)), (x, y0(lt - LH) - round(1.2 * S))], fill=(0, 0, 0, 38), width=max(1, round(S * 0.18)))
    # the seal strip in the label gap, wherever the seam faces the viewer: skip the rim part (8 mm + 2 mm bleed), run from the lid top down
    ts = math.pi - math.radians(phi)
    ts = (ts + math.pi) % (2 * math.pi) - math.pi
    if math.cos(ts) > 0.12:
        s = segl.rotate(-90, expand=True)  # lid end on top
        s = s.crop((round(2 * PXMM), round(10 * PXMM), s.width - round(2 * PXMM), s.height - round(2 * PXMM)))
        s = s.resize((max(2, round(12 * S * math.cos(ts))), round(50 * S)), Image.LANCZOS)
        sa = np.array(s).astype(np.float32) * 0.97
        s = Image.fromarray(sa.astype(np.uint8)).convert("RGBA")
        im.alpha_composite(s, (round((cx + r * math.sin(ts)) * S - s.width / 2), y0(lt)))
    # contact shadow
    sk = Image.new("RGBA", im.size, (0, 0, 0, 0))
    return im


def rad_glass(phi, S):
    jars = [glass(FRONT[k], g, phi, S) for k, g in enumerate(G)]
    gap = round(22 * S)
    W = sum(j.width for j in jars) + gap * (len(jars) - 1)
    Hm = max(j.height for j in jars)
    row = Image.new("RGBA", (W, Hm), (0, 0, 0, 0))
    x = 0
    for j in jars:
        row.alpha_composite(j, (x, Hm - j.height))
        x += j.width + gap
    return row


def topp(LD, LF, Dl, S):
    """lid from above with the lid label and the strip's rim end"""
    n = round((LD + 4) * S)
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    c = n / 2
    yy, xx = np.mgrid[0:n, 0:n]
    rr = np.hypot(xx - c, yy - c) / S
    base = np.array([24, 22, 21]) if LF == "sort" else np.array([168, 96, 56])
    lys = np.array([96, 92, 88]) if LF == "sort" else np.array([236, 178, 132])
    t = np.clip(1 - np.hypot(xx - c * 0.7, yy - c * 0.7) / (n * 0.9), 0, 1)[..., None]
    col = base + (lys - base) * t
    ring = (np.abs(rr - (LD / 2 - 2.6)) < 0.8)[..., None]
    col = np.where(ring, col * 0.72, col)
    a = np.where(rr <= LD / 2, 255, 0)
    im = Image.fromarray(np.dstack([col.clip(0, 255).astype(np.uint8), a.astype(np.uint8)]), "RGBA")
    li = Image.open(os.path.join(OUT, f"nan-lokk-v8-ø{Dl}.png")).convert("RGBA")
    li = li.crop((round(2 * PXMM), round(2 * PXMM), li.width - round(2 * PXMM), li.height - round(2 * PXMM))).resize((round(Dl * S), round(Dl * S)), Image.LANCZOS)
    m = Image.new("L", li.size, 0)
    ImageDraw.Draw(m).ellipse([0, 0, li.width - 1, li.height - 1], fill=255)
    im.paste(li, (round(c - li.width / 2), round(c - li.height / 2)), m)
    s = segl.rotate(90, expand=True)  # lid end at the bottom, pointing to the centre
    s = s.crop((round(2 * PXMM), s.height - round(10 * PXMM), s.width - round(2 * PXMM), s.height - round(2 * PXMM))).resize((round(12 * S), round(8 * S)), Image.LANCZOS).convert("RGBA")
    edge = c - LD / 2 * S
    im.alpha_composite(s, (round(c - 6 * S), round(edge)))
    # clip the strip to the lid
    am = np.array(im)
    am[..., 3] = np.where(rr <= LD / 2, am[..., 3], 0)
    return Image.fromarray(am)


def lagre(im, navn, maxw=None, bg=None):
    if maxw and im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    if bg:
        flat = Image.new("RGB", im.size, bg)
        flat.paste(im, mask=im.split()[3] if im.mode == "RGBA" else None)
        im = flat
    p = os.path.join(O, navn)
    im.save(p, "WEBP", quality=86, method=5)
    print(f"{navn}  {im.width}×{im.height}  {os.path.getsize(p) // 1024} kB")


PAPIR = (241, 234, 223)

# 1 · jars to scale, turned a quarter at a time: 0° front, 90°, 180° back with the strip, 270°; 8 px/mm
S = 8
rader = [rad_glass(a, S) for a in (0, 90, 180, 270)]
gap = round(14 * S)
gl = Image.new("RGBA", (rader[0].width, sum(r.height for r in rader) + gap * 3), (0, 0, 0, 0))
y = 0
for r_ in rader:
    gl.alpha_composite(r_, (0, y))
    y += r_.height + gap
lagre(gl, "glass.webp", bg=PAPIR)

# 2 · lids from above (T.O. 66 black, T.O. 66 Deep copper, T.O. 82 black, T.O. 82 Deep copper) + flat art, 8 px/mm
lids = [topp(68, "sort", 50, S), topp(69, "kobber", 50, S), topp(85, "sort", 64, S), topp(85, "kobber", 64, S)]
flat = [Image.open(os.path.join(OUT, f"nan-lokk-v8-ø{x}.png")).convert("RGBA") for x in (50, 64)]
flat = [im.resize((round(im.width / PXMM * S), round(im.height / PXMM * S)), Image.LANCZOS) for im in flat]
for im in flat:  # print file is square with 2 mm bleed: show it as the round bleed edge with a dashed die line
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).ellipse([0, 0, im.width - 1, im.height - 1], fill=255)
    im.putalpha(m)
    e = round(2 * S)
    dd = ImageDraw.Draw(im)
    for a in range(0, 360, 6):
        dd.arc([e, e, im.width - 1 - e, im.height - 1 - e], a, a + 3, fill=(58, 37, 18, 200), width=max(1, round(S * 0.25)))
sg = segl.convert("RGBA")
sg = sg.resize((round(sg.width / PXMM * S * 1.6), round(sg.height / PXMM * S * 1.6)), Image.LANCZOS)  # strip shown at 160 %
g2 = round(16 * S)
items = lids + flat
W = sum(i.width for i in items) + g2 * (len(items) - 1)
Hm = max(i.height for i in items)
lk = Image.new("RGBA", (W, Hm), (0, 0, 0, 0))
x = 0
for it in items:
    lk.alpha_composite(it, (x, (Hm - it.height) // 2))
    x += it.width + g2
lagre(lk, "lokk.webp", bg=PAPIR)
lagre(sg, "segl.webp", bg=PAPIR)

# 3 · one row per flavour, 4 px/mm, columns at fixed mm positions (the board's grid uses the same numbers)
K = 4
BRED = {85: 172, 120: 201.5, 230: 182.5, 250: 252.5, 350: 227, 400: 252.5, 700: 252.5}
GAP = 12
RW = sum(BRED.values()) + GAP * (len(G) - 1)
RH = 123.5
for i in IDS:
    row = Image.new("RGB", (round(RW * K), round(RH * K)), PAPIR)
    x = 0
    for g in G:
        l = lab(i, g)
        l = l.resize((round(l.width / PXMM * K), round(l.height / PXMM * K)), Image.LANCZOS)
        row.paste(l, (round(x * K), 0))
        x += BRED[g] + GAP
    lagre(row, f"rad-{i}.webp")
print("rad: bredde", RW, "mm  høyde", RH, "mm")

# 4 · gift editions, 5 px/mm, 6 per row
for ed in ("klassikere", "cashew"):
    gs = [85, 120, 230, 250, 350, 400]
    ims = [Image.open(os.path.join(OUT, f"nan-gave-v8-{ed}-3x{g}g.png")).convert("RGB") for g in gs]
    ims = [im.resize((1000, 500), Image.LANCZOS) for im in ims]
    row = Image.new("RGB", (6 * 1000 + 5 * 60, 500), PAPIR)
    for k, im in enumerate(ims):
        row.paste(im, (k * 1060, 0))
    lagre(row, f"gave-{ed}.webp")
