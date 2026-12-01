"""Gledespakke images: three jar stickers fanned out like a hand of cards, middle jar in front.
Run: python3 art/gledespakke/lag.py  -> out/nan-gledespakke-{klassisk,cashew}-1200.webp (transparent)"""
from PIL import Image, ImageFilter
import os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src'); O = os.path.join(D, 'out'); os.makedirs(O, exist_ok=True)
PAKKER = {
  'klassisk': ['nan-mandelykke', 'nan-sunntella', 'nan-cashewdrom'],
  'cashew':   ['nan-cashewdrom-med-jordbaer', 'nan-cashewdrom', 'nan-cashewdrom-med-matcha'],
}
def last(n, h):
    im = Image.open(os.path.join(S, n + '-klistremerke-820.webp')).convert('RGBA')
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
for navn, glass in PAKKER.items():
    W, H = 1600, 1200
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    venstre, midt, hoyre = (last(glass[0], 880), last(glass[1], 960), last(glass[2], 880))
    plass = [(venstre, 8, 300, 250), (hoyre, -8, 1300, 250), (midt, 0, 800, 180)]  # sides first, middle on top
    for im, rot, cx, top in plass:
        r = im.rotate(rot, resample=Image.BICUBIC, expand=True)
        # ink shadow offset down-right (light from upper left, like the rest of the set)
        sk = Image.new('RGBA', r.size, (27, 17, 8, 0)); a = r.split()[3].point(lambda v: v * 0.28)
        sk.putalpha(a); sk = sk.filter(ImageFilter.GaussianBlur(10))
        x = cx - r.width // 2; y = top - (r.height - im.height) // 2
        c.alpha_composite(sk, (x + 14, y + 18)); c.alpha_composite(r, (x, y))
    bbox = c.getbbox(); c = c.crop((max(0, bbox[0] - 20), max(0, bbox[1] - 20), min(W, bbox[2] + 20), min(H, bbox[3] + 20)))
    c.thumbnail((1200, 1200), Image.LANCZOS)
    c.save(os.path.join(O, f'nan-gledespakke-{navn}-1200.webp'), quality=88, method=6)
    print(navn, c.size)
