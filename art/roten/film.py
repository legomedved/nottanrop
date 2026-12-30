"""Roten, the film: he climbs down to the light, touches the hazelnut (his cape turns to Sunntella's colours), covers it with earth, and the light runs up through the root.
Run:  python3 film.py OUTDIR [drawing ...]      1080 x 1920, 12 drawings a second, NF drawings, loops. About 8 s a drawing, four at a time."""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
import roten as R,klatre as K
from roten import W,H,X,Y,lay,soft,blur,ss,hx,SCF,SCR,INK,DEEP,EARTH,BRN,ODK,ORA,ORL,NUT,noise
WAKE,RUN1,STOP,RUN2,LOOK,CREEP,REACH,TOUCH,PUSH,REST,UP,DARK,NF=0,8,24,29,47,60,68,76,94,120,126,150,164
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
    k=ss(0,158,d);return K.Seat((K.AT[0]+x*.8+(SHIFT[n] if e is None else e)-38*k,K.AT[1]+d),K.TH+np.clip(a,-14,14)*.7*(1-k)-10*k)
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
            q=np.clip(d/158,0,1);t={'near':ss(0,.72,q),'far':ss(0,.5,q),'arm':ss(.28,1,q),'leg':ss(.44,1,q)}[k];r=(t-q)*158;up=26*np.sin(np.pi*t)
        elif d>-STRIDE*.25: r*=np.clip(-d/(STRIDE*.25),0,1);up*=np.clip(-d/(STRIDE*.25),0,1)
        y=p[1]+d+r+(t*18 if d>=0 and k in('leg','far') else 0);x0,r0=rootx(np.clip(p[1],0,1600));x1,r1=rootx(np.clip(y,0,1600));o[k]=np.array([x1+(p[0]-x0)*r1/r0-up+({'leg':34,'far':10}.get(k,0)*t if d>=0 else 0),y])      # the hind feet land where the legs reach, so the ankles keep their shape
    return o
# ---------- the far paw at the nut ----------
TIP=(NUT[0]+50,NUT[1]-50)
def hand(n,rest):
    P=[(REACH,rest),(REACH+4,(NUT[0]+104,NUT[1]-88)),(REACH+6,(NUT[0]+106,NUT[1]-90)),(TOUCH,TIP),(PUSH,TIP),(PUSH+3,(NUT[0]+140,NUT[1]-40)),(PUSH+5,(NUT[0]+148,NUT[1]+26)),(PUSH+10,(NUT[0]+58,NUT[1]-8)),(PUSH+13,(NUT[0]+142,NUT[1]-22)),(PUSH+15,(NUT[0]+144,NUT[1]+10)),(PUSH+20,(NUT[0]+44,NUT[1]-54)),(PUSH+22,(NUT[0]+46,NUT[1]-76)),(PUSH+24,(NUT[0]+44,NUT[1]-56)),(NF,(NUT[0]+44,NUT[1]-56))]
    for (a,p),(b,q) in zip(P,P[1:]):
        if n<=b: t=np.clip((n-a)/(b-a),0,1);t=t*t*(3-2*t);return np.array(p)*(1-t)+np.array(q)*t
def cover(n): return .62*float(ss(PUSH+5,PUSH+10,n))+.38*float(ss(PUSH+15,PUSH+20,n))
def earth(im,k,L,I,g):
    """the earth he pushes over it: comes from the right, ends as a low heap"""
    if k<=0: return im
    x=X-NUT[0];w=noise(H,W,26,31,3);lead=150-330*ss(0,.62,k);top=NUT[1]+92-(168*np.exp(-np.abs((x-12)/128)**2.4)*(.42*ss(0,.55,k)+.58*ss(.45,1,k))+20*np.exp(-((x-lead)/46)**2)*ss(0,.1,k)*(1-ss(.5,.62,k)))*ss(lead-30,lead+30,x)+w*3.5
    m=soft((Y>top)&(Y<NUT[1]+134+10*np.cos(x/40)+w*3)&(np.abs(x-12)<205),.8)*ss(212,150,np.abs(x-12))
    gy,gx=np.gradient(blur(top,5));nx,ny=gx[:],-np.ones_like(gx);q=np.sqrt(gx**2+1.8);t=np.clip(R.shine(L,170,-gx/q,-1/q,np.sqrt(.8)/q,I)+.16*g*np.exp(-(np.hypot(x,Y-NUT[1])/70)**2),0,1.05)*(1+.25*w)*np.clip(1.15-(Y-top)/210,.3,1)*(.22+.78*ss(128,40,Y-NUT[1]))
    c=np.zeros_like(im)+EARTH;c=lay(c,DEEP,soft(SCR<np.clip((Y-top)/150,0,.75)));c=R.tone(c,np.clip(t,0,1));c=lay(c,INK,soft(np.abs(w-.8)<.09,.6)*.75);c=lay(c,INK,soft((Y-top)<3.5,.7))
    im=lay(im,c,m);r=np.random.default_rng(5);z=np.zeros((H,W),np.uint8)
    for _ in range(46):                                          # clods that roll in front
        u=r.uniform(-1,1);px=NUT[0]+12+u*165;yy=np.interp(px,np.arange(W),top[int(NUT[1])])+r.uniform(2,90)
        if px-NUT[0]>lead-20 and r.uniform()<k: a=r.uniform(3,8);cv2.ellipse(z,(int(px*8),int(yy*8)),(int(a*8),int(a*.7*8)),r.uniform(0,90),0,360,255,-1,cv2.LINE_AA,3)
    z=z/255.*np.clip(m*1.2,0,1);im=lay(im,INK,np.clip(soft(cv2.dilate(z,np.ones((5,5))))*m,0,1));im=lay(im,EARTH,z);up=np.clip(z-np.roll(z,(5,0),(0,1)),0,1);im=lay(im,ORA,z*soft(SCF<np.clip(t*.8,0,.7)));return lay(im,ORL,up*np.clip(t*1.1,0,1))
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
        g=float(ss(-3,13,n))*(.88+.12*br);t=np.exp(-((n-TOUCH-2)/4.)**2)*.35 if n>=TOUCH-1 else 0;k=cover(n);lk=(NUT[0]+10*k,NUT[1]-64*k);return lk,(g+t)*(1-.62*k),(g+t)*(1-.3*k),None
    if n<DARK:
        k=(n-UP)/(DARK-1-UP);s=R.WS[-1]*1.10*(.02+.98*k**1.45);q=R.at(min(s,R.WS[-1]));j=float(ss(-1,5,n-UP));q=np.array([NUT[0]+10,NUT[1]-64])*(1-j)+q*j;return q,.38+.82*float(ss(0,.2,k)),.66*float(1-ss(0,.45,k)),s
    return (R.WAY[-1][0],-200),float(1-ss(DARK-1,DARK+4,n))*.6,0.,None
def hero(im,L,I):
    n=R.NOW;g=state(n)[2]
    if n<RUN1 or n>=DARK+5: return im
    s=seat(n);to=feet(n)
    if n>=REACH: to['arm']=hand(n,to['arm'])
    kw=dict(to={k:s.back(v) for k,v in to.items()},tail=float(np.clip(-SP[n][1]*13,-16,10)+3*np.sin(2*np.pi*n/36)),head=float(-5*ss(CREEP,REACH+2,n)+3*ss(PUSH,PUSH+6,n)-4*(ss(UP+4,UP+10,n))+(4*np.sin(np.pi*np.clip((n-STOP)/6,0,1)))),lid=lid(n),spine=line(n),flat=1-.62*float(max(np.clip(SP[n][0],0,1),ss(CREEP,REACH,n))),dim=.85+.2*float(ss(TOUCH,TOUCH+10,n)),turn=None if n<TOUCH else float(np.interp(n,[TOUCH+1,TOUCH+17],[0,1050])))
    was=im
    def between(im):
        if n<CREEP: return im
        ch=(np.abs(im-was).max(2)>.5).astype(np.float32);im=lay(im,R.nut(im,g,L,I),ch) if ch.any() else im;return earth(im,cover(n),L,I,g)
    return K.climber(im,L,I,seat=s,between=between,**kw)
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
