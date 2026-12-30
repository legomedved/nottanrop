"""Jordbær 230 g label made from the real Cashewdrøm 230 g label (Canva «& nan labels», page 6): inks unmixed and swapped."""
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFont
R='/home/user/nottanrop/node_modules/@fontsource/'
im=Image.open('cash.png').convert('RGB'); W,H=im.size; k=W/1400          # k: coords read off the 1400 px preview
p=np.asarray(im,np.float32)
hvit=np.array([253,255,254],np.float32)
A,T,C=[hvit-np.array(c,np.float32) for c in ((190,230,219),(76,92,87),(196,154,108))]
M=np.linalg.inv(np.stack([A,T,C],1))
x=np.clip((hvit-p)@M.T,0,1); a,t,c=x[...,0],x[...,1],x[...,2]
a=np.where(a<.06,0,a);t=np.where(t<.05,0,t);c=np.where(c<.05,0,c)
paper=np.array([251,248,245],np.float32)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
JB,JD,JX=hexc('#e2506e'),hexc('#b54058'),hexc('#441821')
Y,X=np.mgrid[:H,:W]; box=lambda x0,y0,x1,y1:(X>=x0*k)&(X<x1*k)&(Y>=(y0)*k)&(Y<(y1)*k)
camel=np.broadcast_to(JD,p.shape).copy()
camel[box(295,110,410,285)]=paper                       # heart text
camel[box(915,355,1040,480)]=JX                         # seal
def mix(o,al,col): return o*(1-al[...,None])+col*al[...,None]
o=np.broadcast_to(paper,p.shape).copy()
o=mix(o,a,JB);o=mix(o,c,camel);o=mix(o,t,JX)
# the name: its letters as printed, in the strawberry ramp top to bottom (as Mandelykke and Sunntella carry their own colour)
n=box(460,262,900,330); al=np.clip((254-p[...,2])/(254-125),0,1)
g=np.clip((Y/k-272)/(318-272),0,1)[...,None]; grad=hexc('#e2506e')*(1-g)+hexc('#d23f60')*g
o=np.where(n[...,None],paper*(1-al[...,None])+grad*al[...,None],o)
m=box(560,48,800,235); al=np.clip((255-p.min(2))/18,0,1)[...,None]  # mark and logotype untouched
o=np.where(m[...,None],p*al+paper*(1-al),o)
im=Image.fromarray(o.clip(0,255).astype(np.uint8)); d=ImageDraw.Draw(im)
P=tuple(int(v) for v in paper); jx=tuple(int(v) for v in JX)
r=lambda *b:d.rectangle([v*k for v in b],fill=P)
f=lambda pkg,n,s:ImageFont.truetype(f'{n}.ttf',round(s*k))
from fontTools.ttLib import TTFont
import os
for pkg,n in(('dm-sans','dm-sans-latin-400-normal'),('dm-sans','dm-sans-latin-600-normal'),('dm-sans','dm-sans-latin-700-normal'),('fraunces','fraunces-latin-700-normal')):
    if not os.path.exists(n+'.ttf'):
        q=TTFont(R+pkg+'/files/'+n+'.woff2');q.flavor=None;q.save(n+'.ttf')
d6,d4,d7,fr='dm-sans-latin-600-normal','dm-sans-latin-400-normal','dm-sans-latin-700-normal','fraunces-latin-700-normal'
r(455,333,905,366); d.text((680*k,348*k),'med jordbær',font=f(0,d6,27),fill=jx,anchor='mm')
# seal
s=Image.new('RGBA',(round(130*k),)*2); q=ImageDraw.Draw(s)
q.ellipse([16*k,16*k,114*k,114*k],fill=jx+(255,))
q.text((65*k,54*k),'10 %',font=f(0,fr,28),fill=P,anchor='mm');q.text((65*k,79*k),'jordbær',font=f(0,fr,19),fill=P,anchor='mm')
s=s.rotate(-14,Image.BICUBIC); im.paste(s,(round((977-65)*k),round((417-65)*k)),s)
# facts column: Jordbær's own facts (art/etiketter-v8/produkter.js)
r(1128,68,1368,110)
d.text((1133*k,70*k),'Tørristede cashewnøtter, kokos,\nfrysetørkede jordbær (10 %),\nrørsukker, havsalt',font=f(0,d4,13),fill=jx,spacing=1.5*k)
v=["2409 kJ / 581 kcal","46,0 g","26,0 g","25,7 g","15,1 g","9,4 g","11,4 g","0,30 g"]
ys=[234,255,276,297,318,339,359,380]
for i,(y,s_) in enumerate(zip(ys,v)):
    x0=1235 if i==0 else 1314
    r(x0,y-9,1366,y+10); d.text((1360*k,y*k),s_,font=f(0,d4,15),fill=jx,anchor='rm')
r(34,200,160,430)                                       # Cashewdrøm's barcode is not Jordbær's
im.save('jordbaer.png')
im.resize((2126,827),Image.LANCZOS).save('jordbaer-300dpi.png')
