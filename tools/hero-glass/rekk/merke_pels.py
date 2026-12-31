"""The locked crest, worn: bent round his chest, dusk-toned, with his fur growing over the rim. The mark itself comes from merke.py, unchanged."""
import cv2,numpy as np
import merke as mk
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s)
def paa(tegning,mid,q,vinkel=0,bue=6.5,runding=.17,ton=(.975,.93,.84),K=4,fro=5,rens=0,strekblekk=.4,lengde=1.,glisne=1.):
    """tegning: the drawing (float RGB). Returns a premultiplied layer in its size. bue: px the middle bulges to the left; runding: how much the far side turns away.
    rens: px of ink dots to look past when a tuft takes the fur's colour (a drawing with heavy halftone); strekblekk: the ink round a tuft; lengde: its length; glisne: the gap between tufts, 0 = no fur."""
    H,W=tegning.shape[:2];r=int(115*q);n=2*r*K;x0,y0=int(mid[0])-r,int(mid[1])-r;c=((mid[0]-x0)*K,(mid[1]-y0)*K);h,b=74*q*K,52*q*K
    z0,z1=[mk.inn_i(np.full((n,n,3),v,np.float32),c,q*K) for v in(0.,255.)];cr=np.dstack([z0,1-(z1-z0)[...,0]/255])
    yy,xx=np.mgrid[:n,:n].astype(np.float32);v=np.deg2rad(vinkel);X,Y=xx-c[0],yy-c[1];X,Y=X*np.cos(v)+Y*np.sin(v),-X*np.sin(v)+Y*np.cos(v)
    X=X+bue*K*np.clip(1-(Y/h)**2,-.4,1);u=np.clip(X/b,-1.3,1.3);X=X*(1-runding*u*(np.abs(u)<1.3))
    cr=cv2.remap(cr,(X+c[0]).astype(np.float32),(Y+c[1]).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT);cr[...,3]=cr[...,3].clip(0,1);al=cr[...,3]
    T=cv2.resize(tegning[y0:y0+2*r,x0:x0+2*r],(n,n),interpolation=cv2.INTER_CUBIC)
    # the rounding of the chest: light on the near shoulder of the plate, dusk on the far one
    lys=1+.07*np.clip(-(X/b)*.7-(Y/h)*.7,-1.2,1);rng=np.random.default_rng(fro);korn=1+G(rng.standard_normal((n,n)).astype(np.float32),1.6*K/2)*K*1.6*.045
    cr[...,:3]*=(lys*korn)[...,None]*np.float32(ton)
    # fur over the rim: tapered tufts in his own colours, rooted outside, never against the way it grows
    s=(G(al,1.)>.8).astype(np.uint8);s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));ct=max(cv2.findContours(s,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)[:,0].astype(np.float32);m=len(ct)
    myk=G(cv2.morphologyEx(T,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(rens*K+1,)*2)) if rens else T,2.2*K);bl=np.float32([54,28,12]);t=np.zeros((n,n,4),np.float32)
    def strek(p,farge,a):
        l=np.zeros((n,n),np.uint8);cv2.fillPoly(l,[np.int32(p*8)],255,cv2.LINE_AA,3);l=l.astype(np.float32)[...,None]/255*a;t[...,:3]=t[...,:3]*(1-l)+farge*l;t[...,3:]=t[...,3:]*(1-l)+l
    i=0.
    while glisne and i<m:
        j=int(i);i+=K*rng.uniform(1.8,4.6)*glisne;p=ct[j];tn=ct[(j+3*K)%m]-ct[j-3*K];tn/=np.hypot(*tn)+1e-6;no=np.float32([tn[1],-tn[0]])
        if s[int(np.clip(p[1]+no[1]*6,0,n-1)),int(np.clip(p[0]+no[0]*6,0,n-1))]:no=-no
        if no[1]>.45:continue
        o=p+no*8*K;f=myk[int(np.clip(o[1],0,n-1)),int(np.clip(o[0],0,n-1))]
        if f[0]<165 or f[1]<70:continue                                                      # straps, not fur
        d=-no*rng.uniform(.3,.62)+np.float32([rng.uniform(-.1,.12),.95]);d/=np.hypot(*d);L=K*rng.uniform(7,13)*lengde;w=K*rng.uniform(1.7,3.);e=np.float32([-d[1],d[0]])
        a=p+no*2.6*K;k=a+d*L*.55+e*K*rng.uniform(-.7,.7);sp=a+d*L;f=f*rng.uniform(.9,1.07)
        strek(np.float32([a-e*w,k-e*w*.8,sp+d*K*.7,k+e*(w*.7+.7*K),a+e*w]),bl,strekblekk);strek(np.float32([a-e*w,k-e*w*.72,sp,k+e*w*.6,a+e*w]),f.clip(0,255),1.)
    ut=cr*(1-t[...,3:])+t;ut=cv2.resize(ut,(2*r,2*r),interpolation=cv2.INTER_AREA);o=np.zeros((H,W,4),np.float32);o[y0:y0+2*r,x0:x0+2*r]=ut;return o
