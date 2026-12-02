import os, subprocess, numpy as np
from PIL import Image, ImageFilter
B = Image.open('gen-b.png').convert('L')
def edges(im, mask=None):
    a = np.asarray(im.resize((im.width//4, im.height//4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1))).astype(np.float32)
    gx = np.zeros_like(a); gy = np.zeros_like(a)
    gx[:,1:-1] = a[:,2:]-a[:,:-2]; gy[1:-1] = a[2:]-a[:-2]
    return np.hypot(gx, gy)
EB = edges(B)
best = None
for f in [0.97, 0.985, 1.0, 1.015, 1.03]:
    K = 1.65625*f
    subprocess.run(['python3','kode/glass.py','.','_l.png','labelonly'], env={**os.environ,'K':str(K)}, check=True, capture_output=True)
    L = Image.open('_l.png')
    # pad/crop to B size around centre
    canvas = Image.new('RGBA', B.size, (0,0,0,0))
    canvas.paste(L, ((B.width-L.width)//2, 0))
    rgb = canvas.convert('RGB').convert('L'); m = np.asarray(canvas.split()[3].resize((B.width//4,B.height//4)))>128
    EL = edges(rgb) * m
    for dy in range(-20, 21):
        for dx in range(-15, 16):
            sh = np.roll(np.roll(EL, dy, 0), dx, 1)
            sc = (sh*EB).sum() / (np.sqrt((sh**2).sum()*(EB[sh>0]**2).sum())+1e-6)
            if best is None or sc > best[0]: best = (sc, f, dx*4, dy*4, (B.width-L.width)//2)
    print(f, best)
print('BEST', best)
