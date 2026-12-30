import sys,cv2,numpy as np
R0='/home/user/nottanrop/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import trykk,PAD
from PIL import Image
import merke as mk
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11])
a=np.asarray(Image.open('a.png')).astype(np.float32)
P0=np.asarray(Image.open('P.png').convert('RGB')).astype(np.float32)
# the scene stays the original plate wherever neither the old nor the new figure stands
df=G(np.abs(a-P0).mean(-1),6);fig=(df>32).astype(np.uint8);fig[:60]=0
n,l,st,_=cv2.connectedComponentsWithStats(fig);fig=np.isin(l,[i for i in range(1,n) if st[i,4]>4000]).astype(np.uint8)
E_=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
cn,_=cv2.findContours(cv2.morphologyEx(fig,cv2.MORPH_CLOSE,E_(20)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);fig=cv2.drawContours(np.zeros_like(fig),cn,-1,1,-1);fig=cv2.dilate(fig,E_(16))
# tone: carry the difference at the figure's edge smoothly inwards (membrane), background only
sm=lambda z:cv2.resize(G(z,14),(192,192),interpolation=cv2.INTER_AREA);d=sm(P0)-sm(a);inn=cv2.resize(cv2.dilate(fig,E_(10)),(192,192),interpolation=cv2.INTER_NEAREST)>0
u_=np.where(inn[...,None],0,d).astype(np.float32);u_[inn]=d[~inn].mean(0)
for _ in range(6000):
    n_=cv2.blur(u_,(3,3),borderType=cv2.BORDER_REPLICATE);u_=np.where(inn[...,None],n_,d)
u_=cv2.resize(u_,(1536,1536),interpolation=cv2.INTER_CUBIC);ma=G(fig.astype(np.float32),12)[...,None];a=(a+u_)*ma+P0*(1-ma);Image.fromarray((fig*255)).save('fig.png');print('tone shift',np.abs(u_).max().round(1))
f=Image.open('nan-glass-pistasjel-85g-drypp.webp')
PI=[(112,122,54),(154,168,74),(190,198,122),(216,220,164)]
kw=dict(etikett=(.285,.905),gleam=(.062,.082))
def jar(rent,w,x,y,dst):
    j=trykk(f,700,14,10,PI,rent=rent,**kw);k=w/700;j=j.resize((round(j.width*k),round(j.height*k)),Image.LANCZOS)
    J=np.asarray(j).astype(np.float32);al=np.zeros(dst.shape[:2],np.float32);c=np.zeros_like(dst);X,Y=round(x-PAD*k),round(y-PAD*k);h,b=J.shape[:2];y0,x0=max(0,-Y),max(0,-X)
    al[Y+y0:Y+h,X+x0:X+b]=J[y0:,x0:,3]/255;c[Y+y0:Y+h,X+x0:X+b]=J[y0:,x0:,:3];return c,al
hud=((a[...,0]-a[...,2]>75)&(a[...,0]>a[...,1]*1.22)&(a[...,0]>120)).astype(np.uint8)
omr=np.zeros_like(hud);cv2.fillPoly(omr,[np.int32([(160,458),(182,458),(236,486),(300,488),(320,480),(330,560),(160,560)])],1)
hand=cv2.dilate(hud&omr,np.ones((5,5),np.uint8))&omr;hand=G(hand.astype(np.float32),.9)
def sett(rent,grunn):
    c,al=jar(rent,309,161,202,grunn);al=al*(1-hand);return grunn*(1-al[...,None])+c*al[...,None]
v=sett(False,a);v=mk.inn_i(v,(604.5,619),1.42)
Image.fromarray(v.clip(0,255).astype(np.uint8)).save('v.png');np.save('v.npy',v)
Image.fromarray(np.hstack([v[180:580,140:540],v[480:880-120+0,430:830].repeat(1,0) if 0 else v[480:880,430:830]]).clip(0,255).astype(np.uint8)).resize((1800,900),3).save('v-n.png')
# cape in the pistachio ramp
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
Q=dict(darkest=h('373921'),dark=h('939858'),base=h('b8be6e'),light=h('cdd29a'),lighter=h('f0f1e1'),lightest=h('f7f8ef'));ink=h('1b1108')
ramp=lambda L,q:np.dstack([np.interp(L,[p[0] for p in q],[p[1][c] for p in q]) for c in range(3)])
K=[(658,518),(668,490),(690,474),(740,452),(800,436),(870,438),(960,402),(1060,357),(1160,335),(1240,337),(1310,362),(1380,417),(1440,497),(1477,580),(1486,640),(1476,706),(1455,662),(1410,622),(1360,607),(1300,617),(1262,652),(1235,694),(1215,702),(1180,682),(1120,667),(1060,657),(980,662),(930,684),(890,712),(864,728),(858,690),(843,620),(818,560),(788,527),(750,517),(700,529),(676,534)]
K2=[(558,514),(575,494),(602,470),(616,474),(606,504),(590,524),(566,530)]
b2=np.zeros((3072,3072),np.uint8);[cv2.fillPoly(b2,[np.int32(np.float32(k)*2)],255) for k in(K,K2)]
m=G(cv2.resize(b2,(1536,1536),interpolation=cv2.INTER_AREA).astype(np.float32),1)/255
c=v;L=c@Lw;b=cv2.medianBlur(c.clip(0,255).astype(np.uint8),11).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1);s=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1)
kr=s(B,95,135)*s(rel,.72,.82);o=s(rel,.42,.52)*(1-kr)*s(R,110,150);ro=1-kr-o;kr,o,ro=[G(z.astype(np.float32),1.6)[...,None] for z in(kr,o,ro)]
u=ro*ramp(L,[(20,ink),(45,Q['darkest']),(72,Q['dark']*.68),(98,Q['dark']),(140,Q['base']),(190,Q['lighter'])])+o*ramp(L,[(20,ink),(50,Q['darkest']),(100,Q['base']),(145,Q['light']),(180,Q['lighter']),(220,Q['lightest'])])+kr*ramp(L,[(20,ink),(80,Q['dark']),(150,Q['lighter']),(240,Q['lightest'])])
ute=(m<.5).astype(np.uint8);lys=(L>78).astype(np.uint8)
for _ in range(9):ute|=cv2.dilate(ute,cv2.getStructuringElement(2,(3,3)))&lys
m=np.minimum(m,1-G(ute.astype(np.float32),.9))
yy,xx=np.mgrid[:1536,:1536];m=m*(1-G((np.hypot(xx-692,yy-507)<8.5).astype(np.float32),1.5))
w=a*(1-m[...,None])+u*m[...,None]
w0=309*1.14;c2,al=jar(True,w0,315-w0/2-4,488-309*1.14*.928,w)
w=w*(1-(al*(1-hand))[...,None])+c2*(al*(1-hand))[...,None];w=mk.inn_i(w,(604.5,619),1.42)
D=np.asarray(Image.open('/home/user/nottanrop/assets/produktunivers/pistasjel/nan-hero-pistasjel-svaberg-desktop-2x.webp').convert('RGB')).astype(np.float32)
t=np.minimum(np.minimum(np.arange(1500),np.arange(1500)[::-1])/30,1);T=np.minimum.outer(t,t)[...,None].astype(np.float32)
for n,z in(('1-hvile',v),('2-rekker',w)):
    e=D.copy();e[620:2120,1330:2830]=e[620:2120,1330:2830]*(1-T)+cv2.resize(z,(1500,1500),interpolation=cv2.INTER_CUBIC)*T
    e=Image.fromarray(e.clip(0,255).astype(np.uint8));e.save(n+'.png');e.resize((1800,1386),1).save(n+'.webp',quality=86)
Image.fromarray(D.astype(np.uint8)).resize((1800,1386),1).save('0-for.webp',quality=86)
Image.fromarray(np.hstack([v,w]).clip(0,255).astype(np.uint8)).resize((2000,1000),1).save('se.png')
