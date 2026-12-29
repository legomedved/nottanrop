"""Skyggen: Helt Nøtta as a shadow on a red boathouse. Paper theatre, 12 drawings a second, 6 seconds, 1080 x 1920.
Run:  python3 skyggen.py OUTDIR [drawing ...]      (needs numpy, opencv-python, pillow)"""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kilder','')
W,H,N=1080,1920,72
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
def load(f): return cv2.imread(K+f,0 if f!='kappe.webp' else -1)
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
def cape_warp(ph,A):
    def f(u,v): w=np.clip(u/880,0,1.1)**1.2;return A*.35*w*np.cos(u/130+ph),A*w*np.sin(u/118+ph)
    return f
SEAT=(440,1322)
# he comes in along the branch in two hops (the branch is too thin to hide him): x, lift, stretch x, stretch y, tilt, tail, ears
IN={8:(-600,0,1,1,0,0,0),9:(-60,70,1.12,.84,-5,-24,34),10:(80,46,1.1,.84,7,-18,22),11:(150,0,1.09,.84,3,14,-16),12:(158,0,1.05,.92,0,18,-8),
    13:(255,58,1.12,.86,-8,-24,30),14:(370,54,1.12,.83,6,-22,26),15:(436,0,1.1,.82,3,10,-18),16:(440,0,1.03,.93,0,22,-8),17:(440,0,.98,1.03,0,14,4),18:(440,0,1,1,0,4,0),
    20:(440,0,1,1,0,-3,24),21:(440,0,1,1,0,-3,0),22:(440,0,1,1,0,0,-12),24:(440,0,1.07,.86,0,26,0),25:(440,0,1.1,.8,0,30,0),26:(440,0,.9,1.17,0,-30,0)}
DIP={6:.9,7:-.3,8:.2,9:-.4,10:.1,11:2.6,12:1.9,13:.3,14:.2,15:4.6,16:3.6,17:2.2,18:2.8,19:3,20:2.8,21:2.8,22:2.8,23:2.8,24:4.4,25:5,26:3.6}
def shadow(i):
    """the shadow mask for drawing i, and the leap's heading for speed lines"""
    t=i/12;br=load('grein.png');m=np.zeros((H,W),np.float32)
    dip=0
    if t<2.25: dip=DIP.get(i,.9*np.sin(t*2.6)+(2.1 if i>8 else 0))
    if t>=2.25: s=t-2.25;dip=9*np.exp(-s*.95)*np.cos(s*7.2+2.5)+.9*np.sin(t*2.6)*ss(3.5,5,t)
    m=put(br,1.12,dip,(-70,1318),(985,580),flip=True)
    hero=None;lines=None
    if 8<=i<27:
        x,lift,sx,sy,rot,tail,ear=IN.get(i,(440,0,1,1,0,0,0));skew={9:-.34,10:-.26,13:-.36,14:-.28,26:-.34}.get(i,0)   # he leans into each bound
        y=SEAT[1]+(x+70)*np.tan(np.deg2rad(dip))*.8+20-lift
        z=dict(sc=.86,rot=rot,at=(x,y),anchor=(500,940),flip=True,sx=sx,sy=sy,skew=skew)
        hero=np.maximum(put(load('sitter-kropp.png'),warp=ear_warp(ear),**z),put(load('sitter-hale.png'),warp=tail_warp(tail),**z))
    elif 2.25<=t<4.2:
        s=t-2.25;p=load('flyr.png')
        cx=np.interp(s,[0,.17,.42,1.0,1.3,1.5,1.67,1.85],[430,500,545,592,690,960,1420,1900]);cy=np.interp(s,[0,.17,.42,1.0,1.3,1.5,1.67,1.85],[960,800,690,640,640,650,670,700])
        rot=np.interp(s,[0,.17,.42,1.0,1.5],[-34,-24,-13,-3,4]);st=np.interp(s,[0,.2,.45,1.2,1.5,1.7],[.9,1.05,1,1,1.12,1.3])
        hero=put(p,.93,rot,(cx,cy),(512,350),sx=st,sy=1/st**.5,warp=fly_warp(-i*.95,26))
        lines=(cx,cy,rot,np.interp(s,[0,.2,.5,1,1.3,1.7],[1,1,.35,.2,.8,1]))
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
def cape(i,im):
    t=i/12
    if not 4.75<=t<5.75: return im
    k={57:1060,58:640,59:500,60:470,61:492,62:470,63:505,64:480,65:560,66:760,67:960,68:1090}.get(i,2000)
    src=load('kappe.webp');z=dict(sc=1.45,rot=-7+3*np.sin(i*.9),at=(k,640+8*np.sin(i)),anchor=(850,300),flip=True,warp=cape_warp(i*.85,30))
    al=put(src[...,3],**z)/255;im=drop(im,al,70,64,.92);rgb=np.dstack([put(src[...,j],**z) for j in range(3)])
    rgb=(rgb/255)**1.02*255;return lay(im,rgb,np.clip((al-.2)/.6,0,1))
BASE=None
def frame(a):
    i,out=a;global BASE
    if BASE is None: BASE=np.load(out+'/wall.npy')
    im=BASE.copy();m,hero,l=shadow(i)
    if l: im=lay(im,INK,speed(i,l)*.95)
    im=cape(i,drop(im,m))
    r=np.random.default_rng(i%6);g=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),.8);g/=g.std()      # print grain, same strength throughout
    im=im*(1+.055*g[...,None])+2.2*g[...,None];r2=r.uniform(-1,1,2)
    im=cv2.warpAffine(np.clip(im,0,255).astype(np.uint8),np.float32([[1,0,r2[0]*.7],[0,1,r2[1]*.9]]),(W,H),borderMode=cv2.BORDER_REPLICATE)   # the paper is never quite still
    cv2.imwrite(f'{out}/{i:03d}.png',im)
    if hero is not None: cv2.imwrite(f'{out}/sil-{i:03d}.png',255-(np.clip(hero,0,1)*255).astype(np.uint8))
    return i
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);cv2.setNumThreads(1)
    if not os.path.exists(out+'/wall.npy') or '--wall' in sys.argv: np.save(out+'/wall.npy',wall().astype(np.float32))
    ids=[int(v) for v in sys.argv[2:] if v.isdigit()] or range(N)
    with ProcessPoolExecutor(min(4,os.cpu_count() or 2)) as p: list(p.map(frame,[(i,out) for i in ids]))
