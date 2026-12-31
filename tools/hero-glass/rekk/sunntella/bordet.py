"""Two quiet things on the breakfast table (Lego 30 Dec: «maybe some flowers? something mild»): oxeye daisies in a small glass at the back by
the window, and hazelnuts by the coffee, one cracked. Same inks and line as syltetoy.py, drawn at 6x. legg(z) as there."""
import cv2,numpy as np,syltetoy as sy
from syltetoy import C,G,S,INK,KREM,GULL,LYS,s1
GR,GRM,GRL=C(108,128,44),C(58,76,26),C(166,178,84);ORA,ORM=C(232,136,30),C(158,72,16)
def vindu(x0,y0,w,h):
    sy.X0,sy.Y0,sy.W,sy.H=x0,y0,w,h;yy,xx=np.mgrid[:h*S,:w*S].astype(np.float32);return np.zeros((h*S,w*S,4),np.float32),xx/S+x0,yy/S+y0+80
def legg_(z,b):
    A=G(cv2.resize(np.dstack([b[...,:3]*b[...,3:],b[...,3:]]),(sy.W,sy.H),interpolation=cv2.INTER_AREA),.45)
    for p in z:r=p[sy.Y0:sy.Y0+sy.H,sy.X0:sy.X0+sy.W];r[:]=r*(1-A[...,3:])+A[...,:3]
def flate(b,m,farge,kant=1.6):
    ys,xs=np.where(m>0)
    if not len(ys):return
    p=int(kant*S)+8;y0,y1,x0,x1=max(0,ys.min()-p),ys.max()+p,max(0,xs.min()-p),xs.max()+p;b=b[y0:y1,x0:x1];m=m[y0:y1,x0:x1];farge=farge[y0:y1,x0:x1] if np.ndim(farge)==3 else farge
    if kant:k=G(cv2.dilate((m>.5).astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(kant*S)*2+1,)*2)),1.2)[...,None];b[...,:3]=b[...,:3]*(1-k)+INK*k;b[...,3:]=np.maximum(b[...,3:],k)
    m=m[...,None];b[...,:3]=b[...,:3]*(1-m)+farge*m;b[...,3:]=np.maximum(b[...,3:],m)
def skygge(b,m,styrke=.6):                                      # printed shadow on the wood: round 45 degree dots
    yy,xx=np.mgrid[:b.shape[0],:b.shape[1]].astype(np.float32)/S;P=4.2;u,v=(xx+yy)/2**.5/P,(yy-xx)/2**.5/P;d=np.clip((np.sqrt(np.clip(m,0,1))*.72-np.hypot(u-np.round(u),v-np.round(v)))*P*S+.5,0,1)*.8
    d=np.maximum(d,s1(m,.75,1)*.8);b[...,:3]=INK;b[...,3]=np.maximum(b[...,3],d*styrke/.6)
def krage(b,px,py,x,y,R,skrå,vri,frø):                         # an oxeye daisy: petals, folds in them, a dotted yolk
    rng=np.random.default_rng(frø);c,s=np.cos(vri),np.sin(vri);u,v=(px-x)*c+(py-y)*s,(-(px-x)*s+(py-y)*c)/skrå;n=15
    for k in rng.permutation(n):
        t=k*6.283/n+rng.uniform(-.09,.09);L=R*rng.uniform(.9,1.06);a,q=u*np.cos(t)+v*np.sin(t),-u*np.sin(t)+v*np.cos(t);br=R*.185*np.clip(np.sin(np.clip(a/L,0,1)**.75*2.75)**.6,0,1)
        m=np.clip((br-np.abs(q))*S*.9,0,1)*((a>0)&(a<L));ly=np.clip(.5+.5*(np.cos(t+vri)*.6+np.sin(t+vri)*.7),0,1);sk=np.clip(.10+.5*ly*s1(q/R,-.12,.16)+.55*s1(-a/L,-.42,-.2),0,.75)[...,None]
        flate(b,m,C(250,240,212)*(1-sk)+C(176,128,78)*sk,.95)
        rl=np.clip(1-np.abs(np.abs(q)-R*.055)*S*.5,0,1)*((a>R*.34)&(a<L*.8))*m*.45;b[...,:3]=b[...,:3]*(1-rl[...,None])+C(150,104,60)*rl[...,None]
    r=np.hypot(u,v)/(R*.31);m=np.clip((1-r)*R*.31*S,0,1);l=np.clip(.5+(u*c-v*s)/(R*.5)+(v*c+u*s)/(R*.6),0,1)[...,None];flate(b,m,ORA*1.06*(1-l)+ORM*l,1.1)
    for _ in range(26):
        q,w=rng.uniform(0,6.283),R*.27*rng.uniform(0,1)**.5;X,Y=w*np.cos(q),w*np.sin(q)*skrå;p=((x+X*c-Y*s-sy.X0)*S,(y+X*s+Y*c-sy.Y0-80)*S);f=C(252,206,96) if X*c+Y<R*.02 else C(96,40,12);k=np.zeros(b.shape[:2],np.uint8);cv2.circle(k,(int(p[0]),int(p[1])),int(.62*S),255,-1,cv2.LINE_AA);k=k[...,None]/255.;b[...,:3]=b[...,:3]*(1-k)+f*k
def stilk(b,p,t=2.6):
    sy.strek(b,p,[t+2.2]*2,INK);sy.strek(b,p,[t]*2,GR);sy.strek(b,np.float32(p)-(.6,.2),[t*.35]*2,GRL)
def blad(b,x,y,L,v,br=.17):
    t=np.linspace(0,1,40);d=np.array([np.cos(v),np.sin(v)]);n=np.array([-d[1],d[0]]);w=L*br*np.sin(t**.8*np.pi)*(1+.22*np.abs(np.sin(t*13)));m=np.r_[[ (x,y)+d*L*k+n*q for k,q in zip(t,w)],[(x,y)+d*L*k-n*q for k,q in zip(t[::-1],w[::-1])]]
    p=np.zeros(b.shape[:2],np.uint8);cv2.fillPoly(p,[np.int32((m-(sy.X0,sy.Y0+80))*S)],255,cv2.LINE_AA);flate(b,p.astype(np.float32)/255,GR,1.)
    q=np.zeros(b.shape[:2],np.uint8);cv2.fillPoly(q,[np.int32((np.r_[[(x,y)+d*L*k for k in t],[(x,y)+d*L*k+n*e for k,e in zip(t[::-1],w[::-1])]]-(sy.X0,sy.Y0+80))*S)],255,cv2.LINE_AA);k=q[...,None]/255.*.75;b[...,:3]=b[...,:3]*(1-k)+GRM*k;sy.strek(b,[(x,y),(x,y)+d*L*.5,(x,y)+d*L*.93],[.9,.7,.4],GRL)
def blomster(z):
    b,px,py=vindu(1660,930,230,270);gx,bunn,topp,r=1778.,1262.,1176.,25.            # the glass: middle, foot, rim, half width
    skygge(b,np.exp(-(((px-gx-30)/40)**2+((py-bunn-2)/9.5)**2)*1.1)*1.05*(py>1197));legg_(z,b);b[:]=0
    rb=r+2.5*(bunn-py)/86;inne=np.abs(px-gx)<rb;yb=bunn-6+6*np.sqrt(np.clip(1-((px-gx)/r)**2,0,1));m=inne&(py<yb)&(py>topp+5*0);yt=topp;g=np.clip((rb-np.abs(px-gx))*S,0,1)*np.clip((yb-py)*S,0,1)*np.clip((py-yt)*S,0,1)
    vann=np.clip((py-(topp+24))*S,0,1)*g
    st=[[(1744,1078),(1760,1140),(1774,1180),(1790,1246)],[(1790,1062),(1786,1120),(1780,1180),(1768,1250)],[(1822,1104),(1806,1148),(1788,1186),(1760,1244)],[(1716,1122),(1744,1160),(1770,1192),(1796,1240)],[(1770,1112),(1776,1160),(1778,1190),(1782,1252)]]
    k=(g*.50)[...,None];b[...,:3]=C(150,62,34);b[...,3:]=k;b[...,:3]=np.where(vann[...,None]>0,C(172,150,104),b[...,:3]);b[...,3]=np.maximum(b[...,3],vann*.62)
    for p in st:stilk(b,p,2.3)
    for x,y,L,v in((1762,1160,30,-2.62),(1796,1158,34,-.42),(1781,1140,26,-1.0),(1757,1130,24,-2.2)):blad(b,x,y,L,v)
    v_=(vann*.30)[...,None];b[...,:3]=b[...,:3]*(1-v_)+C(196,190,140)*v_
    for x0,x1,a in((-19,-15,.9),(-12.5,-11,.7),(17,18.6,.75)):q=(np.clip((px-gx-x0)*3,0,1)*np.clip((gx+x1-px)*3,0,1)*s1(py,topp+7,topp+16)*s1(-py,-bunn+7,-bunn+20)*a)[...,None];b[...,:3]=b[...,:3]*(1-q)+C(252,236,198)*q;b[...,3:]=np.maximum(b[...,3:],q)
    el=lambda y,rx,ry,a,e:[(gx+rx*np.cos(t),y+ry*np.sin(t)) for t in np.linspace(a,e,22)]
    sy.strek(b,el(topp+24,r+1,4.2,0,6.283),[.9]*2,C(250,236,200));sy.strek(b,el(bunn-6,r-1,5.,.1,3.04),[2.6]*2,C(240,222,180))
    for e in(-1,1):sy.strek(b,[(gx+e*(r+2.5),topp),(gx+e*(r+1.2),(topp+bunn)/2),(gx+e*r,bunn-5)],[1.8,1.8,2.2] if e<0 else [2.2,2.4,2.8],INK)
    sy.strek(b,el(bunn-5,r,6.4,0,3.1416),[2.6]*2,INK);sy.strek(b,el(topp,r+2.5,5.2,0,6.283),[2.6]*2,INK);sy.strek(b,el(topp,r+2.5,5.2,0,6.283),[1.]*2,C(250,238,206))
    for a in((1716,1118,19,.72,-.5,3),(1822,1100,21,.78,.45,5),(1770,1110,17,.55,.05,9),(1744,1074,23,.82,-.2,1),(1791,1058,20,.62,.2,7)):krage(b,px,py,*a)
    legg_(z,b)
def nott(b,px,py,x,y,R,v):                                     # a hazelnut on its side: pale scar, ribs, light from the upper left
    c,s=np.cos(v),np.sin(v);u,w=((px-x)*c+(py-y)*s)/R,(-(px-x)*s+(py-y)*c)/R;f=np.hypot(u/np.where(u>0,1.12,.96),w/(.92-.10*u));m=np.clip((1-f)*R*S*.9,0,1);l=np.clip(.5+((px-x)*.55+(py-y)*.75)/R*.62,0,1)
    col=C(216,142,72)*(1-l[...,None])+C(112,52,20)*l[...,None];rb=np.abs(((w/np.sqrt(np.clip(1-(u/1.12)**2,.05,1)))*4.2+.13*np.sin(u*9))%1-.5);k=(s1(.16-rb,0,.08)*.5*(.4+l))[...,None];col=col*(1-k)+C(66,28,10)*k
    ar=s1(-u-.50+.10*w*w,0,.05)[...,None];p=np.abs(((px+py)/2.4)%1-.5)[...,None];col=col*(1-ar)+(C(236,204,150)*(1-.3*(p>.32)-.25*l[...,None]))*ar
    h=np.exp(-(((px-x)/R+.30)**2/.05+((py-y)/R+.42)**2/.02))[...,None]*.85*(1-ar);flate(b,m,col*(1-h)+C(252,226,176)*h,1.5)
def notter(z):
    b,px,py=vindu(2110,1300,190,150)
    for x,y,R in((2166,1428,17),(2203,1444,17),(2250,1420,14),(2235,1463,9)):skygge_=np.exp(-(((px-x-R*.75)/(R*1.25))**2+((py-y-R*.72)/(R*.55))**2)*1.2);b[...,3]=np.maximum(b[...,3],skygge_)
    m=b[...,3].copy();b[:]=0;skygge(b,m*1.05);legg_(z,b);b[:]=0
    nott(b,px,py,2166,1426,17.5,-.5);nott(b,px,py,2203,1441,17,2.5)
    # the cracked one: half a shell, the kernel in it, a splinter beside
    x,y,R=2250.,1419.,16.;f=np.hypot((px-x)/(R*1.12),(py-y)/R);skal=np.clip((1-f)*R*S,0,1)*(py>y-4+1.6*np.sin(px*.9));l=np.clip(.45+(px-x)/R*.4+(py-y)/R*.3,0,1)[...,None];flate(b,skal,C(206,130,62)*(1-l)+C(104,48,18)*l,1.5)
    e=np.hypot((px-x)/(R*1.06),(py-y+3.5)/(R*.36));flate(b,np.clip((1-e)*R*S*.5,0,1),C(96,44,18),1.3);k=np.hypot((px-x+.5)/(R*.80),(py-y+6)/(R*.60));lk=np.clip(.4+(px-x)/R*.5+(py-y+6)/R*.6,0,1)[...,None];flate(b,np.clip((1-k)*R*S*.7,0,1)*(py<y+1.5),C(250,226,176)*(1-lk)+C(204,146,84)*lk,1.1)
    for q in(-5,0,5):sy.strek(b,[(x+q*.6,y-14),(x+q,y-8),(x+q*1.2,y-2)],[.4,.8,.5],C(150,92,44))
    sp=np.zeros(b.shape[:2],np.uint8);cv2.fillPoly(sp,[np.int32((np.float32([(2224,1464),(2232,1456),(2243,1457),(2247,1463),(2238,1467)])-(sy.X0,sy.Y0+80))*S)],255,cv2.LINE_AA);flate(b,sp/np.float32(255),C(196,122,58),1.2);sy.strek(b,[(2228,1463),(2236,1460),(2243,1461)],[.5,.9,.4],C(244,206,146))
    legg_(z,b)
def legg(*z):z=[p.copy() for p in z];blomster(z);notter(z);return z
if __name__=='__main__':
    from PIL import Image
    z=legg(*sy.legg(np.asarray(Image.open('S.png').convert('RGB')).astype(np.float32)[80:]))[0];v=z.clip(0,255).astype(np.uint8);Image.fromarray(v[880:1560,1560:2700]).resize((1710,1020),1).save('bord.png');Image.fromarray(v[930:1200,1650:1900]).resize((750,810),1).save('b3.png')
