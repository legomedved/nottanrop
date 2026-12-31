"""Mandelykke: he lands on the table and stands tall, the real 230 g jar on his palm. Layers: room, shadow, him, the arm in 15 drawings, cape, clean jar.
In the folder: b0.png (the drawing, Canva DAHfKNjli68 page 10), plate-d.png + ref-rom.png (rom.py), nan-glass-mandelykke-230g-drypp.webp. Run: rom.py, bygg.py, eksport.py. Working frame: the drawing's own 1536 px."""
import sys,os,json,cv2,numpy as np
R0=os.environ.get('REPO','/home/user/nottanrop')+'/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import PAD,trykk
from PIL import Image
import merke_pels as mp
cv2.setNumThreads(2)
N=1536;G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));yy,xx=np.mgrid[:N,:N].astype(np.float32);Lw=np.float32([.3,.59,.11])
s1=lambda x,lo,hi:np.clip((x-lo)/(hi-lo),0,1)
def poly(p,s=.8):
    b=np.zeros((N*4,N*4),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(p)*4)],255);return G(cv2.resize(b,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),s)/255
les=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
a,D=les('b0.png'),les('plate-d.png');M=np.float32([[.978539,.000594,-.162],[.000203,.979595,-1.121]])          # drawing -> room (SIFT, about 1 px)
P=cv2.warpAffine(les('ref-rom.png'),M,(N,N),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
# the ferry sails clear of the jar: it stood half behind the lid
y0_,y1_,x0_,x1_,FL=362,462,1604,1738,66;b0=D[y0_:y1_,x0_:x1_].copy();hv=G(np.pad(np.ones((y1_-y0_-24,x1_-x0_-24),np.float32),12),4)[...,None]
sjo=D[y0_:y1_,x0_+136:x1_+136].copy();D[y0_:y1_,x0_:x1_]=b0*(1-hv)+sjo*hv;q_=D[y0_:y1_,x0_+FL:x1_+FL];D[y0_:y1_,x0_+FL:x1_+FL]=q_*(1-hv)+b0*hv
LUFT=cv2.warpAffine(D,np.float32([[M[0,0],M[0,1],M[0,2]+1184],[M[1,0],M[1,1],M[1,2]+170]]),(N,N),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)       # the finished room, in the drawing's frame
# loose: him and his shadow
f=(G(np.abs(G(a,1.5)-G(P,1.5)).max(-1),2)>26).astype(np.uint8);f[:,:325]=0;f[1270:]=0;f[1000:,:570]=0;f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,E(6));n,l,st,_=cv2.connectedComponentsWithStats(f);f=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
# tight: only him
t=(np.abs(G(a,.7)-G(P,.7)).max(-1)>34).astype(np.uint8)&f;t=cv2.morphologyEx(t,cv2.MORPH_CLOSE,E(3));cn,_=cv2.findContours(t,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);t=cv2.drawContours(np.zeros_like(t),[c for c in cn if cv2.contourArea(c)>3000],-1,1,-1);t=cv2.morphologyEx(t,cv2.MORPH_OPEN,E(2))
# what shows between his parts: the sill and the table between the legs, the treeline at the ears
UTE=[[(787,948),(800,937),(840,930),(890,924),(915,942),(940,967),(970,988),(1000,1011),(1040,1034),(1090,1062),(1118,1082),(1142,1106),(1152,1130),(1156,1178),(1146,1188),(1132,1198),(1119,1220),(1115,1238),(1138,1249),(1160,1254),(1178,1248),(1192,1252),(1206,1242),(1216,1226),(1220,1200),(1219,1160),(1212,1127),(1536,1127),(1536,1536),(400,1536),(400,1168),(577,1168),(600,1175),(640,1175),(690,1165),(722,1150),(742,1137),(762,1122),(802,1104),(811,1086),(803,1064),(793,1035),(784,1000),(784,970)],
     [(1112,941),(1165,945),(1240,941),(1290,942),(1290,975),(1126,975)],[(770,70),(828,70),(831,88),(824,102),(770,102)],[(870,60),(900,60),(907,90),(901,104),(892,120),(883,128),(875,142),(870,142)],[(957,60),(951,90),(948,98),(948,125),(1030,140),(1030,60)],[(899,240),(901,229),(906,222),(925,222),(925,242)]]
for q in UTE:t=t*(poly(q,.4)<.5)
ARM=poly([(300,440),(480,440),(480,498),(492,502),(510,511),(530,518),(550,526),(570,534),(592,541),(604,529),(624,516),(644,498),(660,476),(680,459),(694,446),(700,434),(713,418),(713,576),(700,578),(682,589),(665,601),(645,611),(630,619),(612,627),(600,631),(588,627),(572,619),(555,609),(540,600),(526,591),(512,579),(498,567),(484,554),(472,541),(460,529),(445,523),(425,521),(410,518),(395,516),(380,510),(365,501),(352,491),(343,480),(336,467),(300,460)],.4)
omr=(xx<712)&(yy>418)&(yy<640);t=np.where(omr,t*(ARM>.5),t);n,l,st,_=cv2.connectedComponentsWithStats((t>0).astype(np.uint8));t=(l==1+np.argmax(st[1:,4])).astype(np.float32);fig=np.clip(G(t,1.0)*1.25-.12,0,1)
a=a+.35*(a-G(a,1.2))
hand=poly([(336,468),(344,467),(348,465),(353,467),(359,471),(360,464),(365,464),(370,469),(376,477),(377,472),(382,471),(389,476),(395,481),(399,488),(402,492),(409,496),(418,497),(425,493),(437,491),(450,492),(460,497),(470,502),(486,512),(500,640),(330,640),(330,470)],.5)*fig
# the drawn blank jar goes
jb=poly([(340,240),(490,240),(490,478),(474,487),(462,493),(340,493)],1.)*(1-hand);jb=jb*(1-poly([(461,499),(462,490),(468,486),(474,488),(480,498),(480,505),(461,505)],.6));fig=fig*(1-jb);f=f*(jb<.5)
f0=Image.open('nan-glass-mandelykke-230g-drypp.webp').convert('RGBA');AK=[(204,97,33),(255,122,42),(255,161,105),(255,228,212)]
J=[np.asarray(trykk(f0,700,18,11,AK,gleam=(.052,.074),rent=z)).astype(np.float32) for z in(False,True)]
# the dots of the print pass eat the thin ends of the long name: the letters are laid on again as solid ink, on a sliver of bare paper
h_,w_=J[0].shape[:2];ly,lx=np.mgrid[:h_,:w_].astype(np.float32);nv=s1(ly/h_,.545,.555)*(1-s1(ly/h_,.655,.665))*s1(lx/w_,.05,.07)*(1-s1(lx/w_,.94,.96))
bl=s1(J[1][...,0]-J[1][...,2],45,95)*nv;pa=(s1(G(cv2.dilate(bl,E(5)),1.5),.1,.6)*nv)[...,None];bl=bl[...,None]
J[0][...,:3]=(J[0][...,:3]*(1-pa)+np.float32([249,240,224])*pa)*(1-bl)+np.float32([204,97,33])*bl
def jar(z,w,x,bunn):
    j=J[z];k=w/700;pm=np.dstack([j[...,:3]*j[...,3:]/255,j[...,3:]/255]);r=np.where((pm[...,3]>.5).any(1))[0].max()*k
    o=cv2.warpAffine(G(pm,max(.3,.42/k-.3)),np.float32([[k,0,x-w/2-PAD*k],[0,k,bunn-r]]),(N,N),flags=cv2.INTER_LINEAR)
    if not z:o[...,:3]*=np.float32([1.,.955,.87])                                              # dusk light
    return o
JB,JX,JY=146,414,494;TR,RE=jar(False,JB,JX,JY),jar(True,JB,JX,JY)
over=lambda u,v:u*(1-v[...,3:])+v
# the crest, worn
cr=mp.paa(a,(766,511),1.1)
# the arm is its own layer up to the shoulder; there it stands still, so the seam never shows
arm=np.where(omr,fig,0).astype(np.float32);kropp=fig*np.where(omr&(xx<688),0,1)
F=over(np.dstack([a*kropp[...,None],kropp]),cr*fig[...,None])
ANT,KOL=15,5;Tt=[0,.005,.02,.09,.22,.38,.54,.68,.80,.89,.96,1.015,1.03,1.012,1.0];C=np.float32([JX,JY])
def T(t):
    v=np.deg2rad(-2.*t);A_=np.array([[np.cos(v),-np.sin(v)],[np.sin(v),np.cos(v)]])*(1+.23*t);m=np.eye(3);m[:2,:2]=A_;m[:2,2]=C+np.array([-54.,-8.])*t-A_@C;return m
vekt=lambda x:(lambda u:u*u*(3-2*u))(np.clip((688-x)/(688-486),0,1))
def ramme(i,z=0):
    m=T(Tt[i]);x,y=xx.copy(),yy.copy()
    for _ in range(26):
        v=vekt(x);X=m[0,0]*x+m[0,1]*y+m[0,2];Y=m[1,0]*x+m[1,1]*y+m[1,2];x,y=x+.75*(xx-(x+v*(X-x))),y+.75*(yy-(y+v*(Y-y)))
    x,y=x.astype(np.float32),y.astype(np.float32);rm=lambda v:cv2.remap(v,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    c=rm(a).clip(0,255);u=rm(arm).clip(0,1);h=rm(hand).clip(0,1);j=cv2.warpAffine(RE if z else TR,m[:2].astype(np.float32),(N,N),flags=cv2.INTER_CUBIC);j[...,3]=j[...,3].clip(0,1);j=j*(1-h[...,None])
    k=G(np.roll(j[...,3],(6,1),(0,1)),3)*u*(1-s1(yy,JY+8,JY+30))*.6;c=c*(1-k[...,None])+np.float32([58,26,10])*k[...,None]
    return over(np.dstack([c*u[...,None],u]),j),j
from concurrent.futures import ThreadPoolExecutor as TP
with TP(4) as tp:RA=list(tp.map(ramme,range(ANT)))
R0_=RA[0][0];FIG=over(F,R0_)                                                                 # at rest: one picture
rent=ramme(ANT-1,1)[1]
# where the resting arm and jar were, the sheet lays the room back
rc=np.clip(G(cv2.dilate(R0_[...,3]*(xx<700),E(3)),1.),0,1)*(1-s1(xx,672,690))*(1-kropp)
ARK=[np.dstack([r[0][...,:3]+LUFT*(rc*(1-r[0][...,3]))[...,None],r[0][...,3]+rc*(1-r[0][...,3])]) for r in RA]
# the cape: brown -> burnt orange, red -> orange, cream -> off-white
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32);ink=h('1b1108');ramp=lambda L,q:np.dstack([np.interp(L,[p[0] for p in q],[p[1][c] for p in q]) for c in range(3)])
K=[(812,424),(826,407),(840,397),(860,385),(885,376),(905,373),(920,364),(943,364),(960,374),(973,391),(990,399),(1008,411),(1022,427),(1040,451),(1070,477),(1100,501),(1135,529),(1165,555),(1200,584),(1235,614),(1270,647),(1305,679),(1345,711),(1385,743),(1405,764),(1425,789),(1445,814),(1462,841),(1478,874),(1484,891),(1440,888),(1410,891),(1375,901),(1340,916),(1310,931),(1280,941),(1260,939),(1235,935),(1175,939),(1160,943),(1130,939),(1112,934),(1104,915),(1094,890),(1084,862),(1066,830),(1046,790),(1024,752),(1004,722),(992,696),(1020,652),(1045,627),(1056,602),(1051,578),(1036,548),(1011,513),(981,478),(955,454),(920,438),(890,431),(865,433),(845,436),(832,441),(818,436)]
K2=[(694,440),(700,430),(712,420),(722,411),(730,408),(736,398),(746,390),(757,386),(756,405),(752,420),(750,435),(740,442),(728,443),(718,441),(705,442)]
m=np.maximum(poly(K),poly(K2))*fig;b=cv2.medianBlur(a.clip(0,255).astype(np.uint8),7).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1);L=a@Lw
b9=cv2.medianBlur(a.clip(0,255).astype(np.uint8),13).astype(np.float32);kr=s1(b9[...,1]/np.maximum(b9[...,0],1),.53,.62)*s1(b9[...,0],140,170);ro=(1-kr)*s1(R-Gr,66,100);br=1-kr-ro;kr,ro,br=[G(z.astype(np.float32),1)[...,None] for z in(kr,ro,br)]
Lb=cv2.bilateralFilter(L.astype(np.float32),9,38,5);Ls=Lb+.55*(L-Lb)
FOR=G(poly([(990,640),(1050,600),(1062,640),(1100,740),(1128,840),(1150,940),(1100,940)],3),2)[...,None];br=br+(ro+kr)*FOR;ro,kr=ro*(1-FOR),kr*(1-FOR);Ls=Ls*(1-FOR[...,0])+(.75*G(L,5)*.8+.1*L)*FOR[...,0]
u=ro*ramp(Ls,[(14,ink),(32,h('4c240c')),(54,h('cc6121')),(80,h('ff7a2a')),(150,h('ff8a42')),(200,h('ffa169'))])+br*ramp(Ls,[(12,ink),(28,h('4c240c')),(50,h('663010')),(80,h('a34c18')),(120,h('cc6121'))])+kr*ramp(Lb+1.15*(L-Lb),[(18,ink),(62,h('cc6121')),(100,h('ffa169')),(138,h('ffe4d4')),(172,h('fff1e9')),(205,h('fbf7f3'))])
pels=((R-B>105)&(rel<.68)&(rel>.42)&(R>165)&(xx<1110)).astype(np.uint8);ute=(m<.5).astype(np.uint8)
for _ in range(3):ute|=cv2.dilate(ute,E(1))&pels
m=np.minimum(m,1-G(ute.astype(np.float32),.8))*(1-cr[...,3])
for q in((737,424,9),(827,424,11)):m=m*(1-G((np.hypot(xx-q[0],yy-q[1])<q[2]).astype(np.float32),1.1))
sk_=G(cv2.dilate(f.astype(np.float32),E(4)),3)*(1-G((cv2.erode((t>0).astype(np.uint8),E(6))>0).astype(np.float32),2))*s1(yy,1120,1150);sk=np.dstack([a*sk_[...,None],sk_])
import fjes
FA,(fw,fh)=fjes.ark(FIG[...,:3]+LUFT*(1-FIG[...,3:]),FIG[...,3]);fb=fjes.BOKS
# out: the whole plate, and the phone's crop of it
os.makedirs('ut',exist_ok=True);A=np.float32([[M[0,0],0,M[0,2]+1184],[0,M[1,1],M[1,2]+170]]);H0,W0=D.shape[:2];BX=dict(d=(0,0,W0,H0),m=(1400,0,2688,H0));info={}
ned=lambda p,f=cv2.INTER_CUBIC:cv2.warpAffine(p,A,(W0,H0),flags=f,borderMode=cv2.BORDER_CONSTANT)
def boks(al):ys,xs=np.where(al>.015);return int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1
bilde=lambda p:np.dstack([(p[...,:3]/np.maximum(p[...,3:],1e-3)).clip(0,255),p[...,3].clip(0,1)*255]).astype(np.uint8)
KU=np.dstack([u.clip(0,255)*m[...,None],m]);LG=dict(skygge=ned(sk),nott=ned(FIG),kappe=ned(KU));Image.fromarray(D.clip(0,255).astype(np.uint8)).save('ut/rom-d.png');Image.fromarray(D[:,1400:].clip(0,255).astype(np.uint8)).resize((900,1128),1).save('ut/rom-m.png')
bA=boks(np.max([q[...,3] for q in ARK],0));bR=boks(rent[...,3])
for c,(x0,y0,x1,y1) in BX.items():
    w,h=x1-x0,y1-y0;I=info['desktop' if c=='d' else 'mobil']={}
    pst=lambda b:[round(float(100*v),3) for v in((A[0,0]*b[0]+A[0,2]-x0)/w,(A[1,1]*b[1]+A[1,2]-y0)/h,A[0,0]*(b[2]-b[0])/w,A[1,1]*(b[3]-b[1])/h)]
    for n_,p in LG.items():
        b_=boks(p[...,3]);b_=(max(b_[0],x0),b_[1],b_[2],b_[3]);q=p[b_[1]:b_[3],b_[0]:b_[2]];f_=1 if c=='d' else 900/w*(1 if n_!='kappe' else .9)
        if f_!=1:q=cv2.resize(q,(round(q.shape[1]*f_),round(q.shape[0]*f_)),interpolation=cv2.INTER_AREA)
        Image.fromarray(bilde(q),'RGBA').save(f'ut/{n_}-{c}.png');I[n_]=[round(100*v,3) for v in((b_[0]-x0)/w,b_[1]/h,(b_[2]-b_[0])/w,(b_[3]-b_[1])/h)]
    fk=.7 if c=='d' else .72;wA,hA=round((bA[2]-bA[0])*fk),round((bA[3]-bA[1])*fk);ark=np.zeros((hA*3,wA*KOL,4),np.uint8)
    for i,q in enumerate(ARK):ark[i//KOL*hA:(i//KOL+1)*hA,i%KOL*wA:(i%KOL+1)*wA]=bilde(cv2.resize(q[bA[1]:bA[3],bA[0]:bA[2]],(wA,hA),interpolation=cv2.INTER_AREA))
    Image.fromarray(ark,'RGBA').save(f'ut/ark-{c}.png');Image.fromarray(bilde(rent[bR[1]:bR[3],bR[0]:bR[2]]),'RGBA').save(f'ut/rent-{c}.png');Image.fromarray(FA,'RGBA').save(f'ut/fjes-{c}.png')
    I.update(ark=pst(bA),rent=pst(bR),rute=[wA,hA],fjes=pst(fb),fjesrute=[fw,fh])
json.dump(info,open('info.json','w'));print(json.dumps(info))
z=lambda v,p:v*(1-p[...,3:])+p[...,:3]
h1=z(z(LUFT,sk),FIG);lys=z(z(z(z(LUFT,sk),FIG),ARK[-1]),rent);Image.fromarray(np.hstack([z(h1,ARK[7]),z(lys,KU)]).clip(0,255).astype(np.uint8)[:760,:]).save('se.png')
Image.fromarray(np.vstack([np.hstack([fjes.ramme(FIG[...,:3]+LUFT*(1-FIG[...,3:]),*q)[205:350,655:845] for q in fjes.RUTER[a_:a_+3]]) for a_ in(0,3)]).clip(0,255).astype(np.uint8)).resize((1710,870),1).save('se-fjes.png')
