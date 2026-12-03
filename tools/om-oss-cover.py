"""Om oss cover: the fjord strip (Magnific lJas6hYgv9, same ink as the homepage hero) with the blank sky cut away so the
page's own dusk shows through, and a square riso print of the melanger photo for the round disc.
Run from a folder holding ./src/oo-shore.png and ./prod/raw/omoss-08-tregere-3.jpg."""
import os, sys, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'webflow', 'om-oss-cover', 'img')
sys.path.insert(0, HERE)
im = Image.open('src/oo-shore.png').convert('RGB')
for W in (2400, 1200):
    r = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS); rgb = np.asarray(r)
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.int16)
    paper = (lab[..., 0] > 225) & (np.abs(lab[..., 1]-128) < 9) & (np.abs(lab[..., 2]-128) < 14)
    n, cc = cv2.connectedComponents(paper.astype(np.uint8), connectivity=4)
    sky = np.isin(cc, list(set(np.unique(cc[0][paper[0]])) - {0}))
    sky = cv2.morphologyEx(sky.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)
    a = cv2.GaussianBlur(((~sky) * 255).astype(np.uint8), (3, 3), 0)
    rgba = Image.fromarray(np.dstack([rgb, a]))
    top = int(np.argmax((~sky).any(axis=1))); rgba = rgba.crop((0, max(0, top - 8), W, r.height))   # drop the empty sky rows
    rgba.save(f'{OUT}/oo-fjord-{W}.webp', quality=80, method=6); rgba.save(f'{OUT}/oo-fjord-{W}.avif', quality=52, speed=2)
    print('fjord', W, rgba.size)
# the melanger disc: a square two-ink riso print (no torn edge: the disc is round)
import importlib.util
spec = importlib.util.spec_from_file_location('pc', os.path.join(HERE, 'produkt-collage.py'))
src = open(os.path.join(HERE, 'produkt-collage.py')).read().split("R = 'raw/'")[0]   # only the functions
ns = {'__file__': os.path.join(HERE, 'produkt-collage.py')}; exec(src, ns)
m = Image.open('prod/raw/omoss-08-tregere-3.jpg').convert('RGB').crop((0, 300, 1200, 1500)).resize((760, 760), Image.LANCZOS)
p = ns['riso'](m, 'orange', 5, contrast=1.05, spot_amt=.85)
p.save(f'{OUT}/oo-melanger-760.webp', quality=80, method=6); p.save(f'{OUT}/oo-melanger-760.avif', quality=54, speed=2)
print('melanger', p.size)
