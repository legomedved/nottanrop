"""Cashewdrøm: the hand-over as layers over S.png (scene.py). Working frame: the crop (1330,620) + 1500 px at 1536.
In the folder: S.png, Wf.npy, ff.npy, jt.png and j1.png (trykk.py). The phone's plate is a straight crop of the desktop plate, so one build
serves both. Run: python3 bygg.py, then eksport.py."""
import sys,json,os,cv2,numpy as np
R0=os.environ.get('REPO','/home/user/nottanrop')+'/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import PAD
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
import merke_pels as mp                                         # the locked crest, never a copy: bent round his chest, clean rim (Lego, 31 Dec 2026)
N=1536;OX,OY,q=1330,620,1.024;ANT,KOL=15,5;cv2.setNumThreads(2);os.makedirs('ut',exist_ok=True)
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);yy,xx=np.mgrid[:N,:N].astype(np.float32);E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
s1=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1)
poly=lambda p,s=1.:G(cv2.resize(cv2.fillPoly(np.zeros((N*2,N*2),np.uint8),[np.int32(np.float32(k)*2) for k in p],255),(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),s)/255
PL=np.asarray(Image.open('S.png').convert('RGB')).astype(np.float32);a=cv2.resize(PL[OY:OY+1500,OX:OX+1500],(N,N),interpolation=cv2.INTER_CUBIC);a0=a.copy()
# he was traced in the old drawing; W says where each pixel of the new plate was there
X0=1272;px_,py_=xx/q+OX-X0,yy/q+OY;WW=cv2.remap(np.load('Wf.npy'),px_,py_,cv2.INTER_LINEAR);VX,VY=((WW[...,0]+X0-OX)*q).astype(np.float32),((WW[...,1]-OY)*q).astype(np.float32);FW=cv2.remap(np.load('ff.npy').astype(np.float32),px_,py_,cv2.INTER_LINEAR)
poly0=poly;poly=lambda p,s=1.:cv2.remap(poly0(p,s),VX,VY,cv2.INTER_LINEAR)
def pkt(x,y):
    j=np.argmin((VX-x)**2+(VY-y)**2+((VX-xx)**2+(VY-yy)**2)*1e-6);return float(j%N),float(j//N)
JX,JB_=392,716;DX,DY=JX-416,JB_-753                          # where the jar stands: centre and bottom, read off the new plate
# the arm: traced loosely, then only what is him
REG=[(322,699),(328,696),(334,699),(338,695),(342,692),(350,693),(354,701),(359,698),(367,700),(373,709),(381,717),(400,716),(420,716),(428,720),(436,710),(442,716),(448,728),(470,744),(500,761),(530,774),(548,783),(560,777),(576,771),(594,800),(602,830),(592,858),(565,868),(545,864),(520,852),(500,837),(480,817),(462,797),(445,774),(432,760),(415,748),(400,741),(378,736),(358,734),(344,723),(329,709)]
r=(poly0([REG],.3)>.4).astype(np.uint8);b=G(a,.7);R,Gr,B=b[...,0],b[...,1],b[...,2];arm=r.copy()
arm=cv2.morphologyEx(arm,cv2.MORPH_CLOSE,E(4))&r;n,l,st,_=cv2.connectedComponentsWithStats(arm);arm=(l==1+st[1:,4].argmax()).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(1-arm)
for i in range(1,n):
    if st[i,4]<2500:arm[l==i]=1
armf=G(arm.astype(np.float32),.8)
def glass(fil,w,x,bunn,tint=1.):                                # premultiplied jar with a soft shadow down to the right
    J=np.asarray(Image.open(fil)).astype(np.float32);k=w/700;rr=np.where((J[...,3]>128).any(1))[0].max()*k;j=np.dstack([J[...,:3]*tint*J[...,3:]/255,J[...,3]/255])
    M=np.float32([[k,0,x-w/2-PAD*k],[0,k,bunn-rr]]);o=cv2.warpAffine(G(j,.42/k-.3),M,(N,N),flags=cv2.INTER_LINEAR);al=o[...,3:]
    sk=G(np.roll(al[...,0],(5,7),(0,1)),6)[...,None]*.45*(1-al);return np.dstack([o[...,:3]+np.float32([30,24,20])*sk,al+sk]),al[...,0]
TR,hj=glass('jt.png',200,416+DX,753+DY,np.float32([.97,.93,.86]));RE,_=glass('j1.png',200,416+DX,753+DY)
JB=(xx>326)&(xx<450)&(yy>484)&(yy<719)                      # the drawn blank jar
# behind arm and jar: the pantry mirrored in from beside them, for the slivers they leave
bak=cv2.dilate(((hj>.02)|((arm>0)&(xx<600+DX))|JB).astype(np.uint8),E(5));fri=bak|cv2.dilate((FW>.3).astype(np.uint8),E(7))
di,lb=cv2.distanceTransformWithLabels(fri,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);py,px=np.where(fri==0);ix=np.zeros(lb.max()+1,np.int32);iy=ix.copy();ix[lb[py,px]]=px;iy[lb[py,px]]=py
nx,ny=ix[lb],iy[lb];sx=np.clip(2*nx-xx,0,N-1).astype(np.float32);sy=np.clip(2*ny-yy,0,N-1).astype(np.float32);LUFT=np.where(fri[...,None]>0,cv2.remap(a,sx,sy,cv2.INTER_LINEAR),a);LUFT=np.where(fri[...,None]>0,LUFT*.55+G(LUFT,3)*.45,a)
# the hand-over: one drawing, moved from the elbow
E0,W0=np.float32([574,832]),np.float32([436,742]);dd=W0-E0;LL=np.hypot(*dd);dd=dd/LL;C=np.float32([416+DX,753+DY])
def vekt(x,y):u=np.clip(((x-E0[0])*dd[0]+(y-E0[1])*dd[1])/LL,0,1);return u*u*(3-2*u)
def T(t):
    sk=1+.23*t;v=np.deg2rad(-1.6*t);Q=np.array([[np.cos(v),-np.sin(v)],[np.sin(v),np.cos(v)]])*sk;M=np.eye(3);M[:2,:2]=Q;M[:2,2]=C+np.array([-14.,5.])*t-Q@C;return M
def felt(M):
    x,y=xx.copy(),yy.copy()
    for _ in range(24):
        v=vekt(x,y);X=M[0,0]*x+M[0,1]*y+M[0,2];Y=M[1,0]*x+M[1,1]*y+M[1,2];x,y=x+.8*(xx-(x+v*(X-x))),y+.8*(yy-(y+v*(Y-y)))
    return x.astype(np.float32),y.astype(np.float32)
Tt=[0,.005,.02,.09,.22,.38,.54,.68,.80,.89,.96,1.015,1.03,1.012,1.0]
s=lambda x,lo,hi:(lambda t:t*t*(3-2*t))(s1(x,lo,hi))
rc=np.clip(G(cv2.dilate(np.maximum(TR[...,3]*(TR[...,3]>.02),armf),E(4)),1.),0,1)*(1-s(xx,520+DX,560+DX)*(yy>760+DY))     # nothing laid behind the elbow: it stands still
def ramme(i):
    t=Tt[i];x,y=felt(T(t));rm=lambda v:cv2.remap(v,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);AA=rm(a0).clip(0,255);u=rm(armf).clip(0,1)[...,None];o={}
    for n,J in(('trykk',TR),('rent',RE)):
        if n=='rent' and i<ANT-1:continue
        j=cv2.warpAffine(J,T(t)[:2],(N,N),flags=cv2.INTER_CUBIC).clip(0,255);ja=j[...,3:].clip(0,1);c=j[...,:3]*(1-u)+AA*u;al=ja*(1-u)+u;o['ja']=ja[...,0]*(1-u[...,0]);o[n+'jar']=j[...,:3]*(1-u)
        k=rc[...,None]*(1-al)*(1 if i else 0);o[n]=c+LUFT*k;o['al']=(al+k)[...,0]
    return o
with TP(4) as t:RA=list(t.map(ramme,range(ANT)))
MID,QQ=((2015-OX)*q,(1341-OY)*q),1.0617                         # centred between the straps; covers the blank plate drawn under it
ren=G(cv2.dilate(JB.astype(np.uint8),E(4)).astype(np.float32),1.5)[...,None]*(1-armf[...,None]);a=a*(1-ren)+LUFT*ren     # the drawn jar goes
U=a*(1-RA[0]['al'][...,None])+RA[0]['trykk'];MR=mp.paa(U,MID,QQ,bue=6.1,runding=.16,ton=(.96,.92,.86),glisne=0);U=U*(1-MR[...,3:])+MR[...,:3]
# the cape in Cashewdrøm aqua, over every red and orange stripe out to its tips
h_=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
Q=dict(darkest=h_('394541'),darker=h_('4c5c57'),dark=h_('98b8af'),base=h_('bee6db'),light=h_('d1ede5'),lighter=h_('f2faf7'),lightest=h_('f8fcfb'));ink=h_('1b1108')
ramp=lambda L,p:np.dstack([np.interp(L,[v[0] for v in p],[v[1][c] for v in p]) for c in range(3)])
K=[(758,702),(764,688),(785,679),(820,663),(850,650),(862,641),(858,632),(870,633),(886,640),(900,652),(906,668),(925,682),(938,700),(945,718),(965,750),(985,785),(1002,818),(1018,845),(1035,875),(1060,915),(1085,947),(1105,975),(1132,1012),(1155,1050),(1178,1075),(1196,1099),(1228,1093),(1206,1111),(1180,1123),(1152,1138),(1125,1156),(1110,1166),(1085,1174),(1050,1166),(1015,1151),(990,1136),(967,1118),(952,1082),(944,1050),(938,1010),(941,990),(942,950),(934,900),(922,850),(905,805),(895,775),(880,748),(860,728),(840,717),(810,713),(785,718),(768,721)]
K2=[(634,712),(640,700),(655,678),(668,672),(675,660),(700,650),(703,664),(698,690),(696,705),(686,715),(670,712),(655,703),(645,710)]
K3=[(565,913),(600,910),(625,885),(637,882),(632,930),(620,985),(580,1001),(545,1030),(526,1060),(521,1100),(523,1140),(443,1147),(470,1113),(500,1069),(530,1014),(550,960)]
m=poly([K,K2,K3]);L=a0@Lw;b=cv2.medianBlur(a0.clip(0,255).astype(np.uint8),9).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1)
kr=s1(rel,.60,.70)*s1(R,140,180);bru=(1-kr)*s1(-R,-150,-115);ro=1-kr-bru;kr,bru,ro=[G(v.astype(np.float32),1.2)[...,None] for v in(kr,bru,ro)]
KU=ro*ramp(L,[(20,ink),(40,Q['darkest']),(62,Q['dark']*.72),(85,Q['dark']),(125,Q['base']),(180,Q['lighter'])])+bru*ramp(L,[(18,ink),(45,Q['darkest']),(75,Q['darker']),(110,Q['dark']*.8)])+kr*ramp(L,[(20,ink),(80,Q['dark']),(140,Q['light']),(190,Q['lighter']),(240,Q['lightest'])])
pels=((R-B>105)&(rel<.62)&(rel>.40)&(R>150)).astype(np.uint8);ute=(m<.5).astype(np.uint8)
for _ in range(4):ute|=cv2.dilate(ute,E(1))&pels
m=np.minimum(m,1-G(ute.astype(np.float32),.8))
for v in((*pkt(682,698),11),(*pkt(775,706),10)):m=m*(1-G((np.hypot(xx-v[0],yy-v[1])<v[2]).astype(np.float32),1.2))
m=m*(1-MR[...,3])
# out: the desktop plate, and the phone's crop of it
H0,W0_=PL.shape[:2];BX=dict(d=(0,0,W0_,H0),m=(1560,0,1560+1076,2212));A=np.float32([[1/q,0,OX],[0,1/q,OY]])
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
    Image.fromarray(ark,'RGBA').save(f'ut/ark-{c}.png');z=1. if c=='d' else .9;Image.fromarray(ut(RA[-1]['rentjar'],ja,rb,(round((rb[2]-rb[0])*z),round((rb[3]-rb[1])*z))),'RGBA').save(f'ut/rent-{c}.png')
    pos=lambda b:[round(float(t),3) for t in((b[0]/q+OX-x0)/w*100,(b[1]/q+OY-y0)/h*100,(b[2]-b[0])/q/w*100,(b[3]-b[1])/q/h*100)]
    info['desktop' if c=='d' else 'mobil']=dict(ark=pos(bx),rent=pos(rb),kappe=[round(float(v),3) for v in(kb[0]/kw*100,kb[1]/kh*100,(kb[2]-kb[0])/kw*100,(kb[3]-kb[1])/kh*100)],rute=[fw,fh])
json.dump(info,open('info.json','w'));print(json.dumps(info))
fr=lambda i,n='trykk':U*(1-RA[i]['al'][...,None])+RA[i][n];UT=fr(14,'rent')*(1-m[...,None])+KU*m[...,None]
Image.fromarray(np.hstack([v[300:940,170:690] for v in(U,fr(4),fr(7),fr(14),UT)]).clip(0,255).astype(np.uint8)).save('se.png')
Image.fromarray(np.hstack([U,UT]).clip(0,255).astype(np.uint8)).resize((2000,1000),1).save('se2.png');Image.fromarray(np.hstack([LUFT[300:940,170:690],a0[300:940,170:690]*arm[300:940,170:690,None]]).clip(0,255).astype(np.uint8)).save('se3.png')
