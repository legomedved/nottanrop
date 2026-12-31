"""Writes the Matcha scene (same file names) and the hand-over layers into the repo; each scene file stays near its old size."""
import os
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
R=os.environ.get('REPO','/home/user/nottanrop')+'/assets/produktunivers/cashewdrom-med-matcha/nan-hero-matcha-'
d,m=Image.open('ut/rom-d.png').convert('RGB'),Image.open('ut/rom-m.png').convert('RGB')
def rom(a):
    im,n,mal,q=a;im=im.copy();f=n.rsplit('.')[-1]
    while 1:                                    # straight to file: own copy per job: two threads saving one image swap settings
        im.save(R+n,quality=q,**({'method':6} if f=='webp' else {'speed':5}));k=os.path.getsize(R+n)
        if k<=mal or q<45:break
        q-=2
    return n,q,k//1000
def lag(a):
    n,c,l,q=a;p=R+f'rekk-{n}-{l}.avif';Image.open(f'ut/{n}-{c}.png').save(p,quality=q,speed=5);return n,l,os.path.getsize(p)//1000
if __name__=='__main__':
    with TP(4) as t:
        print(*t.map(rom,[(d.resize((1600,1228),1),'morgentaake-desktop.webp',505000,82),(d,'morgentaake-desktop-2x.webp',850000,74),(m,'morgentaake-mobil.webp',225000,82),(m,'morgentaake-mobil.avif',165000,66)]),sep='\n')
        print(*t.map(lag,[(n,c,l,q) for c,l in(('d','desktop'),('m','mobil')) for n,q in(('ark',48),('rent',62),('kappe',52))]))
