#!/usr/bin/env python3
"""Pictures for «Ut av glasset» (src/utavglasset.js), built from drawings that already exist. Nothing is generated here.

python3 tools/utavglasset-kunst.py <folder with s7aLevel8e.png, UPQPEljwny.png and JNj0MeoOq4.png, the originals from Magnific>
(needs pillow, numpy, scipy, opencv-python-headless)

Goes to assets/ut-av-glasset/ (WebP only: the repository is close to jsDelivr's 50 MB). Helt Nøtta and the jay there are not made here. Log: art/ut-av-glasset/README.md.
Prints where everything stands: copy the numbers to src/utavglasset/kunst.js (tools/utavglasset.test.mjs checks that they fit the pictures).
Scene units: bred 2400 x 1350, mobil 1080 x 1920. The phone room has 300 more of floor below: the scene is lifted there when the card would cover Lego.
"""
import subprocess, io, sys, pathlib, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

R = pathlib.Path(__file__).resolve().parent.parent
UT = R / "assets/ut-av-glasset"
BLEKK, PAPIR = (27, 17, 8), (251, 247, 243)
rng = np.random.default_rng(1965)


def fra_git(sti, commit="62239f7"):
    return Image.open(io.BytesIO(subprocess.run(["git", "show", f"{commit}:{sti}"], cwd=R, check=True, capture_output=True).stdout)).convert("RGB")


def maske(str_, flater, s):  # polygons in the 1600 px picture's own pixels, drawn at scale s
    m = Image.new("L", str_, 0); d = ImageDraw.Draw(m)
    for f in flater: d.polygon([(x * s, y * s) for x, y in f], fill=255)
    return m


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


BRUN = (92, 56, 30)
def gulv(w, h, k, til, skraa=-.175, bredde=92):  # floorboards like the ones in «Anropet v2», with the shadows of Lego and the stool. til: picture point to scene unit
    b = Image.new("RGB", (w, h)); d = ImageDraw.Draw(b); opp = int(w * abs(skraa))
    for n, y in enumerate(range(-bredde, h + opp + bredde, bredde)):
        g = int(rng.integers(-7, 8)); f = (234 + g, 200 + g, 144 + g); d.polygon([(0, y), (w, y + w * skraa), (w, y + w * skraa + bredde), (0, y + bredde)], fill=f)
        for _ in range(2): x, l, yy = int(rng.integers(0, w)), int(rng.integers(50, 200)), y + bredde * rng.uniform(.25, .75); d.line([(x, yy + x * skraa), (x + l, yy + (x + l) * skraa)], fill=(204, 160, 102), width=2)
        d.line([(0, y), (w, y + w * skraa)], fill=BRUN, width=3); x = int((n * .382 % 1) * w); d.line([(x, y + x * skraa), (x + 5, y + bredde + x * skraa)], fill=BRUN, width=3)
    a = np.asarray(b).astype(float)  # flat boards, dots only in the shadows
    m = Image.new("L", (w, h), 0); d = ImageDraw.Draw(m)
    for s in ([(780,1486),(900,1470),(1010,1480),(1090,1500),(1040,1524),(880,1526),(800,1508)], [(960,1458),(1050,1436),(1130,1440),(1180,1458),(1120,1480),(1030,1480)], [(1190,1378),(1300,1352),(1560,1330),(1700,1392),(1690,1424),(1470,1482),(1345,1492),(1300,1452)], [(0,1502),(1766,1196),(1880,1196),(1770,1232),(0,1552)]): d.polygon([til(*p) for p in s], fill=255)
    return Image.fromarray(korn(raster(a, np.asarray(m) / 255. * .36, (128, 78, 40), 8)))


def lagre(b, navn, q=72):
    f = UT / f"nan-ill-{navn}.webp"; b.save(f, quality=q, method=6, alpha_quality=85); print(f"  {f.name:48} {b.size[0]}x{b.size[1]}  {f.stat().st_size // 1024} kB"); return f.stat().st_size


def bygg(kilder):
    UT.mkdir(parents=True, exist_ok=True); her = pathlib.Path(__file__).parent; T = pathlib.Path(tempfile.mkdtemp(prefix="uag-"))
    for n in ("s7aLevel8e", "UPQPEljwny"): Image.open(kilder / f"{n}.png").convert("RGB").resize((2752, 1536), Image.LANCZOS).save(T / f"{n}.png", compress_level=1)
    P = [subprocess.Popen([sys.executable, "-I", *map(str, a)], stdout=subprocess.PIPE, text=True) for a in ((her / "utavglasset-lego.py", T / "s7aLevel8e.png", T / "lego.png"), (her / "utavglasset-rom.py", kilder / "JNj0MeoOq4.png", T / "UPQPEljwny.png", T))]
    sted = {}
    for p in P:
        for l in p.communicate()[0].splitlines(): *navn, x, y, w, h = l.split(); sted["-".join(navn)] = tuple(map(int, (x, y, w, h)))
        if p.returncode: raise SystemExit("a drawing script failed")
    lego, rom = Image.open(T / "lego.png"), Image.open(T / "rom.png"); hyller = {n: Image.open(T / f"{n}.png") for n in sted if n.startswith("hylle")}
    formater = {  # k: scene units per picture pixel; the picture point fra lands on (0, 1352)
        "bred": dict(w=2400, h=1350, k=1.553 / 1.72, fra=(53.32, 1499.84), gulv=1056, flis=96, planker=[(0, 0, 2400, 96), (0, 864, 2400, 96), (0, 960, 2400, 100)], vh=1060, ut=.8),
        "mobil": dict(w=1080, h=1920, k=1.25 / 1.72, fra=(464.4, 1482.64), gulv=1128, flis=108, planker=[(0, 0, 1080, 56), (0, 920, 1080, 108), (0, 1028, 1080, 108)], vh=1136, ut=.8, under=300)}
    for navn, F in formater.items():
        k, (fx, fy) = F["k"], F["fra"]; W, H = F["w"], F["h"] + F.get("under", 0); til = lambda x, y: ((x - fx) * k, 1352 + (y - fy) * k); print(navn); n = 0
        def legg(b, x, y, lerret):  # the picture b, its corner at picture point x, y
            X, Y = til(x, y); t = b.convert("RGBa").resize((round(b.width * k), round(b.height * k)), Image.LANCZOS).convert("RGBA"); lag = Image.new("RGBA", lerret.size); lag.paste(t, (round(X), round(Y))); lerret.alpha_composite(lag)
        def ut(b, navnet, q, stoerst=1.): b = b.convert("RGBa").resize((round(b.width * F["ut"] * stoerst), round(b.height * F["ut"] * stoerst)), Image.LANCZOS).convert("RGBA"); return lagre(b, navnet, q)
        r = Image.new("RGBA", (W, H)); r.paste(gulv(W, H - F["gulv"], k, lambda x, y: (til(x, y)[0], til(x, y)[1] - F["gulv"])).convert("RGBA"), (0, F["gulv"])); ImageDraw.Draw(r).line([(0, F["gulv"]), (W, F["gulv"])], fill=BLEKK, width=6)
        legg(rom, 0, 0, r); top = r.getbbox()[1]; print("  rom:", 0, top, W, H - top); n += ut(r.crop((0, top, W, H)), f"verksted-benk-{navn}", 62 if navn == "bred" else 50)
        for navnet, b in {"lego": lego, **hyller}.items():
            l = Image.new("RGBA", (W, H)); legg(b, sted[navnet][0], sted[navnet][1], l); q = l.getbbox(); print(f"  {navnet}:", q[0], q[1], q[2] - q[0], q[3] - q[1]); n += ut(l.crop(q), ("lego-bakfra" if navnet == "lego" else "verksted-" + navnet) + "-" + navn, 72 if navnet == "lego" else 64, 1.25 if navnet == "lego" else 1)
        n += ut(vegg(W, F["vh"], F["flis"], F["planker"]), f"verksted-vegg-{navn}", 42, .9)
        v = Image.open(R / "prototype/nv/nan-hero-notteverden-stratosfaere-2000.webp").convert("RGB")
        n += lagre(v.resize((1800, 900), Image.LANCZOS) if navn == "bred" else v.crop((500, 0, 1500, 1000)).resize((900, 900), Image.LANCZOS), f"notteverden-{navn}", 38 if navn == "bred" else 42); print("  sum", n // 1024, "kB")


if __name__ == "__main__":
    if len(sys.argv) == 2: bygg(pathlib.Path(sys.argv[1]))
    else: print(__doc__)
