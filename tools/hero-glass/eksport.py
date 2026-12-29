import os
import os, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
R='/home/user/nottanrop/assets/produktunivers/'; S=os.environ.get('HERO_ARBEID','arbeid')+'/'
import io
def save(im,path,q=80,mål=None):
    if mål is None: mål={True:300,False:650}[('mobil' in path)]*1024 if path.endswith('-2x.webp') and 'glass' not in path else None
    if mål:
        lo,hi,best=40,90,None
        while lo<=hi:
            m=(lo+hi)//2; b=io.BytesIO(); im.save(b,'WEBP',quality=m,method=6)
            if b.tell()<=mål: best=(m,b.getvalue()); lo=m+1
            else: hi=m-1
        if best is None: b=io.BytesIO(); im.save(b,'WEBP',quality=40,method=6); best=(40,b.getvalue())
        q=best[0]; open(path,'wb').write(best[1])
    else: im.save(path,'WEBP',quality=q,method=6)
    print(os.path.relpath(path,R), im.size, 'q',q, round(os.path.getsize(path)/1024),'KB')
def alpha_from(orig, big):
    a=Image.open(orig).convert('RGBA').split()[3]
    if a.getextrema()==(255,255): return big.convert('RGB')
    a=a.resize(big.size,Image.LANCZOS).point(lambda v:255 if v>=128 else 0)
    b=big.convert('RGBA'); b.putalpha(a); return b
def mob2x(im): return im.resize((1000,round(im.height*1000/im.width)),Image.LANCZOS)
def cap(im,w=2880): return im if im.width<=w else im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
# free-standing rooms + extra plates: 1x stays, add -2x
plates=[('mandelykke','mand-d','nan-hero-mandelykke-rom-desktop'),('mandelykke','mand-m','nan-hero-mandelykke-rom-mobil'),
        ('mandelykke','cali-d','nan-hero-mandelykke-california-desktop'),
        ('sunntella','sunn-d','nan-hero-sunntella-rom-desktop'),('sunntella','sunn-m','nan-hero-sunntella-rom-mobil'),
        ('sunntella','svar-d','nan-hero-sunntella-svartehavet-desktop'),
        ('cashewdrom','cash-d','nan-hero-cashewdrom-rom-desktop'),('cashewdrom','cash-m','nan-hero-cashewdrom-rom-mobil'),
        ('cashewdrom','viet-d','nan-hero-cashewdrom-vietnam-desktop')]
for slug,k,name in plates:
    big=alpha_from(R+f'{slug}/{name}.webp', Image.open(S+f'up/{k}-2x.png'))
    big=mob2x(big) if k.endswith('-m') else cap(big)
    save(big,R+f'{slug}/{name}-2x.webp', mål=(500*1024 if k[:4] in ('cali','svar','viet') else None))
# new glass layers (1x 300 px, 2x 600 px wide)
for slug,k in (('mandelykke','mand'),('sunntella','sunn'),('cashewdrom','cash')):
    g=Image.open(S+f'comp/{k}-glass-2x.png')
    for w,suf in ((300,''),(600,'-2x')):
        save(g.resize((w,round(g.height*w/g.width)),Image.LANCZOS),R+f'{slug}/nan-hero-{slug}-glass{suf}.webp',84)
# held jars: the jar and paws are baked into the scene
held=[('pistasjel','pist','nan-hero-pistasjel-svaberg'),('cashewdrom-med-jordbaer','jord','nan-hero-jordbaer-ferje'),('cashewdrom-med-matcha','matc','nan-hero-matcha-morgentaake')]
for slug,k,name in held:
    for c,crop in (('d','desktop'),('m','mobil')):
        comp=Image.open(S+f'comp/{k}-{c}.png').convert('RGB')
        import subprocess
        p=f'{slug}/{name}-{crop}.webp'
        oldsize=int(subprocess.check_output(['git','-C','/home/user/nottanrop','cat-file','-s',f'HEAD:assets/produktunivers/{p}']))
        one=Image.open(R+p).size
        save(comp.resize(one,Image.LANCZOS),R+p,mål=oldsize)
        save(cap(comp) if c=='d' else mob2x(comp),R+f'{slug}/{name}-{crop}-2x.webp')
