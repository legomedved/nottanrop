"""Pistasjel: the hand-over, built once per plate (desktop, phone), since the two skies and trees differ.
Working frame: the crop (1330,620)-(2830,2120) of -desktop-2x.webp at 1536 px. In the folder: a.png (the drawing after reg.py),
d-for.webp and m-for.webp (the ORIGINAL scenes, git show cba58af:assets/...), nan-glass-pistasjel-85g-drypp.webp (glassbilde.py).
Run: python3 bygg.py d & python3 bygg.py m, then eksport.py."""
import sys,json,os,cv2,numpy as np
R0=os.environ.get('REPO','/home/user/nottanrop')+'/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import trykk,PAD
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
import merke as mk                                              # the locked crest, never a copy
c_=sys.argv[1];N=1536;OX,OY,q=1330,620,1.024;ANT,KOL=15,5;cv2.setNumThreads(2);os.makedirs('ut',exist_ok=True)
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);yy,xx=np.mgrid[:N,:N].astype(np.float32)
E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
poly=lambda p,s=1.:G(cv2.resize(cv2.fillPoly(np.zeros((N*2,N*2),np.uint8),[np.int32(np.float32(k)*2) for k in p],255),(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),s)/255
D0=np.asarray(Image.open('d-for.webp').convert('RGB'));M0=np.asarray(Image.open('m-for.webp').convert('RGB'))
A=np.float32([[1/q,0,OX],[0,1/q,OY]])
if c_=='m':                                                     # desktop plate -> phone plate, found from the drawing itself
    sf=cv2.SIFT_create(6000);gy=lambda v:cv2.cvtColor(v,cv2.COLOR_RGB2GRAY);w0=cv2.resize(D0[600:2218,1200:2880],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    k1,d1=sf.detectAndCompute(gy(w0),None);k2,d2=sf.detectAndCompute(gy(M0),None);mm=[m for m,n in cv2.BFMatcher().knnMatch(d1,d2,k=2) if m.distance<.7*n.distance]
    p1=np.float32([k1[m.queryIdx].pt for m in mm])*2+[1200,600];p2=np.float32([k2[m.trainIdx].pt for m in mm]);T0,inl=cv2.estimateAffine2D(p1.astype(np.float32),p2,ransacReprojThreshold=2)
    print('phone',len(mm),int(inl.sum()),T0.round(4).tolist());A=(T0@np.vstack([A,[0,0,1]])).astype(np.float32)
PL=(D0 if c_=='d' else M0).astype(np.float32);h,w=PL.shape[:2];z=float(np.hypot(A[0,0],A[1,0]));sg=max(.01,.42/z-.25)
P0=cv2.warpAffine(PL,A,(N,N),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
Pd=cv2.warpAffine(D0.astype(np.float32),np.float32([[1/q,0,OX],[0,1/q,OY]]),(N,N),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
a=np.asarray(Image.open('a.png').convert('RGB')).astype(np.float32)
# the scene stays the original plate wherever neither the old nor the new figure stands
df=G(np.abs(a-Pd).mean(-1),6);fig=(df>32).astype(np.uint8);fig[:60]=0;n,l,st,_=cv2.connectedComponentsWithStats(fig);fig=np.isin(l,[i for i in range(1,n) if st[i,4]>4000]).astype(np.uint8)
cn,_=cv2.findContours(cv2.morphologyEx(fig,cv2.MORPH_CLOSE,E(20)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);fig=cv2.dilate(cv2.drawContours(np.zeros_like(fig),cn,-1,1,-1),E(16));fig[92:500,132:542]=1   # the old jar stood a little higher on the phone
def membran(d,inn,n=6000):                                      # values at the edge carried smoothly inwards
    u=np.where(inn[...,None],0,d).astype(np.float32);u[inn]=d[~inn].mean(0)
    for _ in range(n):u=np.where(inn[...,None],cv2.blur(u,(3,3),borderType=cv2.BORDER_REPLICATE),d)
    return cv2.resize(u,(N,N),interpolation=cv2.INTER_CUBIC)
sm=lambda v:cv2.resize(G(v,14),(192,192),interpolation=cv2.INTER_AREA);lite=lambda m:cv2.resize(m,(192,192),interpolation=cv2.INTER_NEAREST)>0
ma=G(fig.astype(np.float32),12)[...,None];a=(a+membran(sm(P0)-sm(a),lite(cv2.dilate(fig,E(10)))))*ma+P0*(1-ma)
# a calm mouth: the raised corner comes down level (Lego, 30 Dec: calm, never pleased with himself)
s=lambda x,lo,hi:(lambda t:t*t*(3-2*t))(np.clip((x-lo)/(hi-lo),0,1))
dy=6.5*s(xx,574,608)*(1-s(xx,612,650))*np.exp(-((yy-389)/17)**2);a=cv2.remap(a,xx,yy-dy,cv2.INTER_CUBIC)
# the arm: orange or ink inside a loose outline, biggest piece, holes filled
REG=[(163,464),(174,462),(184,465),(196,462),(206,468),(213,468),(222,478),(230,488),(243,493),(262,493),(285,494),(303,489),(312,496),(318,512),(345,540),(385,578),(425,604),(456,622),(478,628),(500,642),(516,668),(518,694),(500,712),(470,730),(445,724),(412,704),(385,676),(362,648),(338,612),(318,580),(300,558),(282,536),(262,526),(222,514),(190,500),(172,480)]
r=(poly([REG],.3)>.5).astype(np.uint8);b=G(a,.7);R,Gr,B=b[...,0],b[...,1],b[...,2];arm=(((R-B>118)&(Gr/np.maximum(R,1)<.68)|(b@Lw<118))&(r>0)).astype(np.uint8)
arm[(yy<489)&(xx>232)&(xx<298)]=0;arm=cv2.morphologyEx(arm,cv2.MORPH_CLOSE,E(3))&r;n,l,st,_=cv2.connectedComponentsWithStats(arm);arm=(l==1+st[1:,4].argmax()).astype(np.uint8)
hl=1-arm;n,l,st,_=cv2.connectedComponentsWithStats(hl)
for i in range(1,n):
    if st[i,4]<3000:arm[l==i]=1
armf=G(arm.astype(np.float32),.8)
f=Image.open('nan-glass-pistasjel-85g-drypp.webp').convert('RGBA');PI=[(112,122,54),(154,168,74),(190,198,122),(216,220,164)]
def glass(rent,JW=309,x=161,y=202):
    J=np.asarray(trykk(f,700,14,10,PI,rent=rent,etikett=(.285,.905),gleam=(.062,.082))).astype(np.float32);k=JW/700
    j=np.dstack([J[...,:3]*J[...,3:]/255,J[...,3]/255]);W_,H_=round(j.shape[1]*k),round(j.shape[0]*k);j=cv2.resize(j,(W_,H_),interpolation=cv2.INTER_AREA);X,Y=round(x-PAD*k),round(y-PAD*k)
    o=np.zeros((N,N,4),np.float32);o[Y:Y+H_,X:X+W_]=j;return o
with TP(2) as t:TR,RE=t.map(glass,[False,True])
# the air behind arm and jar, for the slivers they leave as they move: smooth tone plus the sky's own grain from beside it
bak=cv2.dilate(((TR[...,3]>.02)|(arm>0)|((xx>172)&(xx<470)&(yy>198)&(yy<494))).astype(np.uint8),E(12));lav=np.where(bak[...,None]>0,0,a);wt=G(1-bak.astype(np.float32),10)[...,None]
fyll=membran(cv2.resize(G(lav.astype(np.float32),10)/np.maximum(wt,.02),(192,192),interpolation=cv2.INTER_AREA),lite(cv2.dilate(bak,E(4))));hp=a-G(a,9);korn=np.roll(hp[520:640,30:150],0);korn=np.tile(np.vstack([np.hstack([korn,korn[:,::-1]]),np.hstack([korn[::-1],korn[::-1,::-1]])]),(7,7,1))[:N,:N]
bm=G(bak.astype(np.float32),2)[...,None];LUFT=a*(1-bm)+(fyll+korn)*bm
jb=G(cv2.dilate(((TR[...,3]>.02)|((xx>172)&(xx<466)&(yy>198)&(yy<492))).astype(np.uint8),E(9)).astype(np.float32),2)*(1-G(cv2.dilate(arm,E(2)).astype(np.float32),.8));a=a*(1-jb[...,None])+LUFT*jb[...,None]   # no trace of the drawn jar beside the real one
# the hand-over: one drawing, moved from the elbow
E0,W0=np.float32([462,672]),np.float32([322,545]);dd=W0-E0;LL=np.hypot(*dd);dd=dd/LL;C=np.float32([250,490])
def vekt(x,y):u=np.clip(((x-E0[0])*dd[0]+(y-E0[1])*dd[1])/LL,0,1);return u*u*(3-2*u)
def T(t):
    sk=1+.2*t;v=np.deg2rad(-2.*t);Q=np.array([[np.cos(v),-np.sin(v)],[np.sin(v),np.cos(v)]])*sk;M=np.eye(3);M[:2,:2]=Q;M[:2,2]=C+np.array([-34.,2.])*t-Q@C;return M
def felt(M):
    x,y=xx.copy(),yy.copy()
    for _ in range(24):
        v=vekt(x,y);X=M[0,0]*x+M[0,1]*y+M[0,2];Y=M[1,0]*x+M[1,1]*y+M[1,2];x,y=x+.8*(xx-(x+v*(X-x))),y+.8*(yy-(y+v*(Y-y)))
    return x.astype(np.float32),y.astype(np.float32)
Tt=[0,.005,.02,.09,.22,.38,.54,.68,.80,.89,.96,1.015,1.03,1.012,1.0]
hvil=np.maximum(TR[...,3],armf);rc=np.clip(G(cv2.dilate(hvil,E(4)),1.),0,1)*(1-s(xx,440,470)*(yy>560))   # nothing laid behind the elbow: it stands still
def ramme(i):
    t=Tt[i];x,y=felt(T(t));rm=lambda v:cv2.remap(v,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);AA=rm(a).clip(0,255);u=rm(armf).clip(0,1)[...,None];o={}
    for n,J in(('trykk',TR),('rent',RE)):
        if n=='rent' and i<ANT-1:continue
        j=cv2.warpAffine(J,T(t)[:2],(N,N),flags=cv2.INTER_CUBIC).clip(0,255);ja=j[...,3:].clip(0,1);c=j[...,:3]*(1-u)+AA*u;al=ja*(1-u)+u;o['ja']=ja[...,0]*(1-u[...,0]);o[n+'jar']=j[...,:3]*(1-u)
        k=rc[...,None]*(1-al)*(1 if i else 0);o[n]=c+LUFT*k;o['al']=(al+k)[...,0]
    return o
with TP(4) as t:RA=list(t.map(ramme,range(ANT)))
MID,QQ=(604.5,619),1.42
U=mk.inn_i(a*(1-RA[0]['al'][...,None])+RA[0]['trykk'],MID,QQ)
# the cape in pistachio
h_=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
Q=dict(darkest=h_('373921'),dark=h_('939858'),base=h_('b8be6e'),light=h_('cdd29a'),lighter=h_('f0f1e1'),lightest=h_('f7f8ef'));ink=h_('1b1108')
ramp=lambda L,p:np.dstack([np.interp(L,[v[0] for v in p],[v[1][c] for v in p]) for c in range(3)])
K=[(658,518),(668,490),(690,474),(740,452),(800,436),(870,438),(960,402),(1060,357),(1160,335),(1240,337),(1310,362),(1380,417),(1440,497),(1477,580),(1486,640),(1476,706),(1455,662),(1410,622),(1360,607),(1300,617),(1262,652),(1235,694),(1215,702),(1180,682),(1120,667),(1060,657),(980,662),(930,684),(890,712),(864,728),(858,690),(843,620),(826,566),(806,535),(778,521),(745,517),(700,529),(676,534)]
K2=[(558,514),(575,494),(602,470),(616,474),(606,504),(590,524),(566,530)];m=poly([K,K2])
L=a@Lw;b=cv2.medianBlur(a.clip(0,255).astype(np.uint8),11).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1);s1=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1)
kr=s1(B,95,135)*s1(rel,.72,.82);o=s1(rel,.42,.52)*(1-kr)*s1(R,110,150);ro=1-kr-o;kr,o,ro=[G(v.astype(np.float32),1.6)[...,None] for v in(kr,o,ro)]
KU=ro*ramp(L,[(20,ink),(45,Q['darkest']),(72,Q['dark']*.68),(98,Q['dark']),(140,Q['base']),(190,Q['lighter'])])+o*ramp(L,[(20,ink),(50,Q['darkest']),(100,Q['base']),(145,Q['light']),(180,Q['lighter']),(220,Q['lightest'])])+kr*ramp(L,[(20,ink),(80,Q['dark']),(150,Q['lighter']),(240,Q['lightest'])])
ute=(m<.5).astype(np.uint8);lys=(L>78).astype(np.uint8)
for _ in range(9):ute|=cv2.dilate(ute,E(1))&lys
m=np.minimum(m,1-G(ute.astype(np.float32),.9));m=m*(1-G((np.hypot(xx-689.5,yy-508.5)<9.5).astype(np.float32),1.));al=1-(mk.inn_i(np.full((N,N,3),255.,np.float32),MID,QQ)-mk.inn_i(np.zeros((N,N,3),np.float32),MID,QQ))[...,0]/255;m=m*(1-al)
# out to the plate
ned=lambda v:cv2.warpAffine(G(v,sg),A,(w,h),flags=cv2.INTER_LINEAR)
endr=cv2.dilate(((G(np.abs(U-P0).max(-1),3)>3.)&(cv2.dilate(fig,E(26))>0)).astype(np.uint8),E(9));kant=np.zeros((N,N),np.float32);kant[14:-14,14:-14]=1;mk_=G(np.maximum(endr,fig).astype(np.float32)*kant,5)*kant
v=ned(np.dstack([U*mk_[...,None],mk_]));rom=PL*(1-v[...,3:])+v[...,:3];Image.fromarray(rom.clip(0,255).astype(np.uint8)).save(f'ut/rom-{c_}.png')
kk=ned(np.dstack([KU.clip(0,255)*m[...,None],m]));al=kk[...,3];ys,xs=np.where(al>.02);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
Image.fromarray(np.dstack([kk[...,:3]/np.maximum(al,1e-3)[...,None],al*255])[y0:y1,x0:x1].clip(0,255).astype(np.uint8),'RGBA').save(f'ut/kappe-{c_}.png')
AL=np.max([b['al'] for b in RA],0);ys,xs=np.where(AL>.02);bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);fk=.6 if c_=='d' else z;fw,fh=round((bx[2]-bx[0])*fk),round((bx[3]-bx[1])*fk)
def pos(v):p=[A@np.float32([v[0],v[1],1]),A@np.float32([v[2],v[3],1])];return[round(float(t),3) for t in(p[0][0]/w*100,p[0][1]/h*100,(p[1]-p[0])[0]/w*100,(p[1]-p[0])[1]/h*100)]
ut=lambda pm,al,b,s_:(lambda r:np.dstack([r[...,:3]/np.maximum(r[...,3:],1e-3),r[...,3]*255]).clip(0,255).astype(np.uint8))(cv2.resize(np.dstack([pm,al])[b[1]:b[3],b[0]:b[2]],s_,interpolation=cv2.INTER_AREA))
ark=np.zeros((fh*3,fw*KOL,4),np.uint8)
for i,b in enumerate(RA):ark[i//KOL*fh:(i//KOL+1)*fh,i%KOL*fw:(i%KOL+1)*fw]=ut(b['trykk'],b['al'],bx,(fw,fh))
Image.fromarray(ark,'RGBA').save(f'ut/ark-{c_}.png')
ja=RA[-1]['ja'];ys,xs=np.where(ja>.02);rb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);z2=.85 if c_=='d' else z*1.3;Image.fromarray(ut(RA[-1]['rentjar'],ja,rb,(round((rb[2]-rb[0])*z2),round((rb[3]-rb[1])*z2))),'RGBA').save(f'ut/rent-{c_}.png')
json.dump(dict(ark=pos(bx),rent=pos(rb),kappe=[round(float(v),3) for v in(x0/w*100,y0/h*100,(x1-x0)/w*100,(y1-y0)/h*100)],rute=[fw,fh]),open(f'info-{c_}.json','w'));print(c_,open(f'info-{c_}.json').read(),'z',round(z,3))
# looks: rest, middle, out; the mouth; the arm mask
fr=lambda i,n='trykk':(U*(1-RA[i]['al'][...,None])+RA[i][n]);UT=fr(14,'rent')*(1-m[...,None])+KU*m[...,None]
Image.fromarray(np.hstack([U,fr(7),UT])[100:800,:].clip(0,255).astype(np.uint8)).resize((2304,350),1).save(f'se-{c_}.png')
g=[v[120:760,60:700] for v in(U,fr(5),fr(9),UT)];Image.fromarray(np.vstack([np.hstack(g[:2]),np.hstack(g[2:])]).clip(0,255).astype(np.uint8)).save(f'se2-{c_}.png')
Image.fromarray(np.hstack([U[300:440,500:680],(LUFT[420:760,140:620][::1,::1])[100:240,150:330],(a*arm[...,None])[460:600,150:330]]).clip(0,255).astype(np.uint8)).resize((1620,420),3).save(f'se3-{c_}.png')
