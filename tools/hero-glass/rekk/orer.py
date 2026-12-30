"""Helt Nøtta's ears, LOCKED (Lego, 30 Dec 2026: «lock his ears too ... it is kind of his signature, not too ridiculously long but also not the
shortest»). The answer key is the drawn pair on the Jordbær ferry, cut out once: brand/helt-notta/nan-ill-orer-laast.png (near ear left, far ear right).
Ear with tuft = MAAL x the head's length (nose tip to back of the head). New poses import this file and say only where root and tip of each
ear are; never let AI draw the tufts, never stretch them. Run this file to cut the key again from the Jordbær plate."""
import os,cv2,numpy as np
from PIL import Image
HER=os.path.dirname(os.path.abspath(__file__));ROT=os.path.join(HER,'..','..','..');FASIT=os.path.join(ROT,'brand/helt-notta/nan-ill-orer-laast.png')
MAAL=.85;HODE=242.                                              # head length on the Jordbær plate, px
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s)
OX,OY,K=2059,777,1.571                                          # the drawing sheet the points were read from
NAER=dict(boks=(330,20,600,390),rot=(385,312),tip=(552,48),poly=[(338,300),(352,262),(400,205),(440,160),(462,110),(492,66),(520,36),(566,26),(580,70),(572,130),(556,190),(528,245),(492,300),(452,345),(420,352),(384,345),(356,322)])
FJERN=dict(boks=(215,20,430,290),rot=(275,268),tip=(398,44),poly=[(224,270),(228,205),(252,150),(282,100),(310,62),(345,34),(392,26),(418,44),(408,96),(384,150),(352,200),(334,240),(328,272),(280,276)])
def klipp():
    p=np.asarray(Image.open(ROT+'/assets/produktunivers/cashewdrom-med-jordbaer/nan-hero-jordbaer-ferje-desktop-2x.webp').convert('RGB')).astype(np.float32);ut=[]
    for e in(NAER,FJERN):
        x0,y0,x1,y1=[int(round(v/K)) for v in e['boks']];a=p[OY+y0:OY+y1,OX+x0:OX+x1];h,b=a.shape[:2]
        m=np.zeros((h*4,b*4),np.uint8);cv2.fillPoly(m,[np.int32([((x/K-x0)*4,(y/K-y0)*4) for x,y in e['poly']])],1);m=cv2.resize(m.astype(np.float32),(b,h),interpolation=cv2.INTER_AREA)
        L=a@np.float32([.3,.59,.11]);varm=np.clip((a[...,0]-a[...,2]-8)/34,0,1);mork=np.clip((112-L)/42,0,1);al=np.maximum(varm*np.clip((215-L)/30,.0,1),mork)*m
        kj=cv2.morphologyEx((al>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(kj);kj=(l==1+st[1:,4].argmax()).astype(np.uint8)
        inn=cv2.erode(kj,np.ones((5,5)));al=np.maximum(al*cv2.dilate(kj,np.ones((3,3))),G(inn.astype(np.float32),.6)*m)
        him=np.clip((L-104)/34,0,1)*(1-np.clip((a[...,0]-a[...,2]-34)/34,0,1));kjerne=cv2.erode(kj,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)));al*=1-him*(1-G(kjerne.astype(np.float32),1.5))      # sky between the hairs
        # the sky leaves the edge: every pixel takes the colour of the nearest pixel that is only ear
        sik=(al>.93).astype(np.uint8);_,lb=cv2.distanceTransformWithLabels(1-sik,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(sik);T=np.zeros((lb.max()+1,3),np.float32);T[lb[yy,xx]]=a[yy,xx];c=np.where(al[...,None]>.93,a,T[lb]);ut.append(np.dstack([c,al*255]))
    H=max(u.shape[0] for u in ut);ark=np.zeros((H,sum(u.shape[1] for u in ut),4),np.float32);x=0
    for u in ut:ark[:u.shape[0],x:x+u.shape[1]]=u;x+=u.shape[1]
    Image.fromarray(ark.clip(0,255).astype(np.uint8),'RGBA').save(FASIT,optimize=True)
def sett(a,maske,naer,fjern,hode,farge=None,gammel=None,moerkt=False):
    """a: float32 RGB, maske: his mask 0..1, naer/fjern: (root, tip direction point), hode: head length in px, farge: his own mean fur colour near the ears,
    gammel: mask of the ears he had, taken away where the new ones do not cover,
    moerkt: the room behind is dark, so the ink hairs at the rim are printed warm (as on Matcha) or the tuft reads as cut off."""
    ark=np.asarray(Image.open(FASIT)).astype(np.float32);h,b=a.shape[:2];x=0;par=[]
    for e in(NAER,FJERN):
        x0,y0,x1,y1=[int(round(v/K)) for v in e['boks']];par.append((ark[:y1-y0,x:x+x1-x0],np.float32(e['rot'])/K-[x0,y0],np.float32(e['tip'])/K-[x0,y0]));x+=x1-x0
    if gammel is not None:
        g=cv2.dilate(((gammel>.25)).astype(np.uint8),np.ones((17,17)));bak=a.copy();fri=1-g
        if 1:                                                   # the room behind: each row carries on from the nearest clean pixel to the side
            for y in np.where(g.any(1))[0]:
                q=np.where(fri[y]&(maske[y]<.05))[0];i=np.where(g[y])[0];j=np.clip(np.searchsorted(q,i),1,len(q)-1);v,w=q[j-1],q[j];t=((i-v)/np.maximum(w-v,1))[:,None];sv,sw=np.clip(2*v-i,0,b-1),np.clip(2*w-i,0,b-1);ok=fri[y]&(maske[y]<.05);sv,sw=np.where(ok[sv],sv,v),np.where(ok[sw],sw,w);bak[y,i]=a[y,sv]*(1-t)+a[y,sw]*t
        m=G(g.astype(np.float32),1.2)[...,None];a=a*(1-m)+bak*m;maske=maske*(1-m[...,0])
    for (A,r,t),(R,T) in((par[1],fjern),(par[0],naer)):         # the far ear first
        R,T=np.float32(R),np.float32(T);s=hode/HODE*(1.06 if moerkt else 1);v=np.arctan2(*(T-R)[::-1])-np.arctan2(*(t-r)[::-1]);c,n=np.cos(v)*s,np.sin(v)*s;M=np.float32([[c,-n,0],[n,c,0]]);M[:,2]=R-M[:,:2]@r
        P=A.copy();P[...,:3]*=P[...,3:]/255;W=cv2.warpAffine(P,M,(b,h),flags=cv2.INTER_AREA if 0 else cv2.INTER_CUBIC).clip(0,255);al=W[...,3:]/255
        yy,xx=np.mgrid[:h,:b];u=((xx-R[0])*(T-R)[0]+(yy-R[1])*(T-R)[1])/np.hypot(*(T-R))/hode;f=np.clip((u-.02)/.16,0,1)[...,None];f=f*f*(3-2*f)       # grows out of his own ear
        c=W[...,:3]/np.maximum(al,1e-3)
        if farge is not None:
            w=al[...,0]>.9;mu=c[w].mean(0);c=c*.4+c*(np.float32(farge)/mu)*.6
        if moerkt:
            kj=G(cv2.erode((al[...,0]>.5).astype(np.uint8),np.ones((7,7))).astype(np.float32),2);v_=(np.clip((95-c@np.float32([.3,.59,.11]))/45,0,1)*(1-kj)*np.clip((u-.3)/.2,0,1))[...,None];c=c*(1-v_)+np.float32([206,112,44])*v_
        al=al*f;a=a*(1-al)+c.clip(0,255)*al;maske=np.maximum(maske,al[...,0])
    return a,maske
if __name__=='__main__':klipp()
