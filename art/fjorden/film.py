"""Fjorden, the film: he who always saves lets himself be carried.
Run:  python3 film.py OUTDIR [drawing ...]      1080 x 1920, 12 drawings a second, NF drawings, loops."""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fjord as J,figur as G,klatre as K,lemmer as M
from fjord import *
cv2.setNumThreads(1)
IN,SWAP,OPEN,GLOW,BUB,EYES,KICK,AIR,GONE,NF=14,31,44,(64,90),98,104,113,117,125,150
lerp=lambda n,P:np.array([np.interp(n,[p[0] for p in P],[p[i] for p in P]) for i in range(1,len(P[0]))])
def smooth(n,P):
    """through the keys without stopping in them"""
    t=[p[0] for p in P];i=int(np.clip(np.searchsorted(t,n,'right')-1,0,len(P)-2));g=lambda j:np.float64(P[int(np.clip(j,0,len(P)-1))]);a,b=g(i),g(i+1);h=b[0]-a[0];u=np.clip((n-a[0])/h,0,1)
    ma=(b-g(i-1))[1:]/max(b[0]-g(i-1)[0],1)*h;mb=(g(i+2)-a)[1:]/max(g(i+2)[0]-a[0],1)*h;return (2*u**3-3*u*u+1)*a[1:]+(u**3-2*u*u+u)*ma+(3*u*u-2*u**3)*b[1:]+(u**3-u*u)*mb
X0,X1=690,560                                                    # where he goes in, where he goes out
DIVE=[(13,690,-330,-113),(14,689,-70,-113),(15,686,170,-112),(17,672,500,-108),(20,644,790,-96),(24,585,985,-68),(28,508,1055,-32),(31,452,1050,-6),(33,440,1030,8)]      # neck x, y, his heading (0 = to the left, -90 = down, 90 = up)
FLOAT=[(29,468,1055,-54),(31,440,1050,-44),(34,444,1010,-32),(38,466,930,-14),(43,498,850,1),(48,514,806,5),(54,518,790,2),(62,521,788,-1.5),(74,520,802,1.5),(86,516,794,-1),(98,519,806,1.2),(106,521,812,0),(109,522,826,-3),(112,526,838,-4),(113,528,806,-2),(114,531,738,1),(115,534,650,3),(116,537,566,3),(117,540,490,2),(118,543,410,3),(119,547,280,5),(120,552,110,6),(121,557,-90,6),(122,562,-320,6),(123,567,-570,6),(125,575,-1100,6)]
def bell(n):
    """w,h,drop, pulse"""
    w,h,d,p=smooth(n,[(29,.12,.70,.0,0),(31,.18,.80,.0,0),(34,.42,1.12,.10,0),(37,.80,1.12,.45,0),(40,1.10,.96,.95,-.2),(44,1.05,.95,1.10,.1),(48,.96,1.03,.98,.35),(54,1.01,.99,1.0,0),(110,1.0,1.0,1.0,0),(112,1.09,.95,.86,-.3),(113,1.0,1.0,1.0,.2),(114,.86,1.07,1.12,.7),(115,.79,1.11,1.18,.8),(116,.84,1.07,1.1,.4),(117,.95,1.0,1.0,0),(118,.90,1.04,1.06,.4),(119,.80,1.10,1.16,.8),(121,.76,1.13,1.2,.8),(125,.76,1.13,1.2,.8)])
    if 50<n<111: e=min(ss(50,60,n),ss(111,104,n));q=np.sin(2*np.pi*(n-54)/26);p+=e*(.22+.52*q);w+=-e*.034*q;h+=e*.042*q;d+=e*.05*np.sin(2*np.pi*(n-58)/26)
    return max(w,.1),h,d,p
def wave(n):
    """rings on the surface from where he goes in and where he comes out"""
    z=np.zeros((1,W),np.float32)
    for x0,t0,A in((X0,IN,44),(X1,AIR,40)):
        t=n-t0
        if t<0: continue
        d=np.abs(X[:1]-x0);z=z+A*np.exp(-t/9.)*np.cos(d/(26+3.4*t)-t*.72)*np.exp(-(d/(70+46*t))**2)*ss(NF,NF-10,n)
    return z
# ---------- bubbles: each is born somewhere, rises, wobbles, and is gone at the surface ----------
def birth():
    r=np.random.default_rng(11);B=[]
    def add(e,x,y,rad,life,vx=0.): B.append((e,x,y,rad,life,r.uniform(0,6.3),vx))
    for f in range(IN,SWAP+3):                                    # the column behind the dive
        x,y,a=smooth(f,DIVE);v=max(0,1-(f-IN)/20)
        for _ in range(int(9+26*v)): t=r.uniform(-.9,.5);x_,y_,_a=smooth(f+t,DIVE);add(f+r.uniform(0,1),x_+r.normal(0,38+16*v),y_-r.uniform(0,190),r.choice([3,5,8,13,20],p=[.34,.28,.2,.13,.05])*r.uniform(.8,1.2),r.uniform(9,22),r.normal(0,1.4))
    for _ in range(70): a,q=r.uniform(0,6.3),r.uniform(.1,1)**.6;add(r.uniform(SWAP-3.6,SWAP+.4),560+q*370*np.cos(a),985+q*290*np.sin(a),r.choice([10,18,28,42,60],p=[.17,.25,.27,.2,.11])*r.uniform(.85,1.15),r.uniform(3.5,9),r.normal(0,4))      # they catch up with him when he brakes
    for f in range(OPEN-6,OPEN+14): add(f,520+r.uniform(-330,330),r.uniform(640,960),r.uniform(3,7),r.uniform(8,20))
    for i in range(3): add(BUB+i*1.6,362-3*i,776-3*i,(15,8,5)[i],34,-1.3)      # one breath
    for t0,m in((KICK+.4,34),(AIR+1,40)):                          # each stroke of the cape leaves a ring of bubbles under it
        x,y,_a=smooth(t0,FLOAT)
        for _ in range(m): a=r.uniform(0,6.3);add(t0+r.uniform(0,1.6),x+20+r.uniform(150,290)*np.cos(a),y+120+60*np.sin(a),r.choice([4,8,14,22],p=[.3,.32,.26,.12])*r.uniform(.8,1.2),r.uniform(8,17),r.normal(0,2.5))
    for f in range(KICK+2,GONE-1):
        x,y,a=smooth(f,FLOAT)
        for _ in range(12): add(f+r.uniform(0,1),x+90+r.normal(0,70),max(y,HEAD)+r.uniform(380,640),r.choice([3,6,10,17])*r.uniform(.8,1.2),r.uniform(7,18),r.normal(0,1.5))
    return B
BB=birth()
def bubbles(im,n,front,surf,face=None):
    thick=0.
    f,o,h=[np.zeros((H,W),np.uint8) for _ in range(3)]
    for i,(e,x,y,rad,life,p,vx) in enumerate(BB):
        t=n-e
        if t<0 or t>life or (i%3==0)==front: continue
        if (i%3!=0)!=front: continue
        q=rad*(1-.0*t)*float(ss(life,life-2,t)*.5+.5)*float(ss(-.4,1.2,t)*.6+.4);y_=y-t*(9+rad*.42);x_=x+vx*t+(3+rad*.3)*np.sin(t*.9+p)
        if y_-q<surf[0,int(np.clip(x_,0,W-1))]+4: continue
        if face is not None and front and np.hypot(x_-face[0],y_-face[1])<88+q: continue      # his face stays clear
        c=(int(x_*8),int(y_*8));ax=(int(q*(1.05+.07*np.sin(t+p))*8),int(q*(.97-.05*np.sin(t+p))*8));cv2.ellipse(f,c,ax,0,0,360,255,-1,cv2.LINE_AA,3);cv2.ellipse(o,c,ax,0,0,360,255,max(1,int(round(1.2+q*.09))),cv2.LINE_AA,3)
        if q>4: cv2.ellipse(h,c,(int(ax[0]*.66),int(ax[1]*.66)),0,195,265,255,max(1,int(round(q*.17))),cv2.LINE_AA,3)
    f,o,h=[blur(z/255.,.5) for z in(f,o,h)];im=lay(im,hx('#9fd8d2'),f*np.maximum(soft(SCF<.46)*.75,.86*thick));im=lay(im,hx('#eafaf4'),o*.95);return lay(im,hx('#fffaf0'),h)
def cloud(im,n):
    """he brakes, and the column he dragged down with him catches up: white water round all of him. It gathers from behind, hides him whole, then lifts off upwards"""
    k=float(np.interp(n,[SWAP-8,SWAP-7,SWAP-6,SWAP-5,SWAP-4,SWAP-3,SWAP-2,SWAP-1,SWAP,SWAP+1,SWAP+2,SWAP+3,SWAP+4,SWAP+6,SWAP+8],[0,.03,.07,.13,.23,.40,.66,1,1,.80,.55,.34,.18,.05,0]))
    if k<=0: return im
    P,R=S_['cloud'];N=int(len(P)*k);t=n-SWAP;f,o,h=[np.zeros((H,W),np.uint8) for _ in range(3)]
    for (x,y,r,p,v) in np.c_[P,R][:N]:
        up=max(t,0)*(6+v*13);x=x+5*np.sin(n*.9+p)+max(t,0)*3*np.cos(p);y=y-up+4*np.cos(n*.8+p);r=r*(1-.06*max(t,0))*(1-.09*max(-t-1,0));y=y-22*max(-t-1,0);x=x+(620-x)*.05*max(-t-1,0);c=(int(x*8),int(y*8));ax=(int(r*(1.03+.05*np.sin(n+p))*8),int(r*(.98-.04*np.sin(n+p))*8))
        for z in(o,h): cv2.ellipse(z,c,ax,0,0,360,0,-1,cv2.LINE_AA,3)      # each lies in front of the one before
        cv2.ellipse(f,c,ax,0,0,360,255,-1,cv2.LINE_AA,3);cv2.ellipse(o,c,ax,0,0,360,255,max(2,int(1.5+r*.07)),cv2.LINE_AA,3);cv2.ellipse(h,c,(int(ax[0]*.66),int(ax[1]*.66)),0,195,262,255,max(2,int(r*.15)),cv2.LINE_AA,3)
    f,o,h=[blur(z/255.,.5) for z in(f,o,h)];op=float(np.interp(n,[SWAP-7,SWAP-3,SWAP-1,SWAP,SWAP+3,SWAP+6],[.35,.62,1,1,.62,.4]))
    im=lay(im,hx('#7cc4c4'),f*op);d=np.clip((Y-(P[:,1].min()-60*max(t,0)))/560,0,1);im=lay(im,hx('#cdeee6'),f*op*soft(SCR<np.clip(.85-.75*d,0,1)));im=lay(im,hx('#3f93a3'),f*op*soft(SCF<np.clip(d*.55-.2,0,.4)));im=lay(im,hx('#f2fbf5'),o);return lay(im,hx('#fffaf0'),h)
def cover():
    """where the bubbles must be: over both outlines, big ones first in the middle, small ones along the edge"""
    B0=S_['dive'];z=[]
    x,y,a=smooth(SWAP-1,DIVE);z.append(np.maximum(putfly(B0[0],B0[2],(x,y),a)[...,3],putfly(B0[1],B0[2],(x,y),a)[...,3]))
    z.append(afloat(np.zeros((H,W,3),np.float32),SWAP,0.)[1]);el=((X-550)/425)**2+((Y-1000)/345)**2+.09*np.sin(5*np.arctan2(Y-1000,X-550)+1);m=((el<1)|((np.maximum(*z)>.25)&(el<1.3))).astype(np.uint8);m=cv2.morphologyEx(np.pad(m,120),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(151,151)))[120:-120,120:-120];d=cv2.distanceTransform(m,cv2.DIST_L2,5);r=np.random.default_rng(4);left=m.copy();P=[]
    while left.sum()>30:
        ys,xs=np.nonzero(left);i=r.integers(len(ys));x,y=xs[i],ys[i];q=float(np.clip(d[y,x]*1.05+r.uniform(12,20),18,r.choice([34,46,62])));P.append((x+r.normal(0,3),y+r.normal(0,3),q,r.uniform(0,6.3),r.uniform(0,1)));cv2.circle(left,(int(x),int(y)),int(q*.80),0,-1)
    ys,xs=np.nonzero(cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((61,61),np.uint8)))
    for i in r.integers(0,len(ys),60): P.append((xs[i],ys[i],r.choice([7,11,16,23]),r.uniform(0,6.3),r.uniform(.3,1)))
    P=np.array(P);P=P[np.argsort(np.hypot(P[:,0]-600,(P[:,1]-900)*1.15)+r.normal(0,70,len(P)))];return P[:,:2],P[:,2:]      # from the trail above him and out
def splash(im,n,surf):
    """drops thrown up, and the foam where he broke the skin of the water"""
    r=np.random.default_rng(6);m=np.zeros((H,W),np.uint8);fo=m.copy()
    for x0,t0 in((X0,IN),(X1,AIR)):
        t=n-t0
        if not 0<=t<9: continue
        for _ in range(30):
            a=np.deg2rad(r.uniform(-152,-28));v=r.uniform(24,64);x=x0+np.cos(a)*(30 if t0==IN else 170)+np.cos(a)*v*t*.8;y=surf[0,int(np.clip(x0,0,W-1))]+np.sin(a)*v*t+4.6*t*t;q=r.uniform(4,12)*(1-.05*t)
            if y<surf[0,int(np.clip(x,0,W-1))]: cv2.ellipse(m,(int(x*8),int(y*8)),(int(q*8),int(q*1.25*8)),r.uniform(-30,30),0,360,255,-1,cv2.LINE_AA,3)
        for _ in range(int(60*max(0,1-t/9))): x=x0+r.normal(0,(40 if t0==IN else 130)+20*t);cv2.circle(fo,(int(x*8),int((surf[0,int(np.clip(x,0,W-1))]+r.uniform(-3,26))*8)),int(r.uniform(4,13)*8),255,-1,cv2.LINE_AA,3)
    m,fo=blur(m/255.,.6),blur(fo/255.,.6);im=lay(im,SEA[4],soft(cv2.dilate(m,np.ones((5,5))),.6));im=lay(im,hx('#f7efe2'),m);im=lay(im,SEA[1],m*soft(SCF<.35));return lay(im,hx('#f7efe2'),fo*.95)
# ---------- him ----------
def flying(lid):
    F=K.fig();F['cape']=recolour(F['cape']);r=M.rest();c,b=K.pose(F,r,lid=lid,spine=[(450,925),(372,880),(300,800),(236,690),(196,560),(150,420),(120,280),(70,130)]);return c,b,F['o']
def recolour(c):
    """the same cape as when it is open: red outside, and the one edge that turns over shows the orange lining"""
    m=np.clip(c[...,3:],1e-3,1);v=c[...,:3]/m;mx=v.max(2);s=(mx-v.min(2))/np.maximum(mx,1);l=(v.mean(2,keepdims=True)/235);cream=(ss(.52,.40,s)*ss(150,190,mx));orange=ss(.36,.46,v[...,1]/np.maximum(v[...,0],1))*ss(150,190,mx)*(1-cream)
    v=v*(1-orange[...,None])+(hx('#cf3d29')*(.55+.75*l))*orange[...,None];v=v*(1-cream[...,None])+hx('#f28a35')*(.62+.38*l)*cream[...,None];return np.dstack([np.clip(v,0,255)*m,c[...,3]]).astype(np.float32)
def putfly(l,o,at,a,sc=.60):
    M_=cv2.getRotationMatrix2D((450+o,925),-(a+90),sc);M_[:,2]+=np.array(at)-(450+o,925);return np.clip(cv2.warpAffine(blur(l,.45),M_,(W,H),flags=cv2.INTER_CUBIC),0,255)
def shade(b,B,sh=.55):
    m=np.clip(b[...,3],0,1);q=(np.maximum(np.roll(blur(m,9),(12,8),(0,1))*sh,np.clip(blur(m,34)*1.5,0,1)*.42)*np.clip(B[...,3],0,1))[...,None];l=B.copy();l[...,:3]=l[...,:3]*(1-q)+hx('#2a0f0c')*q*B[...,3:];return l
def afloat(im,n,ph):
    x,y,a=smooth(n,FLOAT);sc=.78;k=sc/.86;w,h,d,p=bell(n);e=float(min(ss(44,56,n),ss(111,104,n)));sw=lambda T,o:np.sin(2*np.pi*(n-o)/T)
    lid=float(ss(EYES+3,EYES-.5,n));F=S_['shut' if lid>.66 else 'half' if lid>.2 else 'open'];st=lerp(n,[(31,-72,-58,-10,30),(37,-70,-58,-12,30),(44,-82,-42,-26,18),(52,-78,-46,-22,22),(108,-78,-46,-22,22),(112,-67,-60,-30,30),(114,-84,-34,-6,4),(116,-80,-40,-14,12),(118,-68,-58,-30,28),(120,-84,-34,-6,4),(125,-84,-36,-10,8)]);F=G.chin(G.loose(F,left=st[0]+e*6*sw(38,57),right=st[1]+e*9*sw(34,63),wl=st[2]+e*10*sw(38,61),wr=st[3]+e*10*sw(34,68)))
    late=lerp(n,[(29,42,-20),(31,42,-18),(33,30,-16),(37,10,-8),(41,-6,2),(46,9,5),(52,5,1),(60,-2,-1),(66,0,0),(107,0,0),(111,10,-13),(112,11,-13),(113,8,-4),(114,-2,16),(115,-9,18),(116,-11,12),(117,-5,-9),(118,2,-8),(119,3,14),(120,-6,18),(122,-13,12),(125,-13,6)]);t=late[0]+e*5.5*sw(38,60);lg=late[1]
    F=G.alive(F,t,lg*.45+e*3*sw(31,52),lg*.8+e*4*sw(31,60));b=under_water(G.place(F,(x,y),sc,a),ph=2*ph,face=(x-100,y-60))
    g=np.sin(np.pi*np.clip((n-GLOW[0])/(GLOW[1]-GLOW[0]),0,1))**1.6;r=np.deg2rad(a);ox,oy=22*k,-62*k;at=(x+ox*np.cos(r)-oy*np.sin(r),y+ox*np.sin(r)+oy*np.cos(r));cw=max(w,.24)
    ed=[((-30*k*cw,52*k),(-190*k*w,40*k),(-330*k*w,96*k*d),30*k*w),((50*k*cw,14*k),(190*k*w,-46*k),(350*k*w,44*k*d),52*k*w)]
    B=under_water(G.draw_bell(G.Bell(at,w=470*k*w,h=358*k*h,drop=138*k*d,rot=-7+a*.75+float(lerp(n,[(31,72),(33,60),(36,30),(39,8),(43,-3),(47,0)])[0]),puls=p,phase=.55*np.sin(2*np.pi*(n-54)/52)*e,sway=10*e*sw(44,50)-late[0]*.8),edges=ed,glow=g),.5,ph=2*ph,face=(-999,-999))
    im=put(im,shade(b,B));im=put(im,b);msk=np.maximum(np.clip(b[...,3],0,1),np.clip(B[...,3],0,1))
    if g>.02:                                                     # one slow heartbeat of the lamp
        q=np.float32([460-480,583-470])*sc;lx,ly=x+q[0]*np.cos(r)-q[1]*np.sin(r),y+q[0]*np.sin(r)+q[1]*np.cos(r);D=np.hypot(X-lx,Y-ly);im=lay(im,hx('#ff5224'),soft(SCF<np.clip(g*(1.15*np.exp(-(D/125)**1.5))-.12,0,.5))*(D>30)*msk*.6);im=lay(im,hx('#ff8a4a'),soft(SCR<np.clip(g*.24*np.exp(-(D/430)**2)-.03,0,.4))*(1-msk));dx,dy=(X-lx)*np.cos(r)+(Y-ly)*np.sin(r),-(X-lx)*np.sin(r)+(Y-ly)*np.cos(r);lamp=np.exp(-((dx/14)**2+(dy/19)**2)**2);im=lay(im,hx('#ff4a2a'),lamp*g*.55);im=lay(im,hx('#fff1d8'),np.exp(-((dx/5)**2+((dy+3)/8)**2))*g*.85)
    return im,msk
def fly(im,n,P,which,ph):
    x,y,a=smooth(n,P);c,b,o=S_[which];c=under_water(putfly(c,o,(x,y),a),.5,ph=2*ph,face=(-999,-999));b=under_water(putfly(b,o,(x,y),a),ph=2*ph,face=(-999,-999))
    ln=lambda l:np.dstack([(l[...,:3]+LINE*np.clip(soft(cv2.dilate(l[...,3],np.ones((3,3))),.6)-l[...,3],0,1)[...,None]),np.maximum(l[...,3],soft(cv2.dilate(l[...,3],np.ones((3,3))),.6))]);c,b=ln(c),ln(b);return put(put(im,shade(b,c)),b),np.maximum(c[...,3],b[...,3])
def frame(job):
    n,out=job;ph=2*np.pi*n/NF;wv=wave(n);surf=J.HEAD-70+16*np.sin(X[:1]/150+ph)+9*np.sin(X[:1]/61-2*ph+1)+5*np.sin(X[:1]/27+3*ph)+wv
    im=water(n,NF,wv);j=lambda im,x,y,w,T,o,rot,dim,seed,ax=14,ay=22:moonjelly(im,x+ax*np.sin(ph+o),y+ay*np.sin(ph*2+o*1.7)-6*np.cos(ph*T),w,.5+.5*np.sin(ph*T+o),rot+.05*np.sin(ph*2+o),dim,seed=seed)
    im=j(im,112,392,46,7,.3,-.12,.6,2);im=j(im,952,392,40,8,2.,.2,.5,5);im=bottom(im,ph);im=specks(im,3,150,1,2.6,.5,ph)
    im=j(im,142,1345,98,5,1.,.20,.95,1);im=j(im,455,1650,62,6,3.,-.30,.75,3);im=bubbles(im,n,False,surf);msk=np.zeros((H,W),np.float32)
    if IN<=n<SWAP: im2,msk=fly(im,n,DIVE,'dive',ph)
    elif SWAP<=n<GONE: im2,msk=afloat(im,n,ph)
    else: im2=im
    if IN<=n<SWAP or KICK<=n<GONE:                                      # above the water he is in the evening air, and the surface cuts him
        u=soft(Y>surf-1,.8)[...,None];im2=im2*u+im2*(1-u);rw=(msk*soft(np.abs(Y-surf)<9,.8)).max(0)>.3;co=np.zeros((H,W),np.float32)
        if rw.any(): xs=np.nonzero(rw)[0];e_=ss(xs[0]-70,xs[0]+6,X)*ss(xs[-1]+70,xs[-1]-6,X);r_=noise(H,W,(34,60),31+n%3,2)*15+noise(H,W,(12,22),35+n%3,2)*7;co=soft((Y>surf-(7+r_)*e_)&(Y<surf+3+(12-r_*1.2)*e_)&(e_>.12),.7)
        im2=lay(im2,SEA[1],np.clip(np.roll(co,7,0)-co,0,1)*.9);im2=lay(im2,hx('#f7efe2'),co);im2=lay(im2,SEA[1],co*soft(SCF<.20)*soft(Y>surf+3))
    face=None
    if 36<=n<GONE: x,y,a=smooth(n,FLOAT);r=np.deg2rad(a);face=(x-86*np.cos(r)+52*np.sin(r),y-86*np.sin(r)-52*np.cos(r))
    im=im2;im=bubbles(im,n,True,surf,face);im=cloud(im,n);im=splash(im,n,surf);im=im*msk[...,None]+specks(im,9,26,1.6,3.6,.8,ph)*(1-msk[...,None])
    Image.fromarray(np.clip(finish(im,n),0,255).astype(np.uint8)).save(f'{out}/{n:03d}.png',compress_level=1)
def start():
    o=G.figure();s=G.closed(o);return dict(shut=s,half=G.awake(o,.55),open=G.awake(o),dive=flying(0.))
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);ids=[int(v) for v in sys.argv[2:]] or range(NF);S_=start();S_['cloud']=cover()
    with ProcessPoolExecutor(min(4,os.cpu_count() or 2)) as p: list(p.map(frame,[(i,out) for i in ids]))
