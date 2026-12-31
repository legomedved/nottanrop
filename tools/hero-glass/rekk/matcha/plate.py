import cv2,numpy as np,os,re,sys
from PIL import Image
N=1536;G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);L_=np.float32([.3,.59,.11])
a=np.asarray(Image.open('c.png')).astype(np.float32);lag=np.load('lag.npz');import feste as F;a,FL=F.monter(lag['a']);a,fal=F.print_(a,FL);b0=np.load('b_00.npz');alt=np.load('alltid.npy')
D=np.asarray(Image.open('d1.png').convert('RGB')).astype(np.float32)
# plate at crop scale 1.6: work area = plate 1440..2520 x 740..1700
q=1.6;OX,OY=1440,740;W,H=1728,1536;U=cv2.resize(D[OY:OY+960,OX:OX+1080],(W,H),interpolation=cv2.INTER_CUBIC);dx=192
r=np.minimum(np.arange(N)/30,1)[None,:,None];U[:,dx:]=U[:,dx:]*(1-r)+a*r
hv=np.maximum(b0['al'],0);bare=U.copy()
st=((alt<.6)&(hv>.02)).astype(np.uint8);st=cv2.dilate(st,np.ones((5,5),np.uint8));rest=(hv>.02).astype(np.uint8)
# paint cape behind the strips the arm and jar leave: nearest cape colours
ip=cv2.inpaint(U[:,dx:].clip(0,255).astype(np.uint8),(rest),9,cv2.INPAINT_TELEA) if 0 else None
small=cv2.resize(U[:,dx:].clip(0,255).astype(np.uint8),(768,768),interpolation=cv2.INTER_AREA);ring=cv2.dilate(cv2.resize(st,(768,768),interpolation=cv2.INTER_NEAREST),np.ones((7,7),np.uint8))&cv2.resize(cv2.dilate(rest,np.ones((5,5),np.uint8)),(768,768),interpolation=cv2.INTER_NEAREST)
ip=cv2.resize(cv2.inpaint(small,ring,5,cv2.INPAINT_TELEA),(N,N)).astype(np.float32)
bare[:,dx:]=np.where(cv2.dilate(st,np.ones((3,3)))[...,None]>0,ip,bare[:,dx:])
K1=[(66,600),(74,540),(95,470),(125,420),(180,350),(220,326)]
K1n=[(220,560),(190,568),(120,610),(85,680),(68,680)]
f=lambda p:((1450+p[0]/2-OX)*q,(980+p[1]/2-OY)*q)
top=[(60,633),(130,610),(200,593),(225,588),(540,566),(600,576),(650,579),(720,575),(790,559),(850,537),(900,514),(950,499),(990,492),(1025,494),(1050,471),(1080,459),(1110,457),(1140,466),(1148,500),(1180,520),(1240,560),(1318,600),(1322,712),(1262,705),(1240,692),(1180,684),(1130,670),(1060,660),(1000,668),(990,960),(1012,990),(1018,1060),(1004,1165),(950,1150),(900,1142),(862,1140),(800,1142),(740,1150),(690,1165),(640,1163),(590,1143),(545,1113),(500,1088),(460,1086),(420,1100),(380,1117),(340,1141),(300,1105),(262,1062),(235,1012),(215,962),(190,922),(150,882),(100,852),(50,840)]
poly=[f(p) for p in K1]+[(x+dx,y) for x,y in top]+[f(p) for p in K1n]
big=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(big,[np.int32(np.float32(poly)*2)],255);ST=[((sx-40)*1.6*2,(sy-100)*1.6*2) for sx,sy in[(1046,452),(1058,400),(1068,345),(1084,298),(1100,280),(1122,276),(1133,292),(1128,318),(1112,352),(1098,390),(1084,432),(1074,476)]];cv2.fillPoly(big,[np.int32(ST)],255);m=G(cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32),1.1)/255
c=bare;L=c@L_;b=cv2.medianBlur(c.clip(0,255).astype(np.uint8),13).astype(np.float32);R,Gr,B=b[...,0],b[...,1],b[...,2];rel=Gr/np.maximum(R,1)
import kappe as Kp;Q=Kp.R;ink=Kp.ink;ramp=Kp.ramp;s=lambda v,lo,hi:np.clip((v-lo)/(hi-lo),0,1)
kr=s(B,95,135)*s(rel,.72,.82);o=s(rel,.42,.52)*(1-kr)*s(R,110,150);ro=1-kr-o;kr,o,ro=[G(z,1.8)[...,None] for z in(kr,o,ro)]
u=ro*ramp(L,[(20,ink),(45,Q['darkest']),(75,Q['dark']*.8),(100,Q['dark']),(135,Q['base']),(185,Q['lighter'])])+o*ramp(L,[(20,ink),(50,Q['darkest']),(100,Q['base']),(145,Q['light']),(180,Q['lighter']),(220,Q['lightest'])])+kr*ramp(L,[(20,ink),(80,Q['dark']),(150,Q['lighter']),(200,Q['lightest']),(240,Q['lightest'])])
ute=(m<.5).astype(np.uint8);lys=(L>78).astype(np.uint8)
for _ in range(10):ute|=cv2.dilate(ute,cv2.getStructuringElement(2,(3,3)))&lys
m=np.minimum(m,1-G(ute.astype(np.float32),1.0));skj=np.zeros((H,W),np.float32);skj[:,dx:]=np.where(cv2.dilate(st,np.ones((3,3)))>0,0,hv);m=m*(1-skj)
np.savez('kappe.npz',u=u.clip(0,255),m=m)
# rest pose baked in, badge on
Uh=U.copy();Uh[:,dx:]=U[:,dx:]*(1-hv[...,None])+b0['trykk']
sys.path.insert(0,'/home/user/nottanrop/tools/hero-glass/rekk');import merke as mk          # the locked crest, never a copy
mid=(dx+1400,684);qq=1.6*1.2
al=1-(mk.inn_i(np.full((H,W,3),255.,np.float32),mid,qq)-mk.inn_i(np.zeros((H,W,3),np.float32),mid,qq))[...,0]/255
z2=cv2.GaussianBlur(c,(0,0),1.5);br=G(((z2[...,1]/np.maximum(z2[...,0],1)>.5)&(z2[...,0]>140)).astype(np.float32),4);br=np.clip((br-.12)/.2,0,1);omr=np.zeros((H,W),np.float32);omr[560:720,dx+1180:dx+1330]=1;m=m*(1-br*G(omr,5))   # chest beside the gathered cape end stays chest
fest=np.zeros((H,W),np.float32);fest[:,dx:]=fal;m=m*(1-np.clip(np.maximum(fest,al),0,1));np.savez('kappe.npz',u=u.clip(0,255),m=m)   # crest and leather keep their colours
Uh=mk.inn_i(Uh,mid,qq);np.savez('hvile.npz',U=Uh)
v=Uh;v2=v*(1-m[...,None])+u*m[...,None];z=np.load('b_14.npz');v2[:,dx:]=v2[:,dx:]*(1-z['al'][...,None])+z['rent']
Image.fromarray(np.hstack([v,v2]).clip(0,255).astype(np.uint8)).resize((2000,889),1).save('se3.png')
Image.fromarray(np.hstack([v[480:880,dx+1130:dx+1530],Uh[780:980,dx+190:dx+390].repeat(2,0).repeat(2,1),v2[480:880,dx+1130:dx+1530]]).clip(0,255).astype(np.uint8)).resize((1800,600),1).save('se4.png')
