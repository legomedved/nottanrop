"""Roten: the underground beneath a hazel. The split nut is the only lamp; at the end its light runs up through the root and out at the top.
Run:  python3 roten.py OUTDIR [drawing ...]      (numpy, opencv-python, pillow). 1080 x 1920, 12 drawings a second, 96 drawings, loops."""
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
cv2.setNumThreads(1)
W,H=map(int,__import__('os').environ.get('ARK','1080x1920').split('x'));N=96;HERO=None
hx=lambda s:np.float32([int(s[i:i+2],16) for i in(1,3,5)])
NIGHT,BLUE,AQD,AQ=map(hx,('#0b1830','#17305a','#4f7893','#bfdbe2'));INK,DEEP,EARTH,BRN,ODK,ORA,ORL,ALM,CREAM=map(hx,('#120c0e','#1f1413','#3a2113','#6a3b1a','#b4521a','#ff7a2a','#ffa169','#f5e0c6','#fbf7f3'))
Y,X=np.mgrid[:H,:W].astype(np.float32)
def dots(p,ang=45):
    a=np.deg2rad(ang);u=(X*np.cos(a)+Y*np.sin(a))/p;v=(-X*np.sin(a)+Y*np.cos(a))/p
    return .5-.25*(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))
SCR,SCF=dots(11),dots(7)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lay(im,c,m):                                                 # put colour c over im where m says; works only inside the part that changes
    r=np.flatnonzero(cv2.reduce(np.ascontiguousarray(np.abs(m),np.float32),1,cv2.REDUCE_MAX)[:,0]);im=im.copy()
    if len(r)==0: return im
    k=np.flatnonzero(np.abs(m[r[0]:r[-1]+1]).max(0));b=(slice(r[0],r[-1]+1),slice(k[0],k[-1]+1));w=m[b][...,None];c=np.asarray(c);z=im[b];z+=((c[b] if c.ndim==3 else c)-z)*w;return im
blur=lambda m,s:cv2.GaussianBlur(np.asarray(m,np.float32),(0,0),s)
soft=lambda m,s=.7:blur(m,s)
def spl(p,n=40):
    p=np.float32(p);q=np.r_[p[:1]*2-p[1:2],p,p[-1:]*2-p[-2:-1]];o=[]
    for a,b,c,d in zip(q,q[1:],q[2:],q[3:]):
        t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.r_[np.concatenate(o),p[-1:]]
def noise(h,w,cell,seed,oct_=3):
    r=np.random.default_rng(seed);z=np.zeros((h,w),np.float32);k=1.
    cy,cx=cell if isinstance(cell,tuple) else (cell,cell)
    for _ in range(oct_):
        z+=k*cv2.resize(r.normal(0,1,(max(2,int(h/cy)+2),max(2,int(w/cx)+2))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);k*=.5;cy=max(cy/2,1);cx=max(cx/2,1)
    return z/z.std()
# ---------- where things are ----------
STILL=None
NUT=(388,1566)
R1=[(742,-60,60),(762,150,72),(806,330,84),(764,600,74),(792,860,66),(742,1120,56),(716,1330,44),(618,1500,30),(530,1612,19),(476,1690,13)]      # the root he climbs
R2=[(420,-60,46),(408,150,56),(330,330,66),(196,560,60),(150,840,54),(92,1140,46),(60,1500,34),(-40,1800,20)]
R4=[(930,-60,44),(950,150,52),(1010,360,60),(1064,700,52),(1040,1040,42),(1112,1570,28)]
SIDE=[[(774,900,34),(890,1040,28),(950,1240,21),(910,1440,15),(960,1620,8)],[(240,480,34),(330,640,24),(330,800,16),(400,930,10),(390,1040,5)],[(120,980,30),(220,1130,20),(230,1290,14),(290,1400,7)],[(728,1230,26),(800,1380,19),(780,1520,12),(840,1640,6)]]
BACK=[[(390,250,30),(520,400,36),(520,640,28),(560,900,22),(470,1180,14),(500,1380,6)],[(860,200,30),(900,600,36),(850,900,30),(880,1250,20),(800,1500,10)],[(300,300,26),(440,560,24),(300,900,20),(360,1200,12),(330,1360,6)]]
FRONT=[[(1130,1430,50),(980,1640,54),(760,1770,46),(560,1850,36),(330,1960,30)],[(-50,1560,50),(90,1720,44),(190,1870,38),(230,1980,30)]]
HOLE=[(436,120),(400,260),(330,400),(232,600),(190,860),(168,1160),(172,1440),(236,1660),(520,1740),(800,1716),(930,1560),(968,1240),(948,900),(910,640),(800,420),(748,280),(716,120)]
def root(pts,seed):
    """mask, how far along (px), how far across (-1..1), direction, bark"""
    p=spl(pts,60);c=p[:,:2];rad=p[:,2];s=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];n=int(s[-1]);t=np.linspace(0,s[-1],n)
    c=np.stack([np.interp(t,s,c[:,i]) for i in(0,1)],1);rad=np.interp(t,s,rad);r=np.random.default_rng(seed)
    rad=rad*(1+.07*np.interp(t,np.arange(0,n+90,70),r.normal(0,1,len(np.arange(0,n+90,70)))))
    if -20<c[-1,0]<W+20 and c[-1,1]<H+20: rad=rad*np.clip((t[-1]-t+3)/110,0,1)**.55
    d=np.gradient(c,axis=0);d/=np.hypot(*d.T)[:,None]+1e-6
    pad=140;im=np.full((H+2*pad,W+2*pad),255,np.uint8);q=np.round(c+pad).astype(int);ok=(q[:,0]>=0)&(q[:,0]<W+2*pad)&(q[:,1]>=0)&(q[:,1]<H+2*pad);im[q[ok,1],q[ok,0]]=0
    _,lab=cv2.distanceTransformWithLabels(im,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);tab=np.zeros(lab.max()+1,np.int32);tab[lab[q[ok,1],q[ok,0]]]=np.flatnonzero(ok);I=tab[lab][pad:-pad,pad:-pad]
    dx,dy=X-c[I,0],Y-c[I,1];across=(-dx*d[I,1]+dy*d[I,0]);R=rad[I]+1e-3;v=across/R;end=((I>1)&(I<n-2))|(np.abs(dx*d[I,0]+dy*d[I,1])<3)
    m=soft((np.abs(v)<1)&end,.8);u=t[I]
    B=noise(int(n)+400,256,(130,9),seed+5,3);bark=cv2.remap(B,((np.arcsin(np.clip(v,-1,1))/np.pi+.5)*250+2).astype(np.float32),(u+5).astype(np.float32),cv2.INTER_LINEAR)
    yy,xx=np.where(cv2.dilate(m,np.ones((13,13)))>.004);b=(slice(yy.min(),yy.max()+1),slice(xx.min(),xx.max()+1));return dict(b=b,m=m,u=u,v=np.clip(v,-1,1),nx=-d[I,1],ny=d[I,0],R=R.astype(np.float32),bark=bark,c=c,rad=rad,d=d)
GR=186+13*np.sin(X/83+.6)+7*np.sin(X/31)+3*np.sin(X/11)
def build():
    G={}
    G['back']=[root(p,20+i) for i,p in enumerate(BACK)];G['mid']=[root(R4,3)]+[root(p,40+i) for i,p in enumerate(SIDE)]+[root(R2,2),root(R1,1)];G['front']=[root(p,60+i) for i,p in enumerate(FRONT)]
    # two branches of the left stem grow out of it: thick where they leave it, the same bark and light there, darker as they go back. Their tips end before his cape
    for i,p in((0,[(384,236,34),(410,284,44),(478,372,43),(522,520,36),(524,700,30),(552,900,21),(520,1050,13),(560,1170,4)]),(2,[(250,440,30),(276,500,38),(338,590,32),(368,720,25),(318,900,19),(350,1130,11),(372,1250,4)])):
        q=root(p,20+i);q['dim']=(.42+.58*np.exp(-(np.maximum(q['u']-(120 if i==0 else 100),0)/170)**1.3)).astype(np.float32);G['back'][i]=q
    f=np.maximum(np.exp(-(((X-428)/62)**2+((Y-318)/58)**2)**2),np.exp(-(((X-292)/50)**2+((Y-522)/52)**2)**2));G['mid'][-2]['fork']=f.astype(np.float32)      # no ink line between stem and branch
    wob=noise(H,W,60,7,4);h=np.zeros((H,W),np.uint8);p=spl(HOLE+HOLE[:1],20);cv2.fillPoly(h,[np.int32(p*8)],255,cv2.LINE_AA,3)
    dt=cv2.distanceTransform((h>127).astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((h<=127).astype(np.uint8),cv2.DIST_L2,5)+wob*7
    G['hole']=soft(dt>0,1.);G['dt']=dt;G['rock']=noise(H,W,34,9,4);G['wall']=noise(H,W,(70,110),12,4)
    # soil: stones, crumbs
    r=np.random.default_rng(5);st=np.zeros((H,W),np.float32);sn=np.zeros((H,W,2),np.float32);si=np.zeros((H,W),np.float32)
    done=[]
    for _ in range(1500):
        x,y=r.uniform(-20,W+20),r.uniform(230,H+10);a=r.choice([7,11,17,30,46],p=[.36,.30,.2,.10,.04])*r.uniform(.8,1.2)
        if any(np.hypot(x-q[0],y-q[1])<(a+q[2])*1.35+5 for q in done) or len(done)>230: continue
        yi,xi=int(np.clip(y,0,H-1)),int(np.clip(x,0,W-1))
        if dt[yi,xi]>-a-14: continue
        done.append((x,y,a));th=r.uniform(-.5,.5);b=a*r.uniform(.6,.85);k=int(a*1.4)+3;x0,x1,y0,y1=max(0,int(x)-k),min(W,int(x)+k),max(0,int(y)-k),min(H,int(y)+k)
        if x1<=x0 or y1<=y0: continue
        xx,yy=X[y0:y1,x0:x1]-x,Y[y0:y1,x0:x1]-y;p_,q_=(xx*np.cos(th)+yy*np.sin(th))/a,(-xx*np.sin(th)+yy*np.cos(th))/b;an=np.arctan2(q_,p_);rr=np.sqrt(p_**2+q_**2)*(1+.07*np.sin(3*an+r.uniform(0,6))+.04*np.sin(5*an+r.uniform(0,6)))
        mm=np.clip((1-rr)*b+.5,0,1);st[y0:y1,x0:x1]=np.maximum(st[y0:y1,x0:x1],mm);si[y0:y1,x0:x1]=np.maximum(si[y0:y1,x0:x1],np.clip(2.1-np.abs((1-rr)*b),0,1))
        sn[y0:y1,x0:x1]=np.where(mm[...,None]>0,np.stack([xx/a,yy/b],-1),sn[y0:y1,x0:x1])
    G['st'],G['sn'],G['si']=st,sn,si
    for key,L_ in(('hairb','back'),('hair','mid')):               # hair roots, thin and thirsty; each begins inside its root
        m=np.zeros((H,W),np.uint8)
        for q in G[L_]:
            for _ in range(int(len(q['c'])/62)):
                i=r.integers(60,len(q['c'])-1);s=r.choice([-1,1]);x,y=q['c'][i]+s*q['rad'][i]*.5*np.array([-q['d'][i,1],q['d'][i,0]]);an=np.arctan2(q['d'][i,1],q['d'][i,0])+s*r.uniform(.6,1.2);w=r.uniform(2.4,4.6);z=[(x,y)]
                for j in range(int(q['rad'][i]*.6/13+r.uniform(5,13))): an+=r.normal(0,.2)+(.5*np.pi-an)*.12;x+=13*np.cos(an);y+=13*np.sin(an);z.append((x,y))
                if min(p[1] for p in z)<300: continue            # none hang loose in the sky
                z=spl(z,6)
                for j in range(len(z)-1): cv2.line(m,tuple(int(v*8) for v in z[j]),tuple(int(v*8) for v in z[j+1]),255,max(1,int(round(w*(1-j/len(z))))),cv2.LINE_AA,3)
        G[key]=m/255.*(Y>250)
    r=np.random.default_rng(3);s=np.zeros((H,W),np.float32)
    for _ in range(26): x,y,z=r.uniform(0,W),r.uniform(6,130),r.uniform(1.4,2.8);s=np.maximum(s,soft(np.hypot(X-x,Y-y)<z,.6))
    G['stars']=s;G['grass']=[]
    r=np.random.default_rng(8)
    for row in(0,1):                                             # a row behind and a row in front, in tufts, each rooted in the ground where it stands
        m=np.zeros((H,W),np.uint8);so_=m.copy()
        for _ in range(54):
            tx=r.uniform(-10,W+10);n_=r.integers(3,9)
            if 312<tx<868 or 890<tx<1016: continue      # not in the gap, and only at the feet of the stems
            by=GR[0,int(np.clip(tx,0,W-1))]+(4 if row==0 else r.uniform(10,30));cv2.ellipse(so_,(int(tx*8),int((by+5)*8)),(int(r.uniform(12,22)*8),int(r.uniform(5,9)*8)),r.uniform(-10,10),0,360,255,-1,cv2.LINE_AA,3)
            for _ in range(n_):
                x=tx+r.normal(0,11);h_=r.uniform(18,58)*(1 if row else .8);b=(x-tx)*.9+r.normal(0,8);y=by+4;p=spl([(x,y),(x+b*.25,y-h_*.6),(x+b,y-h_)],6);o=np.c_[3.3*(1-np.linspace(0,1,len(p))**1.5),0*p[:,0]];cv2.fillPoly(m,[np.int32(np.r_[p+o,(p-o)[::-1]]*8)],255,cv2.LINE_AA,3)
        G['grass'].append((np.float32(m/255.),np.float32(so_/255.)))
    G['floor']=1668+10*np.sin(X/70)+6*np.sin(X/23+1)-46*np.exp(-((X-NUT[0]-10)/150)**2)+wob*3
    return G
# ---------- the way the light goes: out of the sprout, into the root, up and out ----------
SPROUT=spl([(NUT[0]+30,NUT[1]+50),(NUT[0]+47,NUT[1]+70),(NUT[0]+66,NUT[1]+80),(NUT[0]+80,NUT[1]+98),(NUT[0]+82,NUT[1]+122)],16)
def way():
    a=spl(SPROUT[::6].tolist()+[(x,y) for x,y,_ in R1[::-1]],50);s=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];return a,s
WAY,WS=way();at=lambda s:np.array([np.interp(s,WS,WAY[:,i]) for i in(0,1)])
def state(n):
    """where the lamp is, how strong, the nut's own glow, how far the light has run"""
    br=.5+.5*np.sin(2*np.pi*n/24-1.2)
    if n<58: g=float(ss(-2,16,n))*(.86+.14*br);return NUT,g,g,None
    if n<64: g=1+.25*float(ss(58,63,n));return NUT,g,g,None
    if n<90:
        k=(n-64)/25;s=WS[-1]*1.08*(k**1.5);q=at(min(s,WS[-1]));return q,1.05,1.25*float(1-ss(.04,.62,k)),s
    return (WAY[-1][0],-200),float(1-ss(89,94,n))*.6,0.,None
def shine(L,h,nx,ny,nz,I,rr=420,b=...):                                # light from a point a little in front of the picture
    dx,dy=L[0]-X[b],L[1]-Y[b];d=np.sqrt(dx*dx+dy*dy+h*h);return I*np.clip((dx*nx+dy*ny+h*nz)/d,0,1)*1.55/(1+(d/rr)**2)
def tone(base,t,scr=SCF):                                        # dark earth, brown, burnt orange, orange, cream
    im=lay(base,BRN,soft(scr<np.clip(t*2.6,0,1)));im=lay(im,ODK,soft(scr<np.clip((t-.20)*2.1,0,.95)));im=lay(im,ORA,soft(scr<np.clip((t-.44)*1.9,0,.95)));return lay(im,ORL,soft(scr<np.clip((t-.80)*1.5,0,.8)))
def draw_root(im,q,L,I,dim=1.,cold=1.,h=130,run=None,tail=None):
    b=q['b'];whole=im;im=im[b];fork=q['fork'][b] if 'fork' in q else 0.
    if 'dim' in q: dim=q['dim'][b];cold=.5+.5*np.clip(dim*1.7-.7,0,1)
    q={k:(v[b] if k in('m','u','v','nx','ny','R','bark') else v) for k,v in q.items()};SF,SR=SCF[b],SCR[b]
    nz=np.sqrt(np.clip(1-q['v']**2,0,1));nx,ny=q['nx']*q['v'],q['ny']*q['v'];t=shine(L,h,nx,ny,nz,I,b=b)*dim*(1+.10*np.clip(q['bark'],-2,2))
    c=np.zeros_like(im)+EARTH*np.asarray(.55+.45*dim)[...,None];c=lay(c,DEEP,soft(SR<np.clip(np.abs(q['v'])*.9-.25,0,.7)));mo=np.clip(-ny*.75-nx*.15+.18*nz,0,1)*np.exp(-np.maximum(Y[b]-120,0)/620)*cold
    c=lay(c,AQD,soft(SF<mo*1.1));c=tone(c,t,SF)
    e=np.abs(q['bark']);w=np.clip(.20-.12*t,.05,.2);lines=soft((e<w*np.clip(q['R']/40,.5,1))&(np.abs(q['v'])<.94),.6)*np.clip((q['R']-8)/16,0,1);c=lay(c,INK,lines*(.55+.45*np.clip(t*3,0,1)))
    m=q['m'];im=lay(im,INK,soft(cv2.dilate(m,np.ones((7,7))),.7)*(.55+.45*dim)*(1-fork));whole=whole.copy();whole[b]=lay(im,c,m);return whole
def nut(im,g,L,I):
    b=(slice(1450,1720),slice(290,520));whole=im;im=im[b];X,Y,SCF=globals()['X'][b],globals()['Y'][b],globals()['SCF'][b]
    x,y=X-NUT[0],Y-NUT[1];a=np.deg2rad(150);p,q=(x*np.cos(a)+y*np.sin(a))/63,(-x*np.sin(a)+y*np.cos(a))/64
    rr=np.where(q<0,(np.abs(q/1.22)**1.75+np.abs(p)**1.62)**(1/1.62),(np.abs(q/.94)**2.5+np.abs(p)**2.2)**(1/2.2));m=soft(rr<1,.8);nz=np.sqrt(np.clip(1-rr**2,0,1));e=min(1,max(0,g));lit=np.clip(g,0,1.25);lerp=lambda A,B:A*(1-e)+B*e
    im=lay(im,INK,soft(rr<1.085,.8));c=np.zeros_like(im)+lerp(EARTH,hx('#d9621f'));side=np.clip((x*.55+y*.83)/62,-1,1)      # its underside turns away
    c=lay(c,ORA,soft(SCF<np.clip((.9*nz-.35*side)*lit,0,1)));c=lay(c,ORL,soft(SCF<np.clip((nz-.62-.3*side)*1.5*lit,0,.8)));c=lay(c,lerp(DEEP,hx('#8a3a14')),soft(SCF<np.clip(.70-nz+.42*np.clip(side,0,1),0,.8)))
    wd=np.maximum(1e-2,np.clip(1-np.abs(np.where(q<0,q/1.22,q/.94))**1.9,0,1)**.62);f=p/wd                                   # grooves from scar to tip, some broken off
    for k,(w,a0,a1) in enumerate([(-.86,-.7,.5),(-.66,-.9,.55),(-.45,-.5,.6),(-.27,.0,.6),(.36,-.2,.58),(.54,-.8,.5),(.72,-.6,.55),(.89,-.7,.4)]):
        c=lay(c,INK*.4+BRN*.6,soft((np.abs(f-w)*wd*63<1.7*np.clip((q-a0)*(a1-q)*7,0,1))&(q>a0)&(q<a1),.6))
    ed=.60+.05*np.sin(p*7+1)+.03*np.sin(p*17);c=lay(c,lerp(EARTH,hx('#e3b98a')),soft(q>ed,.7));c=lay(c,lerp(DEEP,BRN),soft((q>ed)&(SCF<np.clip(.55-nz+.3*np.abs(p),0,.42)),.6));c=lay(c,INK*.4+BRN*.6,soft(np.abs(q-ed)*64<1.8,.6))
    dx,dy=L[0]-X,L[1]-Y;d=np.hypot(dx,dy)+1;ri=np.clip((dx*x+dy*y)/d/62,0,1)*np.clip((rr-.45)*2.2,0,1)*I/(1+(d/360)**2)*(1-e);c=lay(c,ODK,soft(SCF<ri*1.6));c=lay(c,ORA,soft(SCF<(ri-.18)*1.8))      # the light still finds its edge after leaving it
    im=lay(im,c,m)
    z=.25*np.clip((.36-q)/1.5,0,1)**.8;cr=np.abs(p-.03-.045*np.sin(q*3.4)-.018*np.sin(q*12+1));im=lay(im,INK,soft((cr<z+.06)&(z>.004),.7)*m);kern=lerp(hx('#75605a'),CREAM);im=lay(im,lerp(BRN,ORL),soft((cr<z)&(z>.012),.7)*m);im=lay(im,kern,soft((cr<z*.62)&(z>.04),.7)*m)
    s=np.zeros((H,W),np.uint8);o=s.copy();k=len(SPROUT)          # the first white root: out of the tip, a bend, and down into the earth
    for i in range(k-1):
        w=21-13*(i/k)**.8;A,B=[tuple(int(v*8) for v in SPROUT[j]) for j in(i,i+1)];cv2.line(o,A,B,255,int(round(w+8)),cv2.LINE_AA,3);cv2.line(s,A,B,255,int(round(w)),cv2.LINE_AA,3)
    up=ss(NUT[1]+42,NUT[1]+50,Y);s=soft(s/255.,.6)[b];o=soft(o/255.,.6)[b];im=lay(im,INK,o*up);im=lay(im,kern,s*np.maximum(up,(cr<z)*m));low=np.clip(s-np.roll(s,(-5,4),(0,1)),0,1)
    whole=whole.copy();whole[b]=lay(im,lerp(EARTH,ORA),low*soft(SCF<.55)*up*max(e,.35));return whole

def frame(job):
    n,out=job;G=GEO;L,I,g,run=state(n);dt=G['dt'];hole=G['hole'];fl=1/(1+(np.hypot(X-L[0],Y-L[1])/330)**2)*I
    # night over the ground, seen between the stems
    im=np.zeros((H,W,3),np.float32)+BLUE;im=lay(im,AQD,soft(SCR<np.clip((Y-20)/420,0,.4)))
    im=lay(im,AQ,G['stars'])
    # the far wall of the hollow
    w=np.zeros_like(im)+DEEP;w=lay(w,NIGHT,soft(SCR<np.clip(.62+G['wall']*.13-fl*.6,0,1)));w=lay(w,BLUE,soft(SCR<np.clip(.62-(Y-150)/1500+G['wall']*.05,0,.6)));w=tone(w,np.clip(fl*.62+G['wall']*.05*fl,0,1)*(.12+.88*ss(205,470,Y+G['wall']*14)),SCR);gu=ss(176,300,Y+G['rock']*5);im=im*(1-gu[...,None])+w*gu[...,None]
    ha=G['hairb'];im=lay(im,BRN*.45+DEEP*.55,ha);im=lay(im,ODK,ha*np.clip(fl*1.2-.1,0,1))
    for q in G['back']: im=draw_root(im,q,L,I,.42,.5,h=60)
    # the earth around it
    so=np.zeros_like(im)+DEEP;so=lay(so,EARTH,soft(SCR<np.clip(.40+G['rock']*.16,0,.8)));edge=np.exp(-np.maximum(-dt,0)/55);t=fl*(.16+.95*edge)*(1+.22*G['rock']);so=tone(so,np.clip(t,0,1.1))
    so=lay(so,INK,soft((np.abs(G['rock']-.9)<.07)|(np.abs(G['rock']+1.)<.06),.6)*.8)
    nz=np.sqrt(np.clip(1-(G['sn']**2).sum(2),0,1));ts=shine(L,60,G['sn'][...,0],G['sn'][...,1],nz,I,330)*.8;c=np.zeros_like(im)+hx('#33262a');c=lay(c,NIGHT,soft(SCF<np.clip(.75-nz,0,.6)));c=tone(c,ts);so=lay(so,c,G['st']);so=lay(so,INK,G['si'])
    grass=np.exp(-np.maximum(Y-GR,0)/46);so=lay(so,BLUE,soft(SCF<grass*.8));so=lay(so,AQD,soft(SCF<np.clip(grass-.55,0,1)*1.5))
    top=np.clip(Y-GR,-1,1)*.5+.5;sm=(1-hole)*top
    sh=np.clip(blur(sm,16)*1.5,0,1)*.55*hole*(Y>200);im=lay(im,INK,sh*(1-np.clip(fl*1.3,0,.8)));im=lay(im,INK,soft(np.abs(dt)<4,.8)*(Y>GR+3));im=lay(im,so,sm)
    ha=G['hair'];im=lay(im,INK,np.clip(cv2.dilate(ha,np.ones((4,4)))-ha,0,1)*.8);im=lay(im,BRN*.7+EARTH*.3,ha);im=lay(im,ORL,ha*np.clip(fl*1.5-.12,0,1))
    for q in G['mid']: im=draw_root(im,q,L,I)
    # the light on its way up: a vein in the root
    if run is not None:
        q=G['mid'][-1];u0=float(np.argmin(np.hypot(q['c'][:,0]-L[0],q['c'][:,1]-L[1])));k=q['u']-u0-95*np.abs(q['v'])**1.6-34*np.clip(q['bark'],-1.6,1.6)-22*np.sin(q['v']*7+q['u']/60);tail=np.where(k>0,np.exp(-k/250),np.exp(k/42))*float(ss(110,270,run))*q['m']*(1 if run<WS[-1] else np.exp(-(run-WS[-1])/60))
        grain=np.abs(q['bark']+.35*np.sin(q['u']/40+q['v']*3));fib=soft(grain<.10+.42*tail*(1-.75*np.abs(q['v'])),.7)
        im=lay(im,ORA,soft(SCF<tail*1.3*(1-.5*np.abs(q['v']))));im=lay(im,ORL,soft(SCF<(tail-.3)*1.5*(1-.8*q['v']**2)));im=lay(im,CREAM,fib*np.clip(tail*2.2-.25,0,1)*np.clip(1.25-np.abs(q['v'])*1.3,0,1))
    # tufts of grass and last year's leaves along the ground
    for row,(m,so_) in enumerate(G['grass']):
        im=lay(im,INK,soft(cv2.dilate(so_,np.ones((5,5))))*.8);im=lay(im,DEEP*.6+NIGHT*.4,so_);im=lay(im,BLUE,so_*soft(SCF<.35));im=lay(im,NIGHT,m);im=lay(im,AQD,np.clip(m-np.roll(m,2,1),0,1)*(.55 if row==0 else .9));im=lay(im,ORA,np.clip(m-np.roll(m,-2,1),0,1)*np.clip(fl*1.6-.3,0,.8))
    # floor and the nut
    f=soft(Y>G['floor'],1.)*(1-np.clip((np.abs(X-540)-430)/60,0,1));gn=np.clip((Y-G['floor'])/90,0,1);c=np.zeros_like(im)+EARTH;c=lay(c,DEEP,soft(SCR<gn*.9));c=tone(c,np.clip(fl*(1.0-gn*.75)*(1+.2*G['rock']),0,1.05));c=lay(c,INK,soft(np.abs(G['rock']-.9)<.08,.6)*.8)
    im=lay(im,INK,soft(np.abs(Y-G['floor'])<3.5,.7)*f);im=lay(im,c,f*(Y>G['floor']+2))
    im=nut(im,g,L,I)
    r=np.random.default_rng(12);m=np.zeros((H,W),np.uint8)       # crumbs of earth it lies among
    for _ in range(70):
        x=NUT[0]+r.normal(0,95);y=NUT[1]+72+abs(r.normal(0,16))+abs(x-NUT[0])*.12
        if abs(x-SPROUT[-1][0]+8)<36: continue
        cv2.ellipse(m,(int(x*8),int(y*8)),(int(r.uniform(2.5,7)*8),int(r.uniform(2,5)*8)),r.uniform(0,90),0,360,255,-1,cv2.LINE_AA,3)
    for dx,dy,ra in((60,112,11),(74,117,13),(90,113,12),(103,118,9),(82,126,12)): cv2.ellipse(m,(int((NUT[0]+dx)*8),int((NUT[1]+dy)*8)),(ra*8,int(ra*5.4)),dx%30,0,360,255,-1,cv2.LINE_AA,3)      # earth where the root goes in
    m=m/255.;im=lay(im,INK,soft(cv2.dilate(m,np.ones((5,5)))));im=lay(im,EARTH,m);up=np.clip(m-np.roll(m,(5,0),(0,1)),0,1);im=lay(im,ORA,m*soft(SCF<fl*.55));im=lay(im,ORL,up*np.clip(fl*.9,0,1))
    if HERO: im=HERO(im,L,I)
    halo=np.exp(-(np.hypot(X-L[0],Y-L[1])/190)**1.3)*min(1,I)*(1 if run is None else 1-.45*float(ss(0,.2,run/WS[-1])));im=lay(im,ORL,soft(SCR<np.clip(halo*.42-.05,0,.4))*(np.hypot(X-NUT[0],Y-NUT[1])>70))
    for q in G['front']: im=draw_root(im,q,L,I,.5,0,h=-40)
    sl=im.copy();sl[1:,2:,1:]=im[:-1,:-2,1:];k=1 if STILL is None else 1-.75*soft(np.hypot(X-STILL[0],Y-STILL[1])<STILL[2],5.)[...,None];im=im*(1-k)+sl*k      # the plate slips, less where something small must be read
    rng=np.random.default_rng(4+n%8);im*=(1+.055*rng.normal(0,1,(H,W)).astype(np.float32))[...,None];im+=5*np.clip(blur(rng.normal(0,1,(H,W)),1.1)*3-1.2,0,1)[...,None]
    Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f'{out}/{n:03d}.png',compress_level=1)
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);ids=[int(v) for v in sys.argv[2:]] or range(N);GEO=build()
    with ProcessPoolExecutor(min(4,os.cpu_count() or 2)) as p: list(p.map(frame,[(i,out) for i in ids]))
