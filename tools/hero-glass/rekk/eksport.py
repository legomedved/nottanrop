"""Writes the Jordbær scene (same file names) and the hand-over layers into the repo, one file at a time.
python3 eksport.py <scenes from jordbaer_merke.py> <ut/ from ut.py> [repo]"""
import os,sys;from PIL import Image
f,l=sys.argv[1:3];R=(sys.argv[3] if len(sys.argv)>3 else os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/assets/produktunivers/cashewdrom-med-jordbaer/nan-hero-jordbaer-'
d,m=[Image.open(f'{f}/rom-{c}.png').convert('RGB') for c in'dm']
for im,n,mal,q in((d.resize((1600,1229),1),'ferje-desktop.webp',485000,84),(d,'ferje-desktop-2x.webp',915000,78),(m,'ferje-mobil.webp',290000,88),(m,'ferje-mobil.avif',165000,66)):
    while 1:
        im.copy().save(R+n,quality=q,**({'method':6} if n[-4:]=='webp' else {'speed':6}));k=os.path.getsize(R+n)
        if k<=mal or q<50:break
        q-=2
    print(n,q,k)
for c,w in(('d','desktop'),('m','mobil')):
    for n,q in(('ark',46),('rent',60)):
        p=f'{R}rekk-{n}-{w}.avif';Image.open(f'{l}/{n}-{c}.png').save(p,quality=q,speed=6);print(n,w,os.path.getsize(p))
