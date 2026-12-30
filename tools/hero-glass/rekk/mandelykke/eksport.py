"""Writes the Mandelykke scene (room, shadow, Helt Nøtta: three layers, so he can leap in) and the hand-over layers into the repo.
python3 eksport.py, in the work folder, after bygg.py"""
import os
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
R=os.environ.get('REPO','/home/user/nottanrop')+'/assets/produktunivers/mandelykke/nan-hero-mandelykke-'
A=lambda n,b=None:(lambda i:i.resize((b,round(i.height*b/i.width)),1) if b else i)(Image.open(f'ut/{n}.png'))
def lag(a):
    n,im,mal,q=a;f=n.rsplit('.')[-1]
    while 1:                                    # own copy per job; steps down until the file fits its share
        im.save(R+n,quality=q,**({'method':6,'alpha_quality':70} if f=='webp' else {'speed':4}));k=os.path.getsize(R+n)
        if k<=mal or q<40:break
        q-=3
    return n,im.size,q,k//1000
if __name__=='__main__':
    d,m=A('rom-d'),A('rom-m');nd=A('nott-d')
    J=[('rom-desktop.webp',d.resize((1440,865),1),230000,80),('rom-desktop-2x.webp',d,900000,72),('rom-mobil.webp',m,190000,78),('rom-mobil.avif',m.copy(),132000,62),
       ('heltnotta-desktop.webp',nd.resize((round(nd.width*1440/2688),round(nd.height*1440/2688)),1),130000,82),('heltnotta-desktop-2x.webp',nd,330000,78),('heltnotta-mobil.webp',A('nott-m'),130000,78),('heltnotta-mobil.avif',A('nott-m'),95000,58),
       ('skygge.webp',A('skygge-m'),20000,60)]
    for c,l in(('d','desktop'),('m','mobil')):J+=[(f'rekk-{n}-{l}.avif',A(f'{n}-{c}'),k,q) for n,k,q in(('ark',98000 if c=='m' else 130000,50),('rent',14000,62),('kappe',22000 if c=='m' else 45000,54),('fjes',14000,50))]
    with TP(4) as t:print(*t.map(lag,J),sep='\n')
