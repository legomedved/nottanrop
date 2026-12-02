"""Composite the true label (lab-fit.png, exact geometry) onto the Magnific photo, lit by the photo's own paper light."""
import numpy as np
from PIL import Image, ImageFilter
B = np.asarray(Image.open('gen-b.png').convert('RGB')).astype(np.float32)
H, W = B.shape[:2]
Li = Image.open('lab-fit.png')
Li = Li.crop((0, 0, W, H))
L = np.asarray(Li.convert('RGB').filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32)
m = np.asarray(Li.split()[3].filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
mh = m > 0.5
lum = lambda a: 0.299*a[...,0] + 0.587*a[...,1] + 0.114*a[...,2]
Bl = lum(B); Ll = lum(L)
# paper pixels: bright in the true label (no ink there), so the photo's value there is pure paper + light
paper = mh & (Ll > 235)
# per-column and per-row light envelopes from the photo's paper pixels
col = np.full(W, np.nan); row = np.full(H, np.nan)
for x in range(W):
    v = Bl[paper[:, x], x]
    if v.size > 20: col[x] = np.percentile(v, 60)
xs = np.arange(W); ok = ~np.isnan(col)
col = np.interp(xs, xs[ok], col[ok])
col = np.convolve(np.pad(col, 25, mode='edge'), np.ones(51)/51, mode='valid')
rel = Bl / col[None, :]
for y in range(H):
    v = rel[y, paper[y]]
    if v.size > 20: row[y] = np.percentile(v, 60)
ys = np.arange(H); ok = ~np.isnan(row)
row = np.interp(ys, ys[ok], row[ok])
row = np.convolve(np.pad(row, 25, mode='edge'), np.ones(51)/51, mode='valid')
light = col[None, :] * row[:, None]                       # photo paper luminance at every pixel
tint = B[paper].mean(0); tint = tint / lum(tint[None])[0]  # warmth of the photographed paper
paper_true = np.percentile(Ll[paper], 60)
out = L / paper_true * light[..., None] * tint[None, None, :]
rng = np.random.default_rng(7)
out = out + rng.normal(0, 2.2, out.shape)
comp = B * (1 - m[..., None]) + np.clip(out, 0, 255) * m[..., None]
Image.fromarray(comp.astype(np.uint8)).save('komp-b.png')
print('tint', tint, 'paper_true', paper_true, 'light range', light[mh].min(), light[mh].max())
