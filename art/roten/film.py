"""Roten, the film: he climbs down to the light, touches the hazelnut (his cape turns to Sunntella's colours), covers it with earth, and the light runs up through the root.
Run:  python3 film.py OUTDIR [drawing ...]      1080 x 1920, 12 drawings a second, NF drawings, loops. About 8 s a drawing, four at a time."""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
import roten as R,klatre as K
from roten import W,H,X,Y,lay,soft,blur,ss,hx,SCF,SCR,INK,DEEP,EARTH,BRN,ODK,ORA,ORL,NUT,noise
WAKE,RUN1,STOP,RUN2,LOOK,CREEP,REACH,TOUCH,PUSH,REST,UP,DARK,NF=0,8,24,29,47,60,68,76,94,136,141,165,179
STRIDE=150.
# ---------- how far down the root he is: 0 is the approved pose ----------
KEY=[(RUN1,-1600),(STOP-2,-690),(STOP,-668),(RUN2,-664),(LOOK-3,-14),(LOOK,0),(CREEP,0),(CREEP+3,70),(CREEP+4,76),(REACH-1,150),(REACH+1,158),(NF,158)]
def travel(n):
    for (a,p),(b,q) in zip(KEY,KEY[1:]):
        if n<=b:
            t=np.clip((n-a)/(b-a),0,1);t=t if (a in(RUN1,)) else t*t*(3-2*t) if b!=STOP and b!=LOOK else 1-(1-t)**2;return p+(q-p)*t
    return KEY[-1][1]
def surge(n): d=travel(n);return d+(14*np.sin(2*np.pi*d/STRIDE*2) if RUN1<=n<LOOK-4 else 0)
def rootx(y): c=R.GEO['mid'][-1];i=int(np.argmin(np.abs(c['c'][:,1]-y)));return c['c'][i,0],c['rad'][i]
SHIFT=None
def shifts():
    """he keeps his hips close enough to the root for the hind feet to reach it"""
    global SHIFT
    SHIFT=np.zeros(NF);o=np.zeros(NF)
    for n in range(RUN1,LOOK):
        f=feet(n);b=min(np.arange(-20,71,3),key=lambda e:sum((np.hypot(*(seat(n,e).back(f[k])-np.array(K.J[k][0])))/np.hypot(*(np.array(K.J[k][1])-np.array(K.J[k][0])))-1.04)**2 for k in K.J)+(e/160)**2);o[n]=b
    o[:RUN1]=o[RUN1];g=np.exp(-(np.arange(-6,7)/2.2)**2);SHIFT=np.convolve(np.pad(o,6,mode='edge'),g/g.sum(),'valid')*np.array([1-ss(-150,-5,travel(n)) for n in range(NF)])
def seat(n,e=None):
    """he follows the root: sideways with it, and turning a little with it"""
    d=surge(n);f=lambda y:np.mean([rootx(np.clip(y+e,0,1590))[0] for e in(-160,-80,0,80,160)]);x=f(1130+d)-f(1130);a=np.degrees(np.arctan2(f(1330+d)-f(930+d),400)-np.arctan2(f(1330)-f(930),400))
    k=ss(0,158,d);return K.Seat((K.AT[0]+x*.8+(SHIFT[n] if e is None else e)-38*k-14*lean(n),K.AT[1]+d+46*lean(n)),K.TH+np.clip(a,-14,14)*.7*(1-k)-10*k-5.*lean(n))
REST0={k:K.Seat().out(v[1]) for k,v in K.J.items()}
PH=dict(near=.25,far=.25,arm=.75,leg=.75)                        # the two pairs that move together
def feet(n):
    """each paw stands still on the bark while he passes over it, then lets go, and reaches ahead"""
    d=travel(n);o={}
    for k,p in REST0.items():
        c=(d/STRIDE+PH[k])%1;mv=RUN1<=n<LOOK-1 or CREEP<=n<REACH+1
        if c<.5: r,up=(.25-c)*STRIDE,0
        else: t=(c-.5)*2;r,up=(-.25+.5*t*t*(3-2*t))*STRIDE,np.sin(np.pi*t)*26
        if d>=0:                                                 # the last short steps: down from the approved pose
            q=np.clip(d/158,0,1);t={'near':ss(0,.72,q),'far':ss(CREEP-.5,CREEP+4.5,n),'arm':ss(.28,1,q),'leg':ss(CREEP+3,CREEP+8,n)}[k];r=(t-q)*158;up=26*np.sin(np.pi*t)
        elif d>-STRIDE*.25: r*=np.clip(-d/(STRIDE*.25),0,1);up*=np.clip(-d/(STRIDE*.25),0,1)
        y=p[1]+d+r+(t*18 if d>=0 and k in('leg','far') else 0);x0,r0=rootx(np.clip(p[1],0,1600));x1,r1=rootx(np.clip(y,0,1600));o[k]=np.array([x1+(p[0]-x0)*r1/r0-up+({'leg':34,'far':10}.get(k,0)*t if d>=0 else 0),y])      # the hind feet land where the legs reach, so the ankles keep their shape
    return o
# ---------- the far paw at the nut ----------
TIP=(NUT[0]+50,NUT[1]-50)
# three pushes: (first drawing, contact, end of the push, the paw at contact, the paw at the end); then two pats
SWEEP=[(PUSH,PUSH+5,PUSH+11,(152,60),(86,24)),(PUSH+12,PUSH+17,PUSH+23,(158,54),(62,-32)),(PUSH+24,PUSH+28,PUSH+34,(140,30),(26,-60))]
PATS=[PUSH+38,PUSH+42];LAST=[(-6,-60),(48,-62)]
def ease(t): t=np.clip(t,0,1);return t*t*(3-2*t)
def hand(n,rest):
    """the far paw: to the nut, waits, touches; then down behind the loose earth, and leans into it"""
    N=np.array(NUT,float);P=[(REACH,rest),(REACH+4,N+(104,-88)),(REACH+6,N+(106,-90)),(TOUCH,TIP),(PUSH,TIP)]
    if n<=PUSH:
        for (a,p),(b,q) in zip(P,P[1:]):
            if n<=b: t=ease((n-a)/(b-a));return np.array(p)*(1-t)+np.array(q)*t
    p=np.array(TIP,float)
    for a,c,e,q0,q1 in SWEEP:
        q0,q1=N+q0,N+q1
        if n<=c: t=ease((n-a)/(c-a));return p*(1-t)+q0*t+np.array([26,-46])*np.sin(np.pi*t)      # lifts, and goes round behind the earth
        if n<=e: t=((n-c)/(e-c));t=t*(2-t)*.55+t*.45;return q0*(1-t)+q1*t+np.array([0,9])*np.sin(np.pi*t)      # and pushes: quick first, slower as it gets heavy
        p=q1
    t=ease((n-SWEEP[-1][2])/3);p=p*(1-t)+(N+LAST[0])*t;t=ease((n-PATS[0]-1)/2.5);p=p*(1-t)+(N+LAST[1])*t      # one pat on the far side, one on the near
    for k in PATS: p=p+np.array([5,-34])*max(0,1-abs(n-(k-1.5))/1.5)
    return p
def lean(n):
    """how much of his body is in it: he sinks into each push, and lifts a little when the light passes"""
    v=0.
    for a,c,e,_,_ in SWEEP: v=max(v,float(ss(a+1,c+2,n)*(1-ss(e,e+4,n))))
    for k in PATS: v=max(v,.35*max(0.,1-abs(n-k)/2))
    return max(v,.4*float(ss(PUSH+30,PUSH+35,n)*(1-ss(UP+2,UP+9,n))))-.45*float(ss(UP+4,UP+13,n))
def stage(n,i): a,c,e=SWEEP[i][:3];return float(ease((n-c-1)/(e+4-c-1)))
def cover(n): return .16*stage(n,0)+.42*stage(n,1)+.42*stage(n,2)
def ground(n):
    """how high the earth lies in each column, and where the wave in front of the paw is"""
    x=np.arange(W)-NUT[0];b=lambda m,w,h,p:h*np.exp(-np.abs((x-m)/w)**p);S=[b(118,62,9,2.),np.maximum(b(74,62,92,2.),b(70,110,12,2.4)),np.maximum(b(44,96,146,2.3),b(74,66,80,2.)),b(12,128,168,2.4)];y=S[0]*float(ss(PUSH+3,PUSH+6,n))
    for i in range(3): q=stage(n,i);lag=np.clip(q*1.5-.5*np.clip((SWEEP[i][4][0]+30-x)/170,0,1),0,1);y=y+(S[i+1]-y)*lag      # it slides on over the nut after the paw
    for i,(a,c,e,_,_) in enumerate(SWEEP):
        if c-1<=n<=e+3:
            p=hand(min(n,e),None)-NUT;need=max(8.,92-(p[1]-2)-float(y[int(np.clip(NUT[0]+p[0]-34,0,W-1))]));k=float(ss(c-2,c+1,n)*(1-ss(e,e+4,n)));u=x-(p[0]-34);y=y+k*min(need,46.)*np.where(u>0,np.exp(-(u/26.)**2),np.exp(-(u/44.)**2))
    for k,l in zip(PATS,LAST): hit=max(0.,1-abs(n-k-.4)/1.6);y=y-hit*9*np.exp(-((x-l[0])/46)**2)+hit*3*np.exp(-((np.abs(x-l[0])-84)/26)**2)
    return y
r0=np.random.default_rng(5);CLOD=[(r0.uniform(-150,176),r0.uniform(4,84),r0.uniform(3,8.5),r0.uniform(0,90)) for _ in range(54)]
def loose(n):
    """clods on their way: thrown ahead of the paw, rolling down the far side, and crumbs that fall when it lifts"""
    o=[];r=np.random.default_rng(12)
    for i,(a,c,e,_,_) in enumerate(SWEEP):
        for _ in range(6):
            t0=r.uniform(c,e);v=np.array([-r.uniform(2,7),-r.uniform(0,5)]);z=r.uniform(3,7.5);sp=r.uniform(-30,30);k=n-t0
            if 0<=k<12:
                p=hand(t0,None)-NUT+(-46,-14);q=p+v*k+np.array([0,2.6*k*k]);g=ground(n);fl=92-g[int(np.clip(NUT[0]+q[0],0,W-1))]
                if q[1]>fl-3: q[0]-=2.*max(0,k-5);q[1]=92-g[int(np.clip(NUT[0]+q[0],0,W-1))]+4
                o.append((q[0],q[1],z*(1-float(ss(7,12,k))),sp*k))
        for _ in range(5):
            t0=e+r.uniform(.6,4.);d=r.uniform(-20,16);z=r.uniform(2.2,4.4);k=n-t0
            if 0<=k<9:
                p=hand(t0,None)-NUT+(d,16);g=ground(n);q=[p[0],min(p[1]+2.8*k*k,90-g[int(np.clip(NUT[0]+p[0],0,W-1))])];o.append((q[0],q[1],z*(1-float(ss(6,9,k))),0))
    return o
def earth(im,n,L,I,g,front=None):
    """the earth itself. front: only the lip that closes over his fingers (middle and half width)"""
    if n<PUSH+3: return im
    x=X-NUT[0];w=noise(H,W,26,31,3);lift=blur(ground(n)[None].repeat(3,0).astype(np.float32),2.5)[1];top=NUT[1]+92-lift[None]+w*3.5*np.clip(lift[None]/30,0,1)
    if front: top=top+front[2]
    edge=np.clip(lift[None]/7,0,1);m=soft((Y>top)&(Y<NUT[1]+134+10*np.cos(x/40)+w*3)&(np.abs(x-12)<205),.8)*ss(212,150,np.abs(x-12))*edge
    if front: m=m*ss(front[1],front[1]*.55,np.abs(X-front[0]))*ss(120,80,Y-top)
    gy,gx=np.gradient(blur(top,5));q=np.sqrt(gx**2+1.8);t=np.clip(R.shine(L,170,-gx/q,-1/q,np.sqrt(.8)/q,I)+.16*g*np.exp(-(np.hypot(x,Y-NUT[1])/70)**2),0,1.05)*(1+.25*w)*np.clip(1.15-(Y-top)/210,.3,1)*(.22+.78*ss(128,40,Y-NUT[1]))
    c=np.zeros_like(im)+EARTH;c=lay(c,DEEP,soft(SCR<np.clip((Y-top)/150,0,.75)));c=R.tone(c,np.clip(t,0,1));c=lay(c,INK,soft(np.abs(w-.8)<.09,.6)*.75);c=lay(c,INK,soft((Y-top)<3.5,.7)*(.35 if front else 1.));im=lay(im,c,m)
    def clods(im,C,clip):
        z=np.zeros((H,W),np.uint8)
        for a,b,s_,an in C:
            if s_>.8: cv2.ellipse(z,(int((NUT[0]+a)*8),int((NUT[1]+b)*8)),(int(s_*8),int(s_*.72*8)),an,0,360,255,-1,cv2.LINE_AA,3)
        z=z/255.*clip;im=lay(im,INK,np.clip(soft(cv2.dilate(z.astype(np.float32),np.ones((5,5))))*clip,0,1));im=lay(im,EARTH,z);up=np.clip(z-np.roll(z,(5,0),(0,1)),0,1);im=lay(im,ORA,z*soft(SCF<np.clip(t*.8,0,.7)));return lay(im,ORL,up*np.clip(t*1.1,0,1))
    clods_=lambda im,C,t:clods(im,C,np.ones_like(m))
    if not front:                                                # and the hollow he takes it from, deeper with every push
        h=sum(a*float(ss(s[1],s[1]+4,n)) for a,s in zip((.55,.25,.2),SWEEP));ex,ey=x-156-w*7,Y-(NUT[1]+90)-w*4+.06*(x-156)
        if h>0:
            rx,ry=60*h+1,20*h+1;e=np.hypot(ex/rx,ey/ry);hm=soft(e<1,1.2);sh=np.clip(.62-.62*ey/ry,0,1)*np.clip(1.5-1.2*e,0,1);cc=lay(np.zeros_like(im)+EARTH,DEEP,soft(SCR<np.clip(sh*1.1,0,.9)));cc=lay(R.tone(cc,np.clip(t*.55+.5*ss(0,1,ey/ry)*I*.5,0,.7)),INK,soft(SCR<np.clip(sh*.55-.12,0,.42)))
            im=lay(im,cc,hm);rim=np.clip(1-np.abs(e-1)*ry/2.4,0,1);im=lay(im,INK,rim*(ey<ry*.1)*(np.abs(w+.2)<1.1)*.85);im=lay(im,ORA,np.clip(1-np.abs(e-1.06)*ry/3.2,0,1)*(ey>ry*.25)*soft(SCF<.55)*min(1,I))
            im=clods_(im,[(156+rx*np.cos(a_)*1.04,90+ry*np.sin(a_)*1.1,z_*min(1,h*1.3),0) for a_,z_ in ((.1,5),(.42,3.4),(.75,5.6),(1.2,3),(1.75,4.4),(-.35,3.6))],t)
    yb=lambda a:92-lift[int(np.clip(NUT[0]+a,0,W-1))];im=clods(im,[(a,yb(a)+d,s_*float(ss(d-2,d+30,lift[int(NUT[0]+a)])),an) for a,d,s_,an in CLOD],np.clip(m*1.2,0,1));return im if front else clods(im,loose(n),np.ones_like(m))      # the same clods lie on the lip too, so none goes missing
# ---------- cloth and tail come after ----------
FLY=[(450,925),(360,905),(270,860),(190,780),(125,670),(75,540),(40,400),(20,260)]      # the cape when he runs down: it streams up behind him
LOW=[(450,925),(350,940),(262,985),(176,1062),(98,1168),(30,1284),(-52,1392),(-158,1476)]      # down by the nut: it hangs behind it, its tip out to the side
def springs():
    """speed, softened and late, for the cape and the tail"""
    v=[(surge(n+1)-surge(n))*(.35 if n>=LOOK else 1) for n in range(NF)];o=[];a=b=0.;da=db=0.
    for x in v: da=.62*da+.30*(min(x,60)/57-a);a+=da;db=.66*db+.34*(min(x,60)/57-b);b+=db;o.append((a,b))
    return o
SP=None
def line(n):
    a=float(np.clip(SP[n][0],-.22,1.08))+.34*float(np.exp(-((n-TOUCH-7)/(3. if n<TOUCH+7 else 4.5))**2));A=np.float32(K.SPINE);k=float(ss(CREEP,REACH+2,n));A=A*(1-k)+np.float32(LOW)*k;t=np.linspace(0,1,8)
    ang=np.zeros(8);F=np.float32(FLY);dl=lambda P:np.diff(P,axis=0);u,v=dl(A),dl(F);la,lv=np.hypot(*u.T),np.hypot(*v.T);ta,tv=np.unwrap(np.arctan2(u[:,1],u[:,0])),np.unwrap(np.arctan2(v[:,1],v[:,0]));tv+=2*np.pi*np.round((ta-tv)/(2*np.pi))
    th=ta+(tv-ta)*a*np.clip(.35+t[1:]*.8,0,1)+.05*t[1:]*np.sin(2*np.pi*(n/20.-t[1:]*.8))+.13*a*np.sin(2*np.pi*(n/5.-t[1:]*1.1))*t[1:];ln=la;return np.r_[A[:1],A[0]+np.cumsum(np.c_[np.cos(th),np.sin(th)]*ln[:,None],0)].tolist()
def lid(n):
    for c in(STOP+3,LOOK+6,TOUCH+9,UP-3): 
        if abs(n-c)<=1: return 1. if n==c else .55
    return 0.
def state(n):
    """where the lamp is, how strong, the nut's own glow, how far the light has run"""
    br=.5+.5*np.sin(2*np.pi*n/24-1.2)
    if n<UP:
        g=float(ss(-3,13,n))*(.88+.12*br);t=np.exp(-((n-TOUCH-2)/4.)**2)*.35 if n>=TOUCH-1 else 0;k=cover(n);lk=(NUT[0]+10*k,NUT[1]-64*k);return lk,(g+t)*(1-.40*k),(g+t)*(1-.3*k),None
    if n<DARK:
        k=(n-UP)/(DARK-1-UP);s=R.WS[-1]*1.10*(.02+.98*k**1.45);q=R.at(min(s,R.WS[-1]));j=float(ss(-1,5,n-UP));q=np.array([NUT[0]+10,NUT[1]-64])*(1-j)+q*j;i0=state(UP-1)[1];return q,i0+(1.2-i0)*float(ss(0,.3,k)),.66*float(1-ss(0,.45,k)),s
    return (R.WAY[-1][0],-200),float(1-ss(DARK-1,DARK+4,n))*.6,0.,None
def hero(im,L,I):
    n=R.NOW;g=state(n)[2]
    if n<RUN1 or n>=DARK+5: return im
    s=seat(n);to=feet(n)
    if n>=REACH: to['arm']=hand(n,to['arm'])
    kw=dict(to={k:s.back(v) for k,v in to.items()},tail=float(np.clip(-SP[n][1]*13,-16,10)+3*np.sin(2*np.pi*n/36)+9*lean(n-2)),head=float(-5*ss(CREEP,REACH+2,n)+3*ss(PUSH,PUSH+6,n)-9*lean(n)-4*(ss(UP+4,UP+10,n))+(4*np.sin(np.pi*np.clip((n-STOP)/6,0,1)))),lid=lid(n),spine=line(n),flat=1-.62*float(max(np.clip(SP[n][0],0,1),ss(CREEP,REACH,n))),dim=.85+.2*float(ss(TOUCH,TOUCH+10,n)),turn=None if n<TOUCH else float(np.interp(n,[TOUCH+1,TOUCH+17],[0,1050])))
    was=im
    def between(im):
        if n<CREEP: return im
        ch=(np.abs(im-was).max(2)>.5).astype(np.float32);im=lay(im,R.nut(im,g,L,I),ch) if ch.any() else im;return earth(im,n,L,I,g)
    im=K.climber(im,L,I,seat=s,between=between,**kw)
    for a,c,e,_,_ in SWEEP:                                      # while he pushes, the earth closes over his fingers
        if c-1<=n<=e+1: p=hand(n,None);im=earth(im,n,L,I,g,(p[0]-22,74,15))
    return im
def frame(job):
    n,out=job;R.NOW=n;R.frame((n,out));k=float(ss(DARK,DARK+4,n)*(1-ss(NF-8,NF-.5,n)))
    if k>0:                                                      # one breath of night between two rounds
        p=f'{out}/{n:03d}.png';im=cv2.imread(p).astype(np.float32);cv2.imwrite(p,np.clip(im*(1-.97*k)+np.float32([26,14,9])*.97*k,0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
def start():
    global SP
    R.GEO=R.build();R.FIG=K.fig();R.HERO=hero;R.state=state;SP=springs();shifts()
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);ids=[int(v) for v in sys.argv[2:]] or range(NF);start()
    with ProcessPoolExecutor(min(4,os.cpu_count() or 2)) as p: list(p.map(frame,[(i,out) for i in ids]))
