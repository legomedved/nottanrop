# box textures for the site
from PIL import Image;import os
A='/home/user/nottanrop/assets/glass3d/nan-3d-';G='../g230/'
L=dict(sunntella=G+'sunntella-230.png',mandelykke=G+'mandelykke-230.png',cashewdrom=G+'cashewdrom-gull.png',original=G+'original-gull.png')
n=0
def ut(i,w,f,q):
    global n
    if i.width>w:i=i.resize((w,round(i.height*w/i.width)),1)
    i.save(f,quality=q,method=6,alpha_quality=90);s=os.path.getsize(f);n+=s;print(f.split('/')[-1],i.size,s)
for k,s in(('klassisk','gledespakke'),('cashew','gledespakke-cashew')):
    for t,w,q in(('foran',1600,82),('venstre',600,82),('hoyre',600,82),('bak',1600,74),('segl',448,76)):
        i=Image.open(f't-{k}-{t}.png');ut(i if t=='segl' else i.convert('RGB'),w,A+s+'-'+t+'.webp',q)
for k,f in L.items():ut(Image.open(f).convert('RGB'),1536,A+'230-'+k+'-etikett.webp',80)
print(n)
