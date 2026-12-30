"""The mark has a job: it is the clasp that holds his cape shut.   wear(plate, flat) -> plate, mark mask, siren glass mask
Old badge, buckle and strap are taken off, his chest gets its fur back, the cape is gathered from both sides into the clasp.
The mark itself is the real one, only bent and turned, never redrawn."""
import numpy as np,cv2
C=(1380,1470);TILT=-5;WB,HB=80,150                               # middle of the clasp at the root of his throat, tilt, half width and height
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
    # 3  the cape: it lies over both shoulders, its folds fan out from the clasp and run on into the cape behind him
    fold=np.zeros((h,w),np.uint8);edge=fold.copy()
    neckR=spl([(1446,1128),(1432,1220),(1420,1300),(1408,1360),(1390,1400)]);topR=spl([(1508,1058),(1522,1128),(1562,1196),(1630,1246),(1718,1276)]);endR=spl([(1718,1276),(1719,1340),(1722,1410),(1732,1504)])
    hemR=spl([(1732,1504),(1706,1456),(1650,1438),(1570,1456),(1490,1506),(1410,1580)])
    neckL=spl([(1258,1302),(1276,1340),(1304,1378),(1350,1404)]);endL=spl([(1192,1290),(1170,1346),(1164,1408),(1172,1466),(1196,1512)]);hemL=spl([(1196,1512),(1230,1544),(1284,1566),(1350,1590)])
    R_=np.r_[neckR[::-1],topR,endR,hemR];L_=np.r_[neckL,hemL[::-1],endL[::-1]]
    for q,dr,hem,cen in((L_,(2,17),hemL,(1310,1470)),(R_,(4,20),hemR,(1450,1460))):
        cl=area(q,1.2);body=(P[...,3]>200);put((132,70,34),S(area(q+np.float32(dr),1.),2)*(1-cl)*body*(yy>1400)*.9)      # the shadow it throws on his fur
        put(RED,cl);up_=np.float32([0,-13]);put(ORA,area(np.r_[hem,(hem+up_)[::-1]],1.)*cl);brush(edge,hem+up_,5,5)        # the lining shows along the hem
    def fan(o,g,sag): o,g=np.float32(o),np.float32(g);m=(o+g)/2+np.float32([0,sag]);return spl([o,m,g],40)
    FR=[fan(o,g,s) for o,g,s in(((1436,1392),(1530,1150),20),((1452,1424),(1640,1254),26),((1460,1456),(1718,1330),26),((1460,1490),(1722,1396),16))]
    FL=[fan(o,g,s) for o,g,s in(((1316,1418),(1206,1312),16),((1304,1456),(1172,1400),18),((1302,1496),(1180,1462),14))]
    wedge=lambda f,k,d,a=0:np.r_[f[a:],(f+np.float32(d)*np.linspace(0,1,len(f))[:,None]**k)[a:][::-1]]
    cl=np.maximum(area(R_,1.2),area(L_,1.2))
    for f,d in((FR[0],(26,30)),(FR[1],(-2,44)),(FR[2],(0,46)),(FR[3],(0,40)),(FL[0],(-14,34)),(FL[1],(0,40)),(FL[2],(4,36))):      # each fold: ink in the depth, dotted shade under it, light on the next ridge
        put(RDK,area(wedge(f,.8,d),1.)*cl*S(dot<.3,.8));brush(fold,f,17,2)
    for f,d in((FR[0],(-26,-26)),(FR[1],(-8,-34)),(FR[2],(0,-30)),(FR[3],(0,-26)),(FL[0],(12,-22)),(FL[1],(0,-28)),(FL[2],(0,-26))): put((212,66,32),area(wedge(f+np.float32(d)*.55,.7,np.float32(d)*.5,22),1.)*cl)
    for q,a in((neckR,11),(topR,8),(hemR,12),(neckL,11),(endL,11),(hemL,12)): brush(edge,q,a,a)
    brush(edge,endR[30:],2,13);put(INK,fold/255.*cl);put(INK,edge/255.);P[...,3]=np.maximum(P[...,3],np.maximum(edge,cl*255*(xx<1300)))
    dark=np.zeros((h,w),np.uint8)                                # a few loose hairs down his shoulder; never a row, or the arm looks like a sleeve
    for x,up,l in((1548,66,30),(1572,38,26),(1590,92,34),(1612,52,30),(1636,84,36),(1650,36,26),(1672,64,34),(1690,98,38),(1696,40,28)):
        hair(dark,x,np.interp(x,topR[:,0],topR[:,1])-up,r.uniform(2,10),l,r.uniform(3,4.5))
    put(INK,dark/255.)
    # 4  the clasp: ink, cream enamel rim, ink, and the real mark bent over a soft dome
    a=np.deg2rad(TILT);dx,dy=xx-C[0],yy-C[1];p,q=dx*np.cos(a)+dy*np.sin(a),-dx*np.sin(a)+dy*np.cos(a)
    ring=lambda g:nut(p/(WB+g),q/(HB+g*1.35))<0
    put((92,42,18),S(nut((p-9)/(WB+16),(q-15)/(HB+22))<0,3)*(P[...,3]>200)*.75)
    put(INK,S(ring(21),1.));put((238,208,162),S(ring(13),1.));put(INK,S(ring(3),1.));put((196,140,86),S(ring(13)&~ring(3)&(p+q*.35>22),1.)*.8)
    m=np.clip(p/WB,-1.2,1.2);th=np.arcsin(np.clip(m*.86,-1,1))/np.arcsin(.86);mu=np.float32(EMB[0]+th*EW*.965-3*(1-m*m));mv=np.float32(EMB[1]+q/HB*EH*.965)
    art=np.dstack([cv2.remap(flat[...,k],mu,mv,cv2.INTER_AREA) for k in range(3)]);e=nut(th,q/HB);E=S(e<-.03,1.)
    P[...,:3]=P[...,:3]*(1-E[...,None])+np.clip(art*(1.05-.16*np.clip(m,0,1)-.10*np.clip(q/HB,0,1))[...,None],0,255)*E[...,None]
    G=S((art[...,0]>150)&(art[...,1]<75)&(e<-.05)&(np.abs(q)<HB*.6),1.)
    return P,E*255,G*255
