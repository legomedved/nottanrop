"""The elbow (and, in the full reach, the top of the flank) below the crop's edge, built from the drawing's own fur and closed with a brush contour."""
import cv2,numpy as np
N,H=768,900; INK=np.array([38,22,10],np.float32)
yy,xx=np.mgrid[:H,:N].astype(np.float32)
def kurve(p,n=140):                                  # smooth open curve through points (Catmull-Rom)
    p=np.float32(p);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);u=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n//(len(p)-1),endpoint=False):
            a,b,c,d=q[i-1:i+3];u.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.float32(u+[p[-1]])
def strek(kv,rng,ut,tykk=3.4,hår=True):
    S=4;m=np.zeros((H*S,N*S),np.uint8);n=len(kv)
    for i in range(n-1):
        w=tykk*(.55+.6*np.sin(np.pi*(i+.5)/n))*(1+.18*np.sin(i*.31))
        cv2.line(m,tuple(np.int32(kv[i]*S)),tuple(np.int32(kv[i+1]*S)),255,max(2,int(w*S)),cv2.LINE_AA)
    if hår:
        for i in range(3,n-3,3):                      # fur ticks, leaning along the contour
            t=kv[i+2]-kv[i-2];t/=np.hypot(*t)+1e-6;nrm=np.float32([-t[1],t[0]])*ut
            l=rng.uniform(5,12);a=kv[i]-nrm*rng.uniform(1,5);b=a+(nrm*.75+t*.75)*l
            cv2.line(m,tuple(np.int32(a*S)),tuple(np.int32(b*S)),255,int(rng.uniform(1.2,2.2)*S),cv2.LINE_AA)
    return cv2.resize(m,(N,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def legg(col,al,under,pose):
    """col/al 768 square, under = the plate in the same grid, 900 high. Returns 900-high colour and alpha"""
    rng=np.random.default_rng(3)
    al=al*np.where(xx[:N]>612,np.clip((764-yy[:N])/70,0,1)**.8 if pose else 0,1)
    if pose>2: al=al*np.where(xx[:N]>505,np.clip((764-yy[:N])/60,0,1)**.8,1)
    C=under.copy();C[:N]=under[:N]*(1-al[...,None])+col*al[...,None];A=np.zeros((H,N),np.float32);A[:N]=al
    m=np.zeros((H,N),np.uint8);snitt=752.
    if pose<3:
        L,Rr=((436,582) if pose==0 else (456,607));cx=(L+Rr)/2
        kv=kurve([(L-2,744),(L+6,776),(L+34,806),(cx+4,820),(Rr-36,806),(Rr-8,778),(Rr+2,748)]);cv2.fillPoly(m,[np.int32(np.vstack([kv,[(Rr+2,735),(L-2,735)]]))],1)
        sy=snitt-(yy-snitt)*.8;sx=cx+(xx-cx)*(1-.30*np.clip((yy-snitt)/70,0,1))+(-14 if pose==0 else 0)*np.clip((yy-snitt)/40,0,1)
        f=cv2.remap(col.astype(np.float32),sx.astype(np.float32),np.clip(sy,0,750).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        ma=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)*np.clip((yy-(snitt-6))/10,0,1)
        # rounder: the underside turns from the light, in the drawing's own ink dots
        d=cv2.distanceTransform(m,cv2.DIST_L2,5);sk=np.clip(1-d/34,0,1)*np.clip((yy-762)/40,0,1);P=5.6;u,v=(xx+yy)/2**.5/P,(yy-xx)/2**.5/P
        dot=np.clip((np.sqrt(sk)*.52-np.hypot(u-np.round(u),v-np.round(v)))*P+.5,0,1)*.7
        f=f*(1-dot[...,None])+np.array([110,48,18],np.float32)*dot[...,None]
        C=C*(1-ma[...,None])+f*ma[...,None];s=strek(kv,rng,-1)
        C=C*(1-s[...,None])+INK*s[...,None];A=np.maximum(A,np.maximum(ma,s))
    else:                                              # one falling line from armpit to hip, belly fur drawn out to meet it
        P=[(477,634),(471,668),(462,704),(451,742),(441,780),(436,814)];kv=kurve(P)
        e=np.interp(yy[:,0],kv[:,1],kv[:,0])[:,None]        # the new edge, row by row
        g=np.interp(yy[:,0],[634,680,714,735,790,814],[484,494,506,506,452,440])[:,None]   # where the old outline ran
        skyv=np.clip(g-e+26,14,75)
        f=cv2.remap(C.astype(np.float32),(xx+skyv).astype(np.float32),yy,cv2.INTER_CUBIC)
        rad=np.clip((yy-632)/8,0,1)*np.clip((816-yy)/14,0,1)
        ma=np.clip(xx-e+.5,0,1)*np.clip((g+22-xx)/14,0,1)*rad
        # the plate's own orange rim along the flank, broken up in dots
        rim=np.clip(1-(xx-e)/17,0,1);PP=5.6;u,v=(xx+yy)/2**.5/PP,(yy-xx)/2**.5/PP
        dot=np.clip((np.sqrt(rim)*.78-np.hypot(u-np.round(u),v-np.round(v)))*PP+.5,0,1)*.8
        f=f*(1-dot[...,None])+np.array([205,104,40],np.float32)*dot[...,None]
        C=C*(1-ma[...,None])+f*ma[...,None];s=strek(kv,rng,1,3.0)
        C=C*(1-s[...,None])+INK*s[...,None];A=np.maximum(A,np.maximum(ma,s))
    return C.clip(0,255),A
