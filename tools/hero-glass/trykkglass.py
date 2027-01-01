"""Trykkglass: the real jar render, redrawn as a print (Lego 29 Dec 2026: «the jar doesnt look so fit still, use maybe a
little riso over to cover some tiny details»). The render from glassbilde.py keeps the label true; here every pixel is
pulled to the scene's few inks, the gloss becomes flat shapes, the shadow becomes 45° dots at the scene's own pitch, and a
brown-darkest brush contour closes it. Any jar works: give it the render and the jar's accent ramp.
  trykk(render, bredde, prikk, strek, inks) -> RGBA, padded by PAD px on each side
"""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

PAD = 24
BLEKK = np.array([27, 17, 8], np.float32)          # brown-darkest, the key ink
PAPIR = np.array([250, 234, 205], np.float32)      # cream paper as it prints in the scenes (sampled from the gunwale)
FELLES = [(27, 17, 8), (72, 46, 22), (250, 234, 205), (196, 154, 108), (255, 122, 42), (226, 60, 46)]
JORDBAER = [(181, 64, 88), (226, 80, 110), (235, 132, 154), (240, 172, 176)]


def _glatt(rng, h, w, s):
    n = nd.gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), s)
    return n / n.std()


def trykk(render, bredde, prikk, strek, inks=JORDBAER, korn=.045, fro=4, rent=False, etikett=None, gleam=(.115, .14), eget=False):
    """rent=True: the clean jar on the same outline and in the same box, so the print can fade off it
    etikett: the label's top and foot as shares of the jar's height (measured from the render if left out)
    gleam: where the flat gleam runs, as shares of the width; keep it off the label's lettering
    eget: the spread has its own colour (inks[0], [2], [3]); the accent inks[1] is then for the label alone"""
    S = 3                                           # drawn at 3x, printed down
    im = render.convert("RGBA")
    W = bredde * S; im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    p = PAD * S
    ark = Image.new("RGBA", (im.width + 2 * p, im.height + 2 * p), (0, 0, 0, 0)); ark.paste(im, (p, p))
    a = np.asarray(ark, np.float32); H, B = a.shape[:2]
    sil = nd.binary_fill_holes(a[..., 3] > 110)
    rng = np.random.default_rng(fro)

    # which part is what: the lid is the wide dark top
    rader = sil.sum(1); y0 = int(np.argmax(rader > 0)); y1 = int(H - np.argmax(rader[::-1] > 0))
    lum = a[..., :3] @ np.array([.299, .587, .114], np.float32)
    kol = a[:, B // 2 - W // 5:B // 2 + W // 5, :3].mean((1, 2))
    lokk = y0 + int(np.argmax(kol[y0 + 4 * S:] > 110)) + 4 * S   # first light row under the lid
    x = (np.arange(B) - p) / W                      # 0..1 over the jar
    X = np.broadcast_to(x, (H, B)); Y = np.arange(H)[:, None] * np.ones((1, B))

    # the flat inks. The render's paper and glass whites are lifted first so gloss does not turn into grey steps
    rgb = nd.gaussian_filter(a[..., :3], (S * .35, S * .35, 0))
    pal = np.array(FELLES + list(inks), np.float32)
    lab = lambda c: np.stack([c @ np.array([.299, .587, .114]), (c[..., 0] - c[..., 1]) * .9, (c[..., 1] - c[..., 2]) * .7], -1)
    kilde = rgb.copy(); sat = kilde.max(-1) - kilde.min(-1)
    papir = (sat < 40) & (lum > 128); kilde[papir] = PAPIR
    d = ((lab(kilde)[:, :, None, :] - lab(pal)[None, None]) ** 2).sum(-1)
    # the spread itself prints in the jar's own inks only (no camel or orange in the shadows above and below the label)
    kol2 = rgb[:, B // 2 - W // 5:B // 2 + W // 5]; pap = ((kol2.max(-1) - kol2.min(-1) < 40) & (kol2.mean(-1) > 150)).mean(1) > .5
    et = np.nonzero(pap)[0]; e0, e1 = et.min() - round(W * .068), et.max() + round(W * .068)
    if etikett: e0, e1 = (round(y0 + (y1 - y0) * v) for v in etikett)
    d[:e0, :, 3:6] = 1e9; d[e1:, :, 3:6] = 1e9
    if eget: d[:e0, :, 7] = 1e9; d[e1:, :, 7] = 1e9
    # on the label one accent ink prints solid: the render's gloss must not split the band, the drips or the name in tones
    d[e0:e1, :, 6] = 1e9; d[e0:e1, :, 8:] = 1e9
    ut = pal[d.argmin(-1)]
    tynn = np.zeros((H, B), bool); tynn[e0:e1] = True; ut[tynn & (d.argmin(-1) == 3)] = (156, 112, 66)   # the thin gold type, a firmer camel
    # lid: solid ink with one flat gleam and a thin rim light, like the brush-drawn lid it replaces
    L = (Y < lokk) & sil
    ut[L] = BLEKK
    vob = _glatt(rng, H, 1, 14 * S)[:, 0][:, None] * .003
    glans = ((X + vob > .2) & (X + vob < .245)) | ((X + vob > .265) & (X + vob < .278))
    lh = lokk - y0
    ut[L & glans & (Y > y0 + lh * .24) & (Y < lokk - lh * .16)] = (196, 154, 108)
    ut[L & (Y > y0 + lh * .15) & (Y < y0 + lh * .2) & (X > .05) & (X < .95)] = (90, 58, 28)
    # glass: two flat gleams on the left, over label and spread alike
    G = (Y >= lokk) & sil
    g1 = G & (X + vob > gleam[0]) & (X + vob < gleam[1]) & (Y > lokk + lh * .55) & (Y < y1 - lh * .9)
    ut[g1] = (255, 246, 228)

    # shadow side: 45° dots that grow towards the right edge and the foot, light from the upper left
    skygge = np.clip((X - .8) / .2, 0, 1) ** .9 * .5 + np.clip((.1 - X) / .1, 0, 1) * .16
    skygge += np.clip((Y - (y1 - lh * 1.5)) / (lh * 1.5), 0, 1) * .22
    skygge += np.clip(1 - (Y - lokk) / (lh * .75), 0, 1) * (Y >= lokk) * .4            # the lid's own shadow
    P = prikk * S; t = np.pi / 4; yy, xx = np.mgrid[0:H, 0:B].astype(np.float32)
    u = (xx * np.cos(t) + yy * np.sin(t)) / P; v = (-xx * np.sin(t) + yy * np.cos(t)) / P
    av = np.hypot(u - np.round(u), v - np.round(v)); r = np.sqrt(np.clip(skygge, 0, .8)) * .56
    dekk = np.clip((r - av) * P * .7 + .5, 0, 1) * G * (skygge > .03) * (ut.sum(-1) > 180)      # no dots on solid ink: they only roughen dark type and seals
    ut = ut * (1 - dekk[..., None] * .8) + np.array([90, 40, 34], np.float32) * dekk[..., None] * .8

    # riso: ink that did not take everywhere (small pinholes), then grain
    hull = _glatt(rng, H, B, S * .75) > 2.55
    ut[hull & sil] = ut[hull & sil] * .35 + PAPIR * .65
    ut *= (1 + _glatt(rng, H, B, S * .5) * korn)[..., None]

    if rent:                                        # the real render, over the scene's paper where the glass is see-through
        t = a[..., 3:] / 255; ut = a[..., :3] * t + PAPIR * (1 - t); st_k = .55
    else: st_k = 1

    # brush contour: outside line whose weight breathes, heavier on the shadow side; inner line under the lid and at the foot
    st = strek * S * st_k
    ute = nd.distance_transform_edt(~sil); inne = nd.distance_transform_edt(sil)
    pust = 1 + .13 * np.clip(_glatt(rng, H, B, W * .07), -1.6, 1.6)
    vekt = st * (.82 + .4 * np.clip(X, 0, 1)) * pust
    kontur = np.clip(vekt * .7 - ute + .5, 0, 1) * ~sil + np.clip(vekt * .3 - inne + .5, 0, 1) * sil
    kant = np.clip(st * .42 * pust - np.abs(Y - lokk) + .5, 0, 1) * sil * (not rent)
    linje = np.maximum(kontur, kant)
    ut = ut * (1 - linje[..., None]) + BLEKK * linje[..., None]
    alfa = np.maximum(sil.astype(np.float32), kontur)
    ut = np.where(sil[..., None] | (linje[..., None] > 0), ut, BLEKK)
    res = Image.fromarray(np.dstack([ut.clip(0, 255), alfa * 255]).astype(np.uint8), "RGBA")
    return res.resize((round(B / S), round(H / S)), Image.LANCZOS)


if __name__ == "__main__":
    import sys
    trykk(Image.open(sys.argv[1]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])).save(sys.argv[2])
