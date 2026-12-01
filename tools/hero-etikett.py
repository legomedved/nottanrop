"""Put the real Mandelykke label on the jar Helt Nøtta holds (hero squirrel).

The illustration's label is blank on purpose (no AI lettering, art direction codex §5). This sets the real label
flat (EST. 2025 tab with the emblem, the Nøttanrop wordmark, MANDELYKKE, "100% mandelsmør, 0% tull", 350g),
wraps it around the drawn jar (cylinder across, the drawn label bands top and bottom down), and prints it
into the paper texture: only on the cream label, never over the ribbon or the ink, orange plate 1 px off register.

Run from the folder that holds ./src/ekorn2.png and ./jar/: jar/fraunces.ttf (Fraunces opsz 72, wght 600, SOFT 60),
jar/dmsans-500.ttf, jar/dmsans-700.ttf (Google Fonts), jar/logo-mark.png (art/nye-glass/src) and jar/logo-hi.png
(the site logo nan-logo_final-beige.svg rendered at 2544 px wide):
  python3 path/to/tools/hero-etikett.py   ->  src/ekorn2-etikett.png
"""
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = 'src/ekorn2.png', 'src/ekorn2-etikett.png'
CROP = (106, 0, 2480, 3272)            # same crop as hero-trykk.py
BOX = (356, 981, 878, 1701)            # jar, in cropped-image pixels
CX, R = 292, 156                       # jar axis and radius inside BOX (from the drawn glass edges)
ORANGE, BROWN, CREAM = (226, 112, 52), (58, 36, 20), (251, 247, 243)

full = Image.open(SRC)
im = full.crop(CROP).convert('RGBA')
jar = np.asarray(im.crop(BOX)).astype(np.float32)
h, w = jar.shape[:2]

# --- label edges per column: lower edge of the top band, upper edge of the bottom band (both drawn orange) ---
hsv = cv2.cvtColor(jar[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)
org = (hsv[..., 0]*2 >= 12) & (hsv[..., 0]*2 <= 35) & (hsv[..., 1] > 150) & (hsv[..., 2] > 170)
xs, tops, bots = [], [], []
for x in range(205, 432, 4):
    col = np.where(org[:, x])[0]
    t, b = col[(col > 320) & (col < 410)], col[(col > 500) & (col < 640)]
    if len(t) and len(b): xs.append(x); tops.append(t.max()); bots.append(b.min())
tb = np.poly1d(np.polyfit(xs, tops, 2)); bb = np.poly1d(np.polyfit(xs, bots, 2))

# --- the flat label: 2000 x 800 units = half the jar's circumference by the band-to-band height ---
LW, LH = 2000, 800
flat = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(flat)
def U(u): return int(u*LW)
def V(v): return int(v*LH)
cu = .555                                   # centre of the type: the bow covers the left of the label
# the EST. 2025 tab hanging from the top band, with the emblem
d.rounded_rectangle([U(cu-.055), -40, U(cu+.055), V(.33)], radius=34, fill=ORANGE+(255,))
f = ImageFont.truetype('jar/dmsans-700.ttf', 38)
t = 'EST. 2025'; tw = d.textlength(t, font=f); d.text((U(cu)-tw/2, V(.025)), t, font=f, fill=CREAM+(255,))
mark = Image.open('jar/logo-mark.png').convert('RGBA'); mh = V(.20); mark = mark.resize((round(mark.width*mh/mark.height), mh), Image.LANCZOS)
flat.alpha_composite(mark, (U(cu)-mark.width//2, V(.105)))
# wordmark
# the site's logo SVG, rendered at 2544 px
wm = Image.open('jar/logo-hi.png').convert('RGBA'); wm = wm.crop(wm.getbbox()); ww = U(.31); wm = wm.resize((ww, round(wm.height*ww/wm.width)), Image.LANCZOS)
a = cv2.dilate(np.asarray(wm)[..., 3], np.ones((2, 2), np.uint8), iterations=1)   # a hair of ink spread
wm = Image.merge('RGBA', [Image.new('L', wm.size, c) for c in BROWN] + [Image.fromarray(a)])
flat.alpha_composite(wm, (U(cu)-ww//2, V(.375)))
# MANDELYKKE: set big for the poster scale (on the real jar it is smaller), soft serif like the label
f = ImageFont.truetype('jar/fraunces.ttf', 150); t = 'MANDELYKKE'
tw = d.textlength(t, font=f); f = ImageFont.truetype('jar/fraunces.ttf', int(150*U(.355)/tw)); tw = d.textlength(t, font=f)
d.text((U(cu)-tw/2, V(.50)), t, font=f, fill=ORANGE+(255,))
f = ImageFont.truetype('jar/dmsans-500.ttf', 44); t = '100% mandelsmør, 0% tull'
tw = d.textlength(t, font=f); d.text((U(cu)-tw/2, V(.71)), t, font=f, fill=BROWN+(255,))
f = ImageFont.truetype('jar/dmsans-700.ttf', 62); t = '350g'
tw = d.textlength(t, font=f); d.text((U(cu)-tw/2, V(.83)), t, font=f, fill=BROWN+(255,))
flat = np.asarray(flat).astype(np.float32)

# --- wrap: for every jar pixel find (u, v) on the flat label ---
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
s = np.clip((xx-CX)/R, -.999, .999)
u = .5 + np.arcsin(s)/np.pi
t_, b_ = tb(xx), bb(xx)
v = (yy-t_)/(b_-t_)
mapx = (u*LW).astype(np.float32); mapy = (v*LH).astype(np.float32)
lab = cv2.remap(flat, mapx, mapy, cv2.INTER_AREA if False else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
# soften the remap's aliasing a touch, like ink on uncoated paper
lab[..., 3] = cv2.GaussianBlur(lab[..., 3], (0, 0), .45)

# print only on the cream label (not the ribbon, not the ink outlines), and fade toward the jar's edges
L = cv2.cvtColor(jar[..., :3].astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
paper = ((L[..., 0] > 190) & (np.abs(L[..., 1]-128) < 14) & (np.abs(L[..., 2]-128) < 30)).astype(np.float32)
paper = cv2.erode(cv2.morphologyEx(paper, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), np.ones((2, 2), np.uint8))
edge = np.clip((1-np.abs(s))*4, 0, 1)
inside = ((v > 0) & (v < 1)).astype(np.float32)
alpha = lab[..., 3]/255*paper*edge*inside*.94
# multiply the ink into the paper so its grain shows through
tex = np.clip(jar[..., :3]/np.array(CREAM, np.float32), .75, 1.05)
ink = lab[..., :3]*tex
# misregistration: the orange plate one pixel right and down of the brown
isor = (lab[..., 0] > 150)[..., None]
ink_shift = np.roll(np.roll(ink, 1, 0), 1, 1); a_shift = np.roll(np.roll(alpha, 1, 0), 1, 1)
out = jar.copy()
for A, I, m in [(alpha, ink, ~isor), (a_shift, ink_shift, np.roll(np.roll(isor, 1, 0), 1, 1))]:
    A = (A*m[..., 0])[..., None]; out[..., :3] = out[..., :3]*(1-A) + I*A

res = im.copy(); res.paste(Image.fromarray(out.astype(np.uint8), 'RGBA'), BOX[:2])
final = full.copy(); final.paste(res, CROP[:2])
final.save(OUT)
res.crop(BOX).resize((w*2, h*2), Image.LANCZOS).save('jar/jar-label-check.png')
print('label bands', [round(tb(x)) for x in (220, 320, 420)], [round(bb(x)) for x in (220, 320, 420)])
