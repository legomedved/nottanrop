"""The 230 g jar with the label that is really printed (Canva DAHYBnCHKAs «Hasselnøtt pålegg uten drama»: page 13 Jordbær, page 10
Matcha; 149 x 58 mm), for the hero scenes of Jordbær and Matcha (Lego, 1 Jan 2027: «Fix both heroes»).
python3 glass230.py <out>: <id>-trykk.png, <id>-rent.png (700 px jar) and, for Jordbær, j_trykk.npy / j_rent.npy on arm.py's grid.
Another label on the same jar: swap rekk/etikett-<id>.webp. The outline never changes, so the paws still fit."""
import os,sys
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H+'/..',H+'/../../../art/etiketter-v8']
import numpy as np;from PIL import Image
from concurrent.futures import ProcessPoolExecutor as PP
import glassbilde as gb;from trykkglass import trykk,PAD
B,HM,PX=149,58,20                                     # label in mm, drawn at 20 px/mm
TOPP=116;L1=gb.HAEL+(87.4-HM)/2;ET=(1-(L1+HM)/TOPP,1-L1/TOPP)          # the label's top and foot as shares of the jar
V=-.486*B+B/2-2.5                                     # the name sits left of the label's middle; turned 2.5 mm so the heart shows
IN=dict(jordbaer=[(160,74,62),(226,80,110),(212,118,100),(236,160,138)],matcha=[(96,92,44),(127,162,51),(148,144,86),(188,184,136)])
gb.INNHOLD['jordbaer']=(214,120,102)                   # measured on Lego's photo of the gift box, as the 3D jar
gb.FLEKKER['jordbaer']=((150,52,48),9,.2)
gb.INNHOLD['matcha']=(148,144,90)                      # olive, not the label's green: the same photo, against the white of the jar's own label
gb.FLEKKER['matcha']=((78,84,34),8,.2)
def fast(e):
    """The print has few inks: CASHEWDRØM's pale gold gradient and the thin cashew drawing would fall out as paper, so they print
    firm here, same shapes. The clean jar shows the file as it is."""
    a=np.asarray(e).astype(np.float32);h,w=a.shape[:2];y,x=np.mgrid[:h,:w].astype(np.float32);x/=w;y/=h;mi=a.min(-1);sat=a.max(-1)-mi
    g=np.clip((232-mi)/34,0,1)*((x>.32)&(x<.65)&(y>.45)&(y<.565));a=a*(1-g[...,None])+np.float32([190,146,98])*g[...,None]
    n=np.clip((244-mi)/38,0,1)*((x>.11)&(x<.375)&(y>.64)&(y<.965)&(sat<26));n=np.maximum(n,np.roll(n,1,1)*.9);a=a*(1-n[...,None])+np.float32([96,66,38])*n[...,None]
    return Image.fromarray(a.clip(0,255).astype(np.uint8))
def render(i,ut,trykt):
    e=Image.open(f'{H}/etikett-{i}.webp').convert('RGB').resize((B*PX,HM*PX),1);e=fast(e) if trykt else e;e=Image.fromarray(np.roll(np.asarray(e),round(V*PX),1))
    gb.PXMM=PX;gb.OUT=ut;e.save(f'{ut}/nan-etikett-ekte-{i}-230g.png')
    return gb.glass(i,230,S=PX,skygge=False,stil='ekte',lokk='svart')
def lag(a):
    i,rent,ut=a;r=render(i,ut+('/r' if rent else '/t'),not rent);k=dict(etikett=ET,gleam=(.022,.036),eget=True,rent=rent);n='rent' if rent else 'trykk'
    trykk(r,700,18,11,IN[i],**k).save(f'{ut}/{i}-{n}.png')
    if i=='jordbaer':
        Q=5.12;j=trykk(r,round(112*Q),4*Q,2.5*Q,IN[i],**k);x=round(113*Q-j.width/2);y=round(257*Q-j.height+PAD)
        o=np.zeros((1536,1536,4),np.float32);o[y:y+j.height,x:x+j.width]=np.asarray(j,np.float32);np.save(f'{ut}/j_{n}.npy',o)
if __name__=='__main__':
    ut=sys.argv[1]
    for d in'rt':os.makedirs(f'{ut}/{d}',exist_ok=True)
    with PP(4) as p:list(p.map(lag,[(i,r,ut) for i in IN for r in(0,1)]))
