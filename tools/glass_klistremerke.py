"""Jar stickers without drips: a clean die-cut sticker with a mild, warm riso print feel
(spec docs/superpowers/specs/2026-12-07-glass-klistremerker-og-produkter-hero-design.md, section 3; approved look:
test column A in docs/produktunivers/klistremerke-test-mandelykke.jpg, "mild riso, warm colors", Lego 7 Dec 2026).

The jar comes from a clean cut-out where one exists (art/glass/utklipp: the four rendered jars), otherwise it is lifted
out of today's drip sticker (art/glass/drypp). The rendered jars' drip stickers had their white border painted over the
jar's soft edge, so a jar lifted from them gets a ragged outline. Every jar is then printed again:
  0 white balance: the label's white becomes the warm white of printed paper (nothing is redrawn)
  1 a light duotone pull towards brown-darkest and cream; no pure black
  2 halftone dots (45 degrees, 6 px) in the darkest parts only: lid and shadows
  3 a light monochrome grain
  4 a warm-white die-cut border, smoothed, with a thin brown-darkest outline
  5 the jar's accent as an off-register plate peeking out in the border
  6 a small print shadow under the whole sticker

Run from the repo root:  python3 tools/glass_klistremerke.py --alle
Writes art/glass/klistremerke/nan-<slug>-klistremerke-820.webp and the contact sheet docs/produktunivers/klistremerker-ark.jpg.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

# slug -> accent (the six on sale: product accents and brand tokens; the four new jars: measured from their stickers)
GLASS = {
    "mandelykke": "#FF7A2A",
    "sunntella": "#E23C2E",
    "cashewdrom": "#98B8AF",
    "cashewdrom-med-matcha": "#7FA233",
    "cashewdrom-med-jordbaer": "#E2506E",
    "pistasjel": "#B8BE6E",
    "chillimangaro": "#FFB02E",
    "hjernetrim": "#2F4C6D",
    "kastanjetta": "#994A2C",
    "solbaer": "#7A2F68",
}

INK = np.array([27, 17, 8.0])        # brown-darkest #1B1108
PAPER = np.array([251, 247, 243.0])  # cream #FBF7F3
VINYL = np.array([255, 252, 246.0])  # the border, #FFFCF6: warm white, never pure
LABEL_WHITE = np.array([250, 244, 232.0])
JAR_W, BORDER, PAD, OUT_W = 600, 30, 40, 820
STYRKE = 0.45


def _rgb(hex_):
    return np.array([int(hex_[i:i + 2], 16) for i in (1, 3, 5)], float)


def loft_glass(sticker):
    """The jar inside a drip sticker: the white border is the largest near-white component; the jar is what it
    encloses. Returns the jar, RGBA, cropped to its bbox."""
    a = np.array(sticker.convert("RGBA"))
    px = a.astype(int)
    white = (px[..., 3] > 128) & (px[..., :3].min(-1) >= 244)
    lab, n = nd.label(white)
    border = lab == (np.argmax(nd.sum(white, lab, range(1, n + 1))) + 1)
    inside = nd.binary_fill_holes(border) & ~border
    lab2, n2 = nd.label(inside)
    jar = nd.binary_fill_holes(lab2 == (np.argmax(nd.sum(inside, lab2, range(1, n2 + 1))) + 1))
    a[..., 3] = np.where(jar, a[..., 3], 0)
    out = Image.fromarray(a)
    return out.crop(Image.fromarray((jar * 255).astype(np.uint8)).getbbox())


def kilde(slug):
    """The jar for a slug, RGBA, cropped: the clean cut-out if there is one, else lifted from the drip sticker."""
    p = f"art/glass/utklipp/nan-{slug}-utklipp.webp"
    if os.path.exists(p):
        im = Image.open(p).convert("RGBA")
        return im.crop(im.getbbox())
    return loft_glass(Image.open(f"art/glass/drypp/nan-{slug}-klistremerke-820.webp"))


def klistremerke_lag(jar, aksent, styrke=STYRKE):
    """The sticker and a boolean mask of where the jar itself is in it (same size)."""
    jar = jar.convert("RGBA")
    jar = jar.resize((JAR_W, round(jar.height * JAR_W / jar.width)), Image.LANCZOS)
    k, acc = styrke, _rgb(aksent)
    W, H = JAR_W + 2 * (BORDER + PAD), jar.height + 2 * (BORDER + PAD)
    o = BORDER + PAD
    ja = np.array(jar).astype(float)
    A = np.zeros((H, W)); A[o:o + jar.height, o:o + JAR_W] = ja[..., 3] / 255
    rgb = np.zeros((H, W, 3)); rgb[o:o + jar.height, o:o + JAR_W] = ja[..., :3]
    rng = np.random.default_rng(3)
    lum = lambda c: (0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]) / 255

    # 0 white balance on the label's white
    L0 = lum(rgb)
    ref = rgb[(A > 0.9) & (L0 > 0.82)].mean(0)
    rgb = np.clip(rgb * (LABEL_WHITE / ref), 0, 255)
    # 1 printed in ink and paper, a little
    L = lum(rgb)
    pr = rgb * (1 - 0.5 * k) + (INK * (1 - L[..., None]) + PAPER * L[..., None]) * (0.5 * k)
    warm = np.clip((L - 0.7) / 0.3, 0, 1)[..., None]
    pr = pr * (1 - 0.6 * warm) + (PAPER * (pr / 255)) * (0.6 * warm)
    pr = np.maximum(pr, INK * (1 - 0.6 * k) + 4)
    # 2 halftone dots in the dark parts
    P = 6.0
    yy, xx = np.mgrid[0:H, 0:W]
    u, v = (xx + yy) / np.sqrt(2), (xx - yy) / np.sqrt(2)
    cell = np.hypot((u % P) - P / 2, (v % P) - P / 2) / (P / 2)
    dark = np.clip((0.62 - L) / 0.62, 0, 1)
    dots = ((cell < np.sqrt(dark) * 0.95) * dark ** 0.5)[..., None]
    pr = pr * (1 - 0.42 * k * dots) + INK * (0.42 * k * dots)
    # 3 grain
    pr = pr * (1 - (0.04 + 0.10 * k) * rng.random((H, W)))[..., None]
    pr = np.maximum(pr, 12)

    # 4 die-cut border and outline
    m = A > 0.5
    border = nd.distance_transform_edt(~m) <= BORDER
    border = np.array(Image.fromarray((border * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))) > 127
    ink_edge = nd.distance_transform_edt(~border) <= 3.0
    # 5 off-register plate
    sx, sy = round(6 + 4 * k), round(5 + 3 * k)
    plate = np.zeros_like(m); plate[sy:, sx:] = m[:-sy, :-sx]
    plate &= ~m & border
    # 6 print shadow
    shadow = np.zeros_like(m); shadow[8:, 7:] = (border | ink_edge)[:-8, :-7]

    img = np.zeros((H, W, 4))
    img[shadow] = [*INK, 255 * 0.9]
    img[ink_edge & ~border] = [*INK, 255]
    img[border, :3] = VINYL[None, :] * (1 - (0.03 + 0.03 * k) * rng.random(border.sum()))[:, None]
    img[border, 3] = 255
    img[plate, :3] = acc * 0.85 + img[plate, :3] * 0.15
    a3 = A[..., None]
    img[..., :3] = pr * a3 + img[..., :3] * (1 - a3)
    img[..., 3] = np.maximum(img[..., 3], A * 255)

    # transparent pixels carry the outline's ink, so resampling never pulls a darker-than-ink rim in from (0, 0, 0)
    img[img[..., 3] == 0, :3] = INK
    out = Image.fromarray(np.clip(np.round(img), 0, 255).astype(np.uint8))
    box = out.getbbox()
    out, jm = out.crop(box), m[box[1]:box[3], box[0]:box[2]]
    h = round(out.height * OUT_W / out.width)
    out = out.resize((OUT_W, h), Image.LANCZOS)
    # Lanczos rings past both ends next to the thin outline: ink is the darkest colour the sticker may have, the border's
    # warm white the lightest
    oa = np.array(out)
    opaque = oa[..., 3] > 0
    oa[opaque, :3] = np.clip(oa[opaque, :3], INK.astype(np.uint8), VINYL.astype(np.uint8))
    out = Image.fromarray(oa)
    jm = np.array(Image.fromarray((jm * 255).astype(np.uint8)).resize((OUT_W, h), Image.NEAREST)) > 127
    return out, jm


def klistremerke(jar, aksent, styrke=STYRKE):
    return klistremerke_lag(jar, aksent, styrke)[0]


def alle():
    ark = []
    for slug, aks in GLASS.items():
        s = klistremerke(kilde(slug), aks)
        s.save(f"art/glass/klistremerke/nan-{slug}-klistremerke-820.webp", quality=88, method=6)
        ark.append(s)
        print(slug, s.size)
    # contact sheet on the hero's kraft
    cw, ch = 330, 470
    sheet = Image.new("RGBA", (cw * 5 + 40, ch * 2 + 40), (233, 207, 174, 255))
    for i, s in enumerate(ark):
        t = s.copy(); t.thumbnail((cw - 30, ch - 30), Image.LANCZOS)
        sheet.alpha_composite(t, (20 + (i % 5) * cw + (cw - t.width) // 2, 20 + (i // 5) * ch + (ch - t.height) // 2))
    sheet.convert("RGB").save("docs/produktunivers/klistremerker-ark.jpg", quality=88)


if __name__ == "__main__":
    if "--alle" in sys.argv:
        alle()
    else:
        print(__doc__)
