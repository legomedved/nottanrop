"""His limbs: real joints, bones that keep their length, and paws drawn for what they do. All of it is his own approved drawing:
kilder/flyr-mot-venstre.png."""
import numpy as np,cv2,os
from PIL import Image
import roten as R
from roten import blur,ss
HERE=os.path.dirname(os.path.abspath(__file__))
def poly(P,h,w,s=.8,k=1):
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(P)*8)],255,cv2.LINE_AA,3);return blur(m/255.,s)
def over(a,b): return a+b*(1-a[...,3:])
def pre(c,m): return np.dstack([c*m[...,None],m]).astype(np.float32)
def rot(v,deg): a=np.deg2rad(deg);return np.array([v[0]*np.cos(a)-v[1]*np.sin(a),v[0]*np.sin(a)+v[1]*np.cos(a)])
def ang(v): return np.degrees(np.arctan2(v[1],v[0]))
def curve(P,n=14):
    c=np.asarray(R.spl([tuple(p) for p in P],n),float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];t=np.linspace(0,s[-1],48);c=np.c_[np.interp(t,s,c[:,0]),np.interp(t,s,c[:,1])];d=np.gradient(c,axis=0);return c,d/np.hypot(*d.T)[:,None],t
def tube(src,A,B,rad,h,w,pad=70,close=1.,curl=1.,knuckle=None):
    """the same limb, laid along other joints. A: his joints in the drawing, B: where they are now (both in canvas pixels). Bones keep their length."""
    a,ad,at=curve(A);b,bd,bt=curve(B);x0,y0=np.int32(np.maximum(b.min(0)-rad-pad,0));x1,y1=np.int32(np.minimum(b.max(0)+rad+pad,(w-1,h-1)));out=np.zeros((h,w,4),np.float32)
    if x1<=x0 or y1<=y0: return out
    yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);D=(xx[...,None]-b[:,0])**2+(yy[...,None]-b[:,1])**2;i=D.argmin(-1);ex,ey=xx-b[i,0],yy-b[i,1];u=ex*bd[i,0]+ey*bd[i,1];v=-ex*bd[i,1]+ey*bd[i,0]
    s=(bt[i]+u)/bt[-1]*at[-1];s=np.where(s<0,s*bt[-1]/at[-1],s)
    if knuckle: r=np.maximum(s-knuckle,0);s=np.where(s>knuckle,knuckle+r/curl,s);v=v/(1+(close-1)*ss(-20,30,s-knuckle))      # fingers draw together, and curl in
    j=np.interp(s,at,np.arange(48));f=lambda z:np.interp(s,at,z).astype(np.float32);px,py,tx,ty=f(a[:,0]),f(a[:,1]),f(ad[:,0]),f(ad[:,1]);e=np.where(s<0,s,np.where(s>at[-1],s-at[-1],0))
    out[y0:y1,x0:x1]=cv2.remap(src,np.float32(px+tx*e-ty*v),np.float32(py+ty*e+tx*v),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)*(np.abs(v)<rad)[...,None];return np.clip(out,0,255)
# ---------- where his joints are in the drawing ----------
REST=dict(near=[(548,1075),(536,1160),(524,1242),(592,1335)],arm=[(414,1150),(396,1262),(420,1420),(436,1520)],leg=[(738,378),(812,254),(888,184)],far=[(797,448),(852,356),(920,300)])
HIP=(600,690);HOCK=(745,360);RAMP=230                           # the thigh turns here
def hind(s,full,o,h,w):
    """his own hind legs, from the hock out"""
    P=lambda p:[(x+o,y) for x,y in p];yy,xx=np.mgrid[:h,:w].astype(np.float32);b=pre(s,full);xx=xx-o
    near=b*poly(P([(690,430),(696,330),(760,265),(835,170),(880,150),(925,170),(922,240),(884,276),(800,352),(764,440)]),h,w,.7)[...,None]*ss(420,372,yy+(xx-738)*.25)[...,None]
    far=b*poly(P([(766,500),(768,440),(800,392),(850,315),(885,274),(950,268),(952,335),(905,368),(850,412),(812,470),(800,500)]),h,w,.7)[...,None]*ss(486,446,yy)[...,None]
    return dict(leg=near,far=far)
def seg(P,k=None): P=np.asarray(P,float);return np.hypot(*np.diff(P,axis=0).T)
BONE={k:seg(v) for k,v in REST.items()}
def thigh(phi,p,ramp=RAMP):
    d=np.subtract(HOCK,HIP);d=d/np.hypot(*d);v=np.subtract(p,HIP);return np.array(HIP)+rot(v,phi*float(ss(0,ramp,v@d)))
def ik(S,T,a,b,side):
    """two bones from S to T: where the joint between them goes. side: which way it bends"""
    S,T=np.array(S,float),np.array(T,float);v=T-S;d=np.clip(np.hypot(*v),abs(a-b)+2,a+b-1);v=v/np.hypot(*v);c=(a*a+d*d-b*b)/(2*d);q=np.sqrt(max(a*a-c*c,0));return S+v*c+side*q*np.array([-v[1],v[0]]),S+v*d
def rest():
    r=dict(phi=0.);[r.update({k:dict(at=[np.array(p,float) for p in REST[k]],close=1.,curl=1.)}) for k in REST]
    return r
def rig(phi,near,arm,leg,far):
    """from where the paws are to where every joint is. near, arm: dict(w=wrist, deg=way the paw points, close, curl); leg, far: dict(a=ankle, deg, close: toes together or spread, curl)"""
    r=dict(phi=phi)
    for k,q in(('near',near),('arm',arm)):
        a,b,c=BONE[k];S=np.array(REST[k][0],float);T=np.array(q['w'],float);d=np.hypot(*(T-S));lim=(a+b)*.985
        if d>lim: S=S+(T-S)/d*min(d-lim,q.get('slide',46))      # the shoulder slides along, as it does on a squirrel
        E,W=ik(S,T,a,b,q.get('side',1));v=np.array([np.cos(np.deg2rad(q['deg'])),np.sin(np.deg2rad(q['deg']))]);W=T if np.hypot(*(T-W))<14 else W;r[k]=dict(at=[S,E,W,W+v*c],close=q.get('close',1.),curl=q.get('curl',1.))
    for k,q in(('leg',leg),('far',far)):
        K_=thigh(phi,REST[k][0]);v=np.array([np.cos(np.deg2rad(q['deg'])),np.sin(np.deg2rad(q['deg']))]);A=np.array(q['a'],float);r[k]=dict(at=[K_,A,A+v*BONE[k][1]],close=q.get('close',1.),curl=q.get('curl',1.))
    return r
