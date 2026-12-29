"""Skyggen: Helt Nøtta as a shadow on a red boathouse. Paper theatre, 12 drawings a second, just under 7 seconds, 1080 x 1920.
Run:  python3 skyggen.py OUTDIR [drawing ...]      (needs numpy, opencv-python, pillow)"""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kilder','')
W,H=1080,1920
# the drawings in order; the part steps are extra in-betweens: a slower landing, and a rest before the leap
ORDER=[*range(15),14.5,16.2,16.4,16.6,16.8,17,17.5,18,19,20,20.2,20.4,21,21.2,21.4,21.6,22,22.2,22.4,*range(23,72)];N=len(ORDER)
hx=lambda s:np.float32([int(s[i:i+2],16) for i in(5,3,1)])      # BGR
INK,RED,RDARK,DEEP,ORA,ORL,CREAM,ALM,CAM,OLI,OLD=map(hx,('#1b1108','#e23c2e','#b43024','#43120d','#ff7a2a','#ffa169','#fbf7f3','#f5e0c6','#c49a6c','#7fa233','#334114'))
Y,X=np.mgrid[:H,:W].astype(np.float32)
def noise(seed,sx,sy,o=2):
    r=np.random.default_rng(seed);z=np.zeros((H,W),np.float32)
    for i in range(o):
        a=r.normal(0,1,(int(H/sy*2**i)+3,int(W/sx*2**i)+3)).astype(np.float32);z+=cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC)/2**i
    return z/z.std()
def dots(p,ang=45):                                             # 0..1 threshold screen
    a=np.deg2rad(ang);u=(X*np.cos(a)+Y*np.sin(a))/p;v=(-X*np.sin(a)+Y*np.cos(a))/p
    return .5-.25*(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))
SCR,SCF=dots(11),dots(8)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lay(img,col,m): return img*(1-m[...,None])+col*m[...,None]
def soft(m): return cv2.GaussianBlur(m.astype(np.float32),(0,0),.7)
BO=[0,172,350,522,700,868]                                       # board seams; the cream corner board starts at 930
def relief():
    d=np.zeros((H,W),np.float32)
    for x in BO[1:]: d+=((X>x-19)&(X<x+19))
    return d
REL=relief();CORNER=930
def wall():
    n=noise(1,60,500);im=np.zeros((H,W,3),np.float32)+RED
    rng=np.random.default_rng(3)
    for a,b in zip(BO,BO[1:]+[CORNER]):                          # boards differ a little, like repainted ones
        if rng.uniform()<.5: im=lay(im,RDARK,soft((X>=a)&(X<b)&(SCF<.16)))
    sun=np.clip(1.15-np.hypot((X-250)/1150,(Y-760)/1250),0,1)
    im=lay(im,ORA,soft(SCR<sun*.74)*.95);im=lay(im,ORL,soft(SCR<(sun-.66)*1.3)*.9)
    sh=np.clip((Y-1250)/900+(X-500)/1500,0,1);im=lay(im,RDARK,soft(1-SCR<sh*.75))
    f=X/9+2.4*n                                                  # wood grain
    for kx,ky,s in((90,300,1),(430,1050,-1),(610,480,1),(260,1560,1)):
        f+=s*6*np.exp(-((X-kx)/26)**2-((Y-ky)/60)**2)
    gy,gx=np.gradient(f);d=np.abs((f/6.2832)%1-.5)*6.2832/(np.hypot(gx,gy)+.02)      # even line weight, however wide the grain runs
    pen=noise(7,50,220);im=lay(im,INK,soft(d<np.clip((pen-.2)*2.2,0,2.4))*.8)
    wob=noise(9,400,260)*2.2
    for x in BO[1:]:
        im=lay(im,RDARK,soft((X>x+19+wob)&(X<x+34+wob))*.95)     # batten shade
        for e,w in((x-19,2.6),(x+19,4.2)): im=lay(im,INK,soft(np.abs(X-e-wob)<w*(.75+.3*noise(int(e),300,60,1).clip(-1,1))))
        for y in range(130,1650,470):
            im=lay(im,INK,soft(np.hypot(X-x-wob,Y-y-(x%90))<5))
    c=X>CORNER+wob;im=lay(im,ALM,soft(c));im=lay(im,CREAM,soft(c&(SCR<.55-(Y/3200))))
    im=lay(im,CAM,soft(c&(1-SCR<np.clip((X-990)/260+(Y-900)/2600,0,.8))))
    im=lay(im,INK,soft(c&(np.abs(X-985-wob*2)<1.6)&(noise(17,40,260)>.3))*.6);im=lay(im,INK,soft(c&(np.abs(X-1046+wob*2)<1.6)&(noise(18,40,260)>.4))*.6);im=lay(im,INK,soft(np.abs(X-CORNER-wob)<4.6));im=lay(im,INK,soft((X<CORNER+wob)&(X>CORNER-16+wob)&(1-SCF<.55)))
    # sill, stones, grass
    y0=1700+noise(21,500,900)*3;s=Y>y0;im=lay(im,ALM,soft(s&(Y<y0+34)));im=lay(im,INK,soft((np.abs(Y-y0)<4)|(np.abs(Y-y0-34)<4.5)))
    s=Y>y0+38;im=lay(im,CAM,soft(s));im=lay(im,INK,soft(s&(1-SCR<.42)))
    r=np.random.default_rng(12)
    for layer,(col,hh,cnt) in enumerate(((OLD,210,150),(OLI,165,170))):
        B=np.zeros((H,W),np.uint8);L=B.copy()
        for _ in range(cnt):
            x=r.uniform(-30,W+30);h=hh*r.uniform(.45,1.1);b=r.normal(14,30);w=r.uniform(6,11)
            t=np.linspace(0,1,14);cx=x+b*t**2;cy=H+8-h*t;ww=w*(1-t)**.8
            p=np.int32(np.r_[np.c_[cx-ww,cy],np.c_[cx+ww,cy][::-1]]*8);cv2.fillPoly(B,[p],255,cv2.LINE_AA,3);cv2.polylines(L,[p],True,255,2,cv2.LINE_AA,3)
        im=lay(im,col,B/255.);im=lay(im,INK,L/255.*.9)
    return im
# ---------- puppets: masks in their own 1000-unit space ----------
def load(f): return cv2.imread(K+f,0)
def put(src,sc,rot,at,anchor,flip=False,sx=1,sy=1,skew=0,warp=None):
    """draw src so that its `anchor` lands on `at`; warp(u,v)->(du,dv) bends it in its own space"""
    c,s=np.cos(np.deg2rad(rot)),np.sin(np.deg2rad(rot));x,y=X-at[0],Y-at[1]
    u=(x*c+y*s);v=(-x*s+y*c);u=u-skew*v;u=u/(sc*sx)*(-1 if flip else 1)+anchor[0];v=v/(sc*sy)+anchor[1]
    if warp: du,dv=warp(u,v);u,v=u+du,v+dv
    return cv2.remap(src,np.float32(u),np.float32(v),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0).astype(np.float32)
def ear_warp(ear):
    def f(u,v): return ear*np.clip((235-v)/210,0,1.2)**2,0*v
    return f
def tail_warp(tail):
    def f(u,v):
        a=np.deg2rad(tail)*ss(640,220,v);dx,dy=u-760,v-560
        return dx*np.cos(a)-dy*np.sin(a)-dx,dx*np.sin(a)+dy*np.cos(a)-dy
    return f
def fly_warp(ph,A):
    def f(u,v):
        w=np.clip((600-u)/600,0,1)**1.5*(.35+.65*ss(470,300,v-(300-u)*.25));return 0*u,A*w*np.sin(u/72+ph)
    return f
SEAT=(440,1322)
# ---------- the jointed puppet, cut from the flying pose (its own 1024 x 699 space, drawn on a larger sheet) ----------
OX,OY=330,420
HIP,KNEE,SHO,NECK,TAIL,CAPE=(415,505),(285,570),(765,395),(735,310),(365,475),(690,300)
PART=dict(tail=[(0,325),(210,332),(330,392),(402,424),(425,450),(400,500),(330,520),(290,532),(200,535),(0,575)],
    near=[(60,700),(60,610),(200,535),(300,530),(318,560),(300,594),(225,598),(130,690)],
    far=[(130,699),(150,650),(235,600),(300,596),(345,598),(345,632),(250,650),(200,699)],
    arm=[(752,372),(800,356),(835,339),(905,308),(925,288),(1024,285),(1024,380),(880,445),(760,440)],
    head=[(590,0),(985,0),(985,285),(884,290),(850,312),(822,330),(796,346),(750,350),(690,275),(600,170)],
    cape=[(90,170),(600,160),(690,250),(740,330),(690,335),(640,335),(585,392),(480,428),(380,428),(330,372),(100,330)])
def poly(P):
    m=np.zeros((699,1024),np.uint8);cv2.fillPoly(m,[np.int32(P)],255,cv2.LINE_AA);return m/255.
def whole(m):                                                   # keep one piece only, no paper scraps
    n,l,st,_=cv2.connectedComponentsWithStats((m>60).astype(np.uint8))
    return m*cv2.dilate((l==1+st[1:,4].argmax()).astype(np.uint8),np.ones((5,5))) if n>1 else m
def limb(pts):                                                  # a tapering limb through (x, y, radius) points
    m=np.zeros((699,1024),np.uint8)
    for (x,y,r),(x2,y2,r2) in zip(pts,pts[1:]):
        for k in np.linspace(0,1,40): cv2.circle(m,(int((x+(x2-x)*k)*8),int((y+(y2-y)*k)*8)),int((r+(r2-r)*k)*8),255,-1,cv2.LINE_AA,3)
    return m.astype(np.float32)
def turn(o,deg,sx=1,sy=1,after=None):
    a=np.deg2rad(deg);c,s=np.cos(a),np.sin(a);A=np.float64([[c*sx,-s*sy,0],[s*sx,c*sy,0],[0,0,1]]);A[:2,2]=np.array(o)-A[:2,:2]@np.array(o)
    return A if after is None else after@A
def rig(tail=0,hip=(0,0),knee=(0,0),arm=(0,0),head=0,cape=(0,1,1),fat=1,reach=1):
    """angles in degrees, clockwise; hip, knee and arm take (near, far); cape is (angle, length, width); fat fills the body out, reach shortens the arms"""
    s=load('flyr.png').astype(np.float32);q={k:whole(s*poly(v)) for k,v in PART.items()}
    body=s.copy()
    for k in('tail','arm','head','cape'): body*=1-poly(PART[k])
    body*=1-poly([(0,0),(318,0),(318,540),(400,578),(480,592),(500,699),(0,699)])
    body=whole(body*(1-poly([(796,270),(1024,270),(1024,352),(796,358)])))
    body=np.maximum(body,limb([(402,484-30*(fat-1),92*fat),(520,468-30*(fat-1),102*fat),(660,418,98*(1+(fat-1)*.5)),(735,335,66)]))
    out=np.zeros((1300,1600),np.float32);O=np.float64([[1,0,OX],[0,1,OY],[0,0,1]])
    def on(m,A): np.maximum(out,cv2.warpAffine(m,(O@A)[:2],(1600,1300),flags=cv2.INTER_LINEAR),out=out)
    on(q['cape'],turn(CAPE,cape[0],cape[1],cape[2]));on(q['tail'],turn(TAIL,tail));on(body,np.eye(3));on(q['head'],turn(NECK,head));on(limb([(738,318,70),(778,300,52)]),turn(NECK,head))
    th=limb([HIP+(84,),(350,540,60),KNEE+(33,)])
    for n,leg in enumerate(('near','far')):
        A=turn(HIP,hip[n]);on(th,A);S=turn(KNEE,knee[n],after=A)
        if n: S=S@np.float64([[1,0,-28],[0,1,-46],[0,0,1]])      # the far shin is drawn a little lower in the original
        on(q[leg],S);on(q['arm'],turn(SHO,arm[n],reach,1))
    on(limb([SHO+(48,),(745,380,60)]),np.eye(3))
    return out
def arch(k): return lambda u,v:(0*u,-k*(((u-OX-540)/300)**2).clip(0,2.2))      # k > 0 rounds the back
# drawing: (x, lift or None when paws are on the branch, tilt, arch, limbs). One bound: reach, land on the front paws, swing the hind legs under, push off
REACH=dict(tail=6,hip=(6,-8),knee=(0,-6),arm=(28,44),head=8,cape=(8,.8,.62))
FRONT=dict(tail=-10,hip=(-52,-34),knee=(-14,-22),arm=(84,66),head=-14,cape=(-4,.76,.62))
UNDER=dict(tail=26,hip=(-104,-88),knee=(28,22),arm=(96,76),head=-12,cape=(12,.7,.55))
PUSH=dict(tail=0,hip=(-46,-34),knee=(12,8),arm=(66,48),head=14,cape=(4,.72,.58))
RUN={9:(20,60,-4,10,REACH),10:(125,None,18,32,{**FRONT,'hip':(-14,2),'head':-20}),11:(205,None,4,60,UNDER),12:(285,None,-16,16,PUSH),
    # the second hop is an arrival, not a stride: brake in the air, land on the hind feet, let the body rise into the seat
    # feet under him, weight back, paws to the chest: nothing in the outline may point onward
    13:(335,74,-24,12,dict(tail=18,hip=(-44,-30),knee=(8,2),arm=(78,62),head=20,cape=(-4,.74,.58),fat=1.08,reach=.8)),
    14:(382,None,-40,12,dict(tail=40,hip=(-70,-60),knee=(34,30),arm=(128,112),head=34,cape=(-20,.66,.52),fat=1.2,reach=.64)),
    15:(408,None,-58,6,dict(tail=68,hip=(-84,-76),knee=(56,52),arm=(158,146),head=50,cape=(-30,.6,.5),fat=1.4,reach=.54)),
    26:(400,None,-50,0,dict(tail=22,hip=(-26,-12),knee=(-4,-4),arm=(24,40),head=26,cape=(-14,.62,.5))),
    27:(445,None,-40,0,dict(tail=10,hip=(-6,0),knee=(0,0),arm=(8,14),head=14,cape=(-6,.8,.75)))}
def mix(a,b,k):                                                 # a drawing between two others
    if a is None: return None
    if isinstance(a,dict): return {q:mix(a[q],b[q],k) for q in a}
    return tuple(mix(x,y,k) for x,y in zip(a,b)) if isinstance(a,tuple) else a+(b-a)*k
RUN[14.5]=mix(RUN[14],RUN[15],.5)
# sitting: stretch x, stretch y, tail, ears, lean back
SIT={16.2:(.88,.86,-38,-10,.13),16.4:(.9,.8,-36,-20,.16),16.6:(.91,.81,-32,-18,.14),16.8:(.92,.86,-26,-12,.1),17:(.95,.92,-20,-6,.06),17.5:(.97,.97,-10,0,.03),18:(.98,1,-3,4,0),19:(1,1.02,8,4),20:(1,1,4,0),21:(1,1,0,24),22:(1,1,0,0),23:(1,1,0,-12),24:(1.07,.86,26,0),25:(1.1,.8,30,0)}
DIP={6:.9,7:-.3,8:.2,9:-.2,10:1.4,11:2.9,12:2.2,13:.3,14:2.6,15:3.7,14.5:3.4,16.2:4.4,16.4:4.8,16.6:4.4,16.8:4,17:3.5,17.5:3,18:2.6,19:3,20:2.8,21:2.8,22:2.8,23:2.8,24:4.4,25:5,26:5.4,27:3.4}
# the farewell: he has landed just outside the frame and leans back in for a last look: x of his seat, tilt, ears
LOOK={56:(1330,4,0),57:(1225,-6,-20),58:(1150,-15,-26),59:(1128,-18,8),60:(1134,-17,0),62:(1134,-17,26),63:(1134,-17,-6),65:(1130,-19,0),66:(1210,-6,24)}
def branch_y(x,dip): return 1322+(x+70)*np.tan(np.deg2rad(dip))
def shadow(i):
    """the shadow mask for drawing i, and the leap's heading for speed lines"""
    t=i/12;br=load('grein.png');m=np.zeros((H,W),np.float32)
    dip=0
    dip=DIP.get(i,2.8 if 17<i<24 else .9*np.sin(t*np.pi)) if i<28 else 9*np.exp(-(t-2.25)*.95)*np.cos((t-2.25)*7.2+2.5)+.9*np.sin(t*np.pi)*ss(3.5,5,t)
    m=put(br,1.12,dip,(-70,1318),(985,580),flip=True)
    hero=None;lines=None
    if i in RUN:
        x,lift,tilt,k,j=RUN[i];z=dict(sc=.86,rot=tilt,anchor=(OX+540,OY+420),warp=arch(k));y=1000
        if lift is None:                                        # let the lowest paw touch the branch
            f=put(rig(**{**j,'tail':75}),at=(x,y),**z);hh=np.argwhere(f[::4,::4]>128)*4;gap=(branch_y(hh[:,1],dip)-hh[:,0]).min();y+=gap+14
        else: y=1090-lift
        hero=put(rig(**j),at=(x,y),**z)
        if i>=26: lines=(x,y,tilt,.9)
    elif 16<=i<26:
        sx,sy,tail,ear,back=(SIT.get(i,(1,1,0,0))+(0,))[:5];z=dict(sc=.86,rot=0,at=(440,branch_y(440,dip*.8)+20),anchor=(500,940),flip=True,sx=sx,sy=sy,skew=back)
        hero=np.maximum(put(load('sitter-kropp.png'),warp=ear_warp(ear),**z),put(load('sitter-hale.png'),warp=tail_warp(tail),**z))
    elif 28<=i and t<4.2:
        s=t-2.25;p=load('flyr.png')
        cx=np.interp(s,[0,.17,.42,1.0,1.3,1.5,1.67,1.85],[430,500,545,592,690,960,1420,1900]);cy=np.interp(s,[0,.17,.42,1.0,1.3,1.5,1.67,1.85],[960,800,690,640,640,650,670,700])
        rot=np.interp(s,[0,.17,.42,1.0,1.5],[-34,-24,-13,-3,4]);st=np.interp(s,[0,.2,.45,1.2,1.5,1.7],[.9,1.05,1,1,1.12,1.3])
        hero=put(p,.93,rot,(cx,cy),(512,350),sx=st,sy=1/st**.5,warp=fly_warp(-i*.95,26))
        lines=(cx,cy,rot,np.interp(s,[0,.2,.5,1,1.3,1.7],[1,1,.35,.2,.8,1]))
    elif 56<=i<67:
        x,rot,ear=LOOK.get(i,(1134,-17,0));z=dict(sc=.93,rot=rot,at=(x,1230),anchor=(500,940))
        hero=np.maximum(put(load('sitter-kropp.png'),warp=ear_warp(ear),**z),put(load('sitter-hale.png'),**z))
    elif i in(67,68):                                           # and he is off again, cape and tail last
        cx,cy=((1270,720),(1430,700))[i-67];hero=put(load('flyr.png'),.93,-8,(cx,cy),(512,350),sx=1.08,warp=fly_warp(-i*.95,26));lines=(cx,cy,-8,.5)
    if hero is not None: m=np.maximum(m,hero)
    return m/255,(None if hero is None else hero/255),lines
def speed(i,l):
    cx,cy,rot,a=l;r=np.random.default_rng(100+i//2);M=np.zeros((H,W),np.uint8);c,s=np.cos(np.deg2rad(rot)),np.sin(np.deg2rad(rot))
    for k in range(int(13*a)+3):
        v=r.uniform(-230,250);u0=-r.uniform(330,560);ln=r.uniform(140,520)*(.4+a*.8);w=r.uniform(2.2,5)
        P=[(u0,v-w),(u0,v+w),(u0-ln,v)];cv2.fillPoly(M,[np.int32([[(cx+x*c-y*s)*8,(cy+x*s+y*c)*8] for x,y in P])],255,cv2.LINE_AA,3)
    return M/255.
def drop(im,m,dx=0,dy=0,d=1):                                   # the shadow falls over battens and corner board, so it steps sideways there
    jx=REL*9-(X>CORNER)*10;mm=cv2.remap(m.astype(np.float32),np.float32(X-dx+jx),np.float32(Y-dy+REL*4),cv2.INTER_LINEAR)
    plate=cv2.remap(mm,X+7,Y-5,cv2.INTER_LINEAR);im=lay(im,RDARK*.72,soft(plate>.5)*.9*d)
    b=cv2.GaussianBlur(mm,(0,0),10);edge=(SCF<np.clip(b-.08,0,1)*1.25)&(b>.1)
    im=lay(im,DEEP,soft(edge)*.9*d);return lay(im,DEEP*.86,np.clip((mm-.35)/.3,0,1)*.93*d)
BASE=None
def frame(a):
    n,out=a;i=ORDER[n];global BASE
    if BASE is None: BASE=np.load(out+'/wall.npy')
    im=BASE.copy();m,hero,l=shadow(i)
    if l: im=lay(im,INK,speed(i,l)*.95)
    im=drop(im,m)
    r=np.random.default_rng(n%6);g=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),.8);g/=g.std()      # print grain, same strength throughout
    im=im*(1+.055*g[...,None])+2.2*g[...,None];r2=r.uniform(-1,1,2)
    im=cv2.warpAffine(np.clip(im,0,255).astype(np.uint8),np.float32([[1,0,r2[0]*.7],[0,1,r2[1]*.9]]),(W,H),borderMode=cv2.BORDER_REPLICATE)   # the paper is never quite still
    cv2.imwrite(f'{out}/{n:03d}.png',im)
    if hero is not None: cv2.imwrite(f'{out}/sil-{n:03d}.png',255-(np.clip(hero,0,1)*255).astype(np.uint8))
    return n
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);cv2.setNumThreads(1)
    if not os.path.exists(out+'/wall.npy') or '--wall' in sys.argv: np.save(out+'/wall.npy',wall().astype(np.float32))
    ids=[int(v) for v in sys.argv[2:] if v.isdigit()] or range(N)
    with ProcessPoolExecutor(min(4,os.cpu_count() or 2)) as p: list(p.map(frame,[(i,out) for i in ids]))
