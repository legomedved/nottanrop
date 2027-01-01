"""The 100 g jar with the label that is really printed (Canva DAHYBnCHKAs page 16, 144.7 x 30.1 mm), for the hero scene (Lego, 1 Jan 2027).
python3 glass.py <out>: t.png (for the print) and r.png (the clean jar). Another label: swap rekk/etikett-pistasjel.webp. Same outline, so the paw still fits."""
import os,sys
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H+'/../../../../art/etiketter-v8']
import numpy as np;from PIL import Image;import glassbilde as gb
HM,PX=30.13,20;L1=gb.HAEL+(40.6-HM)/2;ET=(1-(L1+HM)/63,1-L1/63)    # the label's top and foot as shares of the jar
INK=[(88,94,42),(147,152,88),(114,128,58),(164,176,104)]             # spread dark, label green, spread, spread light (Lego 29 Dec: «slightly darker green»)
def fast(e):                                                          # the thin pistachio drawing prints firm, or it falls out as paper
    a=np.asarray(e).astype(np.float32);h,w=a.shape[:2];y,x=np.mgrid[:h,:w].astype(np.float32);x/=w;y/=h;mi=a.min(-1);sat=a.max(-1)-mi
    n=np.clip((246-mi)/38,0,1)*((x>.215)&(x<.395)&(y>.60)&(y<.938)&(sat<22));n=np.maximum(n,np.roll(n,1,1)*.9);a=a*(1-n[...,None])+np.float32([96,66,38])*n[...,None]
    return Image.fromarray(a.clip(0,255).astype(np.uint8))
def render(ut,trykt):
    e=Image.open(H+'/../etikett-pistasjel.webp').convert('RGB');gb.PXMM=PX;gb.OUT=ut;(fast(e) if trykt else e).save(f'{ut}/nan-etikett-ekte-pistasjel-85g.png')
    return gb.glass('pistasjel',85,S=PX,skygge=False,stil='ekte',lokk='svart')
if __name__=='__main__':
    for n,t in(('t',1),('r',0)):render(sys.argv[1],t).save(f'{sys.argv[1]}/{n}.png')
