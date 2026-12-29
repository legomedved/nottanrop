"""The emblem as something he wears: bent around his chest, set in leather on the straps, with fur falling over the edge.
wear(plate) -> plate, emblem mask, siren glass mask.   The drawing is the real mark; it is only bent and turned, never redrawn."""
import numpy as np,cv2
C=(1396,1562);TILT=-7;WB,HB=101,203                             # middle, tilt, half width and height on the turned chest
EMB,EW,EH=(1400,1566),122,220                                    # where the flat mark sits in the source plate
T0,DT,ARC=np.deg2rad(-17),np.deg2rad(44),20                      # how far the chest turns away, how much it curves, sag of the bands
INKC=(43,18,9)
def nut(p,q): return np.abs(p)-np.clip(1-np.abs(q)**2.1,0,1)**.92+2*np.clip(np.abs(q)-1,0,1)
def local(h,w):
    y,x=np.mgrid[:h,:w].astype(np.float32);a=np.deg2rad(TILT);dx,dy=x-C[0],y-C[1]
    return dx*np.cos(a)+dy*np.sin(a),-dx*np.sin(a)+dy*np.cos(a)
def back(p,q):
    a=np.deg2rad(TILT);return C[0]+p*np.cos(a)-q*np.sin(a),C[1]+p*np.sin(a)+q*np.cos(a)
def edge(k,gx,gy,s):                                             # a point on the mount's outline, k -1..1 from top to bottom, s side
    return back(s*WB*gx*max(0,1-abs(k)**2.1)**.92,k*HB*gy)
def wear(P):
    h,w=P.shape[:2];P=P.copy();p,q=local(h,w);S=lambda m,s=1.:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
    def put(col,m): P[...,:3]=P[...,:3]*(1-m[...,None])+np.float32(col)*m[...,None]
    gx,gy=1.23,1.115;pad=nut(p/(WB*gx),q/(HB*gy))
    sh=S(nut((p-13)/(WB*gx),(q-20)/(HB*gy))<0,6)*(P[...,3]>200);yy,xx=np.mgrid[:h,:w];d=.5-.25*(np.cos(2*np.pi*(xx+yy)/12.)+np.cos(2*np.pi*(xx-yy)/12.))
    put((120,58,22),S(d<sh*.62,.7)*(sh>.05))                      # his chest darkens in dots under the weight of it
    put(INKC,S(pad<.055,1.2));put((106,50,24),S(pad<-.035,1.2))   # ink line, leather
    put((150,78,38),S((pad<-.05)&(pad>-.135)&(p<0)&(q<40),1.2)*.8) # worn edge towards the light
    st=np.abs(pad+.115)<.022;put((236,196,140),S(st&(np.sin(np.arctan2(q/HB,p/WB)*34)>-.1),.9))      # stitches
    # the mark itself, bent
    a,b=np.sin(T0-DT),np.sin(T0+DT);m=np.clip(p/WB,-1.2,1.2);th=np.arcsin(np.clip(a+(b-a)*(m+1)/2,-1,1));s=(th-T0)/DT;qq=q-ARC*(np.cos(th-T0)-np.cos(DT))*np.clip(1-np.abs(q/HB)**3,0,1)
    mu=np.float32(EMB[0]+s*EW);mv=np.float32(EMB[1]+qq/HB*EH);src=SRC if SRC is not None else P
    art=np.dstack([cv2.remap(src[...,k],mu,mv,cv2.INTER_CUBIC) for k in range(3)]);e=nut(s*1.0,qq/HB);E=S(e<-.012,1.1)
    bulge=np.clip(1.06-.30*np.clip(th-T0,0,1)**1.2-.16*np.clip(-(th-T0)-.35,0,1)-.10*np.clip(q/HB,0,1),.6,1.1)
    P[...,:3]=P[...,:3]*(1-E[...,None])+np.clip(art*bulge[...,None],0,255)*E[...,None]
    put(INKC,S((d<np.clip((p/WB-.25)*.75+np.clip(q/HB,0,1)*.12,0,.5))&(e<-.03),.7)*.55)                # printed shade on the side turning away
    put((255,240,214),S((np.abs(p/WB+.60+.18*(q/HB)**2)<.022)&(np.abs(q/HB+.12)<.24),1.2)*.85)         # a glint along the enamel
    G=S((art[...,0]>150)&(art[...,1]<75)&(e<-.05)&(np.abs(q)<HB*.6),1.)
    # fur over the edge: it grows downwards, so it hides the upper rim and closes in on the sides
    r=np.random.default_rng(8);L=np.zeros((h,w),np.uint8);F=L.copy();FO=L.copy()
    def tuft(x,y,dx,dy,wd,orange):
        n=np.hypot(dx,dy);nx,ny=-dy/n*wd,dx/n*wd;t=np.linspace(0,1,9);bend=r.uniform(-.16,.16)*n;cx=x+dx*t+(-dy/n)*bend*t*t;cy=y+dy*t+(dx/n)*bend*t*t;k=(1-t)**.75
        A=np.c_[cx+nx*k,cy+ny*k];B=np.c_[cx-nx*k,cy-ny*k];pts=np.int32(np.r_[A,B[::-1]]*8);cv2.fillPoly(FO if orange else F,[pts],255,cv2.LINE_AA,3);cv2.fillPoly(F if orange else FO,[pts],0,cv2.LINE_AA,3)
        lit,dark=(A,B) if r.uniform()<.5 else (B,A)
        cv2.fillPoly(L,[pts],0,cv2.LINE_AA,3);cv2.polylines(L,[np.int32(dark[2:]*8)],False,255,3,cv2.LINE_AA,3);cv2.polylines(L,[np.int32(lit[5:]*8)],False,150,1,cv2.LINE_AA,3)
    for k in np.linspace(-1,-.42,12):
        for sd in(-1,1):
            if sd<0 and -.66<k<-.36: continue                     # the red strap goes in here
            if sd>0 and k>-.80: continue                          # and the orange one here
            x,y=edge(k,gx*1.10,gy*1.05,sd);tuft(x+sd*4,y-26,-sd*r.uniform(4,20)+r.normal(0,5),r.uniform(52,80),r.uniform(9,14),False)
    for k in np.linspace(.16,.86,11):
        for sd in(-1,1):
            x,y=edge(k,gx*1.10,gy*1.03,sd);tuft(x+sd*12,y-r.uniform(14,30),-sd*r.uniform(20,40),r.uniform(38,62),r.uniform(9,13),False)
    al=np.clip(P[...,3:]/255,0,1);put((247,226,188),F/255.);put((238,118,38),FO/255.);put(INKC,L/255.*.92)
    fur=np.maximum(np.maximum(F,FO),L)/255.;P[...,3]=np.maximum(P[...,3],0);return P,E*(1-fur)*255,G*(1-fur)*255
SRC=None
