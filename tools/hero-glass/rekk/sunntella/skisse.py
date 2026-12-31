"""Sunntella sketch: the drawing over the untouched room, the real 350 g jar on the palm, the locked crest; rest and hand-over stills."""
import sys,cv2,numpy as np
R0='/home/user/nottanrop/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import PAD,trykk
from PIL import Image
import merke as mk,os
N=1536;G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);yy,xx=np.mgrid[:N,:N].astype(np.float32);E_=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
les=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
a,P=les('a.png'),les('ref-rom.png');D=les('plate-d.png');HP=les('ref-rom.png')
def poly(p,s=.8):
    b=np.zeros((N*4,N*4),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(p)*4)],255);return G(cv2.resize(b,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),s)/255
# where he is: outline of the difference, closed and filled; everything outside is the room as it was
df=G(np.abs(a-P).mean(-1),5);f=(df>30).astype(np.uint8);f[1110:]=0;f[:200]=0;f[950:,:880]=0;f[880:,:640]=0
n,l,st,_=cv2.connectedComponentsWithStats(f);f=np.isin(l,[i for i in range(1,n) if st[i,4]>3000]).astype(np.uint8)
cn,_=cv2.findContours(cv2.morphologyEx(f,cv2.MORPH_CLOSE,E_(16)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);f=cv2.drawContours(np.zeros_like(f),cn,-1,1,-1)
for q in([(775,960),(790,700),(1100,600),(1180,700),(1300,600),(1500,640),(1522,780),(1500,960),(1480,1028),(880,1028),(850,940)],[(668,1045),(690,1000),(698,960),(730,944),(845,948),(866,985),(862,1010),(880,1035),(866,1176),(690,1176)]):cv2.fillPoly(f,[np.int32(q)],1)      # body, cape and tail whole; the jam jar in front comes along
f=cv2.dilate(f,E_(9))
a=a+.35*(a-G(a,1.2));ma=G(f.astype(np.float32),4)[...,None];
a=a*ma+P*(1-ma);Image.fromarray(f*255).save('fig.png')
hand=poly([(386,779),(389,777),(394,775),(402,776),(409,781),(411,775),(415,773),(424,777),(431,787),(434,794),(434,783),(438,781),(447,784),(454,791),(461,802),(467,809),(476,812),(486,809),(500,805),(515,805),(525,808),(529,803),(537,797),(546,798),(553,803),(558,812),(562,845),(480,850),(440,840),(418,826),(398,803)],.6)
# the drawn blank jar goes away, the wall and the window post carry on behind
g_=poly([(394,500),(562,500),(562,790),(556,806),(394,806)],1.5)[...,None]*(1-hand[...,None]);a=a*(1-g_)+P*g_
f0=Image.open('nan-glass-sunntella-350g-marked.webp').convert('RGBA');AK=[(180,48,36),(226,60,46),(234,118,108),(249,216,213)]
J=[np.asarray(trykk(f0,700,18,11,AK,gleam=(.052,.074),rent=z)).astype(np.float32) for z in(False,True)]
def sett(g,z,w,x,bunn):
    j=J[z];k=w/700;h,b=round(j.shape[0]*k),round(j.shape[1]*k);pm=np.dstack([j[...,:3]*j[...,3:]/255,j[...,3:]/255]);pm=cv2.resize(pm,(b,h),interpolation=cv2.INTER_AREA)
    r=np.where((pm[...,3]>.5).any(1))[0];X=round(x-w/2-PAD*k);Y=round(bunn-r.max());al=np.zeros((N,N),np.float32);c=np.zeros((N,N,3),np.float32);al[Y:Y+h,X:X+b]=pm[...,3];c[Y:Y+h,X:X+b]=pm[...,:3]
    if not z:c=c*np.float32([.98,.95,.89])
    fri=1-hand;sk=G(np.roll(al,(6,9),(0,1)),6)*.42*fri;kon=G(np.roll(al,(5,1),(0,1)),3)*hand*np.clip((yy-797)/6,0,1)*np.clip((826-yy)/16,0,1)*.6
    g=g*(1-sk[...,None])+np.float32([70,14,8])*sk[...,None];g=g*(1-kon[...,None])+np.float32([58,26,10])*kon[...,None]
    m=(al*fri)[...,None];return g*(1-m)+c*fri[...,None]
MID,Q=(869.5,763),1.26
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
K=[(925,682),(922,668),(930,653),(946,646),(962,640),(985,628),(1010,615),(1050,603),(1086,600),(1070,590),(1066,575),(1085,576),(1100,589),(1115,612),(1124,638),(1140,654),(1156,676),(1168,700),(1185,728),(1201,762),(1220,798),(1236,830),(1256,870),(1285,914),(1306,941),(1326,969),(1346,1000),(1365,1031),(1100,1031),(1108,985),(1114,945),(1111,900),(1105,850),(1099,805),(1091,770),(1080,735),(1064,706),(1045,689),(1020,680),(990,675),(965,681),(946,691)]
K2=[(776,690),(793,668),(799,650),(806,642),(821,642),(828,626),(848,613),(862,609),(859,640),(857,660),(850,680),(836,691),(815,681),(800,685),(786,694)]
m=np.maximum(poly(K),poly(K2))
b=cv2.medianBlur(a.clip(0,255).astype(np.uint8),7).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1);s=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1);L=a@Lw
b9=cv2.medianBlur(a.clip(0,255).astype(np.uint8),13).astype(np.float32);krage=poly([(925,600),(1090,560),(1130,600),(1090,622),(1020,636),(965,660),(960,690),(915,690)],2)+poly([(770,600),(864,600),(864,700),(770,700)],2);kr=np.clip(1-krage,0,1)*s(b9[...,1]/np.maximum(b9[...,0],1),.53,.60)*s(b9[...,0],128,158);ro=(1-kr)*s(R-Gr,72,104);br=1-kr-ro;kr,ro,br=[G(z.astype(np.float32),1)[...,None] for z in(kr,ro,br)]
ink=h('1b1108');ramp=lambda L,q:np.dstack([np.interp(L,[p[0] for p in q],[p[1][c] for p in q]) for c in range(3)])
# one family, as on the other jars: brown -> red-dark, red -> red, cream -> red-light. Tone from the smoothed drawing, the dots laid back gently
Lb=cv2.bilateralFilter(L.astype(np.float32),9,38,5);Ls=Lb+.55*(L-Lb)
u=ro*ramp(Ls,[(14,ink),(32,h('5a1812')),(54,h('b43024')),(78,h('e23c2e')),(150,h('e64a36')),(200,h('ea766c'))])+br*ramp(Ls,[(12,ink),(28,h('43120d')),(48,h('5a1812')),(75,h('8a251b')),(120,h('b43024'))])+kr*ramp(Lb+1.15*(L-Lb),[(18,ink),(62,h('b43024')),(100,h('ea766c')),(138,h('f9d8d5')),(172,h('fcebea')),(205,h('fbf7f3'))])
pels=((R-B>105)&(rel<.62)&(rel>.40)&(R>150)).astype(np.uint8);ute=(m<.5).astype(np.uint8)
for _ in range(3):ute|=cv2.dilate(ute,E_(1))&pels
m=np.minimum(m,1-G(ute.astype(np.float32),.8))
for q in((832,670,9),(944,668,10)):m=m*(1-G((np.hypot(xx-q[0],yy-q[1])<q[2]).astype(np.float32),1.1))
v=mk.inn_i(sett(a,0,192,474,811),MID,Q);w=a*(1-m[...,None])+u*m[...,None];w=mk.inn_i(sett(w,1,236,470,811),MID,Q)
lag_m=m
t=np.minimum(np.minimum(np.arange(1660),np.full(1660,99))/20,1);T=np.tile(t[None,:,None],(1660,1,1)).astype(np.float32)
fs=G(cv2.resize(cv2.dilate(np.maximum(f,(cv2.dilate(((J and 1)*np.ones((1,1),np.uint8)),np.ones((1,1)))[0,0]*0)),E_(20)).astype(np.float32),(1660,1660)),3)[...,None];br_=np.zeros_like(fs);br_[int(440*1.08):int(850*1.08),int(320*1.08):int(620*1.08)]=1;fs=np.maximum(fs,G(br_,4)[...,None] if br_.ndim==2 else cv2.GaussianBlur(br_,(0,0),4)[...,None])
for n_,z in(('1-hvile',v),('2-rekker',w)):
    e=D.copy();e[:1660,1220:]=e[:1660,1220:]*(1-fs)+cv2.resize(z,(1660,1660),interpolation=cv2.INTER_CUBIC)*fs;Image.fromarray(e.clip(0,255).astype(np.uint8)).save(n_+'.png')
# layers for the dot wave (src/rekk.js): cape and clean jar, in the page's crop (640,0)-(2880,1800) at 1800 px
import json;info={};W2=np.asarray(Image.open('2-rekker.png'));dj=G((np.abs(w-v).max(-1)>1.5).astype(np.float32),1);dj[:, 640:]=0;dj[900:]=0;dj=np.clip(cv2.dilate((dj>.05).astype(np.float32),E_(3)),0,1)
for n_,mm in(('kappe',np.clip(lag_m*1.6,0,1)),('rent',G(dj,1.2))):
    A=np.zeros(D.shape[:2],np.float32);A[:1660,1220:]=cv2.resize(mm.astype(np.float32),(1660,1660));A=(A[:1800,640:]*255).clip(0,255).astype(np.uint8);im=Image.fromarray(np.dstack([W2[:1800,640:],A]),'RGBA').resize((1800,1446),1);bx=im.getchannel('A').point(lambda q:255*(q>4)).getbbox();im.crop(bx).save(n_+'.webp',quality=88,method=6);info[n_]=[round(100*q,3) for q in(bx[0]/1800,bx[1]/1446,(bx[2]-bx[0])/1800,(bx[3]-bx[1])/1446)]
json.dump(info,open('info.json','w'));print(info)
o=np.hstack([z[560:1060,740:1390] for z in(v,w)]);Image.fromarray(o.clip(0,255).astype(np.uint8)).resize((1820,700),1).save('se.png')
