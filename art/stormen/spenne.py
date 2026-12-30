"""The crest as he wears it in the approved heroes (home page, djembe, stretching down).   wear(plate, flat) -> plate, mark mask, siren glass mask
It sits in the middle of his open cream chest. The cape hangs behind him; its two red tabs end in a rivet, straps run from them in a V into the crest,
and one strap goes round his ribs. Thin brown outline, no white rim, no buckle. The mark is the real one, only bent and turned, never redrawn."""
import numpy as np,cv2
C=(1432,1572);TILT=-5;WB,HB=99,180                               # middle of the crest on his breastbone, tilt, half width and height
EMB,EW,EH=(1400,1566),122,220                                    # where the flat mark sits in the source plate
INK=(43,18,9);RED=(172,42,20);RDK=(104,26,14);ORA=(250,112,10);CRM=(247,224,186);FUR=(240,122,36)
S=lambda m,s=1.:cv2.GaussianBlur(np.asarray(m,np.float32),(0,0),s)
def spl(p,n=24):                                                 # a soft line through the points
    p=np.float32(p);q=np.r_[p[:1]*2-p[1:2],p,p[-1:]*2-p[-2:-1]];o=[]
    for a,b,c,d in zip(q,q[1:],q[2:],q[3:]):
        t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.r_[np.concatenate(o),p[-1:]]
def nut(p,q): return np.abs(p)-np.clip(1-np.abs(q)**2.1,0,1)**.92+2*np.clip(np.abs(q)-1,0,1)
def wear(P,flat):
    h,w=P.shape[:2];P=P.copy();yy,xx=np.mgrid[:h,:w].astype(np.float32);r=np.random.default_rng(12)
    def put(col,m): P[...,:3]=P[...,:3]*(1-m[...,None])+np.float32(col)*m[...,None]
    def area(p,s=1.): m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(p)*8)],255,cv2.LINE_AA,3);return S(m,s)/255
    def brush(m,p,a,b=None,v=255):                               # a brush line, thick at the start and thin at the end
        b=a if b is None else b;n=len(p);t=np.linspace(a,b,n)[:,None]/2;d=np.gradient(np.float32(p),axis=0);d/=np.hypot(*d.T)[:,None]+1e-6;q=np.c_[-d[:,1],d[:,0]]*t
        cv2.fillPoly(m,[np.int32(np.r_[p+q,(p-q)[::-1]]*8)],v,cv2.LINE_AA,3)
    def hair(m,x,y,dx,dy,wd):                                    # a hair: thin, thick, thin
        t=np.linspace(0,1,11)[:,None];k=r.normal(0,.16);q=np.float32([x,y])+t*np.float32([dx,dy])+t*t*k*np.float32([-dy,dx]);n=np.float32([-dy,dx])/np.hypot(dx,dy)*wd/2*np.sin(np.pi*t**.7)**.9
        cv2.fillPoly(m,[np.int32(np.r_[q+n,(q-n)[::-1]]*8)],255,cv2.LINE_AA,3)
    # 1  the strap and buckle: his side and the cape behind go on, cloned from just above and below
    b=area([(1500,1496),(1766,1496),(1774,1606),(1500,1606)],3);k=np.clip((yy-1500)/100,0,1)[...,None]
    roll=lambda dy:cv2.warpAffine(P[...,:3],np.float32([[1,0,-dy*.17],[0,1,-dy]]),(w,h),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_LINEAR)
    up=cv2.warpAffine(P[...,:3],np.float32([[1,0,-19],[0,1,-112]]),(w,h),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_LINEAR);dn=cv2.warpAffine(P[...,:3],np.float32([[1,0,19],[0,1,112]]),(w,h),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_LINEAR)
    k=k*k*(3-2*k);P[...,:3]=P[...,:3]*(1-b[...,None])+(up*(1-k)+dn*k)*b[...,None]
    li=spl([(1713,1440),(1722,1490),(1735,1540),(1752,1590),(1771,1642)]);put(np.median(P[1540:1580,1785:1815,:3],(0,1)),area(np.r_[li,(li+[46,0])[::-1]],3)*area([(1660,1486),(1860,1486),(1860,1622),(1660,1622)],5))
    m=np.zeros((h,w),np.uint8);brush(m,spl([(1713,1440),(1722,1490),(1735,1540),(1752,1590),(1771,1642)]),21,23);put((86,38,18),S(m,.8)/255*area([(1660,1470),(1800,1470),(1800,1632),(1660,1632)],6))      # the line between his side and the cape
    keep=P[...,:3].copy()                                        # his side and the cape, clean
    # 2  the old badge: cream chest, the orange of his side, short fur in the direction it grows
    con=spl([(1258,1400),(1270,1480),(1280,1560),(1290,1650),(1300,1740),(1316,1850)]);cx=np.interp(yy[:,0],con[:,1],con[:,0])[:,None]
    side=spl([(1500,1300),(1548,1400),(1588,1500),(1612,1600),(1622,1700)]);sx=np.interp(yy[:,0],side[:,1],side[:,0])[:,None]
    old=area([(1262,1330),(1500,1310),(1534,1500),(1540,1640),(1470,1830),(1400,1836),(1322,1800),(1276,1690)],4)
    put(CRM,old*(xx>cx)*(xx<sx));put(FUR,old*np.maximum(xx<=cx,xx>=sx))
    dot=.5-.25*(np.cos(2*np.pi*(xx+yy)/22.)+np.cos(2*np.pi*(xx-yy)/22.));put((150,84,42),S(dot<np.clip((yy-1640)/1500+(cx+34-xx)/300,0,.13),.8)*old*(xx>cx)*(xx<sx))
    L=np.zeros((h,w),np.uint8);H=L.copy();G_=L.copy()
    for y in np.arange(1390,1836,9):
        for _ in range(2):
            c0,s0=np.interp(y,con[:,1],con[:,0]),np.interp(y,side[:,1],side[:,0]);u=r.beta(.55,.55) if y<1700 else r.uniform(.05,.8);x=c0+12+u*(s0-c0-20)
            if old[int(y),int(x)]>.6: hair(L if r.uniform()<.6 else H,x,y,(u-.42)*20+r.normal(0,3),r.uniform(30,64),r.uniform(2.2,4))
    for y in np.arange(1400,1836,8):
        c0=np.interp(y,con[:,1],con[:,0]);hair(L,c0+r.normal(2,3),y,r.uniform(-12,2),r.uniform(30,54),r.uniform(6,10));hair(H,c0+r.normal(14,4),y+6,r.uniform(-8,4),r.uniform(28,46),r.uniform(5,8))
    for y in np.arange(1496,1612,11):                             # cream and orange fur run into each other along his side
        s0=np.interp(y,side[:,1],side[:,0]);hair(H,s0+r.normal(-6,7),y,r.uniform(2,16),r.uniform(34,56),r.uniform(3.5,6));hair(G_,s0+r.normal(4,8),y,r.uniform(-14,2),r.uniform(30,52),r.uniform(3.5,6))
        if r.uniform()<.6: hair(L,s0+r.normal(30,40),y,r.uniform(2,12),r.uniform(24,40),r.uniform(3,5))
    z=np.clip(old*1.6+b,0,1);put(FUR,G_/255.*z);put((255,240,212),H/255.*z);put((104,52,24),L/255.*z)
    # 3  what holds it: straps with an ink edge, a light along the top, dots where they turn away, and a shadow on the fur
    LEA,LIT=(112,46,28),(190,92,52);red=np.median(P[1225:1245,1462:1478,:3].reshape(-1,3),0);body=(P[...,3]>200)
    def strap(pts,a,b,col=LEA,lit=LIT,clip=1.,dark=None):
        c=spl(pts);o=np.zeros((h,w),np.uint8);i=o.copy();l=o.copy();brush(o,c,a+20,b+20);brush(i,c,a,b);d=np.gradient(c,axis=0);d/=np.hypot(*d.T)[:,None]+1e-6;nr=np.c_[d[:,1],-d[:,0]];nr*=np.sign(-nr[len(nr)//2,1]-.3*nr[len(nr)//2,0]);brush(l,(c+nr*a*.27)[4:-4],6,3)
        o,i,l=[S(v,.8)/255*clip for v in(o,i,l)];sh=S(np.roll(o,(13,6),(0,1)),2);put((150,84,42),np.clip(sh-o,0,1)*body*.7);put(INK,o);put(col,i);put(lit,l)
        if dark is not None: put(INK,i*S(dot<np.clip(dark,0,.26),.7))
    inside=np.clip((xx-cx)/6,0,1)
    strap([(1345,1606),(1304,1592),(1262,1566)],40,36,clip=inside,dark=(1322-xx)/90)                           # round his far side
    strap([(1500,1596),(1580,1618),(1664,1612),(1756,1574)],44,36,dark=(xx-1610)/300)                          # round his ribs, under the cape
    cape=area([(1716,1440),(1722,1490),(1735,1540),(1752,1590),(1771,1642),(1900,1642),(1900,1440)],1.2);P[...,:3]=P[...,:3]*(1-cape[...,None])+keep*cape[...,None]
    was=P[...,:3].copy();strap([(1466,1225),(1459,1300),(1461,1380),(1466,1455)],38,42,dark=(1318-yy)/170)
    tabR=area(np.float32([(456,96),(424,124),(402,180),(389,240),(384,280),(392,298),(412,304),(431,298),(441,270),(450,220),(464,160),(470,110),(520,96),(520,60),(456,60)])+(1050,980),.8);up=np.maximum(tabR,(yy<1262)*(xx>1478)*1.);P[...,:3]=P[...,:3]*(1-up[...,None])+was*up[...,None]      # it comes out from under the red tab of the cape
    strap([(1262,1408),(1318,1462),(1385,1528)],42,42,dark=(1318-xx)/110)
    # the end of the cape on his far shoulder: folded red cloth, like the one on the near shoulder
    CLO=(214,52,24);q=np.r_[spl([(1196,1318),(1196,1352),(1214,1394),(1238,1430),(1268,1452)]),spl([(1290,1452),(1310,1434),(1308,1406),(1286,1378),(1264,1346),(1254,1318)])]
    k=np.clip((yy-1320)/14,0,1);m=np.zeros((h,w),np.uint8);brush(m,np.r_[q,q[:2]],20,20);put(INK,m/255.*k);put(CLO,area(q,.8)*k)
    put(RDK,area(np.r_[spl([(1200,1330),(1212,1380),(1250,1430),(1280,1446)]),spl([(1262,1420),(1232,1380),(1220,1330)])],.8)*k*S(dot<.34,.7))
    m=np.zeros((h,w),np.uint8);brush(m,spl([(1232,1322),(1246,1362),(1272,1398)]),8,3);brush(m,spl([(1214,1334),(1226,1376),(1252,1410)]),6,2);put(INK,m/255.*k)
    for c,s in((12,INK),(7,CRM)): m=np.zeros((h,w),np.uint8);cv2.circle(m,(1284,1426),c,255,-1,cv2.LINE_AA);put(s,m/255.)
    g=tabR*np.clip((P[...,0]-P[...,2]-60)/60,0,1)*(P[...,1]<110);P[...,:3]=P[...,:3]*(1-g[...,None])+np.clip(P[...,:3]*np.float32([1.12,1.35,1.])+np.float32([6,4,2]),0,255)*g[...,None]
    # 4  the crest: the real mark bent over his chest, a thin ink edge, a shadow under it
    a=np.deg2rad(TILT);dx,dy=xx-C[0],yy-C[1];p,q=dx*np.cos(a)+dy*np.sin(a),-dx*np.sin(a)+dy*np.cos(a)
    ring=lambda g:nut(p/(WB+g),q/(HB+g*1.35))<0
    put((92,44,22),S(nut((p-10)/(WB+11),(q-14)/(HB+15))<0,2)*body*.8);put(INK,S(ring(11),1.))
    m=np.clip(p/WB,-1.2,1.2);th=np.arcsin(np.clip(m*.86,-1,1))/np.arcsin(.86);mu=np.float32(EMB[0]+th*EW*.965-3*(1-m*m));mv=np.float32(EMB[1]+q/HB*EH*.965)
    art=np.dstack([cv2.remap(flat[...,k],mu,mv,cv2.INTER_AREA) for k in range(3)]);e=nut(th,q/HB);E=S(e<-.03,1.)
    P[...,:3]=P[...,:3]*(1-E[...,None])+np.clip(art*(1.05-.16*np.clip(m,0,1)-.10*np.clip(q/HB,0,1))[...,None],0,255)*E[...,None];put((96,44,20),E*S(dot<np.clip((p/WB-.5)*.42+(q/HB)*.05,0,.24),.7)*.7)      # it turns away from us on the right, in dots like his fur
    G=S((art[...,0]>150)&(art[...,1]<75)&(e<-.05)&(np.abs(q)<HB*.6),1.)
    return P,E*255,G*255
