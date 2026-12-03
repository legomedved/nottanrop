import os, subprocess, numpy as np
from PIL import Image, ImageFilter
B = Image.open('gen-b.png').convert('RGB')
Bl = np.asarray(B.convert('L')).astype(np.float32)
def edges(a):
    gx = np.zeros_like(a); gy = np.zeros_like(a)
    gx[:,1:-1] = a[:,2:]-a[:,:-2]; gy[1:-1] = a[2:]-a[:-2]
    return np.hypot(gx, gy)
EB = edges(np.asarray(Image.fromarray(Bl.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32))
best=None
for dy in range(-12,-3):
  for dx in range(-4,5):
    subprocess.run(['python3','kode/glass.py','.','_l.png','labelonly'], env={**os.environ,'K':'1.65625','DX':str(dx),'DY':str(dy)}, check=True, capture_output=True)
    L = np.asarray(Image.open('_l.png')).astype(np.float32)[:Bl.shape[0], :Bl.shape[1]]
    m = L[...,3] > 200
    lg = (0.3*L[...,0]+0.59*L[...,1]+0.11*L[...,2])
    EL = edges(np.asarray(Image.fromarray(lg.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32))*m
    sc = (EL*EB).sum()/np.sqrt((EL**2).sum()*(EB[m]**2).sum())
    if best is None or sc>best[0]: best=(sc,dx,dy)
print('best', best)
_,dx,dy = best
subprocess.run(['python3','kode/glass.py','.','lab-fit.png','labelonly'], env={**os.environ,'K':'1.65625','DX':str(dx),'DY':str(dy)}, check=True)
