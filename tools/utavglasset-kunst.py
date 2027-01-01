#!/usr/bin/env python3
"""Pictures for «Ut av glasset» (src/utavglasset.js).

--stedfortreder   STAND-IN art for the rough cut: today's kitchen picture cut up, a plain tile wall drawn by code.
                  Goes to prototype/ut-av-glasset/ and never to assets/. Lego and the room are to be redrawn (spec: Art to draw).

Scene units: bred 2400 x 1350, mobil 1080 x 1920 (the same as src/utavglasset/kunst.js). The phone room has 300 more of floor below:
the scene is lifted there when the card would cover Lego.
"""
import subprocess, io, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

R = pathlib.Path(__file__).resolve().parent.parent
UT = R / "prototype/ut-av-glasset"
BLEKK, PAPIR = (27, 17, 8), (251, 247, 243)
rng = np.random.default_rng(1965)


def fra_git(sti, commit="62239f7"):
    return Image.open(io.BytesIO(subprocess.run(["git", "show", f"{commit}:{sti}"], cwd=R, check=True, capture_output=True).stdout)).convert("RGB")


def maske(str_, flater, s):  # polygons in the 1600 px picture's own pixels, drawn at scale s
    m = Image.new("L", str_, 0); d = ImageDraw.Draw(m)
    for f in flater: d.polygon([(x * s, y * s) for x, y in f], fill=255)
    return m


def krem(b, fro):  # the bare cream wall, as flood filled from a few seeds: everything ink closes off stays
    a = np.asarray(b.filter(ImageFilter.MedianFilter(5))).astype(int)
    lys = ((a[..., 0] > 226) & (a[..., 1] > 212) & (a[..., 2] > 178) & (a[..., 0] - a[..., 2] < 62)).astype(np.uint8) * 255
    m = Image.fromarray(lys).copy()
    for p in fro:
        if m.getpixel(p) == 255: ImageDraw.floodfill(m, p, 128)
    return np.asarray(m) == 128


def raster(bilde, mork, farge=BLEKK, p=9):  # 45 degree halftone; mork: 0..1 per pixel
    h, w = mork.shape; y, x = np.mgrid[0:h, 0:w]; u, v = (x + y) / p * .7071 * 1.4142, (x - y) / p * .7071 * 1.4142
    d = np.hypot((u % 1) - .5, (v % 1) - .5); dekk = np.clip((np.sqrt(np.clip(mork, 0, 1)) * .62 - d) * p * .55 + .5, 0, 1)[..., None]
    return bilde * (1 - dekk) + np.array(farge) * dekk


def korn(a, n=3):
    return np.clip(a + rng.normal(0, n, a.shape[:2])[..., None], 0, 255).astype(np.uint8)


def vegg(w, h, f, planker):
    a = np.zeros((h, w, 3)); mork = np.zeros((h, w)); toner = np.array([(168, 217, 204), (178, 222, 210), (158, 210, 196), (190, 230, 219)])
    for y in range(0, h, f):
        for x in range(0, w, f):
            t = toner[rng.integers(4)]; a[y:y + f, x:x + f] = t; hh, ww = a[y:y + f, x:x + f].shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww] / f
            mork[y:y + f, x:x + f] = np.clip((xx * .55 + yy * .75 - .74) * .62, 0, .3)
            lys = (np.abs(xx - .13) < .018) & (yy > .14) & (yy < .5 + .2 * rng.random()) | (np.abs(yy - .13) < .018) & (xx > .14) & (xx < .42)
            a[y:y + f, x:x + f][lys] = (236, 246, 240)
    a = raster(a, mork, (58, 104, 96)); b = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(b)
    for x in range(0, w + 1, f): d.line([(x, 0), (x, h)], fill=BLEKK, width=4)
    for y in range(0, h + 1, f): d.line([(0, y), (w, y)], fill=BLEKK, width=4)
    for n, (px, py, pw, ph) in enumerate(planker):
        d.rectangle([px, py, px + pw, py + ph], fill=[(196, 154, 108), (205, 164, 117), (186, 143, 98)][n % 3], outline=BLEKK, width=5)
        for k in range(4):
            yy = py + ph * (.2 + .2 * k) + rng.integers(-5, 5); x = 0
            while x < pw: l = int(rng.integers(90, 380)); d.line([(x, yy), (x + l, yy + rng.integers(-3, 4))], fill=(116, 78, 44), width=3); x += l + int(rng.integers(40, 260))
    a = np.asarray(b).astype(float); m = np.zeros((h, w))
    for px, py, pw, ph in planker: m[py:py + ph, px:px + pw] = np.clip((np.arange(min(ph, h - py)) / ph - .62) * .8, 0, .3)[:, None]
    return Image.fromarray(korn(raster(a, m, (90, 58, 28))))


def gulv(w, h, skraa=-.16, bredde=74):  # plain floorboards
    a = np.full((h, w, 3), (233, 196, 133.)); b = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(b)
    for n, y0 in enumerate(range(-int(w * abs(skraa)) - bredde, h + int(w * abs(skraa)) + bredde, bredde)):
        y = y0 + int(w * abs(skraa)); g = rng.integers(-9, 9); d.polygon([(0, y), (w, y + w * skraa), (w, y + w * skraa + bredde), (0, y + bredde)], fill=(233 + g, 196 + g, 133 + g)); d.line([(0, y), (w, y + w * skraa)], fill=BLEKK, width=4)
        for k in range(3): x = int(rng.integers(0, w)); l = int(rng.integers(60, 260)); yy = y + bredde * (.3 + .2 * k); d.line([(x, yy + x * skraa), (x + l, yy + (x + l) * skraa)], fill=(150, 104, 58), width=2)
        x = int(rng.integers(0, w)); d.line([(x, y + x * skraa), (x + 4, y + bredde + x * skraa)], fill=BLEKK, width=3)
    yy, xx = np.mgrid[0:h, 0:w]; return Image.fromarray(korn(raster(np.asarray(b).astype(float), np.clip(.16 - yy / h * .3, 0, .2), (128, 78, 40))))


# --- where things are in today's picture (1600 x 893)
MASKIN = [(742, 330), (778, 305), (940, 307), (943, 330), (948, 352), (953, 361), (965, 364), (969, 372), (980, 368), (991, 377), (990, 391), (980, 396), (967, 393), (976, 420), (983, 440), (986, 432), (980, 426), (975, 402), (985, 397), (997, 398), (1001, 410), (998, 385), (1003, 374), (1012, 372), (1019, 380), (1018, 398), (1023, 402), (1028, 390), (1037, 384), (1044, 390), (1043, 403), (1036, 416), (1029, 422), (1023, 434), (1027, 440), (1026, 494), (742, 520)]
HULL = [(945, 447), (946, 400), (956, 403), (980, 480), (922, 470), (928, 448)]
BENK = [(28, 541), (110, 528), (340, 500), (440, 495), (580, 481), (745, 467), (900, 452), (921, 470), (981, 481), (1038, 493), (1038, 507), (1030, 511), (1030, 700), (1008, 700), (1006, 688), (941, 704), (938, 760), (932, 872), (28, 872)]
ESKE = [(50, 420), (370, 410), (370, 600), (50, 600)]; GLASS = [(598, 430), (735, 430), (735, 520), (598, 520)]
LEGO = [(456, 232), (462, 210), (485, 192), (512, 190), (522, 188), (540, 196), (556, 198), (558, 230), (541, 226), (541, 270), (546, 279), (558, 290), (558, 301), (570, 304), (582, 313), (597, 330), (605, 352), (604, 372), (599, 402), (593, 430), (588, 448), (591, 468), (588, 480), (602, 484), (632, 600), (628, 640), (604, 640), (606, 850), (540, 850), (524, 866), (430, 860), (432, 820), (466, 815), (466, 700), (446, 690), (452, 560), (332, 560), (332, 470), (362, 468), (374, 430), (398, 404), (412, 378), (442, 366), (444, 345), (452, 335), (464, 326), (464, 306), (477, 297), (466, 285), (460, 262)]
HYLLER = {"venstre-oppe": [(28, 172), (457, 172), (457, 268), (28, 268)], "venstre-nede": [(28, 268), (457, 268), (457, 388), (28, 388)], "hoyre": [(556, 150), (896, 150), (896, 232), (925, 236), (925, 262), (896, 276), (870, 308), (800, 308), (778, 303), (742, 420), (612, 420), (600, 318), (556, 300)]}
SKRIKE = [(641, 462), (652, 456), (663, 453), (670, 445), (680, 438), (707, 440), (710, 450), (722, 455), (733, 445), (742, 415), (752, 388), (754, 356), (760, 361), (762, 375), (768, 335), (773, 340), (776, 358), (785, 333), (791, 337), (790, 356), (804, 338), (806, 346), (803, 360), (816, 349), (818, 356), (812, 375), (827, 366), (828, 372), (818, 390), (830, 382), (829, 391), (820, 404), (828, 403), (821, 415), (825, 416), (817, 427), (822, 430), (821, 450), (812, 475), (800, 493), (790, 497), (783, 504), (789, 512), (815, 522), (840, 531), (850, 542), (852, 552), (848, 568), (838, 578), (821, 584), (806, 583), (795, 575), (768, 536), (760, 531), (757, 541), (745, 552), (732, 557), (727, 566), (709, 570), (700, 577), (693, 574), (686, 581), (666, 583), (652, 588), (632, 588), (612, 583), (592, 572), (574, 564), (597, 543), (640, 528), (665, 509), (687, 494), (683, 484), (676, 474), (662, 477), (650, 481), (642, 472)]


def lagre(b, navn, q=72):
    f = UT / f"{navn}.webp"; b.save(f, quality=q, method=6, alpha_quality=80); print(f"{f.name:32} {b.size[0]}x{b.size[1]}  {f.stat().st_size // 1024} kB"); return f.stat().st_size


def stedfortreder():
    UT.mkdir(parents=True, exist_ok=True); D = fra_git("webflow/produkter-v3/verksted/venter-desktop-2400.webp") if (R / ".git").exists() else None
    s = D.width / 1600; liten = D.resize((1600, round(D.height / s)), Image.LANCZOS)
    bar = krem(liten, [(300, 120), (700, 90), (500, 170), (620, 440), (700, 400), (540, 250), (400, 400), (100, 400), (740, 300), (560, 250), (470, 400), (250, 400), (350, 480), (420, 430), (765, 420), (600, 200), (770, 450), (730, 410), (610, 350), (660, 350), (700, 350), (548, 210), (550, 220), (355, 440), (592, 200), (870, 290), (200, 265), (440, 300)])
    bar = np.asarray(Image.fromarray(bar.astype(np.uint8) * 255).resize(D.size, Image.BILINEAR)) / 255.
    def kutt(flater, hull=(), helt=()):
        m = np.asarray(maske(D.size, flater, s)) / 255. * (1 - bar)
        if helt: m = np.maximum(m, np.asarray(maske(D.size, helt, s)) / 255.)
        if hull: m = m * (1 - np.asarray(maske(D.size, hull, s)) / 255.)
        b = D.convert("RGBA"); b.putalpha(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))); return b
    rom = kutt([MASKIN, ESKE, GLASS], [HULL], [BENK]); lego = kutt([LEGO]); hyller = {k: kutt([f]) for k, f in HYLLER.items()}
    def legg(b, lerret, k, x0, y0, X0, Y0):  # picture pixel (x0,y0) lands on (X0,Y0), k units per picture pixel
        t = b.resize((round(b.width * k / s), round(b.height * k / s)), Image.LANCZOS); lag = Image.new("RGBA", lerret.size); lag.paste(t, (round(X0 - x0 * k), round(Y0 - y0 * k))); lerret.alpha_composite(lag)
    formater = {
        "bred": dict(w=2400, h=1350, k=1.553, fra=(31, 872), til=(0, 1352), gulv=1056, flis=96, planker=[(0, 0, 2400, 96), (0, 864, 2400, 96), (0, 960, 2400, 100)], vh=1060, ut=.72),
        "mobil": dict(w=1080, h=1920, k=1.25, fra=(270, 862), til=(0, 1352), gulv=1128, flis=108, planker=[(0, 0, 1080, 56), (0, 920, 1080, 108), (0, 1028, 1080, 108)], vh=1136, ut=.75, under=300)}
    for navn, F in formater.items():
        S = (F["w"], F["h"] + F.get("under", 0)); px = lambda b, u=F["ut"]: b.resize((round(b.width * u), round(b.height * u)), Image.LANCZOS)
        r = Image.new("RGBA", S); g = gulv(F["w"], S[1] - F["gulv"]).convert("RGBA"); r.paste(g, (0, F["gulv"])); d = ImageDraw.Draw(r); d.line([(0, F["gulv"]), (F["w"], F["gulv"])], fill=BLEKK, width=6)
        legg(rom, r, F["k"], *F["fra"], *F["til"]); top = r.getbbox()[1]; r = r.crop((0, top, *S)); print(navn, "rom y", top, "h", r.height); n = lagre(px(r), f"{navn}-rom", 66 if navn == "bred" else 56)
        l = Image.new("RGBA", S); legg(lego, l, F["k"], *F["fra"], *F["til"]); bb = l.getbbox(); print(navn, "lego", bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); n += lagre(px(l.crop(bb)), f"{navn}-lego", 70)
        n += lagre(px(vegg(F["w"], F["vh"], F["flis"], F["planker"])), f"{navn}-vegg", 42)
        for k, b in hyller.items():
            h = Image.new("RGBA", S); legg(b, h, F["k"], *F["fra"], *F["til"]); bb = h.getbbox()
            if bb and bb[2] - bb[0] > 60: print(navn, "hylle", k, bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); n += lagre(px(h.crop(bb)), f"{navn}-hylle-{k}", 66)
        v = Image.open(R / "prototype/nv/nan-hero-notteverden-stratosfaere-2000.webp").convert("RGB")
        n += lagre(v.resize((1800, 900), Image.LANCZOS) if navn == "bred" else v.crop((500, 0, 1500, 1000)).resize((900, 900), Image.LANCZOS), f"{navn}-verden", 38 if navn == "bred" else 48); print(navn, "sum", n // 1024, "kB")
    h = Image.open(R / "carousel/art/nan-ill-heltnotta-flyr-tom-1024.webp").convert("RGBA"); lagre(h.resize((700, 478), Image.LANCZOS), "helt", 66)
    M = fra_git("webflow/produkter-v3/verksted/venter-mobil-1080.webp"); b = M.convert("RGBA"); sm = M.width / 893; b.putalpha(maske(M.size, [SKRIKE], sm).filter(ImageFilter.GaussianBlur(.6))); lagre(b.crop(b.getbbox()), "skrike", 70)


if __name__ == "__main__":
    if "--stedfortreder" in sys.argv: stedfortreder()
    else: print(__doc__)
