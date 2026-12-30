import sys,cv2,numpy as np
R0='/home/user/nottanrop/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import PAD
from PIL import Image
import merke as mk
N=1536;G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);yy,xx=np.mgrid[:N,:N].astype(np.float32)
a=np.asarray(Image.open('a.png').convert('RGB')).astype(np.float32);P0=np.asarray(Image.open('P.png').convert('RGB')).astype(np.float32)
a=a+.55*(a-G(a,1.4))                                             # the drawing is a little softer than the plate
E_=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
df=G(np.abs(a-P0).mean(-1),6);fig=(df>32).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(fig);fig=np.isin(l,[i for i in range(1,n) if st[i,4]>2500]).astype(np.uint8);fig[60:960,404:905]=1
cn,_=cv2.findContours(cv2.morphologyEx(fig,cv2.MORPH_CLOSE,E_(20)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);fig=cv2.dilate(cv2.drawContours(np.zeros_like(fig),cn,-1,1,-1),E_(12))
sm=lambda z:cv2.resize(G(z,14),(192,192),interpolation=cv2.INTER_AREA);d=sm(P0)-sm(a);inn=cv2.resize(cv2.dilate(fig,E_(10)),(192,192),interpolation=cv2.INTER_NEAREST)>0
u_=np.where(inn[...,None],0,d).astype(np.float32);u_[inn]=d[~inn].mean(0)
for _ in range(6000):u_=np.where(inn[...,None],cv2.blur(u_,(3,3),borderType=cv2.BORDER_REPLICATE),d)
u_=cv2.resize(u_,(N,N),interpolation=cv2.INTER_CUBIC);ma=G(fig.astype(np.float32),8)[...,None];a=(a+u_)*ma+P0*(1-ma);print('x') if 0 else print('tone',np.abs(u_).max().round(1));Image.fromarray(fig*255).save('fig.png')
hud=((a[...,0]-a[...,2]>70)&(a[...,0]>a[...,1]*1.25)&(a[...,0]>110)).astype(np.uint8)
omr=cv2.fillPoly(np.zeros_like(hud),[np.int32([(359,736),(368,736),(371,734),(381,735),(391,740),(399,739),(406,748),(414,756),(440,757),(462,752),(480,757),(520,790),(520,830),(420,790),(385,772),(368,757),(359,744)])],1)
hand=cv2.morphologyEx(cv2.dilate(hud&omr,np.ones((5,5),np.uint8))&omr,cv2.MORPH_CLOSE,E_(4));hand=G(hand.astype(np.float32),.8)
def jar(fil,w,x,bunn,dst):
    j=Image.open(fil);k=w/700;j=j.resize((round(j.width*k),round(j.height*k)),Image.LANCZOS);J=np.asarray(j).astype(np.float32);r=np.where((J[...,3]>128).any(1))[0]
    X=round(x-w/2-PAD*k);Y=round(bunn-r.max());al=np.zeros((N,N),np.float32);c=np.zeros_like(dst);h,b=J.shape[:2];al[Y:Y+h,X:X+b]=J[...,3]/255;c[Y:Y+h,X:X+b]=J[...,:3];return c,al*(1-hand)
def sett(g,fil,w,x):
    c,al=jar(fil,w,x,753,g);sk=G(np.roll(al,(5,7),(0,1)),6)*.45*(1-hand);g=g*(1-sk[...,None])+np.float32([30,24,20])*sk[...,None]
    c=c*np.float32([.97,.93,.86]) if fil=='jt.png' else c;return g*(1-al[...,None])+c*al[...,None]
MID,QM=(714.5,783),1.06
v=mk.inn_i(sett(a,'jt.png',200,416),MID,QM)
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
Q=dict(darkest=h('394541'),dark=h('98b8af'),base=h('bee6db'),light=h('d1ede5'),lighter=h('f2faf7'),lightest=h('f8fcfb'));ink=h('1b1108')
ramp=lambda L,q:np.dstack([np.interp(L,[p[0] for p in q],[p[1][c] for p in q]) for c in range(3)])
K=[(758,702),(764,688),(785,679),(820,663),(850,650),(862,641),(858,632),(870,633),(886,640),(900,652),(906,668),(925,682),(938,700),(945,718),(965,750),(985,785),(1002,818),(1018,845),(1035,875),(1060,915),(1085,947),(1105,975),(1132,1012),(1155,1050),(1178,1075),(1196,1099),(1228,1093),(1206,1111),(1180,1123),(1152,1138),(1125,1156),(1110,1166),(1085,1174),(1050,1166),(1015,1151),(990,1136),(967,1118),(952,1082),(944,1050),(938,1010),(941,990),(942,950),(934,900),(922,850),(905,805),(895,775),(880,748),(860,728),(840,717),(810,713),(785,718),(768,721)]
K2=[(634,712),(640,700),(655,678),(668,672),(675,660),(700,650),(703,664),(698,690),(696,705),(686,715),(670,712),(655,703),(645,710)]
K3=[(565,913),(600,910),(625,885),(637,882),(632,930),(620,985),(580,1001),(545,1030),(526,1060),(521,1100),(523,1140),(443,1147),(470,1113),(500,1069),(530,1014),(550,960)]
b2=np.zeros((N*2,N*2),np.uint8);[cv2.fillPoly(b2,[np.int32(np.float32(k)*2)],255) for k in(K,K2,K3)]
m=G(cv2.resize(b2,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),1)/255
L=a@Lw;b=cv2.medianBlur(a.clip(0,255).astype(np.uint8),9).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1);s=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1)
kr=s(rel,.60,.70)*s(R,140,180);bru=(1-kr)*s(-R,-150,-115);ro=1-kr-bru;kr,bru,ro=[G(z.astype(np.float32),1.2)[...,None] for z in(kr,bru,ro)]
u=ro*ramp(L,[(20,ink),(40,Q['darkest']),(62,Q['dark']*.72),(85,Q['dark']),(125,Q['base']),(180,Q['lighter'])])+bru*ramp(L,[(18,ink),(45,Q['darkest']),(75,h('4c5c57')),(110,Q['dark']*.8)])+kr*ramp(L,[(20,ink),(80,Q['dark']),(140,Q['light']),(190,Q['lighter']),(240,Q['lightest'])])
# trimmed to the drawing from outside, never into fur
pels=((R-B>105)&(rel<.62)&(rel>.40)&(R>150)).astype(np.uint8);ute=(m<.5).astype(np.uint8)
for _ in range(4):ute|=cv2.dilate(ute,E_(1))&pels
m=np.minimum(m,1-G(ute.astype(np.float32),.8))
for q in((682,698,11),(775,706,10)):m=m*(1-G((np.hypot(xx-q[0],yy-q[1])<q[2]).astype(np.float32),1.2))
w=a*(1-m[...,None])+u*m[...,None];w=mk.inn_i(sett(w,'j1.png',246,412),MID,QM)
D=np.asarray(Image.open('tom.png').convert('RGB')).astype(np.float32);t=np.minimum(np.minimum(np.arange(1500),np.arange(1500)[::-1])/30,1);T=np.minimum.outer(t,t)[...,None].astype(np.float32)
for n,z in(('1-hvile',v),('2-rekker',w)):
    e=D.copy();e[620:2120,1330:2830]=e[620:2120,1330:2830]*(1-T)+cv2.resize(z,(1500,1500),interpolation=cv2.INTER_CUBIC)*T
    e=Image.fromarray(e.clip(0,255).astype(np.uint8));e.save(n+'.png')
Image.fromarray(np.hstack([v,w])[:1500].clip(0,255).astype(np.uint8)).resize((2000,977),1).save('se.png')
Image.fromarray(np.hstack([z[380:900,270:820] for z in(v,w)]).clip(0,255).astype(np.uint8)).resize((2200,1040),1).save('se2.png')

px=(m>.95);print('cape mean',u[px].mean(0).round(),'light part',u[px&(L>150)].mean(0).round())
Image.fromarray(np.hstack([w[620:1190,600:1230],w[700:800,330:520].repeat(3,0).repeat(3,1)[:300,:570] if 0 else v[620:1190,600:1230]]).clip(0,255).astype(np.uint8)).resize((1890,855),1).save('se3.png')
Image.fromarray(np.hstack([z[700:800,320:520] for z in(v,w)]).clip(0,255).astype(np.uint8)).resize((1600,400),3).save('se4.png')
