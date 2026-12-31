# Nøtteklokka art tool.
# bygg: build the web assets from the five chosen Magnific paintings.
#   python3 -I tools/notteklokka-kunst.py bygg DIR OUT
#   DIR holds face.png, case-orig.png, moon.png, glitter.png, sun.png (see the ids below); OUT is assets/produktunivers/klokke.
# maal: measure the case window (the fully transparent round hole) from the case WebP.
#   python3 -I tools/notteklokka-kunst.py maal assets/produktunivers/klokke/nan-ill-notteklokka-kasse-960.webp [--skriv]
#   --skriv writes src/notteklokka-vindu.json ({x, y, r} as fractions of the image).
#
# Magnific project "& nan - Nøttanrop". Source paintings (Dec 2026):
#   face    ks8qmNc16B  -> face.png        (the turned face: night above, day below, no sun/moon/numerals)
#   case    huYVBc9vqL  -> case-orig.png   (green #00ff00 window)
#   moon    jUhkfeULD0  -> moon.png        (on flat teal)
#   glitter P3571f742C  -> glitter.png     (golden road on navy)
#   sun     bxXQ80M5Y2  -> sun.png         (half sun on navy)
# Case retouches JNHSK4oOq4 and VX4WieVMMU came back unchanged, so the rim is fixed in code (see `kasse`):
# the window is cut on the green key only (the dark ink band outside it stays), and the pale bevel ring outside the
# ink band is repainted to the surrounding glaze.
import sys, os, json
from collections import deque
from PIL import Image
import numpy as np
from scipy import ndimage as ndi

HER = os.path.dirname(os.path.abspath(__file__))
VINDU_JSON = os.path.join(HER, "..", "src", "notteklokka-vindu.json")

def maal(sti):
    a = np.asarray(Image.open(sti).convert("RGBA"))[..., 3]
    H, W = a.shape
    hull = a == 0
    sy, sx = H // 2, W // 2
    if not hull[sy, sx]:
        sys.exit("error: the image centre is not fully transparent, no window found")
    sett = np.zeros((H, W), bool); sett[sy, sx] = True; k = deque([(sy, sx)])
    while k:
        y, x = k.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and hull[ny, nx] and not sett[ny, nx]:
                sett[ny, nx] = True; k.append((ny, nx))
    ys, xs = np.nonzero(sett)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1  # half-open pixel edges
    if x0 == 0 or y0 == 0 or x1 == W or y1 == H:
        sys.exit("error: the transparent region touches the image border, it is not a closed window")
    bw, bh = x1 - x0, y1 - y0
    return {"x": round((x0 + x1) / 2 / W, 4), "y": round((y0 + y1) / 2 / H, 4), "r": round((bw + bh) / 4 / W, 4)}


# ---------- bygg ----------
def laes(dir, navn):
    return np.asarray(Image.open(os.path.join(dir, navn)).convert("RGB")).astype(np.float64)

def lagre(rgba, sti, **kw):
    Image.fromarray(np.clip(np.rint(rgba), 0, 255).astype(np.uint8), "RGBA").save(sti, "WEBP", **kw)

def skive(dir, ut):
    a = laes(dir, "face.png"); H, W, _ = a.shape
    papir = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), axis=0)
    m = np.linalg.norm(a - papir, axis=2) > 40
    lab, n = ndi.label(ndi.binary_opening(m, iterations=2))
    big = lab == (np.argmax(ndi.sum(lab > 0, lab, range(1, n + 1))) + 1)
    ys, xs = np.nonzero(big)
    cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    R = ((xs.max() + 1 - xs.min()) + (ys.max() + 1 - ys.min())) / 4
    yy, xx = np.mgrid[:H, :W]
    inni = np.hypot(xx - cx, yy - cy) <= R - 4          # keep clear of the paper fringe
    # outside the disc (the case covers it): the row's own mean colour, so night stays above and day below
    w = inni.astype(float)
    ant = w.sum(1)
    rad = (a * w[..., None]).sum(1) / np.maximum(ant, 1)[:, None]
    god = ant >= 60
    rad = np.stack([np.interp(np.arange(H), np.nonzero(god)[0], rad[god, k]) for k in range(3)], -1)
    rad = ndi.gaussian_filter1d(rad, 6, axis=0, mode="nearest")
    a = np.where(inni[..., None], a, rad[:, None, :])
    side = int(round(2 * R)); x0 = int(round(cx - side / 2)); y0 = int(round(cy - side / 2))
    x0 = max(0, min(W - side, x0)); y0 = max(0, min(H - side, y0))
    im = Image.fromarray(np.clip(a[y0:y0 + side, x0:x0 + side], 0, 255).astype(np.uint8)).resize((960, 960), Image.LANCZOS)
    im.save(os.path.join(ut, "nan-ill-notteklokka-skive-960.webp"), "WEBP", quality=62, method=6)
    return {"disc": [round(cx, 1), round(cy, 1), round(R, 1)]}

def bakgrunn(a, utenfor):
    """Smooth (quadratic) model of the flat key background, fitted on the pixels in `utenfor`."""
    H, W, _ = a.shape
    yy, xx = np.mgrid[:H, :W]; u = xx / W - .5; v = yy / H - .5
    base = np.stack([np.ones_like(u), u, v, u * u, u * v, v * v], -1)
    bg = np.zeros_like(a)
    ys, xs = np.nonzero(utenfor); sel = np.random.default_rng(1).choice(len(ys), min(len(ys), 60000), replace=False)
    A = base[ys[sel], xs[sel]]
    for k in range(3):
        c, *_ = np.linalg.lstsq(A, a[ys[sel], xs[sel], k], rcond=None)
        bg[..., k] = base @ c
    return bg

def nøkkel(a, bg, d0, d1):
    """Alpha from the colour distance to the key; edge colour decontaminated (un-premultiplied against the key)."""
    d = np.linalg.norm(a - bg, axis=2)
    al = np.clip((d - d0) / (d1 - d0), 0, 1); al = al * al * (3 - 2 * al)
    al = np.maximum(al, 0)
    c = np.where(al[..., None] > 0.02, (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], 0.02), a)
    c = np.clip(c, 0, 255)
    # the soft edge keeps the colour of the solid art next to it (no key-coloured haze): smear it outward
    fast = al >= 0.35
    _, (iy, ix) = ndi.distance_transform_edt(~fast, return_indices=True)
    c = np.where((al < 0.35)[..., None], c[iy, ix], c)
    return c, al

def rgba(c, al):
    return np.dstack([c, al * 255])

def maane(dir, ut):
    a = laes(dir, "moon.png"); H, W, _ = a.shape
    yy, xx = np.mgrid[:H, :W]
    # first guess of the disc: pixels far from the corner colour
    g = np.linalg.norm(a - np.median(a[:40, :40].reshape(-1, 3), 0), axis=2) > 70
    g = ndi.binary_opening(g, iterations=3)
    ys, xs = np.nonzero(g); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; R = ((xs.max() - xs.min()) + (ys.max() - ys.min())) / 4
    bg = bakgrunn(a, np.hypot(xx - cx, yy - cy) > R * 1.3)
    c, al = nøkkel(a, bg, 18, 170)
    h = R * 1.12
    box = (cx - h, cy - h, cx + h, cy + h)
    im = Image.fromarray(np.clip(rgba(c, al), 0, 255).astype(np.uint8), "RGBA").resize((160, 160), Image.LANCZOS, box=box)
    im.save(os.path.join(ut, "nan-ill-notteklokka-maane-160.webp"), "WEBP", quality=80, alpha_quality=80, method=6)
    return {"moon": [round(cx, 1), round(cy, 1), round(R, 1)]}

def glitter(dir, ut):
    a = laes(dir, "glitter.png"); H, W, _ = a.shape
    yy, xx = np.mgrid[:H, :W]
    bg = bakgrunn(a, (np.abs(xx / W - .5) > .42))
    c, al = nøkkel(a, bg, 28, 100)
    im = Image.fromarray(np.clip(rgba(c, al), 0, 255).astype(np.uint8), "RGBA")
    im = im.resize((round(W * 320 / H), 320), Image.LANCZOS)
    im.save(os.path.join(ut, "nan-ill-notteklokka-glitter-320.webp"), "WEBP", quality=55, alpha_quality=60, method=6)
    return {"glitter": im.size}

def sol(dir, ut):
    a = laes(dir, "sun.png"); H, W, _ = a.shape
    L = a.mean(2)
    mid = slice(W // 2 - 300, W // 2 + 300)
    prof = L[:, mid].mean(1)
    # the flat base: the strongest luminance drop going down the centre column, in the lower half
    gr = prof[1:] - prof[:-1]; gr[:H // 3] = 0
    base = int(np.argmin(gr)) + 1                        # first row of the ground below the sun
    # the ground colour below the base (flat darker navy); the sky model is fitted on the sky only
    yy, xx = np.mgrid[:H, :W]
    sky = (yy < base - 6) & (np.abs(xx / W - .5) > .36)
    bg = bakgrunn(a, sky)
    c, al = nøkkel(a, bg, 22, 215)
    al[yy >= base - 3] = 0                               # nothing at or below the base (this also drops the thin dark horizon line)
    # horizontal extent of the glow
    ag = ndi.uniform_filter(al[:base - 3], 25)
    ex = np.nonzero(ag.max(0) > 0.06)[0]
    ey = np.nonzero(ag.max(1) > 0.06)[0]
    pad = 8
    x0, x1 = max(0, ex.min() - pad), min(W, ex.max() + 1 + pad); y0 = max(0, ey.min() - pad); yb = base - 3
    full = np.clip(rgba(c, al), 0, 255).astype(np.uint8)
    top = Image.fromarray(full[y0:yb, x0:x1], "RGBA")
    s = 160 / (x1 - x0); h = max(1, round((yb - y0) * s))
    top = top.resize((160, h), Image.LANCZOS)
    out = Image.new("RGBA", (160, 2 * h), (0, 0, 0, 0)); out.paste(top, (0, 0))   # base on the vertical centre line, lower half empty
    out.save(os.path.join(ut, "nan-ill-notteklokka-sol-160.webp"), "WEBP", quality=80, alpha_quality=80, method=6)
    return {"sun": {"base_row": base, "x": [int(x0), int(x1)], "y0": int(y0), "sprite": out.size}}

def kasse(dir, ut):
    a = laes(dir, "case-orig.png"); H, W, _ = a.shape
    R_, G_, B_ = a[..., 0], a[..., 1], a[..., 2]
    nokkel = (G_ > 150) & (G_ - R_ > 80) & (G_ - B_ > 80)
    lab, n = ndi.label(nokkel)
    vindu = lab == (np.argmax(ndi.sum(nokkel, lab, range(1, n + 1))) + 1)
    vindu = ndi.binary_fill_holes(vindu)
    ys, xs = np.nonzero(vindu); cx, cy = xs.mean(), ys.mean()
    yy, xx = np.mgrid[:H, :W]
    dt = ndi.distance_transform_edt(~vindu)               # distance outside the window, follows its real shape
    th = (np.degrees(np.arctan2(yy - cy, xx - cx)) % 360)
    bin_ = np.minimum((th).astype(int), 359)
    L = 0.299 * R_ + 0.587 * G_ + 0.114 * B_
    # leaf (olive green) and flower-ish detail are not glaze: keep them out of the baseline, repaint leaf inside the ring
    blad = (G_ > R_ - 25) & (G_ > B_ + 25) & ~vindu
    # per-angle glaze colour from just outside the ring
    ref = (dt >= 84) & (dt <= 112) & ~blad
    base = np.zeros((360, 3)); ok = np.zeros(360, bool)
    for b in range(360):
        m = ref & (bin_ == b)
        if m.sum() > 40: base[b] = np.median(a[m], 0); ok[b] = True
    idx = np.arange(360)
    for k in range(3): base[:, k] = np.interp(idx, idx[ok], base[ok, k], period=360)
    pad3 = np.concatenate([base[-12:], base, base[:12]])
    pad3 = ndi.median_filter(pad3, size=(11, 1), mode="nearest"); pad3 = ndi.gaussian_filter1d(pad3, 3, axis=0)
    base = pad3[12:-12]
    G0 = base[bin_]                                       # per-pixel glaze colour
    Lb = 0.299 * G0[..., 0] + 0.587 * G0[..., 1] + 0.114 * G0[..., 2]
    # high-frequency print grain, a small share survives
    lp = np.stack([ndi.gaussian_filter(a[..., k], 2.5) for k in range(3)], -1)
    hf = a - lp
    R0, R1 = 18, 80                                       # repaint annulus (dt), the ink band is dt < 18
    ring = (dt >= R0) & (dt <= R1)
    exc = L - Lb
    w = np.clip((exc + 2) / 10, 0, 1)                      # pixels brighter than the glaze are pulled to it
    w = np.where(blad & (dt >= 12) & (dt <= R1 + 10), 1.0, w)
    # taper at the outer edge so the repair blends into the untouched glaze
    taper = np.clip((R1 + 8 - dt) / 8, 0, 1)
    w = np.where(ring | (blad & (dt <= R1 + 10)), w * np.where(dt > R1 - 4, taper, 1), 0)
    w = ndi.gaussian_filter(w, 0.8)
    paint = G0 + 0.35 * hf
    out = a * (1 - w[..., None]) + paint * w[..., None]
    # despill the green fringe next to the key toward the ink colour (no dilation of the cut)
    ink = np.zeros((360, 3))
    for b in range(360):
        m = (dt >= 4) & (dt <= 9) & (bin_ == b)
        ink[b] = np.median(a[m], 0) if m.sum() else (118, 52, 24)
    ink = ndi.gaussian_filter1d(ink, 3, axis=0, mode="wrap")
    kant = (dt <= 3) & ~vindu
    gronn = np.clip((G_ - np.maximum(R_, B_)) / 40, 0, 1)
    sp = np.where(kant, np.maximum(gronn, np.clip(1 - dt / 3, 0, 1) * .6), 0)[..., None]
    out = out * (1 - sp) + ink[bin_] * sp
    # alpha: window hole with a 2 px feather (max), outside the case = paper
    hull = np.ones((H, W))
    papir = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), axis=0)
    dp = np.linalg.norm(a - papir, axis=2)
    pm = dp < 55
    lab2, n2 = ndi.label(pm)
    kant_lab = set(np.unique(np.concatenate([lab2[0], lab2[-1], lab2[:, 0], lab2[:, -1]]))) - {0}
    ute = np.isin(lab2, list(kant_lab))
    ute = ndi.binary_dilation(ute, iterations=1)
    alfa = 1 - ndi.gaussian_filter(ute.astype(float), 0.9)
    # window: strictly transparent where the key is, feather at most 2 px outward
    hole = ndi.gaussian_filter(vindu.astype(float), 0.8)
    hole = np.where(vindu, 1.0, hole * (dt <= 2))
    alfa = alfa * (1 - hole)
    # outer fringe: nudge pale paper-tinted edge pixels toward the rim colour
    fr = (alfa > 0) & (alfa < 1) & ~(dt < 40)
    tmp = np.dstack([np.clip(out, 0, 255), alfa * 255])
    im = Image.fromarray(np.rint(tmp).astype(np.uint8), "RGBA").resize((960, 960), Image.LANCZOS)
    # the window is exactly transparent in the final: re-cut at 960
    arr = np.asarray(im).copy()
    arr[..., 3] = np.where(arr[..., 3] < 4, 0, arr[..., 3])
    Image.fromarray(arr, "RGBA").save(os.path.join(ut, "nan-ill-notteklokka-kasse-960.webp"), "WEBP", quality=32, alpha_quality=60, method=6)
    return {"window": [round(cx, 1), round(cy, 1)]}

def bygg(dir, ut):
    os.makedirs(ut, exist_ok=True)
    for f in (skive, kasse, maane, glitter, sol):
        print(f.__name__, json.dumps(f(dir, ut)))

def main(argv):
    if len(argv) >= 4 and argv[1] == "bygg":
        return bygg(argv[2], argv[3])
    if len(argv) < 3 or argv[1] != "maal":
        sys.exit("usage: notteklokka-kunst.py bygg DIR OUT | maal CASE.webp [--skriv]")
    v = maal(argv[2])
    ut = json.dumps(v)
    print(ut)
    if "--skriv" in argv[3:]:
        with open(VINDU_JSON, "w") as f: f.write(ut + "\n")

main(sys.argv)
