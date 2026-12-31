"""The two plates: bench patch and rest pose's surroundings laid in; the cape as its own strawberry layer. Writes plate/*."""
import cv2,numpy as np,os
from PIL import Image
import kappe as Kp
os.makedirs('plate',exist_ok=True)
rgb=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
D=rgb('ut/desktop-rom.png');M=rgb('ut/mobil-rom.png');print(D.shape,M.shape)
# bench
b=rgb('c_benk.png');b=cv2.resize(b,(558,558),interpolation=cv2.INTER_AREA);X,Y=2322,1350;src=D[Y:Y+558,X:X+558]
g=lambda a:cv2.cvtColor(a.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32)
m=np.zeros((558,558),np.uint8);m[:110]=1;m[455:]=1;m[:,:200]=1
w=np.eye(2,3,dtype=np.float32);_,w=cv2.findTransformECC(g(src),g(b),w,cv2.MOTION_AFFINE,(3,100,1e-5),m,3)
b=cv2.warpAffine(b,w,(558,558),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
d=cv2.GaussianBlur(np.abs(b-src).mean(-1),(0,0),5);k=(d>9).astype(np.uint8);k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(k);k=(l==1+st[1:,4].argmax()).astype(np.uint8);k=cv2.dilate(k,np.ones((15,15),np.uint8))
a=cv2.GaussianBlur(k.astype(np.float32),(0,0),5);r=np.minimum(np.arange(558),40)/40;a*=r[:,None]*r[None]
a=a[...,None];D2=D.copy();D2[Y:Y+558,X:X+558]=src*(1-a)+b*a
# cape on the desktop plate, its mask trimmed to the ink: from outside, eat through light pixels up to 9 px
(cx,cy),K=Kp.kappe(D);K=K.copy();al=K[...,3].astype(np.float32)/255;reg=D[cy:cy+340,cx:cx+800];lum=reg@np.array([.3,.59,.11],np.float32)
ute=(al<.5).astype(np.uint8);lett=((lum>62)).astype(np.uint8)
for _ in range(9): ute=ute|(cv2.dilate(ute,cv2.getStructuringElement(2,(3,3)))&lett)
al=np.minimum(al,1-cv2.GaussianBlur(ute.astype(np.float32),(0,0),.7));K[...,3]=(al*255).astype(np.uint8)
# desktop 2880 → mobile plate, registered on the drawing itself
s=1.8;fx=lambda v:v
A=np.float32([[.991/s,0,145-3.55-985*.991],[0,.992/s,900-1.8-470*.992]])        # 2x scene px → mobile px
def paa_mobil(bilde,alfa,x,y):
    T=A@np.float32([[1,0,x],[0,1,y],[0,0,1]]);T3=np.vstack([T,[0,0,1]]).astype(np.float32)
    h,w=M.shape[:2];S=2 if False else 1
    im=cv2.GaussianBlur(np.dstack([bilde*alfa[...,None],alfa]),(0,0),.55)
    o=cv2.warpAffine(im,T,(w,h),flags=cv2.INTER_AREA);return o[...,:3],o[...,3]
bm,am=paa_mobil(b,a[...,0],X,Y);M2=M*(1-am[...,None])+bm
km,kam=paa_mobil(K[...,:3].astype(np.float32),al,cx,cy)
save=lambda v,f:Image.fromarray(v.clip(0,255).astype(np.uint8)).save('plate/'+f)
save(D2,'d.png');save(M2,'m.png')
def lag(rg,al,f,off):
    ys,xs=np.where(al>.02);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    Image.fromarray(np.dstack([rg,al*255])[y0:y1,x0:x1].clip(0,255).astype(np.uint8),'RGBA').save('plate/'+f);print(f,x0+off[0],y0+off[1],x1-x0,y1-y0)
lag(K[...,:3].astype(np.float32),al,'kappe-d.png',(cx,cy));lag(km/np.maximum(kam,1e-3)[...,None],kam,'kappe-m.png',(0,0))
v=D2.copy();q=v[cy:cy+340,cx:cx+800];q[:]=q*(1-al[...,None])+K[...,:3]*al[...,None]
vm=M2*(1-kam[...,None])+km
save(np.hstack([cv2.resize(v[900:1960,1980:2880],(850,1000),interpolation=cv2.INTER_AREA),cv2.resize(vm[830:1555,170:752],(803,1000),interpolation=cv2.INTER_AREA)]),'se.png')
