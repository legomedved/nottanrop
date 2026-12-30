"""Helt Nøtta climbs headfirst down the root: one drawing, built from the approved picture kilder/flyr-mot-venstre.png (no new AI picture).
Run:  python3 klatre.py OUT.png [drawing]      Cape turned so it falls, nutcracker taken away, near paw set on the bark, lit by the nut."""
import sys,os,numpy as np,cv2
from PIL import Image
import roten as R,lemmer as M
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
# ---------- the clasp: the real mark (kilder/merke.png) as a domed piece of metal that sits on his chest ----------
CL=dict(c=(434,1086),l=123.,w=72.,turn=-3.)      # middle, length, breadth and turn of the emblem on his chest
def clasp(b,h,w,o,ink):
    """The emblem in the same hand as the rest of him: his brown line, his cream, the straps that hold it, one plain edge.
    b: his body in colour. The old flat mark goes, belly fur grows where it was, the straps run on, and the whole nut hangs in them."""
    n=4;x0,y0,ww,hh=340+o,990,200,190;c=b[y0:y0+hh,x0:x0+ww].copy();yy,xx=np.mgrid[:hh*n,:ww*n].astype(np.float32)/n;px,py=xx+340,yy+990;br=hx('#5b3216')
    put=lambda i,col,k:i*(1-k[...,None])+np.float32(col)*k[...,None];pg=lambda P,bl=2.:poly([((x-340)*n,(y-990)*n) for x,y in P],hh*n,ww*n,bl);up=lambda z:cv2.resize(z,(ww*n,hh*n),interpolation=cv2.INTER_CUBIC);im=up(c)
    fur=up(b[y0-205:y0-205+hh,x0+170:x0+170+ww].copy());old=pg([(384,1088),(404,1058),(432,1044),(462,1044),(484,1054),(497,1070),(500,1130),(470,1131),(430,1127),(402,1112)],5.);im=put(im,fur,old)      # his own belly fur
    gr=np.random.default_rng(8);grain=cv2.GaussianBlur(gr.normal(0,1,(hh*n,ww*n)).astype(np.float32),(0,0),1.7)*4.2
    def strap(P,wd,C):                                             # the same leather as above and below: brown, a darker edge, fine cream specks
        nonlocal im
        z=np.zeros((hh*n,ww*n),np.uint8);q=np.int32((R.spl(P,16)-(340,990))*n*8);cv2.polylines(z,[q],False,255,int((wd+3)*n),cv2.LINE_AA,3);C=pg(C,.8*n);e=np.zeros_like(z);cv2.polylines(e,[q],False,255,int((wd-4)*n),cv2.LINE_AA,3)
        im=put(im,hx('#4a270f'),z/255.*C);im=put(im,hx('#66391a'),e/255.*C);im=put(im,hx('#b58350'),e/255.*C*np.clip((grain-1.75)*3,0,.7))
    strap([(384,1036),(404,1052),(430,1074)],21,[(403,1036),(440,1050),(440,1090),(393,1068)]);strap([(384,1135),(404,1120),(430,1100)],19,[(396,1104),(440,1080),(440,1110),(408,1136)]);strap([(450,1070),(466,1052),(488,1028)],17,[(446,1036),(462,1044),(484,1054),(494,1066),(480,1080),(440,1076)])
    m=np.asarray(Image.open(HERE+'/kilder/merke.png').convert('RGB')).astype(np.float32);t=np.deg2rad(CL['turn']);dx,dy=px-CL['c'][0],py-CL['c'][1]
    wob=(R.noise(hh*n,ww*n,40,3,2)*.3+R.noise(hh*n,ww*n,13,4,2)*.18)      # the hand is never quite steady
    mask=np.zeros((600,450),np.uint8);k_,lab=cv2.connectedComponents((np.abs(m-m[2,2]).sum(2)<=24).astype(np.uint8));mask[lab!=lab[2,2]]=1;sd=(cv2.distanceTransform(mask,cv2.DIST_L2,5)-cv2.distanceTransform(1-mask,cv2.DIST_L2,5)).astype(np.float32)
    def at(ex,ey):                                               # what of the mark lies under each pixel, when it is moved ex,ey; bent softly round his chest
        X_,Y_=dx-ex,dy-ey;p,q=X_*np.cos(t)+Y_*np.sin(t),-X_*np.sin(t)+Y_*np.cos(t);v=np.clip(q/(CL['w']/2),-1.5,1.5);p=p+5.*v*v;return np.float32(225+(v+.15*(1-np.minimum(v*v,1)))*166),np.float32(300+p*540/CL['l'])
    def cut(ex,ey,g=0.): u,v=at(ex,ey);return np.clip((cv2.remap(sd,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=-200)*CL['l']/540+wob+g)*n*.6+.5,0,1)
    sh=np.maximum.reduce([cut(1.+i*.5,3.+i*1.5,1.) for i in range(5)]);im=put(im,hx('#8a5226'),blur(sh,1.2*n)*.72)      # its shadow in the fur
    wall=np.maximum.reduce([cut(.25*i,.9*i,1.5) for i in range(6)]);thin=ss(-1.1,1.3,R.noise(hh*n,ww*n,60,9,2)+.9*np.clip(dy/30,-1,1));wall=np.maximum(cut(0,0,.2+1.7*thin),wall*ss(-.2,.5,dy/30+.25*wob));im=put(im,br,wall);im=put(im,hx('#d4702a'),np.clip(cut(1.,3.7,-.1)-cut(.7,2.4,.5),0,1)*.9)      # its edge, with a line of light
    u,v=at(0,0);g=cv2.remap(blur(m,1.6),u,v,cv2.INTER_AREA);d=np.abs(g-hx('#5a3a1c')).sum(2);nut=np.clip((150-d)/60,0,1);wh=np.clip((g.min(2)-150)/60,0,1);g=put(g,br,nut);g=put(g,hx('#f8e3b9'),wh)
    g=put(g,hx('#9a5f2c'),nut*np.clip((v-466)/5,0,1)*np.clip((cv2.remap(sd,u,v,cv2.INTER_LINEAR)-15)/3,0,1))      # the brown shell of the nut
    q_=(-dx*np.sin(t)+dy*np.cos(t))/(CL['w']/2);ht=np.zeros((hh*n,ww*n),np.uint8)
    for a_ in np.arange(-46,47,3.6):                             # it rounds away from the light: short strokes, thick at the rim, thin inwards, as in his fur
        a_=a_+gr.uniform(-1,1);e_=CL['w']/2*np.clip(1-(abs(a_)/(CL['l']/2))**1.9,0,1);L_=gr.uniform(.22,.52)*e_+2;q0=np.array([a_,e_+1]);q1=q0+np.array([gr.uniform(1.5,4.5),-L_]);k0=np.array([gr.uniform(.6,1.),.2]);rt=lambda z:(np.array([z[0]*np.cos(t)-z[1]*np.sin(t),z[0]*np.sin(t)+z[1]*np.cos(t)])+CL['c']-(340,990))*n*8
        cv2.fillPoly(ht,[np.int32([rt(q0-k0),rt(q1),rt(q0+k0)])],255,cv2.LINE_AA,3)
    g=put(g,br,ht/255.*.92)
    gl=np.clip(1-np.abs(q_+.74+.10*(dx/40)**2)/.055,0,1)*np.clip(1-np.abs(dx+18)/21,0,1)**.5;g=put(g,hx('#ffd49a'),gl*.9)      # and shines a little above
    im=put(im,g,cut(0,0,-.9));im=im+grain[...,None]*np.maximum(wall,cut(0,0,.6))[...,None]
    for x_,y_,cnt,an in ((398,1111,7,-.62),(424,1121,5,-.40),(470,1112,8,-.75),(452,1052,5,.62),(480,1066,5,.9)):      # his fur comes up over the rim, in tufts, the way it grows
        for i in range(cnt):
            ax,ay=x_+gr.uniform(-9,9),y_+gr.uniform(-1,4)*(1 if y_>1086 else -1);d_=an+gr.uniform(-.22,.22);L_=gr.uniform(9,17);e_=np.array([ax+np.cos(d_)*L_,ay+np.sin(d_)*L_]);nr_=np.array([-np.sin(d_),np.cos(d_)])
            for wd,cl in ((1.75,br),(1.05,hx('#fbe3b4') if gr.uniform()<.62 else hx('#f08a35'))):
                z=np.zeros((hh*n,ww*n),np.uint8);md=(np.array([ax,ay])+e_)/2+nr_*1.6;cv2.fillPoly(z,[np.int32((np.array([(ax,ay)-nr_*wd*.7,md-nr_*wd*.8,e_,md+nr_*wd*.8,(ax,ay)+nr_*wd*.7])-(340,990))*n*8)],255,cv2.LINE_AA,3);im=put(im,cl,z/255.)
    out=cv2.resize(np.clip(im,0,255).astype(np.float32),(ww,hh),interpolation=cv2.INTER_AREA);k=poly([(8,12),(192,12),(192,172),(8,172)],hh,ww,3.)
    b=b.copy();b[y0:y0+hh,x0:x0+ww]=c*(1-k[...,None])+out*k[...,None];return b
def fig():
    s=np.asarray(Image.open(HERE+'/kilder/flyr-mot-venstre.png').convert('RGB')).astype(np.float32);s=np.ascontiguousarray(np.rot90(s));s=np.pad(s,((0,220),(320,200),(0,0)),mode='edge');o=320
    h,w=s.shape[:2];bg=np.median(s[-60:,-60:].reshape(-1,3),0);s[1536:]=bg;s[:,:o]=bg;s[:,-200:]=bg;P=lambda p:[(x+o,y) for x,y in p];brown=hx('#5b3216')
    cape=poly(P(CAPE),h,w);full=alpha(s,bg)
    # nutcracker and the paw that held it: gone
    gone=np.maximum.reduce([poly(P([(812,40),(1010,40),(1010,20),(812,20)]),h,w,.5)])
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
    am=alpha(b,bg);cb=clasp(b,h,w,o,hx('#2a120a'));na=poly(P([(500,1000),(560,1000),(560,1140),(506,1140),(499,1100),(497,1060)]),h,w,.8)[...,None];body=pre(cb*(1-na)+b*na,am)      # the near arm stays in front of the clasp
    # four paws on the bark, all his own front paw with the claws out, each turned its own way
    ps=poly(P([(338,1372),(382,1384),(392,1440),(384,1512),(290,1530),(262,1480),(296,1430)]),h,w,1.)*full;pw=pre(s,ps)
    yy,xx=np.mgrid[:h,:w].astype(np.float32)
    hs=s[1380:1530,o+250:o+400].copy();hm=np.zeros(hs.shape[:2],np.uint8);cv2.ellipse(hm,(88,62),(17,27),8,0,360,255,-1);hf=cv2.inpaint(np.clip(hs,0,255).astype(np.uint8),hm,5,cv2.INPAINT_TELEA).astype(np.float32);gr=np.random.default_rng(7).normal(0,1,hm.shape).astype(np.float32);gr=cv2.GaussianBlur(gr,(0,0),sigmaX=.8,sigmaY=4)*42;hf+=(gr*blur(hm/255.,3))[...,None]
    s2=s.copy();s2[1380:1530,o+250:o+400]=np.clip(hf,0,255);ph=pre(s2,ps)      # hind feet have no thumb
    def paw(x1,y1,deg,sc=1.05,flip=False,fade=0,src=None):
        a=np.deg2rad(deg);A=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*sc@(np.diag([-1.,1.]) if flip else np.eye(2));q=np.array([x1+o,y1])-A@np.array([352+o,1392.]);src=pw if src is None else src;l=src if not fade else src*ss(0,fade,-(xx-352-o)*.22+(yy-1380)*.975)[...,None];return warp(l,np.c_[A,q],h,w)
    ar=poly(P([(352,1190),(474,1190),(470,1300),(430,1420),(400,1536),(240,1536),(255,1440),(335,1330),(345,1260)]),h,w,.6)[...,None];top=poly(P([(352,1140),(474,1140),(474,1196),(352,1196)]),h,w,.6)[...,None]*ss(1150,1182,yy)[...,None];arm=body*np.maximum(ar,top);body=body*(1-ar);# the arm lies a little over the shoulder, so the joint never opens
    px,py=412+o,1262      # the far arm bends at the elbow
    al=-np.deg2rad(ELBOW)*ss(-60,60,-(xx-px)*.28+(yy-py)*.96);dx,dy=xx-px,yy-py;arm=cv2.remap(arm,np.float32(px+dx*np.cos(al)+dy*np.sin(al)),np.float32(py-dx*np.sin(al)+dy*np.cos(al)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
    nr=poly(P([(478,1118),(600,1090),(640,1130),(640,1420),(490,1420),(470,1250)]),h,w,.6)[...,None];near=body*np.maximum(nr,poly(P([(512,1092),(600,1060),(640,1100),(640,1140),(512,1130)]),h,w,7.)[...,None]);sh_=np.clip(np.hypot((xx-o-541)/50,(yy-1080)/46),0,9);body=body*(1-nr*(1-ss(1.08,.92,sh_)[...,None]));near=near*(1-poly(P([(400,1000),(494,1000),(494,1190),(400,1190)]),h,w,1.)[...,None]);near=over(paw(526,1258,-62),near)
    tm=poly(P([(200,0),(705,0),(705,170),(640,330),(200,330)]),h,w,.1)[...,None];tail=body*tm;body=body*(1-tm)
    HL=M.hind(b,am,o,h,w);cut=ss(352,392,yy+(xx-o-738)*.25)*(xx-o<764)+ss(424,462,yy)*(xx-o>=764);cut=np.where((yy>520)|(xx-o<684),1,cut);body=body*blur(cut.astype(np.float32),1.2)[...,None]      # his own hind legs, loose from the hock out
    rest=body*0;leg=HL['leg'];ft=HL['far']
    U0=poly(P(CAPE),h,w);cs=pre(s,U0*full);cs[985:]=0
    tb=poly(P([(200,300),(638,300),(662,400),(652,452),(604,512),(552,578),(520,636),(505,690),(300,690)]),h,w,.7)[...,None];both=over(body,rest);tail=tail+both*tb;both=both*(1-tb)      # the whole tail, down to where it leaves his back
    def clean(l):                                                # scraps of ink that hang loose in the air
        n,lab,st,_=cv2.connectedComponentsWithStats((l[...,3]>.05).astype(np.uint8));k=np.zeros(n,np.float32);k[1:]=st[1:,4]>1500;return l*k[lab][...,None]
    tail,both=clean(tail),clean(both)
    # the far shoulder: the chest ends in fur, and the arm comes out from behind it, long enough to slide
    x_=xx-o;tf=np.abs(((x_+5*np.sin(x_/9))/8.5)%1-.5)*2;edge=np.interp(x_,[340,362,395,430,476,515],[1150,1158,1153,1151,1144,1128])+13*tf**1.6*ss(372,392,x_);stub=(x_>345)&(x_<520)&(yy>1100);hole=poly(P([(466,1106),(514,1096),(518,1160),(466,1160)]),h,w,1.)[...,None]*(1-both[...,3:]);both=both+cv2.warpAffine(both,np.float32([[1,0,40],[0,1,-6]]),(w,h))*hole      # chest fur in the armpit too
    old=both*(stub&(yy>1150))[...,None];src=over(arm,old);both=both*(1-(stub*ss(edge-.8,edge+.8,yy))[...,None])
    rows=np.where(yy<1176,2*1176-yy,yy);m_=cv2.remap(src.astype(np.float32),np.float32(xx+(1176-yy)*.05*(yy<1176)),np.float32(rows),cv2.INTER_LINEAR);arm=m_*(yy>1030)[...,None]*((x_<490)|(yy>1200))[...,None]
    return dict(o=o,h=h,w=w,body=both,near=near,arm=arm,leg=leg,far=ft,tail=tail,cape=cs)
def sunn(c):
    """the cape in Sunntella's colours: orange becomes her red, red goes deeper, the browns turn to cocoa, cream stays cream"""
    r,g,b=c[...,0],c[...,1],c[...,2];mx=c.max(2)+1e-3;sat=(mx-c.min(2))/mx;lum=mx/255;e=lambda a,b_,x:ss(a,b_,x)
    warm=e(.45,.70,sat);org=warm*e(.30,.42,(g-b)/mx);n=np.zeros_like(c);cocoa=hx('#4a130e')*1.35;red=hx('#fb3530');deep=hx('#b51f1e')
    base=np.where((org>.5)[...,None],red,deep)*np.clip(lum**.6*1.05,0,1.08)[...,None];dark=1-e(.30,.55,lum);base=base*(1-dark[...,None])+cocoa*(lum*1.6)[...,None]*dark[...,None];return c*(1-warm[...,None])+base*warm[...,None]
def cloth(F,spine=SPINE,vs=VS,wide=WIDE,turn=None,flat=1.):
    """the same cloth, laid along a line from his neck. turn: how far down it has changed colour (None: not at all)"""
    o,h,w=F['o'],F['h'],F['w'];k=2;yy,xx=np.mgrid[:h:k,:w:k].astype(np.float32);sp=R.spl([(x+o,y) for x,y in spine],60);d=np.gradient(sp,axis=0);ln_=np.r_[0,np.cumsum(np.hypot(*np.diff(sp,axis=0).T))];d/=np.hypot(*d.T)[:,None]
    best=np.full(xx.shape,1e9,np.float32);u=best.copy();v=best.copy()
    for j in range(0,len(sp),4):
        ex,ey=xx-sp[j,0],yy-sp[j,1];q=ex*ex+ey*ey;m=q<best;best[m]=q[m];u[m]=(ln_[j]+ex*d[j,0]+ey*d[j,1])[m];v[m]=(-ex*d[j,1]+ey*d[j,0])[m]
    U=u/ln_[-1]*830;V=v/(wide*(1+1.3*np.exp(-np.clip(U,0,900)/170)))+vs*np.exp(-np.clip(U,0,900)/190);V=np.where(V>0,V/(1+(flat-1)*ss(520,330,U)),V);cx=np.interp(U,*zip(*[(0,345),(120,335),(300,325),(450,285),(600,215),(720,215),(830,285)]));big=lambda z:cv2.resize(np.float32(z),(w,h),interpolation=cv2.INTER_LINEAR)
    cp=np.clip(cv2.remap(F['cape'],big(cx+o+V),big(985-U),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)*big(u>-6)[...,None],0,255)
    if turn is not None:
        U=big(U);m=np.clip(cp[...,3:],1e-3,1);c=np.clip(cp[...,:3]/m,0,255);k_=(ss(0,90,turn-U-16*np.sin(U/30)))[...,None];band=(np.exp(-((turn-U-22)/34)**2)*ss(0,60,turn)*ss(1010,880,turn))[...,None];c=c*(1-k_)+sunn(c)*k_;a_,b_=np.mgrid[:h,:w].astype(np.float32);sc=.5-.25*(np.cos(2*np.pi*(a_+b_)/14)+np.cos(2*np.pi*(a_-b_)/14));c=c+(hx('#ffb878')-c)*np.clip((band[...,0]*.78-sc)*9+.5,0,1)[...,None]*(band>.08)*np.clip(c.mean(2,keepdims=True)/70-.6,0,1);cp=np.dstack([c*m,cp[...,3]])
    return cp
def bend(l,o,S,W0,W1,ramp,b=None):
    """a limb turns and stretches in its joint S so that the paw goes from W0 to W1; near the joint it stays as it was"""
    h,w=l.shape[:2];S=np.float32(S)+(o,0);a0=np.float32(W0)+(o,0)-S;a1=np.float32(W1)+(o,0)-S;L=np.hypot(*a0);t0=a0/L;ang=np.arctan2(a1[1],a1[0])-np.arctan2(a0[1],a0[0]);ang=(ang+np.pi)%(2*np.pi)-np.pi;k=np.clip(np.hypot(*a1)/L,.7,1.45)
    if abs(ang)<1e-3 and abs(k-1)<1e-3: return l
    yy,xx=np.mgrid[:h:2,:w:2].astype(np.float32);ox,oy=xx-S[0],yy-S[1];px,py=ox,oy
    for _ in range(7):
        t=px*t0[0]+py*t0[1];r=ss(0,ramp,t);c,s_=np.cos(ang*r),np.sin(ang*r);qx,qy=c*ox+s_*oy,-s_*ox+c*oy;kk=1+(k-1)*ss(0,ramp*1.4,t);al=qx*t0[0]+qy*t0[1];pr=-qx*t0[1]+qy*t0[0];al=np.where(al>0,al/kk,al);nx,ny=al*t0[0]-pr*t0[1],al*t0[1]+pr*t0[0];px,py=px*.4+nx*.6,py*.4+ny*.6
    big=lambda z:cv2.resize(np.float32(z),(w,h),interpolation=cv2.INTER_LINEAR);return cv2.remap(l,big(px+S[0]),big(py+S[1]),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
# joint, middle of the paw at rest, how long the soft part of the joint is
J=dict(near=((548,1122),(556,1306),90),arm=((412,1190),(430,1470),120),leg=((770,372),(955,262),70),far=((800,470),(960,385),80))
def pose(F,rig=None,tail=0.,head=0.,lid=0.,spine=SPINE,turn=None,flat=1.):
    """rig: phi (how far the thighs have turned), and per limb its joints and what the paw does. tail and head: degrees, lid: 0 open .. 1 shut"""
    o,h,w=F['o'],F['h'],F['w'];rig=rig or M.rest();O=np.array([o,0]);b=F['body'];phi=rig['phi']
    if lid>0: b=wink(b,o,lid)
    if head: b=bend(b,o,(392,1040),(260,1150),turnp((392,1040),(260,1150),head),70)
    if abs(phi)>.05: b=bend(b,o,M.HIP,M.HOCK,turnp(M.HIP,M.HOCK,phi),M.RAMP)
    t=F['tail'] if abs(phi)<=.05 else bend(F['tail'],o,M.HIP,M.HOCK,turnp(M.HIP,M.HOCK,phi),M.RAMP);a=tail      # the tail goes with the rump
    if abs(a)>.05: t=bend(t,o,(590,640),(480,200),turnp((590,640),(480,200),a),330)
    def limb(k):
        r=rig[k];A=[np.add(p,O) for p in M.REST[k]];B=[np.add(p,O) for p in r['at']]
        if k in('near','arm'): return M.tube(F[k],A,B,78 if k=='arm' else 66,h,w,close=r['close'],curl=r['curl'],knuckle=sum(M.BONE[k][:2])+42)
        l=M.tube(F[k],A,B,62,h,w,close=r['close'],curl=r['curl'],knuckle=M.BONE[k][0]+42)
        if k=='far': l=l*np.float32([.80,.80,.80,1])
        return l
    b=over(b,over(limb('arm'),limb('far')));b=over(limb('leg'),b);b=over(limb('near'),b);return cloth(F,spine,turn=turn,flat=flat),np.clip(over(b,t),0,255)
def turnp(S,p,deg): a=np.deg2rad(deg);x,y=p[0]-S[0],p[1]-S[1];return S[0]+x*np.cos(a)-y*np.sin(a),S[1]+x*np.sin(a)+y*np.cos(a)
def wink(b,o,k):
    x0,y0=233+o,1145;n=4;z=b[y0-60:y0+60,x0-50:x0+50].copy();h=np.zeros((480,400),np.uint8);L=h.copy()      # the lid comes from the brow side
    e=R.spl([(0,-30),(9,-14),(12,2),(8,18),(-2,31)],10);br=R.spl([(0,-30),(-9,-12),(-11,4),(-7,20),(-2,31)],10);lidl=e*(1-k)+br*k
    cv2.fillPoly(h,[np.int32((np.r_[e,lidl[::-1]]+(50,60))*n*8)],255,cv2.LINE_AA,3);cv2.polylines(L,[np.int32((lidl+(50,60))*n*8)],False,255,14,cv2.LINE_AA,3);d=lambda q:cv2.resize(q,(100,120),interpolation=cv2.INTER_AREA)[...,None]/255.
    f=np.dstack([np.full((120,100,3),hx('#ee8636')),np.ones((120,100,1))]).astype(np.float32);i=np.dstack([np.full((120,100,3),hx('#3a1a0c')),np.ones((120,100,1))]).astype(np.float32);z=z*(1-d(h))+f*d(h);z=z*(1-d(L))+i*d(L);b=b.copy();b[y0-60:y0+60,x0-50:x0+50]=z;return b
class Seat:                                                      # where he sits in the picture: a point in his drawing (PAW), where it goes, and how he is turned
    def __init__(q,at=AT,th=TH): g=np.deg2rad(th);q.c,q.s=np.cos(g)*SC,np.sin(g)*SC;q.at=at
    def out(q,p): x,y=p[0]-PAW[0],p[1]-PAW[1];return np.array([q.at[0]+q.c*x+q.s*y,q.at[1]-q.s*x+q.c*y])
    def back(q,p): x,y=p[0]-q.at[0],p[1]-q.at[1];d=SC*SC;return np.array([PAW[0]+(q.c*x-q.s*y)/d,PAW[1]+(q.s*x+q.c*y)/d])
    def place(q,l,o): x,y=PAW[0]+o,PAW[1];return warp(blur(l,.45),[[q.c,q.s,q.at[0]-q.c*x-q.s*y],[-q.s,q.c,q.at[1]+q.s*x-q.c*y]],H,W)
def light(im,l,L,I,rr=760,dim=1.,calm=None):
    m=np.clip(l[...,3],0,1);c=np.clip(l[...,:3]/np.maximum(m,1e-3)[...,None],0,255);z=blur(m,5)*.35+blur(m,14)*.4+blur(m,30)*.6;gy,gx=np.gradient(z);k=40;nx,ny=-gx*k,-gy*k;q=np.sqrt(1+nx*nx+ny*ny);nx,ny,nz=nx/q,ny/q,1/q
    dx,dy=L[0]-X,L[1]-Y;d=np.sqrt(dx*dx+dy*dy+150**2);t=I*np.clip((dx*nx+dy*ny+150*nz)/d*.75+.34,0,1)*1.5/(1+(d/rr)**2)*dim
    lum=c.mean(2,keepdims=True)/255;dark=c*np.float32([.30,.27,.36])+BLUE*.16*(lum+.2);mid=c*np.float32([.66,.56,.52]);hi=c*np.float32([1.02,.93,.80])
    a1,a2=np.clip(t*2.3,0,1),np.clip((t-.30)*2.0,0,1);w=.5 if calm is None else np.clip(.5+calm,0,1);f=np.clip(dark,0,255);f=lay(f,mid,soft(SCF<a1)*(1-w)+a1*w);f=lay(f,hi,soft(SCF<a2)*(1-w)+a2*w)
    f=lay(f,INK,np.clip((.40-lum[...,0])*4.5,0,.85))      # ink stays ink
    sky=np.clip(-ny*1.2-.25,0,1)*np.exp(-np.maximum(Y-350,0)/420);f=lay(f,AQD,soft(SCF<sky*.5))
    im=lay(im,INK,soft(cv2.dilate(m,np.ones((5,5))),.7));return lay(im,f,m)
def climber(im,L,I,F=None,seat=None,between=None,dim=.85,**kw):
    F=F or R.FIG;seat=seat or Seat();cp,b=pose(F,**kw);o=F['o'];cp,b=seat.place(cp,o),seat.place(b,o);rt=R.GEO['mid'][-1]['m'];m=np.clip(b[...,3],0,1)
    sh=np.maximum(np.roll(blur(m,8),(-12,16),(0,1))*.75,np.roll(blur(m,3),(-3,7),(0,1))*.95)*rt;im=lay(im,INK,np.clip(sh,0,.85))
    im=light(im,cp,L,I,dim=dim);sh=np.roll(blur(m,7),(8,-6),(0,1))*np.clip(cp[...,3],0,1);im=lay(im,INK,np.clip(sh*.8,0,.62))
    if between: im=between(im)
    hd=kw.get('head',0.);tp=lambda p:turnp((392,1040),p,hd) if hd else p;ex,ey=seat.out(tp((300,1150)));cx,cy=seat.out(CL['c'])
    R.STILL=(cx,cy,46)
    im=light(im,b,L,I,calm=np.clip(np.maximum(1.9-np.hypot(X-ex,Y-ey)/52,1.45-np.hypot(X-cx,Y-cy)/34),0,1));w=np.zeros((H,W),np.uint8);rs=Seat()
    for p in WHISK: cv2.polylines(w,[np.int32(np.array([seat.out(tp(rs.back((440+a/5,1110+b/5)))) for a,b in R.spl(p,14)])*8)],False,255,1,cv2.LINE_AA,3)
    w=np.clip(blur(w/255.,.45)*1.5,0,1);return lay(lay(im,INK,np.clip(blur(w,1.4)*1.3,0,.7)),ORL,w*.8*np.clip(.25+I,0,1))
if __name__=='__main__':
    R.GEO=R.build();R.FIG=fig();R.HERO=climber;n=int(sys.argv[2]) if len(sys.argv)>2 else 40;d=os.path.dirname(os.path.abspath(sys.argv[1]));os.makedirs(d+'/_k',exist_ok=True);R.frame((n,d+'/_k'));Image.open(d+'/_k/%03d.png'%n).save(sys.argv[1])
