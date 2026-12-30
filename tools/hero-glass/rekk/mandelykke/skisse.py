"""Mandelykke sketch: he lands on the table with the real 230 g jar on his palm. Layers: room, shadow, him, cape, clean jar.
In the folder: a0.png (the drawing, Canva DAHfKNjli68 page 9), plate-d.png + ref-rom.png (rom.py), nan-glass-mandelykke-230g-drypp.webp. Run: rom.py, skisse.py"""
import sys,os,json,cv2,numpy as np
R0=os.environ.get('REPO','/home/user/nottanrop')+'/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import PAD,trykk
from PIL import Image
import merke as mk
N=1536;G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));yy,xx=np.mgrid[:N,:N].astype(np.float32);Lw=np.float32([.3,.59,.11])
s1=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1)
def poly(p,s=.8):
    b=np.zeros((N*4,N*4),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(p)*4)],255);return G(cv2.resize(b,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),s)/255
les=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
a,D=les('a0.png'),les('plate-d.png');M=np.float32([[.97793,0,1.22],[0,.97874,1.01]])                       # drawing -> room (SIFT, about 1 px)
P=cv2.warpAffine(les('ref-rom.png'),M,(N,N),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
df=np.abs(G(a,1.5)-G(P,1.5)).max(-1)
# loose: him and his shadow
f=(G(df,2)>26).astype(np.uint8);f[:255]=0;f[:,:370]=0;f[1250:]=0;f[860:,:690]=0;f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,E(9));n,l,st,_=cv2.connectedComponentsWithStats(f);f=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
cn,_=cv2.findContours(f,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);f=cv2.drawContours(np.zeros_like(f),cn,-1,1,-1);f[700:900,1400:]|=(xx[700:900,1400:]>1450).astype(np.uint8)&(yy[700:900,1400:]<880).astype(np.uint8)
f[430:700,1330:]=1
# tight: only him
t=(np.abs(G(a,.7)-G(P,.7)).max(-1)>34).astype(np.uint8)&f;t=cv2.morphologyEx(t,cv2.MORPH_CLOSE,E(4));cn,_=cv2.findContours(t,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);t=cv2.drawContours(np.zeros_like(t),[c for c in cn if cv2.contourArea(c)>4000],-1,1,-1)
t=cv2.morphologyEx(t,cv2.MORPH_OPEN,E(2))
FOT=[(690,1160),(700,1138),(720,1118),(770,1105),(845,1100),(835,1080),(800,1040),(700,960),(690,900),(1536,900),(1500,1048),(1480,1058),(1390,1080),(1320,1089),(1240,1096),(1196,1103),(1198,1130),(1186,1165),(1130,1205),(1080,1240),(1040,1236),(996,1232),(996,1205),(1012,1182),(1060,1165),(1108,1152),(1118,1132),(1104,1112),(1050,1098),(1000,1096),(960,1086),(930,1088),(936,1118),(925,1140),(880,1142),(820,1140),(780,1150),(748,1166)]
fot=poly(FOT,.6);t[430:872,1400:]=1
# the orchard and the sill that show between his parts are not him
UTE=[[(536,430),(650,430),(652,534),(657,562),(672,584),(692,597),(718,605),(744,614),(746,620),(738,634),(724,640),(722,651),(709,664),(714,680),(730,688),(700,708),(672,738),(640,766),(600,768),(562,742),(537,728),(526,718),(534,706)],
     [(948,470),(941,500),(938,545),(965,549),(1002,555),(1042,575),(1080,603),(1114,635),(1154,671),(1194,703),(1212,718),(1207,680),(1210,620),(1226,560),(1248,500),(1288,430),(1330,390),(1330,300),(1000,300),(985,340),(972,400)],
     [(1424,924),(1457,966),(1488,1016),(1502,1046),(1536,1062),(1536,886),(1480,912)]]
for q in UTE:t=t*(poly(q,.4)<.5)
t=np.where(yy<960,t,t*(fot>.5)).astype(np.float32);fig=np.clip(G(t,1.0)*1.25-.12,0,1)
a=a+.35*(a-G(a,1.2))
hand=poly([(374,692),(375,689),(380,685),(383,683),(387,685),(394,692),(397,683),(401,683),(407,686),(415,697),(417,689),(422,690),(430,696),(437,706),(442,711),(460,714),(480,714),(497,713),(510,711),(516,714),(522,722),(535,731),(560,742),(620,800),(600,860),(500,790),(420,750),(385,720)],.6)*fig
# the drawn blank jar goes
jb=poly([(380,436),(541,436),(541,706),(522,716),(384,716),(380,700)],1.2)*(1-hand);fig=fig*(1-jb);f=f*(jb<.5)
f0=Image.open('nan-glass-mandelykke-230g-drypp.webp').convert('RGBA');AK=[(204,97,33),(255,122,42),(255,161,105),(255,228,212)]
J=[np.asarray(trykk(f0,700,18,11,AK,gleam=(.052,.074),rent=z)).astype(np.float32) for z in(False,True)]
# the dots of the print pass eat the thin ends of the long name: the letters are laid on again as solid ink, on a sliver of bare paper
h_,w_=J[0].shape[:2];ly,lx=np.mgrid[:h_,:w_].astype(np.float32);nv=s1(ly/h_,.545,.555)*(1-s1(ly/h_,.655,.665))*s1(lx/w_,.05,.07)*(1-s1(lx/w_,.94,.96))
bl=s1(J[1][...,0]-J[1][...,2],45,95)*nv;pa=(s1(G(cv2.dilate(bl,E(5)),1.5),.1,.6)*nv)[...,None];bl=bl[...,None]
J[0][...,:3]=(J[0][...,:3]*(1-pa)+np.float32([249,240,224])*pa)*(1-bl)+np.float32([204,97,33])*bl
def jar(z,w,x,bunn):
    j=J[z];k=w/700;h,b=round(j.shape[0]*k),round(j.shape[1]*k);pm=np.dstack([j[...,:3]*j[...,3:]/255,j[...,3:]/255]);pm=cv2.resize(pm,(b,h),interpolation=cv2.INTER_AREA)
    r=np.where((pm[...,3]>.5).any(1))[0];X=round(x-w/2-PAD*k);Y=round(bunn-r.max());o=np.zeros((N,N,4),np.float32);o[Y:Y+h,X:X+b]=pm
    if not z:o[...,:3]*=np.float32([1.,.955,.87])                                              # dusk light
    return o*(1-hand[...,None])
pm=np.dstack([a*fig[...,None],fig]);over=lambda u,v:u*(1-v[...,3:])+v
def kontakt(p,j):
    k=G(np.roll(j[...,3],(5,1),(0,1)),3)*hand*s1(yy,696,704)*(1-s1(yy,716,734))*.6;return np.dstack([p[...,:3]*(1-k[...,None])+np.float32([58,26,10])*(k*p[...,3])[...,None],p[...,3]])
j0,j1=jar(False,152,457,713),jar(True,186,450,713);F=over(kontakt(pm,j0),j0)
# the locked crest, tilted as his chest is
MID,Q,V=(816.5,741),1.27,9
z0,z1=[mk.inn_i(np.full((N,N,3),v,np.float32),MID,Q) for v in(0.,255.)];cr=np.dstack([z0,1-(z1-z0)[...,0]/255]);cr=cv2.warpAffine(cr,cv2.getRotationMatrix2D(MID,V,1),(N,N),flags=cv2.INTER_CUBIC);cr[...,3]=cr[...,3].clip(0,1);F=over(F,cr)
# the cape: brown -> burnt orange, red -> orange, cream -> off-white
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32);ink=h('1b1108');ramp=lambda L,q:np.dstack([np.interp(L,[p[0] for p in q],[p[1][c] for p in q]) for c in range(3)])
K=[(843,672),(836,655),(850,632),(880,612),(905,598),(930,583),(945,564),(965,554),(1000,560),(1040,580),(1078,608),(1112,640),(1152,676),(1192,708),(1232,746),(1292,800),(1352,855),(1412,915),(1454,970),(1484,1018),(1497,1045),(1470,1062),(1420,1069),(1370,1080),(1320,1093),(1240,1100),(1195,1106),(1180,1078),(1165,1050),(1168,1000),(1160,950),(1140,895),(1108,860),(1088,838),(1098,800),(1084,750),(1060,710),(1030,680),(990,660),(940,648),(900,655),(872,668),(855,674)]
K2=[(713,665),(725,653),(726,643),(740,638),(748,620),(762,618),(769,645),(777,660),(772,681),(752,688),(737,682),(717,674)];K3=[(764,806),(775,810),(786,840),(789,868),(770,868)]
m=np.max([poly(K),poly(K2),poly(K3)],0)*fig;b=cv2.medianBlur(a.clip(0,255).astype(np.uint8),7).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1);L=a@Lw
b9=cv2.medianBlur(a.clip(0,255).astype(np.uint8),13).astype(np.float32);kr=s1(b9[...,1]/np.maximum(b9[...,0],1),.53,.62)*s1(b9[...,0],140,170);ro=(1-kr)*s1(R-Gr,66,100);br=1-kr-ro;kr,ro,br=[G(z.astype(np.float32),1)[...,None] for z in(kr,ro,br)]
Lb=cv2.bilateralFilter(L.astype(np.float32),9,38,5);Ls=Lb+.55*(L-Lb)
u=ro*ramp(Ls,[(14,ink),(32,h('4c240c')),(54,h('cc6121')),(80,h('ff7a2a')),(150,h('ff8a42')),(200,h('ffa169'))])+br*ramp(Ls,[(12,ink),(28,h('4c240c')),(50,h('663010')),(80,h('a34c18')),(120,h('cc6121'))])+kr*ramp(Lb+1.15*(L-Lb),[(18,ink),(62,h('cc6121')),(100,h('ffa169')),(138,h('ffe4d4')),(172,h('fff1e9')),(205,h('fbf7f3'))])
pels=((R-B>105)&(rel<.68)&(rel>.42)&(R>165)).astype(np.uint8);ute=(m<.5).astype(np.uint8)
for _ in range(3):ute|=cv2.dilate(ute,E(1))&pels
m=np.minimum(m,1-G(ute.astype(np.float32),.8))*(1-cr[...,3])
for q in((754,662,9),(858,647,11)):m=m*(1-G((np.hypot(xx-q[0],yy-q[1])<q[2]).astype(np.float32),1.1))
rent=over(np.zeros_like(j1),j1)
W=np.dstack([a,G(cv2.dilate(f.astype(np.float32),E(4)),3)*(1-G((cv2.erode(t,E(6))>.5).astype(np.float32),2))]);sk=W.copy();sk[...,3]*=s1(yy,1040,1085)
sk=np.dstack([sk[...,:3]*sk[...,3:],sk[...,3]])
# out: the page's crop of the plate (540,0)-(2688,1504) at 1800 px
X0=540;SW,SH=1800,round(1800*1504/2148);k=SW/2148;A=np.float32([[M[0,0]*k,0,(1184-X0+M[0,2])*k],[0,M[1,1]*k,M[1,2]*k]]);info={}
ned=lambda p:cv2.warpAffine(p,A,(SW,SH),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
def ut(n,p):
    p=ned(p);al=p[...,3].clip(0,1);im=Image.fromarray(np.dstack([(p[...,:3]/np.maximum(al,1e-3)[...,None]).clip(0,255),al*255]).astype(np.uint8),'RGBA');bx=im.getchannel('A').point(lambda q:255*(q>4)).getbbox();im.crop(bx).save(n+'.webp',quality=86,method=5);info[n]=[round(100*q,3) for q in(bx[0]/SW,bx[1]/SH,(bx[2]-bx[0])/SW,(bx[3]-bx[1])/SH)];return p
rom=cv2.resize(D[:,X0:],(SW,SH),interpolation=cv2.INTER_AREA);Image.fromarray(rom.astype(np.uint8)).save('rom.webp',quality=84,method=5)
ls=[ut('skygge',sk),ut('figur',F),ut('kappe',np.dstack([u.clip(0,255)*m[...,None],m])),ut('rent',rent)];json.dump(info,open('info.json','w'));print(info)
z=lambda v,p:v*(1-p[...,3:])+p[...,:3]
h1=z(z(rom,ls[0]),ls[1]);h2=z(z(h1,ls[2]),ls[3])
for n_,v in(('1-hvile',h1),('2-rekker',h2)):Image.fromarray(v.clip(0,255).astype(np.uint8)).save(n_+'.png')
g=z(np.full_like(rom,(90,150,210)),ls[1]);Image.fromarray(np.hstack([g[180:1140,760:],h2[180:1140,760:]]).clip(0,255).astype(np.uint8)).save('se.png')

q_=lambda v:Image.fromarray(v[360:600,840:1000].clip(0,255).astype(np.uint8)).resize((800,1200),1)
o=Image.new('RGB',(1600,1200));o.paste(q_(h1),(0,0));o.paste(q_(h2),(800,0));o.save('se-glass.png')
