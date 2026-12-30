"""The mount of the crest, as on Jordbær: plain brown straps and riveted cape ends. No buckle. Coordinates in the 1536 px drawing."""
import cv2,numpy as np
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);S=4;X0,Y0,W,H=1120,400,416,560
blekk=np.float32([40,22,12]);rng=np.random.default_rng(3)
p=lambda q:[(x/2+1130,y/2+430) for x,y in q]                     # from the 2x working crop
yy,xx=np.mgrid[:H*S,:W*S].astype(np.float32);u,w=(xx+yy)/2**.5/S,(yy-xx)/2**.5/S
wob=[G(rng.standard_normal((H*S,W*S)).astype(np.float32),30)*30*3.54*.9 for _ in'xy']
def flate(q,mykt=5):
    m=np.zeros((H*S,W*S),np.float32);cv2.fillPoly(m,[np.int32([((x-X0)*S,(y-Y0)*S) for x,y in q])],1)
    m=cv2.remap(m,xx+wob[0],yy+wob[1],cv2.INTER_LINEAR);return (G(m,mykt)>.5).astype(np.uint8)
def prikk(st,P=5.6):return np.clip((np.sqrt(np.clip(st,0,1))*.62-np.hypot(u/P-np.round(u/P),w/P-np.round(w/P)))*P*S+.5,0,1)
E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
class Lag:
    def __init__(s):s.c=np.zeros((H*S,W*S,3),np.float32);s.a=np.zeros((H*S,W*S),np.float32)
    def legg(s,m,f):s.c=np.where(m[...,None]>0,f,s.c);s.a=np.maximum(s.a,m)
    def reim(s,q,lys):
        """leather band: ink contour, brown of the badge rim, light on the upper edge, dots on the lower"""
        m=flate(q);d=cv2.distanceTransform(m,2,5)/S;n=np.float32(lys);n/=np.hypot(*n);ov=cv2.warpAffine(m,np.float32([[1,0,n[0]*11*S],[0,1,n[1]*11*S]]),(W*S,H*S));sk=np.clip(1-G((ov>0).astype(np.float32),5*S),0,1)
        f=np.zeros((H*S,W*S,3),np.float32)+np.float32([122,84,52]);k=(prikk(sk*.85)*.6)[...,None];f=f*(1-k)+blekk*k
        lk=((d>4.6)&(d<6.4)&(cv2.warpAffine(m,np.float32([[1,0,-n[0]*8*S],[0,1,-n[1]*8*S]]),(W*S,H*S))==0))[...,None];f=np.where(lk,np.float32([176,132,88]),f)
        f=np.where((d<3.6)[...,None],blekk,f);s.legg(m,f)
    def nagle(s,x,y,r=10.5):
        d=np.hypot(xx/S+X0-x+wob[0]/S*.4,yy/S+Y0-y+wob[1]/S*.4);g=((xx/S+X0-x)+(yy/S+Y0-y))/r
        f=np.where((g<-.25)[...,None],np.float32([250,214,178]),np.float32([214,150,112]));k=(prikk(np.clip(g*.5+.1,0,1))*.6)[...,None];f=f*(1-k)+blekk*k
        f=np.where((d>r-3)[...,None],blekk,f);s.legg((d<r).astype(np.uint8),f)
def klon(a,q,dx,dy,myk=5):
    m=np.zeros(a.shape[:2],np.float32);cv2.fillPoly(m,[np.int32(q)],1);m=G(m,myk)[...,None];return a*(1-m)+cv2.warpAffine(a,np.float32([[1,0,-dx],[0,1,-dy]]),a.shape[1::-1],borderMode=cv2.BORDER_REFLECT)*m
def monter(a):
    a0=a;a=a.copy()
    # the cape gathers towards its rivet
    y,x=np.mgrid[:a.shape[0],:a.shape[1]].astype(np.float32);cx_,cy_=(x-1130)*2,(y-430)*2
    t=np.clip((cx_-20)/235,0,1);t=t*t*(3-2*t);k=1-.56*t;mid=398+.03*(cx_-180);d=cy_-mid;hv=150.
    inne=d/k;ute=np.sign(d)*(np.abs(d)+hv*(1-k)*np.exp(-np.maximum(np.abs(d)-hv*k,0)/60));src=np.where(np.abs(d)<=hv*k,inne,ute);slutt=np.clip((420-cx_)/60,0,1)
    a=cv2.remap(a,x,y+((src-d)/2*slutt*(cx_>20)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    # chest where the drawn badge, buckle and belt were: his own dotted chest from further down and up
    a=klon(a,p([(366,300),(384,250),(440,150),(500,146),(566,196),(600,250),(690,330),(752,500),(752,650),(650,850),(550,850),(430,760),(366,600)]),-14,262)
    a=klon(a,p([(112,556),(125,524),(165,498),(205,480),(250,472),(390,470),(440,600),(440,760),(290,765),(222,700),(205,610),(150,590)]),40,200)
    a=klon(a,p([(380,260),(436,140),(500,136),(572,190),(598,262),(660,330),(400,330)]),-14,345)
    a=klon(a,p([(192,232),(385,232),(385,338),(262,338),(214,312)]),20,330,4)
    L=Lag()
    big=lambda q:np.float32([((x-X0)*S,(y-Y0)*S) for x,y in p(q)])
    kil=cv2.resize(a0[Y0:Y0+H,X0:X0+W],(W*S,H*S),interpolation=cv2.INTER_CUBIC)
    def laer(q,l=1.,ut=0.,ton=1.06):
        """his own drawn strap, laid on a new quad (outer top, inner top, inner bottom, outer bottom)"""
        fra=big([(20,822),(20+206*l,822-160*l),(20+206*l+32,822-160*l+82),(52,906)]);M=cv2.getPerspectiveTransform(fra,big(q));f=cv2.warpPerspective(kil,M,(W*S,H*S),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        m=np.zeros((H*S,W*S),np.uint8);cv2.fillPoly(m,[np.int32(big(q))],1);m=(G(cv2.remap(m.astype(np.float32),xx+wob[0],yy+wob[1],cv2.INTER_LINEAR),14)>.5).astype(np.uint8);Q=big(q);v=Q[0]-Q[1];n=v/np.hypot(*v)
        if ut:                                                  # runs on into the belt already drawn: no end line, a soft join
            m2=np.zeros_like(m);cv2.fillPoly(m2,[np.int32([Q[0]+n*300,Q[1],Q[2],Q[3]+n*300])],1);d=cv2.distanceTransform(np.pad(m2,1),2,5)[1:-1,1:-1]/S;kant=(xx-(Q[0]+Q[3])[0]/2)*-n[0]+(yy-(Q[0]+Q[3])[1]/2)*-n[1];al=m*np.clip(kant/S/ut,0,1)
        else:d=cv2.distanceTransform(np.pad(m,1),2,5)[1:-1,1:-1]/S;al=m.astype(np.float32)
        L.legg(m,np.where((d<3.4)[...,None],blekk,f*ton));L.a=np.where(m>0,np.maximum(al,0),L.a)
    laer([(150,722),(470,474),(505,552),(182,806)],1.,22,1.)                         # belt, his right: runs on to the badge
    laer([(806,548),(640,500),(640,590),(806,636)],.8,26,.86)                       # belt, his left
    laer([(236,338),(440,372),(430,462),(228,440)],.75);L.nagle(*p([(272,392)])[0])          # riveted end, his right shoulder
    laer([(700,118),(596,372),(520,330),(616,92)],.85);L.nagle(*p([(646,140)])[0])        # riveted end, his left shoulder
    return a,L
def print_(a,L,ekstra=()):
    c=np.dstack([L.c*L.a[...,None],L.a]);c=cv2.resize(G(c,1.6),(W,H),interpolation=cv2.INTER_AREA);full=np.zeros(a.shape[:2]+(4,),np.float32);h,w_=min(H,a.shape[0]-Y0),min(W,a.shape[1]-X0);full[Y0:Y0+h,X0:X0+w_]=c[:h,:w_]
    return a*(1-full[...,3:])+full[...,:3],full[...,3]
