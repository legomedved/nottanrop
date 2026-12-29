"""Stormen: night, snow, and the siren on his chest is the only lamp. Paper theatre, 12 drawings a second, just over 8 seconds, 1080 x 1920.
Run:  python3 stormen.py OUTDIR [drawing ...]      (needs numpy, opencv-python, pillow). Drawing 62 is the full pulse."""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import merke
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
FIST,EMB,EW,EH=(1572,492),(1400,1566),122,220
def cap(m,pts,th,seed):                                          # a little ridge of snow along pts
    r=np.random.default_rng(seed);p=np.float32(pts)
    for i,t in enumerate(np.linspace(0,len(p)-1,46)):
        x,y=[np.interp(t,range(len(p)),p[:,k]) for k in(0,1)];s=th*np.sin(np.pi*min(1,(i+1.2)/47))**.6*r.uniform(.65,1.15)
        cv2.ellipse(m,(int(x*8),int((y-s*.45)*8)),(int(s*10),int(s*6.4)),0,0,360,255,-1,cv2.LINE_AA,3)
def plates():
    P=np.array(Image.open(K+'henger.webp').convert('RGBA')).astype(np.float32);h,w=P.shape[:2];merke.SRC=P.copy();P,E,G=merke.wear(P);a=P[...,3]
    cut=(a>90).astype(np.uint8);cut[360:640,1483:1488]=0;cut[360:640,1664:1669]=0
    tw=np.zeros((h,w),np.uint8);poly(tw,[(0,0),(1484,0),(1484,600),(1202,600),(1182,720),(1128,800),(1100,1000),(900,1080),(0,1080)]);cut[tw>0]=0      # the twigs to the left of his ears
    _,l=cv2.connectedComponents(cut);m=cv2.dilate((l==l[EMB[1],EMB[0]]).astype(np.uint8),np.ones((5,5)));m[tw>0]=0;m[360:640,:1486]=0;m[360:640,1666:]=0;m=blur(m*255,1)/255
    him=P.copy();him[...,3]=a*m;br=P.copy();br[...,3]=a*(1-m)
    hole=np.s_[380:660,1478:1674];br[hole]=P[380+48:660+48,1478+192:1674+192]        # the branch goes on where his fist was
    e=np.minimum.reduce([ss(0,90,v) for v in np.meshgrid(np.arange(w),np.arange(h))]);br[...,3]*=e      # no cut paper edge
    S=np.zeros((h,w),np.uint8)
    for p,t,k in([(1182,934),(1212,911),(1250,894),(1282,888)],9,1),([(1222,1038),(1260,1012),(1305,1011),(1342,1016)],8,2),([(1706,1112),(1770,1142),(1860,1205),(2000,1315),(2200,1420)],27,3),([(788,1340),(880,1310),(990,1296),(1120,1300)],20,4): cap(S,p,t,k)
    yy,xx=np.mgrid[:h,:w].astype(np.float32)
    fist=him.copy();f=np.zeros((h,w),np.uint8);poly(f,[(1503,476),(1640,470),(1655,585),(1545,572),(1500,530)]);f=blur(f,2)[...,None]/255;fist[...,:3]=fist[...,:3]*(1-f)+np.float32([222,104,34])*f;fist[...,3]=np.maximum(fist[...,3],f[...,0]*255)
    for x in(1534,1572,1612): cv2.line(fist,(x,470),(x-6,548),(60,26,12,255),6,cv2.LINE_AA)
    blink=him.copy();b=np.zeros((h,w),np.uint8);cv2.ellipse(b,(1274,1062),(66,45),-22,0,360,255,-1,cv2.LINE_AA);b=blur(b,3)[...,None]/255;blink[...,:3]=blink[...,:3]*(1-b)+np.float32([228,112,42])*b
    cv2.ellipse(blink,(1274,1056),(64,34),-20,8,172,(40,17,10,255),10,cv2.LINE_AA)
    def pyr(A,extra=()):
        A=A.copy();A[...,:3]*=A[...,3:]/255;out=[np.dstack([A,*(extra or(0*a,0*a,0*a))]).astype(np.float32)]
        for _ in range(6): out.append(cv2.resize(out[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
        return out
    x=(S.astype(np.float32),E.astype(np.float32),G.astype(np.float32));return dict(him=pyr(him,x),fly=pyr(fist,x),blink=pyr(blink,x),br=pyr(br))
PL=None
def draw(name,at,sc,rot=0,wind=None):
    """plate `name` with his fist at `at`; returns colour, alpha, snow, emblem"""
    lv=int(np.clip(np.floor(np.log2(1/sc)),0,6));src=PL[name][lv];f=.5**lv;c,s=np.cos(np.deg2rad(rot)),np.sin(np.deg2rad(rot));x,y=(X-at[0])/sc,(Y-at[1])/sc
    u=x*c-y*s+FIST[0];v=x*s+y*c+FIST[1]
    if wind is not None and name!='br':
        w=np.clip((u-1700)/950,0,1)**1.3*ss(2030,1950,v)*ss(900,1100,v);t=np.clip((v-2050)/1750,0,1)**1.5;e=np.clip((1000-v)/380,0,1)**2*(u<1515)*(v>560)
        du=34*t*np.sin(wind*.9)-12*w*np.sin(wind*1.7)-10*e*(1+np.sin(wind*2.3));v=v+w*30*np.sin(u/170-wind*1.9);u=u+du
    A=np.float32((u+.5)*f-.5);B=np.float32((v+.5)*f-.5);q=[cv2.remap(src[...,k],A,B,cv2.INTER_LINEAR,borderValue=0) for k in((0,1,2,3),(4,5,6))]
    a=np.clip(q[0][...,3]/255,0,1);return np.clip(q[0][...,:3]/np.maximum(a,.02)[...,None],0,255),a,q[1][...,0]/255,q[1][...,1]/255,q[1][...,2]/255
# ---------- the night ----------
def spruce(m,xc,top,base,hw,seed):
    r=np.random.default_rng(seed);L,R=[],[];k=max(6,int((base-top)/38))
    for i in range(k):
        y=top+(base-top)*(i+1)/k;w=hw*((i+1)/k)**.85
        for S,s in((L,-1),(R,1)): S+=[(xc+s*w*r.uniform(.8,1.1),y+r.uniform(0,9)),(xc+s*w*.5,y-4)]
    poly(m,[(xc,top)]+R+L[::-1])
def night():
    im=np.zeros((H,W,3),np.float32)+BLUE;im=lay(im,NIGHT,soft(SCR<np.clip((760-Y)/1300,0,.62)));im=lay(im,AQD,soft(SCR<np.clip((Y-640)/1500,0,.30)))
    q=np.array(Image.open(K+'oslofjord.webp').convert('RGBA').resize((W,H),Image.LANCZOS)).astype(np.float32);a=q[...,3]/255;G=q[...,:3]@np.float32([.35,.5,.15])/255
    sat=(q[...,2]-q[...,0])/255;wat=ss(-.10,.02,sat)*ss(.44,.52,G)*(Y>1240);wat=blur(cv2.morphologyEx(wat,cv2.MORPH_OPEN,np.ones((3,3))),.8)      # what is water, what is land
    snow=ss(.66,.80,G)*(1-wat);b=np.zeros_like(im)+NIGHT;b=lay(b,BLUE,soft(SCF<np.clip((G-.10)*2.3,0,1)));b=lay(b,AQD,soft(SCF<(G-.40)*1.5)*(1-wat));b=lay(b,AQ,snow*soft(SCF<.62))
    v=np.zeros_like(im)+BLUE;v=lay(v,AQD,soft(SCR<np.clip(.42-np.abs(Y-1330)/900,.08,.42)));v=lay(v,NIGHT,np.clip((.42-G)/.2,0,1));b=b*(1-wat[...,None])+v*wat[...,None]
    b=lay(b,NIGHT,np.clip((.24-G)/.14,0,1)*.95);return im*(1-a[...,None])+b*a[...,None]
def water():
    q=np.array(Image.open(K+'oslofjord.webp').convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32);return blur((q[...,2]-q[...,0]>-5)&(q[...,2]>110)&(q[...,2]<190),1)*(Y>1268)
def setting():                                                   # the fjord, and what stands in front of it
    b=night();f=foreground(b.copy());m=(np.abs(f-b).max(2)>2).astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));return b,f,blur(m/255.,.6)
def lights(im,n):
    """the windows of Oslo and Nesodden, and their streaks on the water"""
    l=np.array(Image.open(K+'lys.png').resize((W,H),Image.LANCZOS)).astype(np.float32)/255;t=np.zeros((H,W),np.float32)
    for k in range(3): t=np.maximum(t,l[...,k]*(.82+.18*np.sin(2*np.pi*(n/N*(k+2)+k/3))))
    c=np.clip(t*1.7-.25,0,1);im=lay(im,ORL,c)
    city=t.copy();city[1285:]=0;s=cv2.resize(cv2.resize(city[1180:1285].max(0)[None],(W//9,1),interpolation=cv2.INTER_AREA),(W,1),interpolation=cv2.INTER_NEAREST)[0]
    d=np.clip(1-(Y-1272)/90,0,1)*(Y>1272)*np.clip(s*1.5,0,.8)*(np.sin(Y/2.6+1.3*np.sin(X/31+n*2*np.pi*6/N))>.1);w=WATER;return lay(im,ORL,soft(d*w,.6)*.75)
def foreground(im):
    f=np.zeros((H,W),np.uint8);
    for x,t_,b_,w_,s_ in((22,1500,1790,58,7),(395,1610,1800,38,3),(452,1665,1815,28,4)): spruce(f,x,t_,b_,w_,s_)
    f=f/255.;im=lay(im,NIGHT,f);top=np.clip(f-np.roll(blur(f,2),(6,0),(0,1)),0,1)*f;im=lay(im,AQ,soft(SCF<top*1.5)*.9)
    e=1742+.00042*np.maximum(X-150,0)**1.95+10*np.sin(X/90);g=soft(Y>e,1.2);im=lay(im,AQD,g);im=lay(im,AQ,g*soft(SCR<np.clip(.55-(Y-e)/420,.10,.55)));im=lay(im,NIGHT,soft(np.abs(Y-e)<2.5))
    # the house of whoever called
    f=lambda q:[(205+(x-205)*1.55,1800+(y-1750)*1.55) for x,y in q]
    h=np.zeros((H,W),np.uint8);poly(h,f([(128,1690),(128,1750),(282,1750),(282,1690)]));im=lay(im,NIGHT,h/255.)
    r=np.zeros((H,W),np.uint8);poly(r,f([(112,1692),(150,1640),(262,1640),(298,1692)]));poly(r,f([(236,1612),(236,1645),(252,1645),(252,1612)]));r=r/255.;im=lay(im,AQD,r);im=lay(im,AQ,r*soft(SCF<.34));im=lay(im,NIGHT,np.clip(cv2.dilate(r,np.ones((5,5)))-r,0,1))
    w=np.zeros((H,W),np.uint8);poly(w,f([(222,1704),(222,1728),(250,1728),(250,1704)]));im=lay(im,ORL,w/255.)
    for q in([(236,1704),(236,1728)],[(222,1716),(250,1716)]): cv2.line(im,*[tuple(int(v) for v in z) for z in f(q)],NIGHT.tolist(),3,cv2.LINE_AA)
    return im
DOOR=(142,1800)
def door(im,k):                                                  # k 0..1, warm light on the snow
    x,y=DOOR;w=40*k;m=np.zeros((H,W),np.uint8);poly(m,[(x-20,y-72),(x-20,y),(x-20+w,y),(x-20+w,y-72)]);s=np.zeros((H,W),np.uint8);poly(s,[(x-20,y),(x-20+w,y),(x+10+w*2.4,y+118),(x-62*k-20,y+118)])
    im=lay(im,ORA,s/255.*soft(SCF<np.clip(.95-(Y-y)/170,0,1)));return lay(im,ORL,m/255.)
# ---------- snow: every flake travels a whole number of turns, so the clip loops ----------
def storm(seed,n,r0,r1,kx,ky,st,i):
    r=np.random.default_rng(seed);m=np.zeros((H,W),np.uint8);w,h=W+240,H+240;ang=np.arctan2(ky*h,kx*w);c,s=np.cos(ang),np.sin(ang)
    for _ in range(n):
        x0,y0,z,ph=r.uniform(0,w),r.uniform(0,h),r.uniform(r0,r1),r.uniform(0,6.3);k=st*r.uniform(.6,1.2);q=np.linspace(0,2*np.pi,15)[:-1];rad=r.uniform(.84,1.08,14)
        x=(x0+kx*w*i/N)%w-120;y=(y0+ky*h*i/N+9*np.sin(ph+i*2*np.pi*4/N))%h-120;u=np.cos(q)*rad;v=np.sin(q)*rad;u=np.where(u<0,u*k,u);poly(m,np.c_[x+z*(u*c-v*s),y+z*(u*s+v*c)])
    return m/255.
# ---------- light ----------
def shade(rgb,a,lamp,sc,pulse,cold):
    G=rgb@np.float32([.35,.5,.15])/255;lum=np.clip((G-.10)/.72,0,1);k=max(sc/.88,.02)
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);z=150*k;h=blur(np.sqrt(np.minimum(d,z)*z),max(9*k,.8));gy,gx=np.gradient(h)
    lx,ly=lamp[0]-X,lamp[1]-Y;r=np.hypot(lx,ly)+1;lz=230*k;L=np.sqrt(r*r+lz*lz);nl=(-gx*lx-gy*ly+lz)/np.sqrt(gx*gx+gy*gy+1)/L
    I=pulse*np.clip(.55+.6*nl,.34,1.15)/(1+(r/(1010*sc))**2.6);t=lum*I*1.5;o=max(1,int(round(7*k)))
    rim=np.clip(a-np.roll(blur(a,max(5*k,.7)),(o,0),(0,1)),0,1)*a
    b=np.zeros((H,W,3),np.float32)+BLUE;b=lay(b,RDD,soft(SCF<t*2.6+.02));b=lay(b,RED,soft(SCF<(t-.17)*3.1));b=lay(b,ORA,soft(SCF<(t-.46)*2.7));b=lay(b,ALM,soft(SCF<(t-.88)*3))
    b=lay(b,BLUE,np.clip((.30-G)/.14,0,1)*.92);return lay(b,AQD,soft(SCF<rim*1.5*cold)*(1-ss(.2,.6,t))),I
def snowcap(im,s,I,cold=1):
    tt=I*1.5;c=np.zeros_like(im)+AQD;c=lay(c,AQ,soft(SCF<.35*cold));c=lay(c,ORL,soft(SCF<(tt-.22)*2.2));c=lay(c,CREAM,soft(SCF<(tt-.62)*2));im=lay(im,BLUE,np.clip(cv2.dilate(s,np.ones((5,5)))-s,0,1)*.9);return im*(1-s[...,None])+c*s[...,None]
# ---------- the choreography ----------
TREE=[((985,1010),.035),((915,800),.11),((815,540),.27),((668,215),.60)]        # where his fist is, and how near
HANG=[(3,12),(18,27),(33,42),(48,73)]                             # first and last drawing in each tree
HOME=((147,1752),.0205)
def swing(k): return 15*np.exp(-k/3.2)*np.cos(k*1.25)              # he arrives with speed and swings himself calm
def dip(j,n):                                                    # the branch gives when he lands and springs when he leaves
    a,b=HANG[j];sc=TREE[j][1];k=n-a;d=0
    if k>=0: d+=34*np.exp(-k/3)*np.cos(k*1.4)
    if n>=a-1: d+=20*min(1,(n-a+1)/2)
    if n>b: k=n-b;d-=20*min(1,k/2)+30*np.exp(-k/3.5)*np.sin(k*1.5)
    return d*sc/.88
PULSE={3:.0,4:.35,5:.8,6:1,7:1,8:.8,9:.5,10:.3,12:.22,18:.22,19:.35,20:.7,21:1,22:1,23:.85,24:.6,25:.4,27:.22,33:.18,34:.25,35:.45,36:.62,37:.68,38:.6,39:.45,40:.3,42:.14,48:.10,51:.12,52:.22,53:.45,54:.75,55:.95,56:1,58:.92,60:.96,62:1,65:.93,67:.97,68:.86,69:.68,70:.5,71:.38,73:.3,85:.5,87:1,89:.8,91:.7,94:.5,95:0,99:0}
def pulse(n): return float(np.interp(n,list(PULSE),list(PULSE.values())))
def him(n):
    """where his fist is, how near, tilt, plate, and which tree he is in front of"""
    if n<HANG[0][0] or n>93: return None
    for j,(a,b) in enumerate(HANG):
        (x,y),sc=TREE[j]
        if a<=n<=b:
            r=(swing(n-a) if j else 0)+1.6*np.sin(n*.55)
            if n>b-3: r+=[-5,-9,4][n-b+2] if j<3 else [-4,-8,2][n-b+2]
            return (x,y+dip(j,n)),sc,r,'blink' if n in(59,60) else 'him',j
        if n<a:
            (x0,y0),s0=TREE[j-1];b0=HANG[j-1][1];t=(n-b0)/(a-b0);q=t*t*(3-2*t);s=np.exp(np.log(s0)*(1-q)+np.log(sc)*q)
            return (x0+(x-x0)*q,y0+(y-y0)*q-np.sin(np.pi*t)*260*s),s,38*np.sin(np.pi*t**.8)+15*t,'fly',j-1
    (x0,y0),s0=TREE[3];(x,y),sc=HOME
    if n>=85: return (x+[0,0,0,0,0,0,0,-4,-8][n-85],y),sc,0,'fly',-1
    t=(n-73)/12;o=min(1,.3+2.6*t);q=(1-(1-t)**1.9)*o;      # o: he leaves slowly, then the night takes him
    s=np.exp(np.log(s0)*(1-q)+np.log(sc)*q)
    return (x0+(x-x0)*(1-(1-t)**2.1)*o,y0+(y-y0)*t**1.5-np.sin(np.pi*t)*170*(1-t)*o),s,62*np.sin(np.pi*min(1,t*1.15+.05))**.9,'fly',3 if t<.35 else -1
BASE=None
OPEN={88:.4,89:.85,90:1,91:1,92:1,93:1,94:1,95:.7,96:.3}
def frame(job):
    n,out=job;global PL,BASE,WATER
    if PL is None: PL=plates();BASE=setting();WATER=water()
    p=pulse(n);h=him(n);b0,f0,m0=BASE;im=lights(b0,n)*(1-m0[...,None])+f0*m0[...,None]
    if n in OPEN: im=door(im,OPEN[n])
    if h:
        at,sc,rot,name,where=h;c,s=np.cos(np.deg2rad(rot)),np.sin(np.deg2rad(rot));ex,ey=EMB[0]-FIST[0],EMB[1]-FIST[1];lamp=(at[0]+sc*(ex*c+ey*s),at[1]+sc*(-ex*s+ey*c));k=sc/.88;R=np.hypot(X-lamp[0],Y-lamp[1])+1;rr=max(330*k,46)
        g=p*(.3 if n in OPEN else 1)/(1+(R/rr)**2.1);im=lay(im,RDD,soft(SCR<g*1.25));im=lay(im,RED,soft(SCR<(g-.40)*.9)*.9)
    else: lamp,sc,where,g,p=(-999,-999),.05,None,0*X,0
    far=storm(5,460,1.6,4,3,1,2.4,n);im=lay(im,AQD,far*.9);im=lay(im,ORL,far*ss(.16,.5,g)*.8)
    def hero(im):
        rgb,a,s,e,gl=draw(name,at,sc,rot,n);b,I=shade(rgb,a,lamp,sc,p,1.)
        if n in OPEN: b=0*b+NIGHT;a=np.clip(a*1.6,0,1)                 # in the doorway he is a shape against the light
        im=im*(1-a[...,None])+b*a[...,None]
        if sc>.08: im=snowcap(im,np.clip(s,0,1)*(a>.02),I)
        if n not in OPEN:
            q=.30+.70*p;im=lay(im,rgb*q+BLUE*(1-q)*.7,soft(e*a,.8));im=lay(im,BLUE,soft(SCF<.30*(1-p))*soft(e*a)*.8)
            gl=soft(gl*a,.6);im=lay(im,RED,gl*min(1,.35+p));core=np.exp(-(np.hypot(X-lamp[0],Y-lamp[1]-14*sc)/(58*sc))**2)*p;im=lay(im,ORA,gl*soft(SCF<core*.62));im=lay(im,ALM,gl*soft(SCF<(core-.86)*1.6))
        if sc<.09:                                              # far off he is mostly a lamp
            z=max(150*sc,5.5)*(.7+.5*p)*(.6 if n in OPEN else 1);im=lay(im,RED,soft(R<z*1.5)*min(1,p*1.6)*ss(.09,.06,sc));im=lay(im,ORL,soft(R<z*.75)*min(1,p*1.5)*ss(.09,.06,sc))
        return im
    if h and where==-1: im=hero(im)
    for j,(at_,s_) in enumerate(TREE):
        rgb,a,*_=draw('br',(at_[0],at_[1]+dip(j,n)),s_);L=sc if abs(np.log(sc/s_))<.9 else sc*.6;b,_=shade(rgb,a,lamp,max(L,.02),p,[.5,.55,.6,.7][j]);im=im*(1-a[...,None])+b*a[...,None]
        k=n-HANG[j][0]
        if 1<=k<13 and j>1:                                      # snow knocked off the branch
            r=np.random.default_rng(70+j);m=np.zeros((H,W),np.uint8);f=s_/.88
            for _ in range(34):
                x=at_[0]+r.normal(0,190)*f;y=at_[1]+r.normal(4,26)*f+(x-at_[0])*.2+(9*k+4.6*k*k)*f*r.uniform(.6,1.15);z=r.uniform(3,10)*f*max(.3,1-k/15);cv2.circle(m,(int((x+k*7*f)*8),int(y*8)),int(z*8),255,-1,cv2.LINE_AA,3)
            m=m/255.;im=lay(im,AQ,m*.9);im=lay(im,ORL,m*ss(.1,.4,g))
        if h and where==j: im=hero(im)
    keep=1.
    if h and sc>.5:
        q=sc/.88;f=lambda px,py:((X-at[0])/sc*c-(Y-at[1])/sc*s+FIST[0]-px,(X-at[0])/sc*s+(Y-at[1])/sc*c+FIST[1]-py)
        a1=f(*EMB);a2=f(1285,1060);a3=f(935,1740);keep=1-np.clip(np.exp(-(a1[0]/150)**4-(a1[1]/250)**4)*1.8+np.exp(-(a2[0]/190)**2-(a2[1]/130)**2)*1.6+np.exp(-(a3[0]/200)**4-(a3[1]/240)**4)*1.6,0,1)
    for q in(storm(11,150,3,6,6,2,3.2,n),storm(12,16,7,11,11,4,4.2,n)): q=q*(keep>.5);im=lay(im,AQ,q*.85);im=lay(im,ORL,q*ss(.12,.45,g));im=lay(im,CREAM,q*soft(SCF<(g-.35)*1.6))
    im[1:,2:,1:]=im[:-1,:-2,1:].copy();rng=np.random.default_rng(4+n%8);gr=rng.normal(0,1,(H,W)).astype(np.float32);im*=(1+.055*gr)[...,None];im+=5*np.clip(blur(rng.normal(0,1,(H,W)),1.1)*3-1.2,0,1)[...,None]
    Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f'{out}/{n:03d}.png',compress_level=1)
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);ids=[int(v) for v in sys.argv[2:]] or range(N)
    PL=plates();BASE=setting();WATER=water()
    with ProcessPoolExecutor(min(4,os.cpu_count() or 2)) as p: list(p.map(frame,[(i,out) for i in ids]))
