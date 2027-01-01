"""Builds the pictures for the Samarbeid hero: the pier at dusk, and three cargoes that lie on top of it.

Run from the repo root: python3 -I art/samarbeid-brygge/bygg.py
Needs numpy and Pillow 13 (AVIF and WebP). Everything it reads is in kilde/ and maal.json.

All positions are in drawing px: the original is 1536 x 768 with its top at y = 0. New sky and planks are drawn at that size and
enlarged together with the original, so dots, ink and grain come out the same on both sides of a join.
"""
import io
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HER = Path(__file__).resolve().parent
UT = HER.parent.parent / "assets/samarbeid"
MAAL = json.loads((HER / "maal.json").read_text())
_, TOPP, B, BUNN = MAAL["lerret"]  # the canvas; the original is 768 high, from y = 0
H, HO = BUNN - TOPP, 768
S = 2  # the scene is built at 2 px per drawing px
F = 4  # ink is drawn 4 times larger and reduced, for a clean brush edge

BLEKK = np.array([27, 17, 8])  # #1B1108, the darkest anything gets
STREK = np.array([58, 35, 23])  # the drawing's own ink, as printed
PAPIR = np.array([254, 214, 140])  # the light between its dots in the sky
BAK = np.array([0xB9, 0x8D, 0x55])  # the plain colour behind the picture
# The drawing's dot screen, measured in its sky and planks: 45 degrees, lines 2.5 px apart (cycles per px along x and y)
RASTER = ((.283, .283), (-.283, .283))


# --- tools

def blur(a, sy, sx=None):
    """Gaussian blur of a float array (rows, columns[, colours]), edges mirrored."""
    for akse, s in ((0, sy), (1, sy if sx is None else sx)):
        if s <= 0:
            continue
        r = min(int(s * 3) + 1, a.shape[akse] - 1)
        k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2)
        kant = [(0, 0)] * a.ndim
        kant[akse] = (r, r)
        o = np.moveaxis(np.pad(a, kant, "reflect"), akse, -1)
        n = o.shape[-1]
        o = np.fft.irfft(np.fft.rfft(o) * np.fft.rfft(k / k.sum(), n), n)[..., 2 * r:]
        a = np.moveaxis(o, -1, akse)
    return a


def stoy(rng, form, sy, sx=None):
    """Soft random field, mean 0 and spread 1; sy and sx say how long its shapes are."""
    a = blur(rng.standard_normal(form), sy, sx)
    return (a - a.mean()) / a.std()


def trinn(v, a, b):
    """0 below a, 1 above b, soft between."""
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def bland(a, b, t):
    """From colour a to colour b; t is a number per pixel."""
    return a + (b - a) * t[..., None]


def fasor(lys, rad):
    """How the drawing's own dot screen lies along a join, and how strong it is there, so the new dots can carry on from it.

    lys is the lightness of a strip of the drawing, rad the row its first line has."""
    y, x = np.mgrid[rad:rad + lys.shape[0], 0:lys.shape[1]]
    vekt = np.hanning(lys.shape[0] + 2)[1:-1, None]
    faser, styrke = [], 0
    for fx, fy in RASTER:
        z = ((lys - blur(lys, 3)) * vekt * np.exp(-2j * np.pi * (fx * x + fy * y))).sum(0)[None] / vekt.sum()
        z = -(blur(z.real, 0, 5) + 1j * blur(z.imag, 0, 5))[0]
        faser.append(z / (np.abs(z) + 1e-6))
        styrke = styrke + np.abs(z)
    return faser, blur(styrke[None], 0, 20)[0]


def prikker(dekning, rad, faser, avstand, mykhet=.16):
    """Halftone: how much of each pixel is covered by a dot. dekning 0-1 is the tone, faser come from the join, avstand is the distance from it."""
    h, b = dekning.shape
    y, x = np.mgrid[rad:rad + h, 0:b]
    f = np.fft.fftfreq(b)
    sprik = np.exp(-2 * (np.pi * f[None] * (4 + avstand[:, None] * .35)) ** 2)  # the phase evens out further away
    bolge = 0
    for (fx, fy), z in zip(RASTER, faser):
        p = np.fft.ifft(np.fft.fft(z)[None] * sprik, axis=1)
        p /= np.abs(p) + 1e-6
        bolge = bolge + (p * np.exp(2j * np.pi * (fx * x + fy * y))).real
    ordnet = np.sort(bolge[::7, ::7].ravel())
    terskel = np.interp(1 - dekning, np.linspace(0, 1, ordnet.size), ordnet)
    return 1 / (1 + np.exp(-(bolge - terskel) / (2 * mykhet)))


def korn(rng, flekk, form):
    """Print grain with the same coarseness and strength as a calm patch of the drawing: its spectrum, with new random phases."""
    n = flekk.shape[0]
    flekk = flekk - blur(flekk, 4)
    vindu = np.hanning(n)[:, None] * np.hanning(flekk.shape[1])
    amp = np.sqrt(sum(np.abs(np.fft.fft2(flekk[..., c] * vindu)) ** 2 for c in range(3)))
    amp = np.maximum(np.fft.ifftshift(blur(np.fft.fftshift(amp), 1.5)), 0)
    fy, fx = np.fft.fftfreq(form[0]), np.fft.rfftfreq(form[1])
    iy = (fy * n).round().astype(int) % n
    ix = (fx * flekk.shape[1]).round().astype(int) % flekk.shape[1]
    a = np.fft.irfft2(np.fft.rfft2(rng.standard_normal(form)) * amp[np.ix_(iy, ix)], form)
    return (a / a.std())[..., None] * flekk.reshape(-1, 3).std(0)


class Pensel:
    """Brush strokes in ink, drawn F times larger than the drawing. rad is the drawing row at the top of the sheet."""

    def __init__(self, hoyde, rad):
        self.im = Image.new("L", (B * F, hoyde * F), 0)
        self.d, self.rad = ImageDraw.Draw(self.im), rad

    def strok(self, punkter, bredder):
        """A stroke through the points, as wide as bredder says at each of them, with round ends."""
        p, w = np.asarray(punkter, float), np.asarray(bredder, float)
        lengde = np.r_[0, np.hypot(*np.diff(p, axis=0).T).cumsum()]
        t = np.linspace(0, lengde[-1], max(2, int(lengde[-1] * F / 1.5)))
        x = (np.interp(t, lengde, p[:, 0])) * F
        y = (np.interp(t, lengde, p[:, 1]) - self.rad) * F
        r = np.interp(t, lengde, w) * F / 2
        for a, b, c in zip(x, y, r):
            if c > .3:
                self.d.ellipse([a - c, b - c, a + c, b + c], fill=255)

    def maske(self):
        return np.asarray(self.im.resize((B, self.im.height // F), Image.BOX), float) / 255


def trykk_blekk(rng, a, maske):
    """Prints ink where the mask is: the drawing's brown-black, a little uneven like its own."""
    flekker = np.clip(stoy(rng, maske.shape, 2.2) * .5 + stoy(rng, maske.shape, 9) * .5, -1, 2) * 11
    return bland(a, STREK + flekker[..., None] * [1, .75, .55], maske)


def kurve(rng, n, *lag):
    """A hand's unsteadiness along a line: a sum of soft noises, each (length, strength)."""
    return sum(stoy(rng, (1, n), 0, s)[0] * k for s, k in lag)


# --- the layers

def forstorr(im):
    """Twice as large, with crisp lines and dots."""
    glatt = im.resize((im.width * S, im.height * S), Image.LANCZOS)
    skarp = glatt.filter(ImageFilter.UnsharpMask(2.4, 170, 2))
    # sharpening also draws a white rim beside every ink line: take back most of what is lighter than the lightest colour nearby
    rand = ImageChops.subtract(skarp, glatt.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)))
    return ImageChops.subtract(skarp, rand.point(lambda v: round(v * .8)))


SKJOT = 14  # rows of the original the new sky dissolves into

# The dusk, drawing y -> colour: the drawing's own orange, lighter, then rose. Rose is printed as dots that grow upward.
VARM = [(20, (250, 134, 38)), (-100, (251, 138, 50)), (-260, (255, 155, 90)), (-400, (255, 161, 105)), (-560, (250, 150, 112))]
ROSA = np.array([234, 118, 108])  # #EA766C
PLOMME = np.array([162, 109, 149])  # #A26D95, only a little at the top and to the right, away from the text
SKY = [(20, (210, 145, 76)), (-150, (213, 143, 82)), (-300, (212, 130, 92)), (-430, (197, 114, 108)), (-560, (180, 104, 118))]

# Long flat clouds, each of two strokes: x from, x to, y, thickness, slope
SKYER = [
    [(-90, 400, -158, 26, -8), (130, 560, -176, 17, -5)],
    [(800, 1260, -186, 19, -5), (910, 1455, -200, 31, -8)],
    [(210, 760, -288, 27, -8), (480, 900, -302, 15, -5)],
    [(1060, 1700, -338, 38, -14), (930, 1270, -326, 15, -4)],
    [(330, 980, -470, 34, -10), (700, 1240, -490, 18, -6)],
]
# The cloud bank the drawing starts in: its upper edge, and the strokes that fray it
BANKE = [(30, 16), (60, 2), (120, -14), (220, -24), (330, -32), (450, -46), (600, -58), (760, -60), (900, -72), (1060, -66), (1200, -58), (1340, -56), (1536, -48)]
BANKESTROK = [(190, 520, -38, 18, -6), (430, 930, -66, 24, -6), (800, 1290, -84, 22, -4), (1170, 1640, -66, 24, 2)]


def rampe(stopp, y):
    s = sorted(stopp)
    return np.stack([np.interp(y, [v[0] for v in s], [v[1][c] for v in s]) for c in range(3)], -1)


def skystrok(rng, x0, x1, y, tykk, helning, rader):
    """One flat cloud stroke with pointed ends and a brushed edge: how much of each pixel it covers, and where its upper edge is."""
    x = np.arange(B)
    t = np.clip((x - x0) / (x1 - x0), 0, 1)
    bue = np.sin(np.pi * t ** .85) ** .7
    midt = y + helning * (t - .5) * 2 + kurve(rng, B, (80, 1.8))
    ujevn = np.clip(1 + .8 * kurve(rng, B, (45, 1)), .1, 2.4) * (bue > 0)  # the brush runs clean in places, frays in others
    over = midt - tykk * .52 * bue * (1 + kurve(rng, B, (34, .2))) + ujevn * kurve(rng, B, (14, .8), (3.5, .45))
    under = midt + tykk * .48 * bue * (1 + kurve(rng, B, (46, .22))) + ujevn * kurve(rng, B, (11, .9), (3, .5))
    inne = np.clip(rader - over + .5, 0, 1) * np.clip(under - rader + .5, 0, 1) * ((x > x0) & (x < x1))
    return inne, over, t


def gran(rng, pensel, x, bredde, tupp, tak):
    """The top of a pine the old edge cut off: a stem that ends in a brush point, and upswept boughs with round tips.

    bredde is the stem's width at the cut, tak the boughs as (y, half width), lowest first."""
    helling = rng.uniform(-1, 1)
    stamme = [(x, 3), (x + helling * .3, tupp * .55), (x + helling, tupp)]
    pensel.strok(stamme, [bredde, max(bredde * .62, 3.2), .9])
    for y, halv in tak:
        for side in (-1, 1):
            h, loft = halv * rng.uniform(.72, 1.15), halv * rng.uniform(.28, .8)
            y0 = y + rng.uniform(-4, 4)
            tykk = 2.6 + .24 * halv
            pensel.strok([(x, y0 + 4), (x + side * h * .45, y0 + 1 - loft * .1), (x + side * h * .8, y0 - loft * .5), (x + side * h, y0 - loft)],
                         [tykk * 1.15, tykk, tykk * rng.uniform(.75, .95), tykk * rng.uniform(.45, .65)])


def toerrfuru(pensel):
    """The bare pine at x = 1439: a thinning stem with a few dry branches, like the ones it has further down."""
    pensel.strok([(1439.2, 3), (1439.6, -24), (1441, -50), (1440.4, -74)], [10.6, 8, 4.6, 1])
    for p, w in [
        ([(1436, -8), (1424, 1), (1411, 6)], [3.6, 3, 1.6]), ([(1426, -1), (1419, -3)], [2.4, 1.2]),
        ([(1443, -18), (1456, -11), (1466, -9)], [3.6, 2.8, 1.6]),
        ([(1438, -34), (1428, -27), (1419, -26)], [3, 2.4, 1.2]),
        ([(1442, -42), (1450, -40), (1456, -44)], [2.8, 2.2, 1.1]), ([(1440, -56), (1434, -60)], [2.2, 1]),
    ]:
        pensel.strok(p, w)


def furutopper(rng, a):
    """Finishes the pines that the drawing's upper edge cuts off. a is the strip from TOPP to SKJOT."""
    p = Pensel(a.shape[0], TOPP)
    gran(rng, p, 993, 6.6, -25, [])
    gran(rng, p, 1278, 3, -9, [])
    gran(rng, p, 1355.5, 8.6, -66, [(2, 24), (-8, 21), (-18, 17), (-28, 13), (-37, 9), (-45, 6)])
    p.strok([(1351, 9), (1344, 2), (1340.5, -5)], [6, 5, 3])  # two boughs cut in the middle
    p.strok([(1366, 11), (1377, 3), (1382.5, -4)], [6, 5.4, 3.2])
    gran(rng, p, 1497, 6, -47, [(-3, 17), (-12, 13), (-21, 10), (-29, 6)])
    toerrfuru(p)
    return trykk_blekk(rng, a, p.maske())


def himmel(scene):
    """560 px of new sky above the drawing."""
    rng = np.random.default_rng(1965)
    o = np.asarray(scene, float)[-TOPP:]  # the original
    n = -TOPP + SKJOT
    form = (n, B)
    y, x = np.mgrid[TOPP:SKJOT, 0:B].astype(float)
    avstand = np.maximum(-y[:, 0], 0)

    # the drawing's first rows without the pines: their colour and dot screen are what the new sky has to meet
    topp = o[2:18]
    lyst = blur((topp.sum(2) > 330).astype(float), 1.5) > .9
    rad0 = blur(topp * lyst[..., None], 0, 9).sum(0) / (blur(lyst.astype(float), 0, 9).sum(0) + 1e-3)[:, None]
    faser, styrke = fasor(np.where(lyst, topp.sum(2), rad0.sum(1)[None]) / 3, 2)
    skjot = lambda lengde: np.exp(-(avstand / lengde) ** 2)[:, None]  # 1 at the join, 0 far from it
    rast = lambda dekning: prikker(np.clip(dekning, 0, 1), TOPP, faser, avstand)

    # where the clouds are; light from the upper left gives a pale dry brush over their left part and more dots to the lower right
    dekke = np.clip(y - np.interp(x[0], *zip(*BANKE)) - kurve(rng, B, (60, 3), (12, 1)) + .5, 0, 1)
    lys, skygge = np.zeros(form), np.zeros(form)
    for strok in [BANKESTROK, *SKYER]:
        for x0, x1, y0, tykk, helning in strok:
            inne, over, t = skystrok(rng, x0, x1, y0, tykk, helning, y)
            dekke = np.maximum(dekke, inne)
            hoyt = over - y  # px above the cloud's upper edge
            lys = np.maximum(lys, trinn(-hoyt, -34, 2) * (hoyt > -2) * trinn(t, -.05, .2) * (1 - trinn(t, .3, .8)) * .72)
            skygge = np.maximum(skygge, inne * trinn(-hoyt, tykk * .2, tykk) * trinn(t, .2, .9))
    torr = trinn(stoy(rng, form, 1.8, 6) * .6 + stoy(rng, form, 7, 30), -.6, 1.6)
    lys = np.clip(lys * torr + .3 * trinn(stoy(rng, form, 10, 130), .8, 2.4), 0, 1) * (1 - dekke) * (1 - skjot(30))

    # the plates: rose dots on warm orange, paper showing through where there is light, then clouds with dots of a darker tone
    vugge = stoy(rng, form, 22, 200) * 20
    rosa = trinn(-y + vugge, 90, 520) * .92
    flate = bland(rampe(VARM, y + vugge), ROSA, rast(rosa) * .55 + rosa * .45)
    flate = bland(bland(PAPIR, np.array([255, 200, 168]), trinn(-y, 150, 420)), flate, .25 * (1 - lys) + .75 * rast(1 - .7 * lys))
    skyfarge = rampe(SKY, y + vugge * .5)
    kraft = styrke / 7.5 * skjot(60) + np.clip(.34 + .13 * stoy(rng, form, 20, 70), .1, .7) * (1 - skjot(60))
    sky = bland(skyfarge * 1.02, skyfarge * [.90, .80, .72], kraft * rast(.32 + .08 * stoy(rng, form, 14, 60) + .3 * skygge))
    flate = bland(flate, sky, dekke)
    plomme = .30 * trinn(-y, 330, 560) * trinn(x + y * .5, 300, 1250) + .10 * trinn(-y, 440, 560)
    flate = bland(flate, PLOMME, rast(plomme) * .75 * trinn(plomme, 0, .04))

    # meet the drawing's colour at the join; then the unevenness of ink on paper, grain and specks
    flate = flate + (rad0 - blur(flate[-SKJOT - 8:-SKJOT + 4], 0, 9).mean(0))[None] * skjot(34)[..., None]
    flate = flate * (1 + .011 * stoy(rng, form, 11, 26) + .009 * stoy(rng, form, 3, 5))[..., None]
    flate = flate + korn(rng, o[4:36, 372:436], form)
    flate = bland(flate, flate * [.86, .74, .6], trinn(stoy(rng, form, .7), 3.3, 4.2))

    # dissolve into the drawing, but never over its pines
    ny = np.array(scene, float)
    fri = blur((blur((o[:SKJOT + 6].sum(2) < 400).astype(float), 1) < .05).astype(float), .8)[:SKJOT]
    t = trinn(np.arange(SKJOT)[:, None] + stoy(rng, (SKJOT, B), 1.5, 3) * 2, 1, SKJOT - 2)
    flate[-SKJOT:] = bland(o[:SKJOT], flate[-SKJOT:], (1 - t) * fri)
    ny[:n] = furutopper(rng, flate)
    return Image.fromarray(np.clip(ny, 0, 255).round().astype(np.uint8))


# The pier's edge towards the water: the lower side of its ink line, measured on the drawing
def kant(x):
    return 764 + (600 - x) / 5.44


# The seams between the planks: x at y = 767 (the old lower edge), how far the seam leans per row, and its width.
# Measured on the drawing; they fan out from a point on the horizon.
SOMMER = [(648.5, .42, 3.4), (685.5, .46, 2.6), (728.5, .50, 4), (804, .58, 5), (879, .71, 6.5), (956, .86, 5), (1039, .96, 7),
          (1122, 1.15, 5), (1209.5, 1.37, 7.5), (1299, 1.6, 8.5), (1396, 1.8, 8.5), (1500.5, 2.04, 8)]
# New planks further left. The seam starts on the edge, so here x is where it starts.
NYE_SOMMER = [(-112, -.66, 6), (-20, -.55, 6), (74, -.43, 7), (161, -.32, 5), (252, -.20, 7), (331, -.08, 5.5), (417, .05, 6.5), (489, .17, 5), (570, .30, 5)]
KUTTEDE = [830.5, 994.5, 1014.5, 1251]  # grain strokes the old lower edge cuts off: x at y = 767
SKJOT_P = 7  # rows of the original the new planks dissolve into
LYST_TRE, BRENT_TRE, LYST_VANN, MORKT_VANN = np.array([[246, 196, 136], [156, 88, 48], [192, 210, 154], [156, 174, 126]], float)


class Dekk:
    """Where the planks run. A plank line is named by s, its x at y = 767."""

    def __init__(self):
        nye = [(x - h * (kant(x) - 765), h, w, kant(x) + 2) for x, h, w in NYE_SOMMER]
        self.sommer = sorted(nye + [(*v, HO - SKJOT_P) for v in SOMMER])  # s, lean, width, first row
        s, h = np.array(self.sommer)[:, :2].T
        self.s = np.r_[s[0] - 190, s, 1605, 1715, 1900]
        self.h = np.r_[h[0] - .2, h, 2.25, 2.45, 2.8]

    def x(self, s, y):
        return s + np.interp(s, self.s, self.h) * (y - 767)

    def s_ved(self, x, y):
        return np.interp(x, self.s + self.h * (y - 767), self.s)

    def paa_rad(self, s, ned):
        """The point where plank line s meets a row parallel to the edge; ned is how far down the row lies at the left side."""
        y = 900.
        for _ in range(40):
            x = self.x(s, y)
            y = .5 * y + .5 * (kant(x) + 2 + ned * (3255 - x) / 2655)
        return x, y


def blekk_paa_dekket(rng, dekk, rad):
    """The ink on the new planks: the pier's edge, the seams, grain in the wood, nails and a few butt joints."""
    p = Pensel(BUNN - rad, rad)
    x = np.linspace(-10, 640, 60)
    p.strok(np.c_[x, kant(x) - 2.2 + kurve(rng, 60, (6, .4))], 4.4 + kurve(rng, 60, (3, .8)))

    for s, _, w, start in dekk.sommer:
        y = np.arange(start, BUNN + 8, 6.)
        n, naer = y.size, 1 + np.maximum(y - HO, 0) / 900  # everything grows a little towards the viewer
        skjelv = kurve(rng, n, (16, .9), (3, .35)) * trinn(y, y[0], y[0] + 60)
        p.strok(np.c_[dekk.x(s, y) + skjelv, y], np.maximum(w * naer * (1 + kurve(rng, n, (7, .15), (1.5, .07))), 1.6))
        if start > HO:  # the gap between two planks opens at the edge
            p.strok([(dekk.x(s, start), start), (dekk.x(s, start + 9), start + 9)], [w * 1.45, w])
        elif rng.random() < .7:  # a chipped edge: a second, thin line that runs into the seam
            a = rng.uniform(780, 1100)
            b = a + rng.uniform(70, 170)
            y = np.linspace(a, b, 24)
            p.strok(np.c_[dekk.x(s, y) + 7 * np.sin(np.linspace(.5, np.pi, 24)) + kurve(rng, 24, (4, .4)), y], np.linspace(1.2, 2.6, 24))

    def aare(s, y0, lengde, w):
        """One grain stroke along a plank, thin at both ends, now and then broken."""
        if y0 > HO and y0 < kant(dekk.x(s, y0)) + 10:
            return  # in the water
        y = np.linspace(y0, y0 + lengde, max(8, int(lengde / 5)))
        t = np.linspace(0, 1, y.size)
        x = dekk.x(s + kurve(rng, y.size, (y.size / 3, 1.6)) * t, y) + kurve(rng, y.size, (2, .3))
        brudd = np.where(kurve(rng, y.size, (1.6, 1)) > (1.1 if lengde > 45 else 9), 0, 1)
        p.strok(np.c_[x, y], w * np.sin(np.pi * (.08 + .88 * t)) ** .6 * brudd)

    for s in KUTTEDE:
        aare(s, 760, rng.uniform(24, 44), 2)
    for a, b in zip(dekk.s[:-1], dekk.s[1:]):
        for _ in range(round((b - a) / 12)):
            s, y0 = a + (b - a) * rng.uniform(.14, .86), rng.uniform(776, 1240)
            lengde, w = rng.uniform(24, 120) * (.8 + (y0 - HO) / 800), rng.uniform(1.2, 2.4)
            aare(s, y0, lengde, w)
            if rng.random() < .25:  # grain often comes in pairs
                aare(s + rng.choice([-1, 1]) * rng.uniform(5, 9), y0 + lengde * rng.uniform(.2, .5), lengde * .7, w * .8)

    # nails where the planks lie on a beam, two and two; on the second beam some planks end and a new one begins
    for ned, endeskjot in ((190, ()), (400, (4, 7, 9, 13))):
        for i, (a, b) in enumerate(zip(dekk.s[:-1], dekk.s[1:])):
            if i in endeskjot:
                p.strok([dekk.paa_rad(a, ned), dekk.paa_rad((a + b) / 2, ned + rng.uniform(-2, 2)), dekk.paa_rad(b, ned)], [3.4, 2.6, 3.6])
            for s in (a + (b - a) * .24, a + (b - a) * .77):
                for d in ((-11, 12) if i in endeskjot else (0,)):
                    x, y = dekk.paa_rad(s + rng.uniform(-2, 2), ned + d + rng.uniform(-3, 3))
                    if y > HO + 8 and b - a > 50:
                        p.strok([(x - 1, y), (x + 1, y + .3)], [3.6, 3.4])
    return p.maske()


def planker(scene):
    """500 px of new pier below the drawing, and the last of the water to the left of it."""
    rng = np.random.default_rng(1967)
    dekk = Dekk()
    o = np.asarray(scene, float)[-TOPP:-TOPP + HO]
    rad = HO - SKJOT_P
    form = (BUNN - rad, B)
    y, x = np.mgrid[rad:BUNN, 0:B].astype(float)
    avstand = np.maximum(y[:, 0] - HO, 0)
    skjot = lambda lengde: np.exp(-(avstand / lengde) ** 2)[:, None]
    s = np.stack([dekk.s_ved(x[0], r) for r in y[:, 0]])
    under_kant = y - kant(x)

    def langs(sy, sx):  # soft noise, stretched along the planks
        felt = stoy(rng, (form[0], 2400), sy, sx)
        return np.stack([np.interp(rs, np.arange(-300, 2100), f) for rs, f in zip(s, felt)])

    # the drawing's last rows without ink, wood and water apart: their colour and dot screen are what the new pier has to meet
    bunn = o[-20:-4]
    lyst = blur((bunn.sum(2) > 270).astype(float), 1) > .8

    def farge(der):
        v = (lyst & der).astype(float)
        bredt = blur(v, 0, 60).sum(0)[:, None] + 1e-6
        smalt = blur(v, 0, 11).sum(0)[:, None]
        return np.where(smalt > .5, blur(bunn * v[..., None], 0, 11).sum(0) / (smalt + 1e-6), blur(bunn * v[..., None], 0, 60).sum(0) / bredt)

    tre0, vann0 = farge(np.arange(B) > 625), farge(np.arange(B) < 540)
    tre0[:640], vann0[530:] = tre0[640:760].mean(0), vann0[440:520].mean(0)
    tre0, vann0 = blur(tre0, 14, 0), blur(vann0, 14, 0)
    faser, _ = fasor(np.where(lyst, bunn.sum(2), bunn[lyst].sum(1).mean()) / 3, HO - 20)
    rast = lambda dekning: prikker(np.clip(dekning, .04, .96), rad, faser, avstand)

    # pale wood with burnt dots: each plank its own tone, brushed smears along them, darker to the lower right
    plank = np.searchsorted(dekk.s, s) - 1
    tone = .47 + rng.uniform(-.08, .08, dekk.s.size + 1)[plank] + .045 * langs(60, 8) + .03 * stoy(rng, form, 14)
    tone += .26 * trinn(langs(26, 6), 1.4, 2.2) - .15 * trinn(langs(30, 7), 1.3, 2.1)
    tone += .30 * trinn(x / B * .5 + (y - HO) / 500 * .6, .3, 1.1) - .14 * np.exp(-np.maximum(under_kant, 0) / 22)
    tre = bland(LYST_TRE, BRENT_TRE, .43 * tone + .57 * rast(tone))
    tre = tre + (tre0 - blur(tre[:16], 0, 11).mean(0))[None] * skjot(36)[..., None]
    tre = bland(tre, np.array([255, 224, 176.]), .7 * np.exp(-((under_kant - 1.6) / 1.1) ** 2))  # light catches the plank ends
    vann = bland(LYST_VANN, MORKT_VANN, .2 + .6 * rast(.5 + .07 * stoy(rng, form, 5, 50)))
    vann = vann + (vann0 - blur(vann[:16], 0, 11).mean(0))[None] * skjot(70)[..., None]
    flate = bland(vann, tre, np.clip(under_kant + 2.5, 0, 1))  # they meet under the edge's ink line
    flate = flate + korn(rng, o[700:732, 60:124], form) * .8
    flate = trykk_blekk(rng, flate, blekk_paa_dekket(rng, dekk, rad))

    ny = np.array(scene, float)
    t = trinn(np.arange(SKJOT_P)[:, None] + stoy(rng, (SKJOT_P, B), 1, 3), 1, SKJOT_P - 1)
    flate[:SKJOT_P] = bland(o[-SKJOT_P:], flate[:SKJOT_P], t)
    ny[-TOPP + rad:] = flate
    return Image.fromarray(np.clip(ny, 0, 255).round().astype(np.uint8))


TAU_LYS, TAU, TAU_MORK = np.array([[214, 138, 92], [182, 98, 58], [134, 72, 42]], float)
JERN_LYS, JERN = np.array([[204, 188, 152], [112, 102, 84]], float)
KRYSSHOLT = (600, 796)  # the foot of the mooring cleat; the phone cut starts at x = 620, just to the right of it
# The rope from where the old picture still has it whole, over the edge to the cleat; and its loose end on the planks
TAU_INN = [(678, 737.6), (661, 745.8), (646, 752.6), (634, 758.8), (623, 766), (612, 775), (605, 786)]
TAU_UT = [(597, 789), (591, 799), (590, 809), (598, 816), (607, 816), (614, 822)]


def rundet(punkter):
    """A soft curve near the points, from the first to the last."""
    p = np.asarray(punkter, float)
    for _ in range(4):
        p = np.concatenate([p[:1], np.stack([.75 * p[:-1] + .25 * p[1:], .25 * p[:-1] + .75 * p[1:]], 1).reshape(-1, 2), p[-1:]])
    return p


def fortoyning(scene):
    """The orange boat's rope, which ran out of the old picture: over the pier's edge and made fast to a small iron cleat."""
    rng = np.random.default_rng(1969)
    rad, hoyde = 725, 115
    ny = np.array(scene, float)
    a = ny[rad - TOPP:rad - TOPP + hoyde]

    def maske(*strok):
        p = Pensel(hoyde, rad)
        for punkter, bredder in strok:
            p.strok(punkter, np.broadcast_to(bredder, len(punkter)))
        return p.maske()

    def punkt(langs, hoyt):  # on the cleat: along the pier's edge, and up from the planks
        return KRYSSHOLT[0] + langs, KRYSSHOLT[1] - langs / 5.44 - hoyt

    def skygge(langs, hoyt):  # where that point's shadow falls, to the lower right like the post's
        px, py = punkt(langs, 0)
        return px + hoyt * 1.5, py + hoyt * .45

    def tau(a, punkter, start, inn=0):
        """A length of rope, drawn like the one in the picture: ink on both sides, light from the upper left, a twist stroke every 11 px.

        The ink grows over the first inn px, so the rope carries on from the old one without an end."""
        p = rundet(punkter)
        lengde = np.r_[0, np.hypot(*np.diff(p, axis=0).T).cumsum()]
        retning = np.gradient(p, axis=0)
        retning /= np.hypot(*retning.T)[:, None] + 1e-6
        retning *= np.where(retning[:, :1] < 0, -1, 1)  # towards the right
        ned = np.c_[-retning[:, 1], retning[:, 0]]  # across the rope, downward
        a = trykk_blekk(rng, a, maske((p, 4.5 + 3.1 * (trinn(lengde, 0, inn) if inn else 1))))
        kropp = TAU * (1 + .06 * stoy(rng, a.shape[:2], 1.1)[..., None])
        a = bland(a, kropp, maske((p, 4.5)))
        a = bland(a, TAU_MORK, maske((p + ned * 1.5, 1.3)) * .75)
        tvinn, lys = [], []
        for t in np.arange(start, lengde[-1] - 1, 11.):
            i, k, m = np.searchsorted(lengde, (t, t + 3.2, min(t + 8.4, lengde[-1] - 1)))
            tvinn.append(([p[i] - ned[i] * 2.5 + retning[i] * 1.7, p[i] + ned[i] * 2.5 - retning[i] * 1.7], [1.7, 1.2]))
            if m > k:
                lys.append((p[k:m] - ned[k:m] * 1., 1.3))
        a = bland(a, TAU_LYS, maske(*lys) * .9)
        return trykk_blekk(rng, a, maske(*tvinn))

    # shadows first, only on the planks
    y, x = np.mgrid[rad:rad + hoyde, 0:B].astype(float)
    form = np.array([(-21, 14.5), (-14, 11.6), (0, 10.5), (14, 11.6), (21, 14.5)])  # the cleat's bar: two horns, a little raised
    skygger = maske((rundet(TAU_INN[3:]) + [2.4, 3.4], 5.5), (rundet(TAU_UT[1:]) + [1.6, 2.4], 6), ([skygge(*v) for v in form], [2, 5, 7, 5, 2]),
                    *(([skygge(v, 10), skygge(v, 0)], 5.5) for v in (-5, 5)), ([skygge(-10, 2), skygge(13, 2)], 6))
    a = trykk_blekk(rng, a, skygger * np.clip(y - kant(x), 0, 1))

    # the rope in behind, then the cleat: a foot, two short legs and the bar; the loose end and three turns in front
    a = tau(a, TAU_INN, 9, 34)
    stang = np.array([punkt(*v) for v in form])
    fot, bein = [punkt(-12, 0), punkt(12, 0)], [([punkt(v, 9), punkt(v, 2)], 4.6) for v in (-5, 5)]
    a = trykk_blekk(rng, a, maske((fot, 8)))
    a = bland(a, JERN, maske((fot, 4.8)))
    a = bland(a, JERN_LYS, maske(([punkt(-12, 1.2), punkt(11, 1.4)], 1.2)))
    a = trykk_blekk(rng, a, maske(*((v, w + 3.2) for v, w in bein)))
    a = bland(a, JERN * .8, maske(*bein))
    a = tau(a, TAU_UT, 8)
    a = trykk_blekk(rng, a, maske(([TAU_UT[-1], np.add(TAU_UT[-1], (1.2, -.6))], 6.4)))  # the end is bound with yarn
    a = trykk_blekk(rng, a, maske((stang, np.array([4.8, 8.4, 9.4, 8.4, 4.8]))))
    a = bland(a, JERN, maske((stang, np.array([2, 5.4, 6.2, 5.4, 2]))))
    prikk = prikker(np.full(a.shape[:2], .45), rad, [np.ones(B)] * 2, np.zeros(hoyde))
    a = trykk_blekk(rng, a, prikk * maske((stang + [.4, 1.5], np.array([.5, 2.6, 3.2, 2.6, .5]))))
    a = bland(a, JERN_LYS, maske((stang - [.2, 1.4], np.array([1, 1.7, 1.9, 1.7, 1]))))
    for langs, retning in ((-4.5, 1), (4.5, 1), (0, -1)):
        a = tau(a, [punkt(langs - 4 * retning, 5.2), punkt(langs, 10.5), punkt(langs + 4 * retning, 15.8)], 6.5)
    ny[rad - TOPP:rad - TOPP + hoyde] = a
    return Image.fromarray(np.clip(ny, 0, 255).round().astype(np.uint8))


# Where each finished cargo render goes: its top left corner. The renders have 4 px per drawing px.
PLASS = {"vaar": (545, 297), "hylla": (844, 277), "stand": (842, 278), "gaver": (838, 272)}
# Everything above a boat's near rail. A cargo shows only inside its own, so it goes down behind the rail.
OVER_AQUA = [(800, 0), (1536, 0), (1536, 478), (1325, 473), (1250, 485), (1200, 492), (1150, 497), (1100, 499.5), (1050, 500),
             (1000, 498), (950, 490), (900, 471), (850, 441), (820, 410)]
OVER_ORANSJE = [(500, 0), (1100, 0), (1100, 505), (955, 523), (900, 530), (850, 535), (800, 537), (750, 535), (700, 530),
                (650, 520), (600, 503), (573, 487), (500, 440)]
# The inside of each hull, which lies in soft shade under its cargo
INNI_AQUA = [(905, 462), (985, 436), (1100, 434), (1200, 449), (1300, 468), (1200, 492), (1050, 500), (950, 490)]
INNI_ORANSJE = [(592, 498), (590, 478), (690, 446), (770, 454), (900, 500), (945, 521), (800, 537), (700, 530)]
SKYGGE, VED_REKKA = (42, 26, 16), np.array([150, 104, 74]) / 255
# The render of the stand has three rows of chalk marks below its almond that look like writing. Each is covered with clean board
# from just below: x0, y0, x1, y1 in the render's own px, and how far away the clean piece lies, in whole steps of the board's dots.
KRITT = [(434, 600, 610, 627, 29, 88), (434, 635, 610, 660, -39, 59), (434, 668, 590, 693, -20, 29)]


def omriss(punkter, mykhet=0):
    """A polygon in drawing px as a mask the size of the scene."""
    m = Image.new("L", (B * S * 2, H * S * 2), 0)
    ImageDraw.Draw(m).polygon([(px * S * 2, (py - TOPP) * S * 2) for px, py in punkter], fill=255)
    m = m.resize((B * S, H * S), Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(mykhet)) if mykhet else m


def innside(scene, hull):
    """The soft dark inside of a hull."""
    return Image.composite(Image.new("RGB", scene.size, SKYGGE), scene, omriss(hull, 5).point(lambda v: int(v * .62)))


def rens_tavla(rute):
    """Takes the three rows of chalk off the blackboard; the almond above them stays as it is."""
    ren = rute.copy()
    for x0, y0, x1, y1, dx, dy in KRITT:
        myk = Image.new("L", (x1 - x0, y1 - y0), 0)
        myk.paste(255, (3, 3, x1 - x0 - 3, y1 - y0 - 3))
        ren.paste(rute.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy)), (x0, y0), myk.filter(ImageFilter.GaussianBlur(1.2)))
    return ren


def legg(scene, k, over_rekka):
    """Puts a cargo into its boat: cut at the near rail, and darker just where it goes down behind it. Also returns where it covers."""
    rute = Image.open(HER / f"kilde/last-{k}.webp").convert("RGBA")
    rute = (rens_tavla(rute) if k == "stand" else rute).convert("RGBa")
    rute = rute.resize((rute.width * S // 4, rute.height * S // 4), Image.LANCZOS).convert("RGBA")
    lag = Image.new("RGBA", scene.size)
    lag.paste(rute, (PLASS[k][0] * S, (PLASS[k][1] - TOPP) * S))
    rekke = omriss(over_rekka)
    dekker = ImageChops.multiply(lag.getchannel("A"), rekke)
    naer = ImageChops.subtract(rekke, ImageChops.offset(rekke, 0, -8 * S)).filter(ImageFilter.GaussianBlur(5))
    naer = np.asarray(ImageChops.multiply(naer, dekker), float) / 255
    ut = np.asarray(Image.composite(lag.convert("RGB"), scene, dekker), float)
    ut = bland(ut, ut * VED_REKKA, naer)
    return Image.fromarray(ut.round().astype(np.uint8)), np.asarray(dekker, float) / 255


def last(scene, k):
    """The see-through picture of one cargo, the size of the scene.

    scene is the pier with both hulls shaded but no cargo. The orange boat's jars stand in front of the aqua boat's cargo, so the
    cargo is see-through there; its colour is solved so that cargo on top of scene gives exactly the fully loaded picture."""
    uten, foran = legg(scene, "vaar", OVER_ORANSJE)
    med, dekker = legg(scene, k, OVER_AQUA)
    med, _ = legg(med, "vaar", OVER_ORANSJE)
    a = dekker * (1 - foran)
    a[a < 3 / 255] = 0
    uten, med = np.asarray(uten, float), np.asarray(med, float)
    rgb = np.where(a[..., None] > 0, uten + (med - uten) / np.maximum(a, 1e-3)[..., None], 0)
    return Image.fromarray(np.dstack([np.clip(rgb, BLEKK, 255), a * 255]).round().astype(np.uint8), "RGBA")


def ferdig_scene():
    """The pier with both hulls shaded, without cargo, at 2 px per drawing px."""
    lerret = Image.new("RGB", (B, H))
    lerret.paste(Image.open(HER / "kilde/brygge.webp").convert("RGB"), (0, -TOPP))
    scene = forstorr(fortoyning(planker(himmel(lerret))))
    scene = innside(innside(scene, INNI_AQUA), INNI_ORANSJE)
    a = np.maximum(np.asarray(scene, float), BLEKK)  # sharpening may not go darker than ink
    # the last 80 px fade to the colour behind, as a printed fade: through the same dot screen
    y, x = np.mgrid[0:H * S, 0:B * S] / S
    ned = trinn(y, H - 80, H - 2)
    ned = np.clip(ned + ned * (1 - ned) * sum(np.cos(2 * np.pi * (fx * x + fy * y)) for fx, fy in RASTER), 0, 1)
    return Image.fromarray(bland(a, BAK, ned).round().astype(np.uint8))


# --- export

# file -> the most it may weigh as AVIF, in KB (WebP, the fallback, may be 30 % heavier). A phone's first picture with cargo stays
# under 200 KB, a sharp computer screen's under 450 KB.
MAKS_KB = {"mobil-966": 168, "pc-1440": 230, "pc-2560": 404, "brett-1076": 190, "brett-1640": 330, "last-684": 30, "last-912": 44}
NAVN = "nan-hero-samarbeid-"


def fyll_bak(im):
    """Carries a cargo's colours out into its see-through parts, so compression and scaling leave no dark halo."""
    a = np.asarray(im, float)
    rgb, alfa = a[..., :3], a[..., 3] / 255
    ut, vekt = rgb * alfa[..., None], alfa.copy()
    for s in (2, 6, 18, 54, 160):
        mangler = np.clip(1 - vekt, 0, 1)
        v = blur(alfa, s)
        ut += np.where(v[..., None] > 1e-3, blur(rgb * alfa[..., None], s) / np.maximum(v, 1e-3)[..., None], 0) * (mangler * (v > 1e-3))[..., None]
        vekt += mangler * (v > 1e-3)
    rgb = np.where(alfa[..., None] > .5, rgb, np.clip(ut / np.maximum(vekt, 1e-3)[..., None], 0, 255))
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).round().astype(np.uint8), "RGBA")


def snitt(im, navn, bredde):
    """One of the cuts in maal.json, at its exported width."""
    x0, y0, x1, y1 = MAAL["snitt"][navn]
    im = im.crop([v * S for v in (x0, y0 - TOPP, x1, y1 - TOPP)])
    storrelse = (bredde, round(bredde * (y1 - y0) / (x1 - x0)))
    if im.mode == "RGB":
        return im.resize(storrelse, Image.LANCZOS)
    return fyll_bak(im.convert("RGBa").resize(storrelse, Image.LANCZOS).convert("RGBA"))


def komprimer(jobb):
    """Saves one picture in one format at the highest quality within its limit."""
    im, navn, type_, maks = jobb
    valg = {"AVIF": {"speed": 6, "subsampling": "4:2:0", "max_threads": 1}, "WEBP": {"method": 6, "alpha_quality": 95}}[type_]
    lav, hoy, best = 10, 90, None
    while lav <= hoy:
        q = (lav + hoy) // 2
        b = io.BytesIO()
        im.save(b, type_, quality=q, **valg)
        if b.tell() <= maks * 1024:
            lav, best = q + 1, (q, b.getvalue())
        else:
            hoy = q - 1
    if not best:
        raise SystemExit(f"{navn}.{type_.lower()} does not fit in {maks:.0f} KB")
    (UT / f"{NAVN}{navn}.{type_.lower()}").write_bytes(best[1])
    return f"{navn}.{type_.lower()}  {len(best[1]) / 1024:.0f} KB  quality {best[0]}"


def eksport(scene, laster):
    UT.mkdir(parents=True, exist_ok=True)
    jobber = []
    for fil, maks in MAKS_KB.items():
        navn, bredde = fil.split("-")
        for k, im in (laster if navn == "last" else {"": scene}).items():
            ferdig = snitt(im, navn, int(bredde))
            ut = f"last-{k}-{bredde}" if k else fil
            # WebP can't hold the scene's dots within its limit: slightly soft dots look better than broken ones
            mykt = ferdig if k else ferdig.filter(ImageFilter.GaussianBlur(.53 * ferdig.width / (MAAL["snitt"][navn][2] - MAAL["snitt"][navn][0])))
            jobber += [(ferdig, ut, "AVIF", maks), (mykt, ut, "WEBP", maks * 1.3)]
    jobber.sort(key=lambda j: -j[0].width * j[0].height)
    with ProcessPoolExecutor() as ex:
        for linje in ex.map(komprimer, jobber):
            print(linje)


if __name__ == "__main__":
    tomt = ferdig_scene()
    laster = {k: last(tomt, k) for k in ("hylla", "stand", "gaver")}
    scene, _ = legg(tomt, "vaar", OVER_ORANSJE)
    (HER / "ut").mkdir(exist_ok=True)
    scene.save(HER / "ut/scene.png", compress_level=3)
    eksport(scene, laster)
