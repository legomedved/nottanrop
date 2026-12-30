# The Mandelykke room as one plate without Helt Nøtta and the loose jar, 2688 x 1614: 170 px more window on top (his ears clear the menu),
# 60 px less table front. From the layers the scene had until 30 Dec 2026: take them out of git first, from commit eaab93c
# (git archive eaab93c assets/produktunivers/mandelykke | tar -x -C <folder>) and give that folder as LAG.
# LAG=<folder> python3 rom.py <work folder>  ->  plate-d.png, ref-rom.png (the old plate's right 1504 px, what the drawing is made on)
import os, sys, numpy as np
from PIL import Image
UT = sys.argv[1] + '/'; A = os.environ.get('LAG', '.') + '/assets/produktunivers/mandelykke/nan-hero-mandelykke-'
W, H, OPP = 2688, 1504, 170
o = Image.new('RGBA', (W, H + OPP), (255, 255, 255, 255))
def legg(f, box, cover=True, gang=False, skyv=(0, 0), opp=False):
    im = Image.open(A + f).convert('RGBA'); x, y, w, h = [round(v * k / 100) for v, k in zip(box, (W, H, W, H))]
    s = (max if cover else min)(w / im.width, h / im.height); im = im.resize((round(im.width * s), round(im.height * s)), 1)
    l, t = (im.width - w) // 2, (im.height - h) // 2; im = im.crop((l, t, l + w, t + h))
    lag = Image.new('RGBA', (W, H + OPP), (0, 0, 0, 0)); X, Y = x + skyv[0], y + skyv[1] + OPP; lag.paste(im, (X, Y))
    if opp: lag.paste(im.crop((0, 0, w, Y)).transpose(1), (X, 0))         # above the old edge: sky, and the window frame's own wood, mirrored
    if gang:
        a, b = np.asarray(o.convert('RGB'), float), np.asarray(lag, float); al = b[..., 3:] / 255
        o.paste(Image.fromarray((a * (1 - al) + a * b[..., :3] / 255 * al).astype('uint8')))
    else: o.alpha_composite(lag)
legg('california-desktop-2x.webp', (53.5, -1, 42.8, 57.5), opp=True)
legg('fjordplate-desktop.webp', (53.5, -3, 42.8, 30.5), gang=True, skyv=(4, 3))
legg('tre.webp', (74.78, 27.2, 18.29, 49.0), cover=False)
legg('rom-desktop-2x.webp', (0, 0, 100, 100), opp=True)
o = o.convert('RGB'); o.crop((0, 0, W, H + OPP - 60)).save(UT + 'plate-d.png'); o.crop((W - H, OPP, W, H + OPP)).save(UT + 'ref-rom.png')
