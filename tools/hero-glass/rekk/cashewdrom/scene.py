"""Cashewdrøm: the new kitchen (Nf.npy from form.py) joined to the long wall, then a light riso print pass by the brand manual 7.5.
Order: rom.py, forste.py, figur.py, mobel.py, form.py, scene.py, trykk.py, bygg.py, eksport.py. Writes S.png (2880 x 2412) and vern.npy."""
import cv2,numpy as np
from PIL import Image
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);X0=1272
O=np.load('D.npy').astype(np.float32);k=np.load('Nf.npy').astype(np.float32);fw=np.load('ff.npy').astype(np.float32);H,W=O.shape[:2];w=W-X0
# the smudge beside his foot: the same drawer's clean wood from further right, and a soft shadow of the foot instead
m=np.zeros((H,w),np.float32);cv2.fillPoly(m,[np.int32([(600,1850),(700,1845),(775,1870),(775,1960),(745,2045),(640,2050),(580,2005),(560,1990)])],1.);m=G(m,5)*(1-np.clip(G(cv2.dilate((fw>.4).astype(np.uint8),np.ones((9,9))).astype(np.float32),1.5),0,1));m=m[...,None]
k=k*(1-m)+np.roll(k,-125,1)*m;sk=G(np.roll(fw,(16,20),(0,1)),13)*(1-np.clip(fw*1.2,0,1));yy=np.mgrid[:H,:w][0];sk=(sk*(yy>1800)*.42)[...,None];k=k*(1-sk)+np.float32([48,24,14])*sk
# one wall: the new wall takes the tone of the old one, row by row, and only where it is wall
b=G(k,2);v=G(cv2.morphologyEx(((b[...,2]>b[...,0]+1)&(b@Lw<95)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9))).astype(np.float32),2);win=np.zeros((H,w),np.uint8);cv2.rectangle(win,(1165,470),(w,1400),1,-1);v*=1-win;v*=1-np.clip(G((fw>.1).astype(np.float32),6)*2,0,1)
rad=lambda z:cv2.GaussianBlur(np.median(z,1)[:,None],(1,0) if 0 else (0,0),60).reshape(-1,3) if 0 else np.stack([np.convolve(np.pad(np.median(z,1)[:,c],150,'edge'),np.ones(301)/301,'valid') for c in range(3)],1)
d=(rad(O[:,X0:X0+30])-rad(k[:,4:34]))[:,None];k=k+d*v[...,None]
t=np.clip((np.arange(w)-2)/30,0,1)[None,:,None];D=O.copy();D[:,X0:]=O[:,X0:]*(1-t)+k*t;D=D.clip(0,255)
f=np.zeros((H,W),np.float32);f[:,X0:]=np.clip(G(cv2.dilate((fw>.4).astype(np.uint8),np.ones((5,5))).astype(np.float32),3),0,1)
def riso(D,vern,korn=.06,dy=(4,3),P=13.,styrke=.34):
    """one grain over everything (6 %, multiply) · one colour plate shifted down to the right, 1.5 px at 1080 · round 45° dots, 4.9 px at 1080,
    only where the room is in shadow and never on him (vern) · brown-darkest ink"""
    H,W=D.shape[:2];L=(D@Lw)[...,None];F=D-L;F=cv2.warpAffine(F,np.float32([[1,0,dy[0]],[0,1,dy[1]]]),(W,H),borderMode=cv2.BORDER_REPLICATE);k=np.clip(1-vern*.6,0,1)[...,None]
    o=L+F*k+(D-L)*(1-k);yy,xx=np.mgrid[:H,:W].astype(np.float32);a_,b_=(xx+yy)/2**.5/P,(yy-xx)/2**.5/P
    m=G(L[...,0],22)/255;stor=cv2.resize(G(cv2.resize(L[...,0],(W//8,H//8),interpolation=cv2.INTER_AREA),9),(W,H))/255
    st=np.clip((.30-np.maximum(stor*.8,m))/.14,0,1)**1.2*np.clip((xx/W-.43)/.1,0,1)*(1-vern)       # none on the wall behind the text
          # light from the upper left
    r=np.sqrt(st)*.5;dot=np.clip((r-np.hypot(a_-np.round(a_),b_-np.round(b_)))*P+.5,0,1)[...,None]*styrke;o=o*(1-dot)+np.float32([27,17,8])*dot
    rng=np.random.default_rng(1965);g=G(rng.standard_normal((H,W)).astype(np.float32),.9)*3.1+G(rng.standard_normal((H,W)).astype(np.float32),2.2)*4.;g=np.clip(g/g.std(),-2.6,2.6)
    return (o*(1+korn*.9*g[...,None]*(1-.35*m[...,None]))).clip(0,255)
if __name__=='__main__':
    S=riso(D,f);Image.fromarray(S.astype(np.uint8)).save('S.png');np.save('vern.npy',f.astype(np.float16));Image.fromarray(S.astype(np.uint8)).resize((1440,1206),1).save('S-liten.png')
    Image.fromarray(np.hstack([S[1650:2250,1700:2500],S[150:750,1250:2050]]).astype(np.uint8)).save('riso.png')
