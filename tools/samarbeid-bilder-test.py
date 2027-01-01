"""Checks the pictures for the Samarbeid hero (built by art/samarbeid-brygge/bygg.py). One line per check, exit 1 on any failure.

Run: python3 -I tools/samarbeid-bilder-test.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROT = Path(__file__).resolve().parent.parent
ART, UT = ROT / "art/samarbeid-brygge", ROT / "assets/samarbeid"
BREDDER = {"pc": [1440, 2560], "brett": [1076, 1640], "mobil": [966], "last": [684, 912]}
LASTER = ["hylla", "stand", "gaver"]
MAAL = {"lerret": [0, -560, 1536, 1268], "rekke": 540, "snitt": {
    "pc": [136, -272, 1536, 920], "brett": [460, -376, 1536, 1268],
    "mobil": [620, -376, 1352, 1268], "last": [880, 352, 1336, 512]}}
BLEKK = np.array([27, 17, 8])
feil = 0


def sjekk(navn, maal):
    """Prints one line. maal() returns (passed, what was measured); a missing file counts as a failure."""
    global feil
    try:
        ok, sett = maal()
    except OSError as e:
        ok, sett = False, f"missing: {Path(e.filename or '?').name}"
    feil += not ok
    print("ok  " if ok else "FAIL", navn, "·", sett)


def fil(rest):
    return UT / f"nan-hero-samarbeid-{rest}"


def kb(rest):
    return fil(rest).stat().st_size / 1024


def lys(im):
    return np.asarray(im.convert("L")).astype(float)


def scene():
    return Image.open(ART / "ut/scene.png").convert("RGB")


def tegning():
    return Image.open(ART / "kilde/brygge.webp").convert("RGB")


# --- the exported files

def maal_json():
    return json.loads((ART / "maal.json").read_text()) == MAAL, "maal.json"


def storrelser():
    galt, antall = [], 0
    for snitt, bredder in BREDDER.items():
        x0, y0, x1, y1 = MAAL["snitt"][snitt]
        for navn in [f"last-{k}" for k in LASTER] if snitt == "last" else [snitt]:
            for b in bredder:
                for type_ in ("avif", "webp"):
                    antall += 1
                    with Image.open(fil(f"{navn}-{b}.{type_}")) as im:
                        if im.width != b or abs(im.height - b * (y1 - y0) / (x1 - x0)) > 1 or im.format.lower() != type_:
                            galt.append(f"{navn}-{b}.{type_} {im.format} {im.size}")
    return not galt, galt or f"{antall} files"


def vekt(bilde, last, type_, maks):
    sum_ = kb(f"{bilde}.{type_}") + kb(f"{last}.{type_}")
    return sum_ <= maks, f"{sum_:.0f} KB of {maks:.0f}"


def tom_kant(k, b, type_):
    with Image.open(fil(f"last-{k}-{b}.{type_}")) as im:
        a = np.asarray(im.convert("RGBA"))[..., 3]
    kant = max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max())
    return kant == 0 and a.max() == 255, f"edge alpha {kant}"


def foran_lasten(k):
    """The cargo must be see-through where the orange boat, its jars and the aqua boat's near rail are in front."""
    x0, y0, x1, _ = MAAL["snitt"]["last"]
    foran = {"jar": (890, 415), "lower jar": (900, 470), "orange rail": (955, 503), "aqua rail": (1150, 505), "aqua side": (1290, 492)}
    verst = 0
    for b in BREDDER["last"]:
        for type_ in ("avif", "webp"):
            with Image.open(fil(f"last-{k}-{b}.{type_}")) as im:
                z, alfa = b / (x1 - x0), im.convert("RGBA").getchannel("A")
                verst = max([verst] + [alfa.getpixel((round((x - x0) * z), round((y - y0) * z))) for x, y in foran.values()])
    return verst <= 2, f"alpha {verst} at {', '.join(foran)}"


# --- the uncompressed scene

def utsnitt(im, boks):
    """A box in drawing px, cut from the scene (2 px per drawing px, top at y = -560)."""
    return im.crop([2 * v for v in (boks[0], boks[1] + 560, boks[2], boks[3] + 560)])


def skarphet(im):
    a = lys(im)
    return np.abs(a[1:-1, :-2] + a[1:-1, 2:] + a[:-2, 1:-1] + a[2:, 1:-1] - 4 * a[1:-1, 1:-1]).mean()


def trykk_ikke_sloret():
    boks = (1000, 330, 1230, 470)
    glatt = tegning().resize((3072, 1536), Image.LANCZOS).crop([2 * v for v in boks])
    forhold = skarphet(utsnitt(scene(), boks)) / skarphet(glatt)
    return forhold >= 1.8, f"{forhold:.2f} x a plain enlargement (at least 1.8)"


def baand(a, smal=2, bred=12):
    """Keeps shapes between the dot screen and the broad colour change."""
    fy, fx = np.meshgrid(np.fft.fftfreq(a.shape[0] * 2), np.fft.rfftfreq(a.shape[1] * 2), indexing="ij")
    r2 = -2 * np.pi ** 2 * (fx ** 2 + fy ** 2)
    speilet = np.pad(a, ((0, a.shape[0]), (0, a.shape[1])), "symmetric")
    return np.fft.irfft2(np.fft.rfft2(speilet) * (np.exp(r2 * smal ** 2) - np.exp(r2 * bred ** 2)))[:a.shape[0], :a.shape[1]]


class Leter:
    """Finds the best normalised match of a square patch anywhere in a picture."""

    def __init__(self, o, n):
        self.n, self.form = n, (o.shape[0] + n, o.shape[1] + n)
        self.F = np.fft.rfft2(o, self.form)
        vindu = lambda q: (lambda c: c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n])(np.pad(q.cumsum(0).cumsum(1), ((1, 0), (1, 0))))
        self.norm = np.sqrt(np.maximum(vindu(o * o) - vindu(o) ** 2 / n ** 2, n * n * 1e-3))

    def best(self, p):
        p = p - p.mean()
        k = np.fft.irfft2(self.F * np.conj(np.fft.rfft2(p, self.form)), self.form)[:self.norm.shape[0], :self.norm.shape[1]]
        return (k / self.norm).max() / np.sqrt((p * p).sum())


def himmel_ikke_kopiert():
    n = 96
    himmel = baand(lys(scene().resize((1536, 1828), Image.LANCZOS)))
    leter = Leter(baand(lys(tegning())), n)
    lapper = [himmel[y:y + n, x:x + n] for y in (40, 230, 420) for x in (60, 420, 780, 1140)]
    kopi = [max(leter.best(q) for q in (p, p[::-1], p[:, ::-1], p[::-1, ::-1])) for p in lapper]
    return sum(v > .85 for v in kopi) <= 2, f"12 patches, best match {min(kopi):.2f} to {max(kopi):.2f}"


def ikke_morkere_enn_blekk():
    andel = (np.asarray(scene()).astype(int) < BLEKK - 6).all(-1).mean() * 100
    return andel <= .1, f"{andel:.3f} % of the pixels"


def kontrast(boks):
    """Ink text on the sky: WCAG contrast against the darkest 1 % of the area, seen through 3 drawing px (the eye merges the dots)."""
    b = utsnitt(scene(), boks)
    c = np.asarray(b.resize((b.width // 6, b.height // 6), Image.BOX)) / 255
    lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4) @ [.2126, .7152, .0722]
    k = (np.percentile(lin(c), 1) + .05) / (lin(BLEKK / 255) + .05)
    return k >= 4.5, f"{k:.1f}:1"


def bunn_i_ren_farge():
    avvik = np.abs(np.asarray(scene()).astype(int)[-2:] - [0xB9, 0x8D, 0x55]).max()
    return avvik <= 2, f"off by {avvik}"


sjekk("the shared measurements", maal_json)
sjekk("every file, at its width and proportions", storrelser)
for type_, slingring in (("avif", 1), ("webp", 1.3)):
    sjekk(f"phone, first picture, {type_}", lambda: vekt("mobil-966", "last-hylla-684", type_, 200 * slingring))
    sjekk(f"sharp computer screen, first picture, {type_}", lambda: vekt("pc-2560", "last-hylla-912", type_, 450 * slingring))
for k in LASTER:
    for b in BREDDER["last"]:
        for type_ in ("avif", "webp"):
            sjekk(f"cargo not cut by its box, {k} {b} {type_}", lambda: tom_kant(k, b, type_))
    sjekk(f"what stands in front stays in front, {k}", lambda: foran_lasten(k))
sjekk("print, not blur", trykk_ikke_sloret)
sjekk("the added sky is drawn, not copied", himmel_ikke_kopiert)
sjekk("nothing darker than ink", ikke_morkere_enn_blekk)
sjekk("ink text on the sky, computer, left", lambda: kontrast((136, -272, 740, 200)))
sjekk("ink text on the sky, phone, across the top", lambda: kontrast((690, -376, 1281, -30)))
sjekk("the lowest edge is the plain colour behind", bunn_i_ren_farge)
print("all passed" if not feil else f"{feil} failed")
sys.exit(1 if feil else 0)
