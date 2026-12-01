"""Hjem-hero «trykkeriet»: builds prototype/hero/ from the Magnific originals.

Land image + one stencil per spot-colour plate (paper/halftone, aqua, green, warm, key ink), the sky cut away,
three window-light stencils, the squirrel and the ferry. Every land pixel goes to exactly one plate, so the
plates stacked in register are the original art.

Sources (Magnific, project "& nan - Nøttanrop"), downloaded full size into ./src before running:
  src/plate-dusk2.png BhRJtv1oQR  desktop land, winter dusk, Oslofjord geography (Bygdøy, Hovedøya, Akershus,
                                 Rådhuset, Operaen, Holmenkollen, Ekeberg), 3840 × 2160; style from xStT6JzjfW
  src/plate-mob2.png  9ZKfRAMNYZ  phone land, same geography, 2160 × 3840
  src/ekorn2.png      TdyLppPVNR  Helt Nøtta, canonical v2 with a long branch running off the right edge (79QIy4sJAL)
  src/ferje.png       hun4Lu5vqL  Nesodden ferry cut-out (from u5VRSg4QLD)
Run from the folder that holds ./src:  python3 path/to/tools/hero-trykk.py   (needs pillow, numpy, opencv-python-headless)
"""
import numpy as np, cv2, os
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototype', 'hero'); os.makedirs(OUT, exist_ok=True)

def separate(src, W):
    im = Image.open(src).convert('RGB'); H = round(im.height*W/im.width)
    im = im.resize((W,H), Image.LANCZOS); rgb = np.asarray(im)
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.int16)
    paper = (lab[...,0]>225)&(np.abs(lab[...,1]-128)<9)&(np.abs(lab[...,2]-128)<14)
    n, cc = cv2.connectedComponents(paper.astype(np.uint8), connectivity=4)
    sky = np.isin(cc, list(set(np.unique(cc[0][paper[0]]))-{0}))
    sky = cv2.morphologyEx(sky.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3,3),np.uint8)).astype(bool)
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.int16); h, s = hsv[...,0]*2, hsv[...,1]/255
    lum = lab[...,0]/255*100
    ink = (lum<33)&~sky
    aqua = ~ink&~sky&(h>=150)&(h<=215)&(s>.12)
    green = ~ink&~sky&~aqua&(h>=50)&(h<150)&(s>.18)
    warm = ~ink&~sky&~aqua&~green&(s>.22)
    paperp = ~ink&~sky&~aqua&~green&~warm
    return im, sky, {'papir':paperp,'aqua':aqua,'gronn':green,'varm':warm,'ink':ink}

def export(tag, src, widths):
    for W in widths:
        im, sky, plates = separate(src, W)
        rgba = np.dstack([np.asarray(im), ((~sky)*255).astype(np.uint8)])
        # soften the sky cut by one pixel so the ink edge of the hills keeps its antialiasing
        a = cv2.GaussianBlur(rgba[...,3], (3,3), 0); rgba[...,3] = np.maximum(a, rgba[...,3]*0)
        Image.fromarray(rgba).save(f'{OUT}/{tag}-land-{W}.webp', quality=(80 if tag=='d' else 72), method=6)
        Image.fromarray(rgba).save(f'{OUT}/{tag}-land-{W}.avif', quality=(52 if tag=='d' else 45), speed=2)
        if W == widths[0]:
            def stencil(m, name, lossless=False):
                a = Image.fromarray((m*255).astype(np.uint8))
                # binary at half size: a stencil only shows for 1.7 s while its plate slides in; then the full image takes over
                if not lossless: a = a.resize((W//2, round(a.height/2)), Image.BOX).point(lambda v: 255 if v >= 110 else 0)
                z = Image.new('L', a.size, 0); img = Image.merge('RGBA', [z, z, z, a])
                img.save(f'{OUT}/{tag}-{name}.webp', lossless=True, quality=100, method=6)
            for k, m in plates.items(): stencil(m, 'plate-'+k)
            hsv = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2HSV)
            hh, ss, vv = hsv[...,0].astype(int)*2, hsv[...,1]/255, hsv[...,2]/255
            lit = (hh>=14)&(hh<=42)&(ss>.5)&(vv>.75)
            n, cc, st, _ = cv2.connectedComponentsWithStats(lit.astype(np.uint8), 8)
            small = np.zeros(n, bool); small[1:] = st[1:, cv2.CC_STAT_AREA] < (W/2880)**2*260
            rng = np.random.default_rng(7); grp = rng.integers(0, 3, n)
            for g in range(3):
                m = small[cc] & (grp[cc]==g); m = cv2.dilate(m.astype(np.uint8), np.ones((2,2),np.uint8)).astype(bool)
                stencil(m, f'lys-{g}', lossless=True)   # tiny dots: stay sharp
            print(tag, 'windows', int(small.sum()))
            print(tag, 'horizon', int(np.argmax((~sky).any(axis=1))), 'of', im.height)

export('d', 'src/plate-dusk2.png', [2880, 1600])
export('m', 'src/plate-mob2.png', [1200])

# squirrel: canonical v2 cut-out
# with the real Mandelykke label (tools/hero-etikett.py)
sq = Image.open('src/ekorn2-etikett.png'); bb = sq.getbbox(); sq = sq.crop(bb)
for W, q in [(1100, 84), (640, 78)]:
    r = sq.resize((W, round(sq.height*W/sq.width)), Image.LANCZOS)
    r.save(f'{OUT}/ekorn-{W}.webp', quality=q, method=6); r.save(f'{OUT}/ekorn-{W}.avif', quality=q-26, speed=2)
print('squirrel bbox', bb, sq.size)
fe = Image.open('src/ferje.png'); fe = fe.crop(fe.getbbox())
fe = fe.resize((300, round(fe.height*300/fe.width)), Image.LANCZOS)   # shown at ~46 css px wide, 3x on phones
fe.save(f'{OUT}/ferje-300.webp', quality=82, method=6); fe.save(f'{OUT}/ferje-300.avif', quality=60, speed=2)
print('ferry', fe.size)
