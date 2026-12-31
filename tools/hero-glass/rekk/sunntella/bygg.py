"""Sunntella: the hand-over as layers over S.png (scene.py). Working frame: the crop (1220,80) + 1660 px at 1536, the drawing's own.
In the folder: S.png, B.png, jt.png, j1.png. The phone's plate is a straight crop of the desktop plate. Run: scene.py, bygg.py, eksport.py."""
import sys,json,os,cv2,numpy as np
R0=os.environ.get('REPO','/home/user/nottanrop')+'/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import PAD
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import merke as mk                                              # the locked crest, never a copy
N=1536;OX,OY,q=1220,80,1536/1660;ANT,KOL=15,5;cv2.setNumThreads(2);os.makedirs('ut',exist_ok=True)
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);yy,xx=np.mgrid[:N,:N].astype(np.float32);E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
s1=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1)
poly=lambda p,s=1.:G(cv2.resize(cv2.fillPoly(np.zeros((N*2,N*2),np.uint8),[np.int32(np.float32(k)*2) for k in p],255),(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),s)/255
PL=np.asarray(Image.open('S.png').convert('RGB')).astype(np.float32);a=cv2.resize(PL[OY:OY+1660,OX:OX+1660],(N,N),interpolation=cv2.INTER_CUBIC);a0=a.copy()
B0=cv2.resize(np.asarray(Image.open('B.png').convert('RGB')).astype(np.float32)[OY:OY+1660,OX:OX+1660],(N,N),interpolation=cv2.INTER_CUBIC)
# the arm: traced loosely, then only what is him
REG=[(385,780),(389,777),(394,775),(402,776),(409,781),(411,775),(415,773),(424,777),(431,787),(434,794),(434,783),(438,781),(447,784),(454,791),(461,802),(467,809),(476,812),(486,809),(500,805),(515,805),(525,808),(529,803),(537,797),(546,797),(554,801),(560,811),(575,815),(592,824),(612,831),(632,839),(652,846),(672,851),(692,857),(712,872),(722,900),(712,935),(692,952),(668,950),(646,938),(626,923),(606,910),(586,897),(566,882),(550,870),(532,858),(516,851),(500,850),(480,846),(460,841),(440,835),(420,825),(404,811),(391,793)]
r=poly([REG],.6);kj=cv2.erode((r>.5).astype(np.uint8),E(5));df=G(np.abs(a-B0).mean(-1),.8);armf=np.where(kj>0,1,r*s1(df,12,40)).astype(np.float32)          # loose hairs: only what is not the room
def glass(fil,w,x,bunn,tint=1.):                                # premultiplied jar with a soft shadow down to the right
    J=np.asarray(Image.open(fil)).astype(np.float32);k=w/700;rr=np.where((J[...,3]>128).any(1))[0].max()*k;j=np.dstack([J[...,:3]*tint*J[...,3:]/255,J[...,3]/255])
    M=np.float32([[k,0,x-w/2-PAD*k],[0,k,bunn-rr]]);o=cv2.warpAffine(G(j,.42/k-.3),M,(N,N),flags=cv2.INTER_LINEAR);al=o[...,3:]
    sk=G(np.roll(al[...,0],(5,7),(0,1)),6)[...,None]*.45*(1-al);return np.dstack([o[...,:3]+np.float32([30,24,20])*sk,al+sk]),al[...,0]
TR,hj=glass('jt.png',192,474,811,np.float32([.98,.95,.89]));RE,_=glass('j1.png',192,474,811)
JB=poly([[(388,498),(566,498),(566,790),(558,812),(388,812)]],1.5);LUFT=B0                    # the drawn blank jar; behind it, the room itself
# the hand-over: one drawing, moved from the elbow
E0,W0=np.float32([702,905]),np.float32([556,826]);dd=W0-E0;LL=np.hypot(*dd);dd=dd/LL;C=np.float32([474,811])
def vekt(x,y):u=np.clip(((x-E0[0])*dd[0]+(y-E0[1])*dd[1])/LL,0,1);return u*u*(3-2*u)
def T(t):
    sk=1+.23*t;v=np.deg2rad(-1.6*t);Q=np.array([[np.cos(v),-np.sin(v)],[np.sin(v),np.cos(v)]])*sk;M=np.eye(3);M[:2,:2]=Q;M[:2,2]=C+np.array([-26.,8.])*t-Q@C;return M
def felt(M):
    x,y=xx.copy(),yy.copy()
    for _ in range(24):
        v=vekt(x,y);X=M[0,0]*x+M[0,1]*y+M[0,2];Y=M[1,0]*x+M[1,1]*y+M[1,2];x,y=x+.8*(xx-(x+v*(X-x))),y+.8*(yy-(y+v*(Y-y)))
    return x.astype(np.float32),y.astype(np.float32)
Tt=[0,.005,.02,.09,.22,.38,.54,.68,.80,.89,.96,1.015,1.03,1.012,1.0]
s=lambda x,lo,hi:(lambda t:t*t*(3-2*t))(s1(x,lo,hi))
rc=np.clip(G(cv2.dilate(np.maximum(TR[...,3]*(TR[...,3]>.02),armf),E(4)),1.),0,1)*(1-s(xx,640,690))     # nothing laid behind the elbow: it stands still
def ramme(i):
    t=Tt[i];x,y=felt(T(t));rm=lambda v:cv2.remap(v,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);AA=rm(a0).clip(0,255);u=rm(armf).clip(0,1)[...,None];o={}
    for n,J in(('trykk',TR),('rent',RE)):
        if n=='rent' and i<ANT-1:continue
        j=cv2.warpAffine(J,T(t)[:2],(N,N),flags=cv2.INTER_CUBIC).clip(0,255);ja=j[...,3:].clip(0,1);c=j[...,:3]*(1-u)+AA*u;al=ja*(1-u)+u;o['ja']=ja[...,0]*(1-u[...,0]);o[n+'jar']=j[...,:3]*(1-u)
        k=rc[...,None]*(1-al)*(1 if i else 0);o[n]=c+LUFT*k;o['al']=(al+k)[...,0]
    return o
with TP(4) as t:RA=list(t.map(ramme,range(ANT)))
MID,QQ=(869.5,763),1.26
ren=JB[...,None]*(1-armf[...,None]);a=a*(1-ren)+LUFT*ren     # the drawn jar goes
U=mk.inn_i(a*(1-RA[0]['al'][...,None])+RA[0]['trykk'],MID,QQ)
# the cape in Sunntella red: brown -> red-darker, red -> red, cream -> off-white
h_=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
ink=h_('1b1108')
ramp=lambda L,p:np.dstack([np.interp(L,[v[0] for v in p],[v[1][c] for v in p]) for c in range(3)])
K=[(925,682),(922,668),(930,653),(946,646),(962,640),(985,628),(1010,615),(1050,603),(1086,600),(1070,590),(1066,575),(1085,576),(1100,589),(1115,612),(1124,638),(1140,654),(1156,676),(1168,700),(1185,728),(1201,762),(1220,798),(1236,830),(1256,870),(1285,914),(1306,941),(1326,969),(1346,1000),(1365,1031),(1100,1031),(1108,985),(1114,945),(1111,900),(1105,850),(1099,805),(1091,770),(1080,735),(1064,706),(1045,689),(1020,680),(990,675),(965,681),(946,691)]
K2=[(776,690),(793,668),(799,650),(806,642),(821,642),(828,626),(848,613),(862,609),(859,640),(857,660),(850,680),(836,691),(815,681),(800,685),(786,694)]
m=np.maximum(poly([K]),poly([K2]))
a_=a;a=a0
b=cv2.medianBlur(a.clip(0,255).astype(np.uint8),7).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1);L=a@Lw
b9=cv2.medianBlur(a.clip(0,255).astype(np.uint8),13).astype(np.float32);krage=poly([[(925,600),(1090,560),(1130,600),(1090,622),(1020,636),(965,660),(960,690),(915,690)]],2)+poly([[(770,600),(864,600),(864,700),(770,700)]],2);kr=np.clip(1-krage,0,1)*s1(b9[...,1]/np.maximum(b9[...,0],1),.53,.60)*s1(b9[...,0],128,158);ro=(1-kr)*s1(R-Gr,72,104);br=1-kr-ro;kr,ro,br=[G(z.astype(np.float32),1)[...,None] for z in(kr,ro,br)]
# one family, as on the other jars: brown -> red-dark, red -> red, cream -> red-light. Tone from the smoothed drawing, the dots laid back gently
Lb=cv2.bilateralFilter(L.astype(np.float32),9,38,5);Ls=Lb+.55*(L-Lb)
KU=ro*ramp(Ls,[(14,ink),(32,h_('5a1812')),(54,h_('b43024')),(78,h_('e23c2e')),(150,h_('e64a36')),(200,h_('ea766c'))])+br*ramp(Ls,[(12,ink),(28,h_('43120d')),(48,h_('5a1812')),(75,h_('8a251b')),(120,h_('b43024'))])+kr*ramp(Lb+1.15*(L-Lb),[(18,ink),(62,h_('b43024')),(100,h_('ea766c')),(138,h_('f9d8d5')),(172,h_('fcebea')),(205,h_('fbf7f3'))])
a=a_
pels=((R-B>105)&(rel<.62)&(rel>.40)&(R>150)).astype(np.uint8);ute=(m<.5).astype(np.uint8)
for _ in range(3):ute|=cv2.dilate(ute,E(1))&pels
m=np.minimum(m,1-G(ute.astype(np.float32),.8))
for v in((832,670,9),(944,668,10)):m=m*(1-G((np.hypot(xx-v[0],yy-v[1])<v[2]).astype(np.float32),1.2))
al=1-(mk.inn_i(np.full((N,N,3),255.,np.float32),MID,QQ)-mk.inn_i(np.zeros((N,N,3),np.float32),MID,QQ))[...,0]/255;m=m*(1-al)
# out: the desktop plate, and the phone's crop of it
H0,W0_=PL.shape[:2];BX=dict(d=(0,0,W0_,1968),m=(1560,0,2700,2344));A=np.float32([[1/q,0,OX],[0,1/q,OY]])
endr=G(cv2.dilate((np.abs(U-a0).max(-1)>1.5).astype(np.uint8),E(5)).astype(np.float32),2);ned=lambda v:cv2.warpAffine(v,A,(W0_,H0),flags=cv2.INTER_CUBIC)
v=ned(np.dstack([U*endr[...,None],endr]));rom=(PL*(1-v[...,3:])+v[...,:3]).clip(0,255);kk=ned(np.dstack([KU.clip(0,255)*m[...,None],m])).clip(0,255);kk[...,3]=kk[...,3].clip(0,1)
AL=np.max([b['al'] for b in RA],0);ys,xs=np.where(AL>.02);bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);ja=RA[-1]['ja'];ys,xs=np.where(ja>.02);rb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
ut=lambda pm,al,b,s_:(lambda r:np.dstack([r[...,:3]/np.maximum(r[...,3:],1e-3),r[...,3]*255]).clip(0,255).astype(np.uint8))(cv2.resize(np.dstack([pm,al])[b[1]:b[3],b[0]:b[2]],s_,interpolation=cv2.INTER_AREA))
info={}
for c,(x0,y0,x1,y1) in BX.items():
    w,h=x1-x0,y1-y0;f=1 if c=='d' else 752/w;im=Image.fromarray(rom[y0:y1,x0:x1].astype(np.uint8))
    if c=='m':im=im.resize((752,1546),Image.LANCZOS)
    im.save(f'ut/rom-{c}.png');k=kk[y0:y1,x0:x1]
    if c=='m':k=cv2.resize(k,(752,1546),interpolation=cv2.INTER_AREA)
    ys,xs=np.where(k[...,3]>.02);kb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);kw,kh=k.shape[1],k.shape[0];kk_=k[kb[1]:kb[3],kb[0]:kb[2]]
    Image.fromarray(np.dstack([kk_[...,:3]/np.maximum(kk_[...,3:],1e-3),kk_[...,3]*255]).clip(0,255).astype(np.uint8),'RGBA').save(f'ut/kappe-{c}.png')
    fk=.64 if c=='d' else .7;fw,fh=round((bx[2]-bx[0])*fk),round((bx[3]-bx[1])*fk);ark=np.zeros((fh*3,fw*KOL,4),np.uint8)
    for i,b in enumerate(RA):ark[i//KOL*fh:(i//KOL+1)*fh,i%KOL*fw:(i%KOL+1)*fw]=ut(b['trykk'],b['al'],bx,(fw,fh))
    Image.fromarray(ark,'RGBA').save(f'ut/ark-{c}.png');z=1. if c=='d' else .85;Image.fromarray(ut(RA[-1]['rentjar'],ja,rb,(round((rb[2]-rb[0])*z),round((rb[3]-rb[1])*z))),'RGBA').save(f'ut/rent-{c}.png')
    pos=lambda b:[round(float(t),3) for t in((b[0]/q+OX-x0)/w*100,(b[1]/q+OY-y0)/h*100,(b[2]-b[0])/q/w*100,(b[3]-b[1])/q/h*100)]
    info['desktop' if c=='d' else 'mobil']=dict(ark=pos(bx),rent=pos(rb),kappe=[round(float(v),3) for v in(kb[0]/kw*100,kb[1]/kh*100,(kb[2]-kb[0])/kw*100,(kb[3]-kb[1])/kh*100)],rute=[fw,fh])
import fjes
FA,(fw,fh)=fjes.ark(a0);fb=fjes.BOKS
for c,(x0,y0,x1,y1) in BX.items():info['desktop' if c=='d' else 'mobil'].update(fjes=[round(float(t),3) for t in((fb[0]/q+OX-x0)/(x1-x0)*100,(fb[1]/q+OY-y0)/(y1-y0)*100,(fb[2]-fb[0])/q/(x1-x0)*100,(fb[3]-fb[1])/q/(y1-y0)*100)],fjesrute=[fw,fh])
Image.fromarray(FA,'RGBA').save('ut/fjes-d.png');Image.fromarray(FA,'RGBA').save('ut/fjes-m.png')
json.dump(info,open('info.json','w'));print(json.dumps(info))
fr=lambda i,n='trykk':U*(1-RA[i]['al'][...,None])+RA[i][n];UT=fr(14,'rent')*(1-m[...,None])+KU*m[...,None]
Image.fromarray(np.hstack([v[430:970,300:760] for v in(U,fr(4),fr(7),fr(14),UT)]).clip(0,255).astype(np.uint8)).save('se.png')
Image.fromarray(np.hstack([U,UT]).clip(0,255).astype(np.uint8)).resize((2000,1000),1).save('se2.png');Image.fromarray(np.hstack([LUFT[430:970,300:760],(a0*armf[...,None]+np.float32([255,0,255])*(1-armf[...,None]))[430:970,300:760]]).clip(0,255).astype(np.uint8)).save('se3.png')
