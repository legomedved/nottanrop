# The Mandelykke room as one plate, 2688 x 1504, without Helt Nøtta and the loose jar: the base his new pose is drawn on.
# python3 rom.py <work folder>  ->  plate-d.png, ref-rom.png (the right 1504 px, what the drawing is made on)
import sys, numpy as np
from PIL import Image
UT = sys.argv[1] + '/'; A = 'assets/produktunivers/mandelykke/nan-hero-mandelykke-'
W, H = 2688, 1504
o = Image.new('RGBA', (W, H), (255, 255, 255, 255))
def legg(f, box, cover=True, gang=False, skyv=(0, 0)):
    im = Image.open(A + f).convert('RGBA'); x, y, w, h = [round(v * k / 100) for v, k in zip(box, (W, H, W, H))]
    s = (max if cover else min)(w / im.width, h / im.height); im = im.resize((round(im.width * s), round(im.height * s)), 1)
    l, t = (im.width - w) // 2, (im.height - h) // 2; im = im.crop((l, t, l + w, t + h))
    lag = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lag.paste(im, (x + skyv[0], y + skyv[1]))
    if gang:
        a, b = np.asarray(o.convert('RGB'), float), np.asarray(lag, float); al = b[..., 3:] / 255
        o.paste(Image.fromarray((a * (1 - al) + a * b[..., :3] / 255 * al).astype('uint8')))
    else: o.alpha_composite(lag)
legg('california-desktop-2x.webp', (53.5, -1, 42.8, 57.5))
legg('fjordplate-desktop.webp', (53.5, -3, 42.8, 30.5), gang=True, skyv=(4, 3))
legg('tre.webp', (74.78, 27.2, 18.29, 49.0), cover=False)
legg('rom-desktop-2x.webp', (0, 0, 100, 100))
o.convert('RGB').save(UT + 'plate-d.png'); o.convert('RGB').crop((W - H, 0, W, H)).save(UT + 'ref-rom.png')
