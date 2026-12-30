"""Helt Nøtta climbs headfirst down the root: one drawing, built from the approved picture kilder/flyr-mot-venstre.png (no new AI picture).
Run:  python3 klatre.py OUT.png [drawing]      Cape turned so it falls, nutcracker taken away, near paw set on the bark, lit by the nut."""
import sys,os,numpy as np,cv2
from PIL import Image
import roten as R
from roten import W,H,lay,soft,blur,ss,hx,SCF,SCR,X,Y,INK,DEEP,NIGHT,BLUE,AQD,BRN,ODK,ORA,ORL,CREAM
HERE=os.path.dirname(os.path.abspath(__file__));TH=17.;SC=.60;PAW=(556,1306);AT=(720,1246)      # turn, size, a point on the near paw and where it goes
def poly(pts,h,w,s=.8):
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(pts)*8)],255,cv2.LINE_AA,3);return blur(m/255.,s)
def warp(im,M,h,w): return cv2.warpAffine(im,np.float32(M),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
def alpha(src,bg):
    d=np.sqrt(((blur(src,.6)-bg)**2).sum(2));near=(d<30).astype(np.uint8);h,w=near.shape;f=np.pad(near,1,constant_values=1);n,l=cv2.connectedComponents(f,connectivity=4);out=(l==l[0,0])[1:-1,1:-1]
    return np.clip(1-blur(cv2.dilate(out.astype(np.float32),np.ones((3,3))),.7),0,1)
def over(a,b):                                                   # premultiplied rgba, a on top of b
    return a+b*(1-a[...,3:])
def pre(c,m): return np.dstack([c*m[...,None],m]).astype(np.float32)
ELBOW=27;VS=-13;FOOT=22;WIDE=1.08;SPINE=[(450,925),(352,934),(272,958),(185,1012),(118,1120),(72,1250),(20,1400),(-50,1530)]
WHISK=[[(365,712),(350,780),(352,850)],[(380,718),(385,830),(403,908)],[(400,728),(415,790),(452,840)],[(548,800),(550,900),(595,972)],[(580,785),(610,870),(668,932)],[(610,765),(640,825),(690,860)]]
CAPE=[(300,1000),(262,955),(228,880),(170,560),(120,420),(150,250),(292,155),(300,240),(262,300),(330,400),(420,480),(452,590),(478,650),(496,720),(500,800),(478,848),(462,868),(448,884),(410,902),(376,944),(376,1004),(362,994),(350,972),(341,936),(290,992)]
BACK=[(500,690),(503,770),(492,812),(470,846),(436,880),(396,908),(356,944),(322,972),(292,1004),(330,1010),(372,1008),(388,950),(420,912),(456,892),(500,870),(522,800),(520,690)]
def fig():
    s=np.asarray(Image.open(HERE+'/kilder/flyr-mot-venstre.png').convert('RGB')).astype(np.float32);s=np.ascontiguousarray(np.rot90(s));s=np.pad(s,((0,220),(320,200),(0,0)),mode='edge');o=320
    h,w=s.shape[:2];bg=np.median(s[-60:,-60:].reshape(-1,3),0);s[1536:]=bg;s[:,:o]=bg;s[:,-200:]=bg;P=lambda p:[(x+o,y) for x,y in p];brown=hx('#5b3216')
    cape=poly(P(CAPE),h,w);full=alpha(s,bg)
    # nutcracker and the paw that held it: gone
    gone=np.maximum.reduce([poly(P([(826,212),(862,262),(1010,215),(1010,100),(760,100)]),h,w,.5),poly(P([(812,372),(850,404),(1010,384),(1010,240),(905,262),(850,306)]),h,w,.5)])      # the flying feet: gone
    gone=np.maximum(gone,poly(P([(404,1362),(434,1326),(468,1298),(486,1264),(560,1250),(600,1190),(700,1190),(700,1420),(400,1420)]),h,w,.5));b=s*(1-gone[...,None])+bg*gone[...,None]
    b=b*(1-cape[...,None])+bg*cape[...,None]
    # the back that was hidden under the cape: his own fur, his own ink line
    bm=poly(P(BACK),h,w)*np.clip(cape*1.0,0,1)**.5;fur=warp(s,[[1,0,-230],[0,1,330]],h,w);b=b*(1-bm[...,None])+fur*bm[...,None]
    ln=np.zeros((h,w),np.uint8);c=R.spl(P([(503,700),(501,780),(480,838),(440,878),(396,909),(356,944)]),30);r=np.random.default_rng(4);d=np.gradient(c,axis=0);d/=np.hypot(*d.T)[:,None]
    for i in range(0,len(c),2):
        p=c[i];t=d[i];nrm=np.array([t[1],-t[0]]);nrm=nrm if nrm[0]<0 else -nrm;L=r.uniform(9,17);q=p+t*L*.95+nrm*L*.45;a=p-t*3;k=nrm*3.2
        cv2.fillPoly(ln,[np.int32(np.array([a+k,q,a-k*1.4])*8)],255,cv2.LINE_AA,3)
    cv2.polylines(ln,[np.int32(c*8)],False,255,5,cv2.LINE_AA,3);ln=ln/255.;b=b*(1-ln[...,None])+brown*ln[...,None]
    st=np.zeros((h,w),np.uint8);sp=R.spl(P([(452,872),(462,880),(474,892)]),12);cv2.polylines(st,[np.int32(sp*8)],False,255,24,cv2.LINE_AA,3);st=st/255.;b=b*(1-st[...,None])+brown*st[...,None]
    am=alpha(b,bg);body=pre(b,am)
    # four paws on the bark, all his own front paw with the claws out, each turned its own way
    ps=poly(P([(338,1372),(382,1384),(392,1440),(384,1512),(290,1530),(262,1480),(296,1430)]),h,w,1.)*full;pw=pre(s,ps)
    yy,xx=np.mgrid[:h,:w].astype(np.float32)
    hs=s[1380:1530,o+250:o+400].copy();hm=np.zeros(hs.shape[:2],np.uint8);cv2.ellipse(hm,(88,62),(17,27),8,0,360,255,-1);hf=cv2.inpaint(np.clip(hs,0,255).astype(np.uint8),hm,5,cv2.INPAINT_TELEA).astype(np.float32);gr=np.random.default_rng(7).normal(0,1,hm.shape).astype(np.float32);gr=cv2.GaussianBlur(gr,(0,0),sigmaX=.8,sigmaY=4)*42;hf+=(gr*blur(hm/255.,3))[...,None]
    s2=s.copy();s2[1380:1530,o+250:o+400]=np.clip(hf,0,255);ph=pre(s2,ps)      # hind feet have no thumb
    def paw(x1,y1,deg,sc=1.05,flip=False,fade=0,src=None):
        a=np.deg2rad(deg);A=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*sc@(np.diag([-1.,1.]) if flip else np.eye(2));q=np.array([x1+o,y1])-A@np.array([352+o,1392.]);src=pw if src is None else src;l=src if not fade else src*ss(0,fade,-(xx-352-o)*.22+(yy-1380)*.975)[...,None];return warp(l,np.c_[A,q],h,w)
    ar=poly(P([(352,1190),(474,1190),(470,1300),(430,1420),(400,1536),(240,1536),(255,1440),(335,1330),(345,1260)]),h,w,.6)[...,None];arm=body*ar;body=body*(1-ar);px,py=412+o,1262      # the far arm bends at the elbow
    al=-np.deg2rad(ELBOW)*ss(-60,60,-(xx-px)*.28+(yy-py)*.96);dx,dy=xx-px,yy-py;arm=cv2.remap(arm,np.float32(px+dx*np.cos(al)+dy*np.sin(al)),np.float32(py-dx*np.sin(al)+dy*np.cos(al)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
    body=over(arm,body);body=over(paw(526,1258,-62),body);
    tm=poly(P([(200,0),(705,0),(705,170),(640,330),(200,330)]),h,w,.1)[...,None];tail=body*tm;body=body*(1-tm)
    body=over(paw(822,250,-146,1.32,False,26,ph),body)      # hind toes in line with the foot, then the whole foot turns at the ankle
    al=np.deg2rad(FOOT)*ss(-20,95,(xx-742-o)*.8-(yy-372)*.6)*ss(672,716,xx-o)*(yy<470);dx,dy=xx-742-o,yy-372;body=tail+cv2.remap(body,np.float32(742+o+dx*np.cos(al)+dy*np.sin(al)),np.float32(372-dx*np.sin(al)+dy*np.cos(al)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
    ft=body*poly(P([(690,420),(694,300),(800,130),(1000,110),(1000,330),(840,330),(772,400)]),h,w,.6)[...,None]*ss(405,350,yy)[...,None];g=np.deg2rad(9);k=.93;C=np.array([[np.cos(g),-np.sin(g)],[np.sin(g),np.cos(g)]])*k;q=np.array([784+o,436])-C@np.array([742+o,350.])      # the far hind foot: same build, further in and in shade
    ft=warp(ft,np.c_[C,q],h,w);ft[...,:3]*=.80;nl=poly(P([(560,700),(640,420),(690,300),(800,130),(1000,110),(1000,300),(800,345),(768,400),(764,520),(745,640)]),h,w,.6)[...,None];body=over(body*nl,over(ft,body*(1-nl)))
    # cape: the same cloth, laid along a new line: out over his neck, past the ears and down
    sp=R.spl(P(SPINE),60);d=np.gradient(sp,axis=0);ln_=np.r_[0,np.cumsum(np.hypot(*np.diff(sp,axis=0).T))];d/=np.hypot(*d.T)[:,None];best=np.full((h,w),1e9,np.float32);u=best.copy();v=best.copy()
    for k in range(0,len(sp),2):
        ex,ey=xx-sp[k,0],yy-sp[k,1];q=ex*ex+ey*ey;m=q<best;best[m]=q[m];u[m]=(ln_[k]+ex*d[k,0]+ey*d[k,1])[m];v[m]=(-ex*d[k,1]+ey*d[k,0])[m]
    U=u/ln_[-1]*830;V=v/(WIDE*(1+1.3*np.exp(-np.clip(U,0,900)/170)))+VS*np.exp(-np.clip(U,0,900)/190);cx=np.interp(U,*zip(*[(0,345),(120,335),(300,325),(450,285),(600,215),(720,215),(830,285)]));mx=np.float32(cx+o+V);my=np.float32(985-U);cp=pre(s,poly(P(CAPE),h,w)*full);cp[985:]=0
    cp=cv2.remap(cp,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)*(u>-6)[...,None]
    return np.clip(cp,0,255),np.clip(body,0,255),o
def place(l,o):
    g=np.deg2rad(TH);c,s=np.cos(g)*SC,np.sin(g)*SC;x,y=PAW[0]+o,PAW[1];return warp(blur(l,.45),[[c,s,AT[0]-c*x-s*y],[-s,c,AT[1]+s*x-c*y]],H,W)
def light(im,l,L,I,rr=760,dim=1.,calm=None):
    m=np.clip(l[...,3],0,1);c=np.clip(l[...,:3]/np.maximum(m,1e-3)[...,None],0,255);z=blur(m,5)*.35+blur(m,14)*.4+blur(m,30)*.6;gy,gx=np.gradient(z);k=40;nx,ny=-gx*k,-gy*k;q=np.sqrt(1+nx*nx+ny*ny);nx,ny,nz=nx/q,ny/q,1/q
    dx,dy=L[0]-X,L[1]-Y;d=np.sqrt(dx*dx+dy*dy+150**2);t=I*np.clip((dx*nx+dy*ny+150*nz)/d*.75+.34,0,1)*1.5/(1+(d/rr)**2)*dim
    lum=c.mean(2,keepdims=True)/255;dark=c*np.float32([.30,.27,.36])+BLUE*.16*(lum+.2);mid=c*np.float32([.66,.56,.52]);hi=c*np.float32([1.02,.93,.80])
    a1,a2=np.clip(t*2.3,0,1),np.clip((t-.30)*2.0,0,1);w=.5 if calm is None else np.clip(.5+calm,0,1);f=np.clip(dark,0,255);f=lay(f,mid,soft(SCF<a1)*(1-w)+a1*w);f=lay(f,hi,soft(SCF<a2)*(1-w)+a2*w)
    f=lay(f,INK,np.clip((.40-lum[...,0])*4.5,0,.85))      # ink stays ink
    sky=np.clip(-ny*1.2-.25,0,1)*np.exp(-np.maximum(Y-350,0)/420);f=lay(f,AQD,soft(SCF<sky*.5))
    im=lay(im,INK,soft(cv2.dilate(m,np.ones((5,5))),.7));return lay(im,f,m)
def climber(im,L,I):
    cp,b,o=fig();cp,b=place(cp,o),place(b,o);rt=R.GEO['mid'][-1]['m'];m=np.clip(b[...,3],0,1)
    sh=np.maximum(np.roll(blur(m,8),(-12,16),(0,1))*.75,np.roll(blur(m,3),(-3,7),(0,1))*.95)*rt;im=lay(im,INK,np.clip(sh,0,.85))
    im=light(im,cp,L,I,dim=.85);sh=np.roll(blur(m,7),(8,-6),(0,1))*np.clip(cp[...,3],0,1);im=lay(im,INK,np.clip(sh*.8,0,.62));g=np.deg2rad(TH);x,y=455-PAW[0],1090-PAW[1];ex,ey=AT[0]+SC*(np.cos(g)*x+np.sin(g)*y),AT[1]+SC*(-np.sin(g)*x+np.cos(g)*y);im=light(im,b,L,I,calm=np.clip(np.maximum(1.6-np.hypot(X-ex,Y-ey)/30,1.7-np.hypot((X-528)/62,(Y-1225)/52)),0,1));w=np.zeros((H,W),np.uint8)
    for p in WHISK: cv2.polylines(w,[np.int32(R.spl([(440+a/5,1110+b/5) for a,b in p],14)*8)],False,255,1,cv2.LINE_AA,3)
    w=np.clip(blur(w/255.,.45)*1.5,0,1);return lay(lay(im,INK,np.clip(blur(w,1.4)*1.3,0,.7)),ORL,w*.8)
if __name__=='__main__':
    R.GEO=R.build();R.HERO=climber;n=int(sys.argv[2]) if len(sys.argv)>2 else 40;d=os.path.dirname(os.path.abspath(sys.argv[1]));R.frame((n,d+'/_k'));Image.open(d+'/_k/%03d.png'%n).save(sys.argv[1])
