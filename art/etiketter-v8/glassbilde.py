"""Glassbilde: the jar pictures for the web (shop cards, gift packs, product pages), drawn from the rendered labels in out/.
Same cylinder projection as oversikt.py, but dressed for the shop window (Lego 29 Dec 2026: «i like the graphics, only change is
the lid has no stripes, it is clean copper lid … more glass texture and textured paste inside, more realism to the fact that it
is artificial»): a smooth copper lid, a glass wall and thick glass base you can see, the spread inside with its own swirl and
a few air bubbles, highlights from the upper left, a contact shadow to the lower right, and print grain over all of it.
Run from this folder (after etiketter.js):  python3 glassbilde.py [produkt …] [--g 250] [--bredde 640] [--ut <mappe>] [--uten-skygge]
  [--stil ellco|drypp] [--lokk svart]: the labels from gamle-etiketter.js (today's jars) on a black lid"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, "out")
PXMM = 300 / 25.4
IDS = ["mandelykke", "sunntella", "cashewdrom", "jordbaer", "matcha", "pistasjel", "kastanjetta", "hjernetrim", "chillimangaro", "solbaer"]
# d, H (glass), panel, lid Ø, lid skirt (from oversikt.py, Bricol's main dimensions)
STR = {85: (59.8, 60, 40.6, 68, 9), 120: (69.3, 53.2, 28.8, 69, 15), 230: (63.2, 113, 87.4, 68, 9), 250: (85.4, 68.9, 42.9, 85, 15),
       350: (77.3, 114.5, 93, 85, 11), 400: (85.4, 94.5, 66, 85, 15), 700: (85.4, 154.8, 126.5, 85, 15)}
HAEL = 5.0
# the spread seen through the glass: base colour, and the darker/lighter tones its swirl moves between
INNHOLD = {"mandelykke": (184, 104, 46), "sunntella": (64, 34, 22), "cashewdrom": (232, 216, 186), "jordbaer": (224, 160, 164),
           "matcha": (126, 164, 50), "pistasjel": (114, 128, 58), "kastanjetta": (122, 74, 46), "hjernetrim": (138, 106, 72),
           "chillimangaro": (224, 160, 80), "solbaer": (107, 48, 80)}
# Lego 29 Dec 2026: «pistasjel has slightly darker green color, sunntella is little darker in glass, cashewdrøm is almost like pastel
# dark red/pink, mandelykke you know, this vibrant brown/orange with tiny perks of the ground skin / matcha is quite vibrant green,
# almost matches the brand color, all of the creams have texture». Lego 29 Dec: «Cashewdrøm cream».
# Matcha is olive since 1 Jan 2027 (Lego: «Keep the olive»): tools/hero-glass/rekk/glass230.py sets (148, 144, 90); use that for new pictures.
# flecks in the cream: (colour, how many per cm², size in mm)
FLEKKER = {"mandelykke": ((92, 46, 20), 26, .22), "pistasjel": ((70, 66, 34), 6, .18), "matcha": ((70, 98, 30), 8, .14),
           "solbaer": ((54, 20, 40), 10, .2), "jordbaer": ((178, 90, 96), 8, .16)}
BLEKK = np.array([27, 17, 8], np.float32)  # brown-darkest, the key ink


def stoy(h, w, rng, skalaer=((3, .5), (9, .3), (28, .2)), strekk=(1, 1)):
    """fractal noise in [-1, 1]; strekk stretches the blobs (x, y) so the spread reads as smeared, not cloudy"""
    acc = np.zeros((h, w), np.float32)
    for sk, vekt in skalaer:
        gh, gw = max(2, int(h / sk / strekk[1])), max(2, int(w / sk / strekk[0]))
        g = Image.fromarray((rng.random((gh, gw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += (np.asarray(g, np.float32) / 127.5 - 1) * vekt
    return np.clip(acc, -1, 1)


def glass(i, g=250, S=12, frø=7, skygge=True, stil="v8", lokk="kobber"):
    d, H, panel, LD, LH = STR[g]
    r = d / 2
    rng = np.random.default_rng(frø + IDS.index(i))
    lab_im = Image.open(os.path.join(OUT, f"nan-etikett-{stil}-{i}-{g}g.png")).convert("RGB")
    b, h = lab_im.width / PXMM, lab_im.height / PXMM
    W, Ht = max(d, LD) + 14, H + 3 + 9  # room for the shadow to the lower right
    w_, h_ = round(W * S), round(Ht * S)
    cx = (max(d, LD) + 4) / 2
    y0 = lambda y: round((Ht - 6 - y) * S)  # mm from the base → px from the top
    X = lambda x: round((cx + x) * S)
    lt = H + 3
    nakke = min(LD - 4, d)
    skulder = HAEL + panel + 2

    # --- silhouettes: the glass, and the spread inside it (wall 2 mm, base 4.5 mm thick)
    def form(inn, bunn, topp):
        m = Image.new("L", (w_, h_), 0); dr = ImageDraw.Draw(m)
        rr = r - inn
        dr.rounded_rectangle([X(-rr), y0(skulder + 2), X(rr), y0(bunn)], radius=round((5 - inn * .6) * S), fill=255)
        nk = nakke / 2 - inn
        dr.polygon([(X(-rr), y0(skulder)), (X(rr), y0(skulder)), (X(nk), y0(topp)), (X(-nk), y0(topp))], fill=255)
        return np.asarray(m, np.float32) / 255
    glassm = form(0, 0, H - LH + 2)
    fyll = H - LH + 1.5  # the spread stops just under the neck, with a little air
    pasta = form(1.4, 4.5, fyll)
    xs = (np.arange(w_) / S - cx) / r
    ys = np.arange(h_)[:, None]
    rund = np.sqrt(np.clip(1 - xs ** 2, 0, 1))[None, :]  # how much the surface faces us

    # --- the spread: base colour, smeared swirl, a lighter oily sheen, a few bubbles, cylinder shading
    c = np.array(INNHOLD[i], np.float32)
    # a cream, not a liquid: soft lumps where the spoon pressed it in, a fine short grain, a satin sheen only on the crests
    n1 = stoy(h_, w_, rng, skalaer=((2.5 * S, .5), (6 * S, .35), (14 * S, .15)), strekk=(2.2, 1))
    korn = np.asarray(Image.fromarray(((stoy(h_, w_, rng, skalaer=((.25 * S, 1),)) + 1) * 127.5).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.12 * S)), np.float32) / 127.5 - 1
    # light from the upper left on the lumps: shade by the slope of n1, which makes them read as relief
    gy, gx = np.gradient(n1)
    relieff = np.clip(-(gx + gy) * S * 2.2, -1, 1)
    tone = 1 + .07 * n1 + .05 * korn + .12 * relieff
    mørk = np.clip(1.35 - c.mean() / 190, .45, 1)                  # pale spreads (pistachio, cashew) get softer sheen
    lys = np.clip(relieff - .35, 0, 1)[..., None] * 70 * mørk
    farge = c[None, None] * tone[..., None] + lys
    # ground skin and other flecks in the cream
    if i in FLEKKER:
        fc, tett, st = FLEKKER[i]
        antall = int(tett * (d / 10) * (fyll / 10))
        fl = Image.new("L", (w_, h_), 0); fd = ImageDraw.Draw(fl)
        for _ in range(antall):
            fx, fy = rng.uniform(-r, r), rng.uniform(4.5, fyll)
            rr = st * S * rng.uniform(.5, 1.4) / 2
            fd.ellipse([X(fx) - rr * rng.uniform(.7, 1.6), y0(fy) - rr, X(fx) + rr * rng.uniform(.7, 1.6), y0(fy) + rr], fill=int(rng.uniform(150, 255)))
        fl = np.asarray(fl.filter(ImageFilter.GaussianBlur(.04 * S)), np.float32)[..., None] / 255
        farge = farge * (1 - fl) + np.array(fc, np.float32) * fl
    farge *= (.55 + .45 * rund)[..., None]
    # bubbles pressed against the glass: dark ring, light speck
    for _ in range(int(rng.integers(5, 9))):
        bx, by = rng.uniform(-r * .8, r * .8), rng.uniform(5.5, fyll - 1)
        rad = rng.uniform(.35, 1.0) * S
        yy, xx = np.ogrid[:h_, :w_]
        dd = np.sqrt((xx - X(bx)) ** 2 + (yy - y0(by)) ** 2)
        ring = np.exp(-((dd - rad) / (rad * .28)) ** 2)[..., None]
        prikk = np.exp(-((dd - rad * .35) / (rad * .3)) ** 2)[..., None] * (dd < rad)[..., None]
        farge = farge * (1 - .35 * ring) + 255 * .45 * prikk
    # the surface of the spread at the fill line: a lighter, slightly wavy meniscus
    men = y0(fyll) + (np.sin(np.arange(w_) / S * .9 + rng.uniform(0, 6)) * .35 * S).astype(int)
    band = np.exp(-((ys - men[None, :] - .5 * S) / (.45 * S)) ** 2)[..., None]
    farge = farge * (1 + .25 * band)

    # --- the glass where there is no spread: wall, thick base, air in the neck. Glass tinted by what's behind it.
    glassfarge = (np.array([206, 214, 210], np.float32) * .85 + c * .15)[None, None] * (.8 + .2 * rund)[..., None]
    img = np.zeros((h_, w_, 3), np.float32)
    alfa = glassm.copy()
    img[:] = glassfarge
    img = img * (1 - pasta[..., None]) + farge * pasta[..., None]
    gl_kun = glassm * (1 - pasta)
    alfa = np.where(gl_kun > .5, .34 + .3 * (1 - rund[0])[None, :], alfa) * glassm   # clear in the middle, denser where the wall turns away             # the empty glass lets a little of the page through
    # refraction at the wall: the inner edge of the spread darkens, the glass edge brightens
    kant_p = np.asarray(Image.fromarray((pasta * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7 * S)), np.float32) / 255
    img *= (1 - .28 * np.clip(pasta - kant_p, 0, 1) * 4)[..., None]
    kant_g = np.clip(glassm - np.asarray(Image.fromarray((glassm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5 * S)), np.float32) / 255, 0, 1) * 3
    img = img * (1 - .5 * kant_g[..., None]) + BLEKK * .5 * kant_g[..., None]

    # --- the neck threads under the lid
    for k in range(3):
        yk = y0(H - LH + 3 + k * 2.6)
        img[yk:yk + max(1, round(.35 * S)), X(-nakke / 2):X(nakke / 2)] *= .82

    # --- the label on a true cylinder
    C = 2 * math.pi * r
    ly1 = HAEL + (panel - h) / 2
    px = np.arange(X(-r), X(r))
    xm = np.clip((px / S - cx) / r, -.9999, .9999)
    th = np.arcsin(xm)
    xl = (b / 2 + r * th) % C
    ok = xl < b
    la = np.asarray(lab_im)
    rows = np.arange(y0(ly1 + h), y0(ly1))
    ly = np.clip((((rows / S) - (Ht - 6 - ly1 - h)) * PXMM).astype(int), 0, la.shape[0] - 1)
    lx = np.clip((xl * PXMM).astype(int), 0, la.shape[1] - 1)
    patch = la[ly][:, lx].astype(np.float32) * (.68 + .32 * np.cos(th))[None, :, None]
    sl = (slice(rows[0], rows[-1] + 1), slice(px[0], px[-1] + 1))
    img[sl] = np.where(ok[None, :, None], patch, img[sl])
    alfa[sl] = np.where(ok[None, :], 1, alfa[sl])
    # the label's paper edge, a hairline shadow on the glass under it
    for yy in (rows[0], rows[-1]):
        img[yy - 1:yy + 1, px[0]:px[-1] + 1] *= .8

    # --- light on the glass (over the label too: it sits under the curve of the light): from the upper left
    streif = lambda x0, bredde, styrke: np.exp(-((xs - x0) / bredde) ** 2)[None, :, None] * styrke
    lysglass = streif(-.56, .1, 70) + streif(-.40, .025, 95) + streif(.82, .035, 45)
    vert = np.clip((ys - y0(skulder - 1)) / (3 * S), 0, 1) * np.clip((y0(2) - ys) / (3 * S), 0, 1)
    dempet = np.ones((h_, w_), np.float32); dempet[sl] = np.where(ok[None, :], .45, 1)   # softer on the paper
    img += lysglass * vert[..., None] * (glassm * dempet)[..., None]
    # a bright arc on the shoulder
    sk = np.exp(-((ys - y0(skulder + 1.2)) / (.6 * S)) ** 2) * np.exp(-((xs + .35) / .3) ** 2)[None, :]
    img += sk[..., None] * 80 * glassm[..., None]
    # the thick base: a light refracted band and a dark line where the glass meets the table
    bb = np.exp(-((ys - y0(2.2)) / (.9 * S)) ** 2) * (.4 + .6 * rund)
    img += bb[..., None] * 55 * glassm[..., None]

    # --- the lid: clean copper, no ribs. Metal reads by its reflections: dark, warm mid, a sharp highlight, a cool rim light
    lw, lh = round(LD * S), round(LH * S)
    u = np.linspace(-1, 1, lw)
    tv = np.linspace(0, 1, lh)[:, None]
    # lokk="svart": the black screw lid the jars have today (gamle-etiketter.js), lit the same way
    k_m, k_d, k_l, k_h = map(lambda v: np.array(v, np.float32), ([178, 100, 58], [92, 44, 22], [236, 170, 122], [255, 228, 196]) if lokk != "svart"
                             else ([46, 42, 38], [20, 18, 16], [92, 86, 80], [205, 200, 192]))
    t = .5 + .5 * np.cos(np.clip(u, -1, 1) * math.pi * .5)[None, :] ** 2 - .15
    met = k_d + (k_m - k_d) * np.clip(t * 1.4, 0, 1)[..., None]
    met = met + (k_l - k_m) * np.exp(-((u + .38) / .16) ** 2)[None, :, None] + (k_h - k_l) * np.exp(-((u + .36) / .04) ** 2)[None, :, None] * .9
    met = met + np.array([60, 70, 80], np.float32) * np.exp(-((u - .72) / .07) ** 2)[None, :, None] * .5
    met = met * (1 - .22 * tv[..., None]) + np.exp(-(tv / .09) ** 2)[..., None] * 55   # top bevel catches the light
    met = met * (1 - .4 * np.exp(-((1 - tv) / .06) ** 2)[..., None])                      # dark bottom edge
    met += stoy(lh, lw, rng, skalaer=((1.5, 1),), strekk=(14, 1))[..., None] * 4       # a whisper of brushing, nothing more
    lmask = Image.new("L", (lw, lh), 0)
    ImageDraw.Draw(lmask).rounded_rectangle([0, 0, lw - 1, lh - 1], radius=round(2.2 * S), fill=255)
    lm = np.asarray(lmask, np.float32) / 255
    lx0, ly0_ = X(-LD / 2), y0(lt)
    reg = (slice(ly0_, ly0_ + lh), slice(lx0, lx0 + lw))
    img[reg] = img[reg] * (1 - lm[..., None]) + met * lm[..., None]
    alfa[reg] = np.maximum(alfa[reg], lm)
    # ink contour around lid and glass, thin, like the label art
    sil = np.maximum(glassm, np.pad(lm, ((ly0_, h_ - ly0_ - lh), (lx0, w_ - lx0 - lw))))
    ytre = np.asarray(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)), np.float32) / 255
    kontur = np.clip(ytre - sil, 0, 1)
    img = img * (1 - kontur[..., None]) + BLEKK * kontur[..., None]
    alfa = np.maximum(alfa, kontur * .9)

    # --- print grain and a 1 px plate offset of the shadows (the codex: printed, not rendered)
    korn = stoy(h_, w_, rng, skalaer=((1, 1),))
    img *= (1 + .05 * korn)[..., None]

    jar = np.dstack([np.clip(img, 0, 255), np.clip(alfa, 0, 1) * 255]).astype(np.uint8)
    jar = Image.fromarray(jar, "RGBA")
    # contact shadow to the lower right (left out for a jar held in a paw: --uten-skygge)
    if not skygge:
        return jar.crop(jar.getbbox())
    sk = Image.new("L", (w_, h_), 0)
    ImageDraw.Draw(sk).ellipse([X(-r + 3), y0(1.6), X(r + 6), y0(-3.2)], fill=110)
    sk = sk.filter(ImageFilter.GaussianBlur(1.6 * S))
    skygge = Image.new("RGBA", (w_, h_), (27, 17, 8, 0)); skygge.putalpha(sk)
    skygge.alpha_composite(jar)
    return skygge.crop(skygge.getbbox())


if __name__ == "__main__":
    a = sys.argv[1:]
    g = int(a[a.index("--g") + 1]) if "--g" in a else 250
    bredde = int(a[a.index("--bredde") + 1]) if "--bredde" in a else 640
    ut = a[a.index("--ut") + 1] if "--ut" in a else os.path.join(OUT, "glassbilde")
    ids = [x for x in a if x in IDS] or IDS
    os.makedirs(ut, exist_ok=True)
    for i in ids:
        stil = a[a.index("--stil") + 1] if "--stil" in a else "v8"
        lokk = a[a.index("--lokk") + 1] if "--lokk" in a else "kobber"
        im = glass(i, g, skygge="--uten-skygge" not in a, stil=stil, lokk=lokk)
        im = im.resize((bredde, round(im.height * bredde / im.width)), Image.LANCZOS)
        im.save(os.path.join(ut, f"nan-glass-{i}-{g}g" + ("" if stil == "v8" else "-" + stil) + ".webp"), quality=86, method=6)
        print(i, im.size)
