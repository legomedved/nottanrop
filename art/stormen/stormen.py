"""Stormen: night, snow, and the siren on his chest is the only lamp. Paper theatre, 12 drawings a second, just over 8 seconds, 1080 x 1920.
Run:  python3 stormen.py OUTDIR [drawing ...]      (needs numpy, opencv-python, pillow). Drawing 62 is the full pulse."""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import spenne,glass
cv2.setNumThreads(1)
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kilder','')
W,H=1080,1920;N=100
hx=lambda s:np.float32([int(s[i:i+2],16) for i in(1,3,5)])
NIGHT,BLUE,RDD,RED,ORA,ORL,ALM,CREAM,AQD,AQ=map(hx,('#0b1830','#17305a','#5a1812','#e23c2e','#ff7a2a','#ffa169','#f5e0c6','#fbf7f3','#4f7893','#bfdbe2'))
Y,X=np.mgrid[:H,:W].astype(np.float32)
def dots(p,ang=45):
    a=np.deg2rad(ang);u=(X*np.cos(a)+Y*np.sin(a))/p;v=(-X*np.sin(a)+Y*np.cos(a))/p
    return .5-.25*(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))
SCR,SCF=dots(11),dots(7)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
lay=lambda im,c,m:im*(1-m[...,None])+c*m[...,None]
soft=lambda m,s=.7:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
blur=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
poly=lambda m,p,c=255:cv2.fillPoly(m,[np.int32(np.float32(p)*8)],c,cv2.LINE_AA,3)
# ---------- the plate: him, and the branch he holds ----------
FIST,EMB=(1572,492),spenne.C
def cap(m,pts,th,seed):                                          # a little ridge of snow along pts
    r=np.random.default_rng(seed);p=np.float32(pts)
    for i,t in enumerate(np.linspace(0,len(p)-1,46)):
        x,y=[np.interp(t,range(len(p)),p[:,k]) for k in(0,1)];s=th*np.sin(np.pi*min(1,(i+1.2)/47))**.6*r.uniform(.65,1.15)
        cv2.ellipse(m,(int(x*8),int((y-s*.45)*8)),(int(s*10),int(s*6.4)),0,0,360,255,-1,cv2.LINE_AA,3)
def plates():
    P=np.array(Image.open(K+'henger.webp').convert('RGBA')).astype(np.float32);h,w=P.shape[:2];P=glass.clean(P);P,E,G=spenne.wear(P,P.copy());a=P[...,3]
    P,DT,OT=glass.label(P,np.array(Image.open(K+'etikett.webp').convert('RGB')).astype(np.float32))
    cut=(a>90).astype(np.uint8);cut[360:640,1483:1488]=0;cut[360:640,1664:1669]=0
    tw=np.zeros((h,w),np.uint8);poly(tw,[(0,0),(1484,0),(1484,600),(1202,600),(1182,720),(1128,800),(1100,1000),(900,1080),(0,1080)]);cut[tw>0]=0      # the twigs to the left of his ears
    _,l=cv2.connectedComponents(cut);m=cv2.dilate((l==l[EMB[1],EMB[0]]).astype(np.uint8),np.ones((5,5)));m[tw>0]=0;m[360:640,:1486]=0;m[360:640,1666:]=0;m=blur(m*255,1)/255
    him=P.copy();him[...,3]=a*m;br=P.copy();br[...,3]=a*(1-m)
    best=min(((np.abs(P[380+dy:660+dy,1470+dx:1478+dx,3]-P[380:660,1470:1478,3]).mean()+np.abs(P[380+dy:660+dy,1674+dx:1682+dx,3]-P[380:660,1674:1682,3]).mean(),dx,dy) for dx in range(205,520,6) for dy in range(0,190,4)))
    dx,dy=best[1:];wx=(np.clip(np.minimum(np.arange(1450,1702)-1450,1701-np.arange(1450,1702))/28.,0,1))[None,:,None];hole=np.s_[380:660,1450:1702];br[hole]=br[hole]*(1-wx)+P[380+dy:660+dy,1450+dx:1702+dx]*wx        # the branch goes on where his fist was
    e=np.minimum.reduce([ss(0,90,v) for v in np.meshgrid(np.arange(w),np.arange(h))]);_,l,q,_=cv2.connectedComponentsWithStats((br[...,3]>40).astype(np.uint8));br[...,3]*=(q[:,4]>6000)[l]*(l>0);br[...,3]*=e      # no cut paper edge
    # the snow on the branch: its outline was in the picture, its white was lost when the paper was cut away
    v=lambda pts:[(500+1.3084*x,250+1.3084*y) for x,y in pts];bs=np.zeros((h,w),np.uint8)
    def drift(pts):                                              # soft, rounded snow
        q=np.float32(v(pts))
        for _ in range(3): z=np.roll(q,-1,0);q=np.stack([q*.75+z*.25,q*.25+z*.75],1).reshape(-1,2)
        poly(bs,q)
    top=[(322,-34),(352,-22),(395,-2),(430,18),(480,42),(520,58),(560,73),(620,103),(680,106),(755,133),(820,140),(880,158),(915,148),(950,162),(1000,153),(1060,178),(1130,198),(1200,213),(1290,233),(1360,226),(1420,243),(1480,263),(1540,256),(1600,278),(1660,286),(1710,260),(1760,248),(1792,218),(1808,190)]
    drift(top+[(1856,440),(1780,430),(1700,410),(1640,385),(1560,362),(1480,330),(1400,312),(1300,300),(1200,268),(1120,240),(1050,226),(980,222),(890,212),(760,185),(700,176),(610,150),(540,115),(450,76),(400,40),(350,6)])
    drift([(256,204),(272,186),(300,172),(340,183),(400,178),(470,158),(522,146),(545,172),(450,205),(340,226),(290,214)]);drift([(1196,456),(1216,430),(1250,406),(1300,398),(1350,383),(1420,368),(1400,392),(1330,430),(1230,460)])
    q=np.array(v(top));tx_=np.arange(1064,2830);ty=np.interp(tx_,q[:,0],q[:,1])
    for x,y in zip(tx_,ty): br[max(0,int(y)-64):int(y)+16,x,3]=0
    for z in([(70,143),(218,212),(208,226),(64,168)],[(0,118),(42,116),(82,150),(70,164),(0,140)]): f=np.zeros((h,w),np.uint8);poly(f,v(z));br[...,3]*=1-f/255.
    wood=cv2.morphologyEx(((br[...,3]>120)&(br[...,:3]@np.float32([.35,.5,.15])<150)).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)));yb=np.interp(np.arange(1420,1740),[1494,1665],[486,520]).astype(int)
    for x,y in zip(range(1420,1740),yb): wood[:y,x]=0             # whole snow where his fist was
    bs=blur(bs*(1-wood),1.2)/255*e
    br[...,3]=np.maximum(br[...,3],bs*255)
    S=np.zeros((h,w),np.uint8)
    for p,t,k in([(1182,934),(1212,911),(1250,894),(1282,888)],9,1),([(1222,1038),(1260,1012),(1305,1011),(1342,1016)],8,2),([(1706,1112),(1770,1142),(1860,1205),(2000,1315),(2200,1420)],27,3),([(788,1340),(880,1310),(990,1296),(1120,1300)],20,4): cap(S,p,t,k)
    z=np.s_[1230:1350,850:1130];whole_=cv2.morphologyEx((him[...,3]>90).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)));S[z]*=whole_[z]      # snow on the lid, not on his whiskers
    q=np.float32([(780,1356),(796,1326),(846,1304),(908,1288),(972,1277),(1030,1273),(1068,1280),(1090,1296),(1084,1318),(1058,1322),(1040,1342),(1016,1346),(1000,1338),(978,1346),(960,1374),(938,1378),(922,1362),(896,1362),(876,1376),(850,1374),(832,1384),(806,1386),(786,1374)])
    for _ in range(3): d=np.roll(q,-1,0);q=np.stack([q*.75+d*.25,q*.25+d*.75],1).reshape(-1,2)
    d=np.zeros((h,w),np.uint8);poly(d,q);S=np.maximum(S,d*whole_)       # a soft heap over the whole lid: the jar is shut, and he has been out for a while
    yy,xx=np.mgrid[:h,:w].astype(np.float32)
    fist=him.copy();f=np.zeros((h,w),np.uint8);poly(f,[(1503,476),(1640,470),(1655,585),(1545,572),(1500,530)]);f=blur(f,2)[...,None]/255;fist[...,:3]=fist[...,:3]*(1-f)+np.float32([222,104,34])*f;fist[...,3]=np.maximum(fist[...,3],f[...,0]*255)
    for x in(1534,1572,1612): cv2.line(fist,(x,470),(x-6,548),(60,26,12,255),6,cv2.LINE_AA)
    blink=him.copy();b=np.zeros((h,w),np.uint8);cv2.ellipse(b,(1274,1062),(66,45),-22,0,360,255,-1,cv2.LINE_AA);b=blur(b,3)[...,None]/255;blink[...,:3]=blink[...,:3]*(1-b)+np.float32([228,112,42])*b
    cv2.ellipse(blink,(1274,1056),(64,34),-20,8,172,(40,17,10,255),10,cv2.LINE_AA)
    def pyr(A,extra=()):
        A=A.copy();A[...,:3]*=A[...,3:]/255;out=[np.dstack([A,*(extra or(0*a,)*5)]).astype(np.float32)]
        for _ in range(6): out.append(cv2.resize(out[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
        return out
    x=(S.astype(np.float32),E.astype(np.float32),G.astype(np.float32),DT.astype(np.float32),OT.astype(np.float32));return dict(him=pyr(him,x),fly=pyr(fist,x),blink=pyr(blink,x),br=pyr(br,(bs*255,)+(0*bs,)*4))
PL=None
def draw(name,at,sc,rot=0,wind=None):
    """plate `name` with his fist at `at`; returns colour, alpha, snow, emblem"""
    lv=int(np.clip(np.floor(np.log2(1/sc)),0,6));src=PL[name][lv];f=.5**lv;c,s=np.cos(np.deg2rad(rot)),np.sin(np.deg2rad(rot));x,y=(X-at[0])/sc,(Y-at[1])/sc
    u=x*c-y*s+FIST[0];v=x*s+y*c+FIST[1]
    if wind is not None and name!='br':
        w=np.clip((u-1700)/950,0,1)**1.3*ss(2030,1950,v)*ss(900,1100,v);t=np.clip((v-2050)/1750,0,1)**1.5;e=np.clip((1000-v)/380,0,1)**2*(u<1515)*(v>560)
        du=34*t*np.sin(wind*.9)-12*w*np.sin(wind*1.7)-10*e*(1+np.sin(wind*2.3));v=v+w*30*np.sin(u/170-wind*1.9);u=u+du
    A=np.float32((u+.5)*f-.5);B=np.float32((v+.5)*f-.5);q=[cv2.remap(src[...,k],A,B,cv2.INTER_LINEAR,borderValue=0) for k in((0,1,2,3),(4,5,6),(7,8))]
    a=np.clip(q[0][...,3]/255,0,1);return np.clip(q[0][...,:3]/np.maximum(a,.02)[...,None],0,255),a,q[1][...,0]/255,q[1][...,1]/255,q[1][...,2]/255,q[2]/255
# ---------- the night ----------
def spruce(m,xc,top,base,hw,seed):
    r=np.random.default_rng(seed);L,R=[],[];k=max(6,int((base-top)/38))
    for i in range(k):
        y=top+(base-top)*(i+1)/k;w=hw*((i+1)/k)**.85
        for S,s in((L,-1),(R,1)): S+=[(xc+s*w*r.uniform(.8,1.1),y+r.uniform(0,9)),(xc+s*w*.5,y-4)]
    poly(m,[(xc,top)]+R+L[::-1])
def night():
    im=np.zeros((H,W,3),np.float32)+BLUE;im=lay(im,NIGHT,soft(SCR<np.clip((620-Y)/1500,0,.34)));im=lay(im,AQD,soft(SCR<np.clip((Y-640)/1500,0,.30)))
    q=np.array(Image.open(K+'oslofjord.webp').convert('RGBA').resize((W,H),Image.LANCZOS)).astype(np.float32);a=q[...,3]/255;G=q[...,:3]@np.float32([.35,.5,.15])/255
    sat=(q[...,2]-q[...,0])/255;wat=ss(-.10,.02,sat)*ss(.44,.52,G)*(Y>1240);wat=blur(cv2.morphologyEx(wat,cv2.MORPH_OPEN,np.ones((3,3))),.8)      # what is water, what is land
    snow=ss(.66,.80,G)*(1-wat);b=np.zeros_like(im)+NIGHT;b=lay(b,BLUE,soft(SCF<np.clip((G-.10)*2.3,0,1)));b=lay(b,AQD,soft(SCF<(G-.40)*1.5)*(1-wat));b=lay(b,AQ,snow*soft(SCF<.62))
    v=np.zeros_like(im)+BLUE;v=lay(v,AQD,soft(SCR<np.clip(.42-np.abs(Y-1330)/900,.08,.42)));v=lay(v,NIGHT,np.clip((.42-G)/.2,0,1));b=b*(1-wat[...,None])+v*wat[...,None]
    b=lay(b,NIGHT,np.clip((.24-G)/.14,0,1)*.95);im=im*(1-a[...,None])+b*a[...,None]
    r=np.random.default_rng(12);q=np.array([(906,1384),(897,1420),(896,1458),(912,1508),(944,1540),(974,1570),(1006,1594),(1046,1622),(1090,1654)],np.float32);u=np.linspace(0,len(q)-1,64);x=np.interp(u,range(len(q)),q[:,0])+r.normal(0,3.2,64);y=np.interp(u,range(len(q)),q[:,1])+r.normal(0,3.2,64)
    k=np.interp(u,[0,3,8],[6,10,13])*r.uniform(.7,1.15,64);m=np.zeros((H,W),np.uint8);poly(m,list(zip(x,y))+list(zip(x+k*.8,y-k*.7))[::-1]);im=lay(im,NIGHT,m/255.)      # svaberg along the near shore, no stepped edge
    return im
def water():
    q=np.array(Image.open(K+'oslofjord.webp').convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32);return blur((q[...,2]-q[...,0]>-5)&(q[...,2]>110)&(q[...,2]<190),1)*(Y>1268)
def setting():                                                   # the fjord, and what stands in front of it
    b=night();f=foreground(b.copy());m=(np.abs(f-b).max(2)>2).astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));return b,f,blur(m/255.,.6)
def lights(im,n):
    """the windows of Oslo and Nesodden, and their streaks on the water"""
    l=np.array(Image.open(K+'lys.png').resize((W,H),Image.LANCZOS)).astype(np.float32)/255;t=np.zeros((H,W),np.float32)
    l[1430:1490,:90]=0                                            # a stray streak at the edge
    for k in range(3): t=np.maximum(t,l[...,k]*(.82+.18*np.sin(2*np.pi*(n/N*(k+2)+k/3))))
    t=t*(1-np.clip(WATER*1.2,0,1));c=np.clip(t*1.7-.25,0,1);im=lay(im,ORL,c)
    r=np.random.default_rng(21);m=np.zeros((H,W),np.uint8)
    for x in np.arange(6,W,13):
        k=r.uniform()**2.2;y=1276
        for q in range(int(2+k*15)): v=(1-q/18)*(.55+.45*np.sin(2*np.pi*(n/N*4+q*.37)+x));y+=r.uniform(4.5,7.5);z=(2+3.4*k)*r.uniform(.6,1.2);cv2.line(m,(int(x+r.normal(0,1.6)-z),int(y)),(int(x+z),int(y)),int(255*max(0,v)),2,cv2.LINE_AA)
    return lay(im,ORL,m/255.*WATER*.8)
def foreground(im):
    f=np.zeros((H,W),np.uint8);
    for x,t_,b_,w_,s_ in((22,1500,1790,58,7),(395,1610,1800,38,3),(452,1665,1815,28,4)): spruce(f,x,t_,b_,w_,s_)
    f=f/255.;im=lay(im,NIGHT,f);top=np.clip(f-np.roll(blur(f,2),(6,0),(0,1)),0,1)*f;im=lay(im,AQ,soft(SCF<top*1.5)*.9)
    e=1742+.00042*np.maximum(X-150,0)**1.95+10*np.sin(X/90);g=soft(Y>e,1.2);im=lay(im,AQD,g);im=lay(im,AQ,g*soft(SCR<np.clip(.55-(Y-e)/420,.10,.55)));im=lay(im,NIGHT,soft(np.abs(Y-e)<2.5))
    # the house of whoever called
    f=lambda q:[(205+(x-205)*1.55,1800+(y-1750)*1.55) for x,y in q]
    h=np.zeros((H,W),np.uint8);poly(h,f([(128,1690),(128,1750),(282,1750),(282,1690)]));im=lay(im,NIGHT,h/255.)
    r=np.zeros((H,W),np.uint8);poly(r,f([(112,1692),(150,1640),(262,1640),(298,1692)]));poly(r,f([(236,1612),(236,1645),(252,1645),(252,1612)]));r=r/255.;im=lay(im,AQD,r);im=lay(im,AQ,r*soft(SCF<.34));im=lay(im,NIGHT,np.clip(cv2.dilate(r,np.ones((5,5)))-r,0,1))
    cv2.polylines(im,[np.int32([(120,1799),(120,1716),(176,1716),(176,1799)])],False,AQD.tolist(),2,cv2.LINE_AA);cv2.circle(im,(167,1760),2,AQ.tolist(),-1,cv2.LINE_AA)
    w=np.zeros((H,W),np.uint8);poly(w,f([(222,1704),(222,1728),(250,1728),(250,1704)]));im=lay(im,ORL,w/255.)
    for q in([(236,1704),(236,1728)],[(222,1716),(250,1716)]): cv2.line(im,*[tuple(int(v) for v in z) for z in f(q)],NIGHT.tolist(),3,cv2.LINE_AA)
    return im
DOOR=(140,1800);SIL=cv2.imread(K+'silhuett.png',0)
def door(im,k):                                                  # k 0..1, warm light on the snow
    x,y=DOOR;w=56*k;m=np.zeros((H,W),np.uint8);poly(m,[(x-20,y-84),(x-20,y),(x-20+w,y),(x-20+w,y-84)]);s=np.zeros((H,W),np.uint8);poly(s,[(x-20,y),(x-20+w,y),(x+4+w*2.1,y+118),(x-62*k-20,y+118)])
    im=lay(im,ORA,blur(s,5)/255.*soft(SCF<np.clip(.95-(Y-y)/128,0,1)));return lay(im,ORL,m/255.)
# ---------- snow: every flake travels a whole number of turns, so the clip loops ----------
def storm(seed,n,r0,r1,kx,ky,st,i):
    r=np.random.default_rng(seed);m=np.zeros((H,W),np.uint8);w,h=W+240,H+240;ang=np.arctan2(ky*h,kx*w);c,s=np.cos(ang),np.sin(ang)
    for _ in range(n):
        x0,y0,z,ph=r.uniform(0,w),r.uniform(0,h),r.uniform(r0,r1),r.uniform(0,6.3);k=st*r.uniform(.6,1.2);q=np.linspace(0,2*np.pi,15)[:-1];rad=r.uniform(.84,1.08,14)
        x=(x0+kx*w*i/N)%w-120;y=(y0+ky*h*i/N+9*np.sin(ph+i*2*np.pi*4/N))%h-120;u=np.cos(q)*rad;v=np.sin(q)*rad;u=np.where(u<0,u*k,u);poly(m,np.c_[x+z*(u*c-v*s),y+z*(u*s+v*c)])
    return m/255.
# ---------- light ----------
def shade(rgb,a,lamp,sc,pulse,cold,fist=None):
    G=rgb@np.float32([.35,.5,.15])/255;lum=np.clip((G-.10)/.72,0,1);k=max(sc/.88,.02)
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);z=150*k;h=blur(np.sqrt(np.minimum(d,z)*z),max(9*k,.8));gy,gx=np.gradient(h)
    lx,ly=lamp[0]-X,lamp[1]-Y;r=np.hypot(lx,ly)+1;lz=230*k;L=np.sqrt(r*r+lz*lz);nl=(-gx*lx-gy*ly+lz)/np.sqrt(gx*gx+gy*gy+1)/L
    I=pulse*np.clip(.55+.6*nl,.34,1.15)/(1+(r/(1010*sc))**2.6);t=lum*I*1.5;o=max(1,int(round(7*k)))
    rim=np.clip(a-np.roll(blur(a,max(5*k,.7)),(o,0),(0,1)),0,1)*a
    if fist: rim=rim*ss(.8,1.25,np.hypot((X-fist[0][0])/(120*fist[1]),(Y-fist[0][1]-20*fist[1])/(150*fist[1])))      # no cut edges round the grip
    rim[:3*o]=0
    w=float(ss(.15,.08,sc))*(cold>=1);T=t*(1-w)+w*(pulse*(.10+1.05*lum));K=lambda x:soft(SCF<x)*(1-w)+np.clip((x-.35)*3.5,0,1)*w      # far off: flat inks, or the dots would eat him
    b=np.zeros((H,W,3),np.float32)+NIGHT;b=lay(b,RDD,K(T*2.6-.01));b=lay(b,RED,K((T-.17)*3.1));b=lay(b,ORA,K((T-.46)*2.7));b=lay(b,ALM,K((T-.88)*3))
    b=lay(b,NIGHT,np.clip((.30-G)/.14,0,1)*.95);return lay(b,AQ if cold>=1 else AQD,soft(SCF<rim*1.7*cold*(1-.85*min(1,pulse*1.2)))*(1-ss(.2,.6,t))*(1-w)),I
def snowcap(im,s,I,cold=1):
    tt=I*1.5;c=np.zeros_like(im)+AQD;c=lay(c,AQ,soft(SCF<.35*cold));c=lay(c,ORL,soft(SCF<(tt-.22)*2.2));c=lay(c,CREAM,soft(SCF<(tt-.62)*2));im=lay(im,BLUE,np.clip(cv2.dilate(s,np.ones((5,5)))-s,0,1)*.9);return im*(1-s[...,None])+c*s[...,None]
# ---------- the choreography ----------
TREE=[((1040,1010),.035),((942,800),.11),((815,540),.27),((632,215),.60)]        # where his fist is, and how near
HANG=[(3,12),(18,27),(33,42),(48,73)]                             # first and last drawing in each tree
HOME=((418,1764),.036)
def swing(k): return 15*np.exp(-k/3.2)*np.cos(k*1.25)              # he arrives with speed and swings himself calm
def dip(j,n):                                                    # the branch gives when he lands and springs when he leaves
    a,b=HANG[j];sc=TREE[j][1];k=n-a;d=0
    if k>=0: d+=34*np.exp(-k/3)*np.cos(k*1.4)
    if n>=a-1: d+=20*min(1,(n-a+1)/2)
    if n>b: k=n-b;d-=20*min(1,k/2)+30*np.exp(-k/3.5)*np.sin(k*1.5)
    return d*sc/.88
PULSE={3:.0,4:.35,5:.8,6:1,7:1,8:.8,9:.5,10:.3,12:.22,18:.22,19:.35,20:.7,21:1,22:1,23:.85,24:.6,25:.4,27:.22,33:.18,34:.25,35:.45,36:.62,37:.68,38:.6,39:.45,40:.34,42:.28,46:.28,48:.16,51:.14,52:.22,53:.45,54:.75,55:.95,56:1,58:.92,60:.96,62:1,65:.93,67:.97,68:.86,69:.68,70:.5,71:.42,73:.42,74:.55,75:.66,76:.76,80:.8,85:.7,87:1,89:.8,91:.7,94:.5,95:0,99:0}
def pulse(n): return float(np.interp(n,list(PULSE),list(PULSE.values())))
def him(n):
    """where his fist is, how near, tilt, plate, and which tree he is in front of"""
    if n<HANG[0][0] or n>=85: return None
    for j,(a,b) in enumerate(HANG):
        (x,y),sc=TREE[j]
        if a<=n<=b:
            r=(swing(n-a) if j else 0)+1.6*np.sin(n*.55)
            if n>b-3: r+=[-5,-9,4][n-b+2] if j<3 else [-4,-8,2][n-b+2]
            return (x,y+dip(j,n)),sc,r,'blink' if n in(59,60) else 'him',j
        if n<a:
            (x0,y0),s0=TREE[j-1];b0=HANG[j-1][1];t=(n-b0)/(a-b0);q=t*t*(3-2*t);s=np.exp(np.log(s0)*(1-q)+np.log(sc)*q)
            return (x0+(x-x0)*q,y0+(y-y0)*q-np.sin(np.pi*t)*260*s),s,38*np.sin(np.pi*t**.8)+15*t,'fly',j
    (x0,y0),s0=TREE[3];(x,y),sc=HOME
    k=n-73;s=s0*(sc/s0)**np.interp(k,[0,1,2,3,11],[0,.012,.105,.21,1])      # every drawing about a quarter smaller than the last
    px=np.interp(k,[0,1,2,3,4,5,6,8,10,11],[0,0,.40,.66,.84,.95,1.02,1.06,1.02,1]);py=np.interp(k,[0,1,2,3,4,6,8,9,10,11],[0,0,.075,.10,.14,.32,.59,.73,.88,1])      # he lets go first, then he grows small
    return (x0+(x-x0)*px,y0+(y-y0)*py),s,np.interp(k,[0,1,2,3,5,8,10,11],[2,14,34,48,58,48,18,0]),'fly',3 if k<=4 else 2      # feet first at the end
BASE=None
# n: middle, feet, height, lean, squash.  He lands on the open snow, knees, up, then two hops to the door and in
DOWN={85:(408,1850,94,0,.78),86:(404,1850,92,0,.95),87:(402,1850,92,0,1),88:(342,1816,85,-12,1.07),89:(288,1834,78,0,.84),90:(232,1798,70,-12,1.07),91:(182,1808,62,0,.86),92:(160,1805,57,0,1),93:(154,1802,50,0,1)}
GLOW={85:1,86:1,87:.95,88:.9,89:.9,90:.85,91:.6,92:.2}
def lit():
    """the seated pose: orange front, bright chest, ink for eye and lid, the jar, the cape, the emblem"""
    o,b,k,j,c0,m0,m1=out=[np.zeros_like(SIL) for _ in range(7)];e=lambda q:cv2.erode(SIL,np.ones((q,q)))
    cv2.ellipse(o,(175,300),(120,150),0,0,360,255,-1);cv2.ellipse(o,(150,150),(62,66),0,0,360,255,-1);cv2.ellipse(o,(355,150),(62,34),-20,0,360,255,-1);o[:]=np.minimum(o,e(11))
    cv2.ellipse(b,(160,315),(62,92),0,0,360,255,-1);cv2.ellipse(b,(122,176),(30,24),0,0,360,255,-1);b[:]=np.minimum(b,e(15))
    cv2.circle(k,(138,143),11,255,-1);poly(k,[(40,182),(108,176),(110,212),(44,218)]);poly(j,[(46,216),(107,210),(112,302),(54,308)])
    poly(c0,[(172,206),(214,196),(262,232),(318,300),(372,372),(410,438),(300,446),(262,372),(222,292),(186,242)])
    cv2.ellipse(m0,(166,290),(32,52),-8,0,360,255,-1);cv2.ellipse(m1,(166,290),(21,38),-8,0,360,255,-1)      # his emblem, as small as a seed
    return out
LIT=lit()
OPEN={88:.4,89:.85,90:1,91:1,92:1,93:1,94:1,95:.7,96:.3}
SNOW=(blur((Y>1742+.00042*np.maximum(X-150,0)**1.95+10*np.sin(X/90)).astype(np.float32),1)).astype(np.float32)      # the ground before the house
def warm(im,g):
    """his lamp on the air: red dots in the dark, but on snow light only ever makes it lighter"""
    s=SNOW*(im.mean(2)>55);im=lay(im,RDD,soft(SCR<(g-.035)*1.3)*(1-s));return lay(im,ORL,soft(SCF<np.clip((g-.06)*1.25,0,.85))*s)
def whole(q,keep):
    """a flake is whole or not there: never cut in half by the space kept clear in front of him"""
    if np.isscalar(keep): return q
    k,l=cv2.connectedComponents((q>.02).astype(np.uint8));bad=np.zeros(k,bool);bad[np.unique(l[(keep<=.5)&(l>0)])]=True;return q*~bad[l]
def frame(job):
    n,out=job;global PL,BASE,WATER
    if PL is None: PL=plates();BASE=setting();WATER=water()
    p=pulse(n);h=him(n);b0,f0,m0=BASE;im=lights(b0,n)*(1-m0[...,None])+f0*m0[...,None]
    if n in OPEN: im=door(im,OPEN[n])
    if 85<=n<=87:                                                # the snow he lands in: it takes his weight, and hides the change of pose
        k=n-85;r=np.random.default_rng(31);m=np.zeros((H,W),np.uint8)
        for _ in range(60): x=r.uniform(-1,1);cv2.circle(m,(int(406+x*(38+9*k)),int(1856-(1-x*x)*r.uniform(0,1)*[17,20,10,3][k])),int(r.uniform(5,9)*[1,1,.8,.5][k]),255,-1,cv2.LINE_AA)
        for _ in range(22): x=r.uniform(-1,1);u=(k+1)*r.uniform(.6,1.1);x=np.sign(x)*(.35+.65*abs(x));cv2.circle(m,(int(406+x*(34+26*u)),int(1844-46*u*r.uniform(.5,1)+11*u*u)),int(r.uniform(2,4.5)),255,-1,cv2.LINE_AA)
        PUFF=m/255.
    else: PUFF=None
    pane=im[1729:1767,231:276].copy();lit_=im[1716:1800,120:176].copy()
    if n in GLOW:                                                # his lamp lights the air, then the step
        cx,by,z,_,_=DOWN[n];v=.62*GLOW[n]/(1+(np.hypot(X-cx,Y-by+z*.45)/(.74*z))**2.1);im=warm(im,v);im[1729:1767,231:276]=pane                                 # never dots on the window or the open door
        if n in OPEN: im[1716:1800,120:176]=lit_
    if n in DOWN:                                                # one and the same squirrel from the sky to the door
        cx,by,z,rot,sq=DOWN[n];f=z/SIL.shape[0];w=np.deg2rad(rot);c,s=np.cos(w),np.sin(w);A=np.float32([[c,s],[-s,c]])@np.diag(np.float32([f,f*sq]));o=np.float32([cx,by-z*sq/2])-A@np.float32([250,SIL.shape[0]/2]);M=np.c_[A,o]
        put=lambda a:cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_AREA).astype(np.float32)/255.
        cape=put(LIT[4]);q=np.maximum(put(SIL),cape)
        if n>=92: q[:,:DOOR[0]-20]=0;q[:,DOOR[0]+36:]=0
        im=lay(im,NIGHT,q)
        if n<93:                                                 # lit from the chest: warm in front, dark along the back and tail
            k={91:.62,92:.22}.get(n,1);im=lay(im,RED,put(cv2.erode(SIL,np.ones((13,13))))*k);im=lay(im,ORA,put(LIT[0])*k);im=lay(im,RED,put(np.clip(SIL.astype(np.float32)-np.roll(SIL,(-int(.05*SIL.shape[0]),-int(.05*SIL.shape[0])),(0,1)),0,255).astype(np.uint8))*soft(SCF<.55)*k);im=lay(im,ORL,put(LIT[1])*k);im=lay(im,NIGHT,put(cv2.dilate(LIT[4],np.ones((15,15)))));im=lay(im,RED,cape*k);im=lay(im,RDD,cape*soft(SCF<.4)*np.clip((X-cx)/(z*.5)+.5,0,1)*k);im=lay(im,NIGHT,put(LIT[2]));im=lay(im,ORA,put(LIT[3])*max(k,.5));im=lay(im,ALM,put(cv2.erode(LIT[3],np.ones((45,21))))*max(k,.5));im=lay(im,NIGHT,put(LIT[5]));im=lay(im,RED,put(LIT[6]));im=lay(im,CREAM,put(cv2.erode(LIT[6],np.ones((23,17))))*k)
        else: im=lay(im,ORL,np.clip(q-np.roll(q,(2,0),(0,1)),0,1)*.9*(X>DOOR[0]+34));im=lay(im,ORL,np.clip(cv2.dilate(cape,np.ones((3,3)))-cape,0,1)*.75*(X>DOOR[0]-20)*(X<DOOR[0]+36))
    if PUFF is not None:
        q=PUFF;q=np.clip((blur(q,2.2)-.34)*5,0,1);im=lay(im,BLUE,np.clip(np.roll(q,(3,2),(0,1))-q,0,1)*.7);im=lay(im,AQ,q);im=lay(im,ORL,q*soft(SCF<np.clip(1.1-np.hypot(X-406,Y-1806)/46,0,.9)*GLOW.get(n,0)))
    if h:
        at,sc,rot,name,where=h;c,s=np.cos(np.deg2rad(rot)),np.sin(np.deg2rad(rot));ex,ey=EMB[0]-FIST[0],EMB[1]-FIST[1];lamp=(at[0]+sc*(ex*c+ey*s),at[1]+sc*(-ex*s+ey*c));k=sc/.88;R=np.hypot(X-lamp[0],Y-lamp[1])+1;rr=max(330*k,46)
        g=p*(.3 if n in OPEN else 1)/(1+(R/rr)**2.1);im=warm(im,g);im=lay(im,RED,soft(SCR<(g-.40)*.9)*.9*(1-SNOW))
    else: lamp,sc,where,g,p=(-999,-999),.05,None,0*X,0
    far=storm(5,460,1.6,4,3,1,2.4,n);im=lay(im,AQD,far*.9);im=lay(im,ORL,far*ss(.16,.5,g)*.8)
    TX=[0*X]
    def hero(im):
        rgb,a,s,e,gl,tx=draw(name,at,sc,rot,n);b,I=shade(rgb,a,lamp,sc,p,1.,(at,sc))
        b=lay(b,NIGHT,np.clip(tx[...,0]*1.25,0,1)*ss(.2,.5,p));b=lay(b,np.float32([104,14,12])*np.float32(min(1,.3+p)),np.clip(tx[...,1]*1.25,0,1)*ss(.2,.5,p))
        TX[0]=np.clip(tx.sum(2),0,1)
        if n in OPEN: b=0*b+NIGHT;a=np.clip(a*1.6,0,1)                 # in the doorway he is a shape against the light
        im=im*(1-a[...,None])+b*a[...,None]
        if sc>.08: im=snowcap(im,np.clip(s,0,1)*(a>.02),I)
        if n not in OPEN:
            q=.04+.96*min(1,p*1.9)**1.3;im=lay(im,rgb*q*np.float32([1,.72+.28*p,.48+.52*p])+NIGHT*(1-q)*.7,soft(e*a,.8));im=lay(im,BLUE,soft(SCF<.30*max(0,1-1.9*p))*soft(e*a)*.8)
            gl=soft(gl*a,.6);im=lay(im,RED,gl*min(1,.35+p));core=np.exp(-(np.hypot(X-lamp[0],Y-lamp[1]-14*sc)/(44*sc))**2)*p;im=lay(im,ORA,gl*soft(SCF<core*.40));im=lay(im,ORL,gl*np.clip((core-.45)*1.2,0,.3))      # the glass glows, the mark stays whole
        if sc>.2 and p<.5 and name!='blink':                     # his eyes stay awake in the dark
            ex,ey=1262-FIST[0],1046-FIST[1];im=lay(im,AQ,soft(np.hypot(X-at[0]-sc*(ex*c+ey*s),Y-at[1]-sc*(-ex*s+ey*c))<max(9*sc,1.6),.6)*min(1,(.5-p)*4))
        if sc<.09 and n<73:                                              # far off he is mostly a lamp
            z=max(150*sc,5.5)*(.7+.5*p)*(.6 if n in OPEN else 1);im=lay(im,RED,soft(R<z*1.5)*min(1,p*1.6)*ss(.09,.06,sc));im=lay(im,ORL,soft(R<z*.75)*min(1,p*1.5)*ss(.09,.06,sc))
        return im
    if h and where==-1: im=hero(im)
    for j,(at_,s_) in enumerate(TREE):
        rgb,a,bs,*_=draw('br',(at_[0],at_[1]+dip(j,n)),s_);L=sc if abs(np.log(sc/s_))<.9 else sc*.6;b,I=shade(rgb,a,lamp,max(L,.02),p*(.25 if 74<=n<85 else 1),[.5,.55,.6,.7][j],((at_[0],at_[1]+dip(j,n)),s_));im=im*(1-a[...,None])+b*a[...,None];im=snowcap(im,np.clip(bs,0,1)*[.6,.75,.9,1][j],I*(.25 if 74<=n<85 else 1),[.3,.5,.75,1][j])
        k=n-HANG[j][0]
        if 1<=k<13 and j>1:                                      # snow knocked off the branch
            r=np.random.default_rng(70+j);m=np.zeros((H,W),np.uint8);f=s_/.88
            for _ in range(34):
                x=at_[0]+r.normal(0,190)*f;y=at_[1]+r.normal(4,26)*f+(x-at_[0])*.2+(9*k+4.6*k*k)*f*r.uniform(.6,1.15);z=max(2.3,r.uniform(3.5,10)*f)*max(.72,1-k/22);cv2.circle(m,(int((x+k*7*f)*8),int(y*8)),int(z*8),255,-1,cv2.LINE_AA,3)
            m=m/255.;im=lay(im,AQ,m*.9);im=lay(im,ORL,m*ss(.1,.4,g))
        if h and where==j: im=hero(im)
    keep=1.
    if h and sc<=.5: keep=1-np.exp(-(np.hypot(X-lamp[0],Y-lamp[1])/(900*sc))**4)      # the near flakes pass behind him, not over his face
    if h and sc>.5:
        q=sc/.88;f=lambda px,py:((X-at[0])/sc*c-(Y-at[1])/sc*s+FIST[0]-px,(X-at[0])/sc*s+(Y-at[1])/sc*c+FIST[1]-py)
        a1=f(*EMB);a2=f(1285,1060);a3=f(935,1740);keep=1-np.clip(np.exp(-(a1[0]/150)**4-(a1[1]/250)**4)*1.8+np.exp(-(a2[0]/190)**2-(a2[1]/130)**2)*1.6+np.exp(-(a3[0]/200)**4-(a3[1]/240)**4)*1.6,0,1)
    for q in(storm(11,150,3,6,6,2,3.2,n),storm(12,16,7,11,11,4,4.2,n)): q=whole(q,keep);im=lay(im,AQ,q*.85);im=lay(im,ORL,q*ss(.12,.45,g));im=lay(im,CREAM,q*soft(SCF<(g-.35)*1.6))
    clean=im.copy();im[1:,2:,1:]=im[:-1,:-2,1:].copy();m=blur(cv2.dilate(TX[0].astype(np.float32),np.ones((5,5))),.8)[...,None];im=im*(1-m)+clean*m      # the plate slips, but never on the lettering
    rng=np.random.default_rng(4+n%8);gr=rng.normal(0,1,(H,W)).astype(np.float32);im*=(1+.055*gr)[...,None];im+=5*np.clip(blur(rng.normal(0,1,(H,W)),1.1)*3-1.2,0,1)[...,None]
    Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f'{out}/{n:03d}.png',compress_level=1)
if __name__=='__main__':
    cv2.setNumThreads(1)
    out=sys.argv[1];os.makedirs(out,exist_ok=True);ids=[int(v) for v in sys.argv[2:]] or range(N)
    PL=plates();BASE=setting();WATER=water()
    with ProcessPoolExecutor(min(4,os.cpu_count() or 2)) as p: list(p.map(frame,[(i,out) for i in ids]))
