"""Set the new drawing into the scene: his eye, brow and ears stay from the original, seams follow the drawing."""
import cv2,numpy as np
from PIL import Image
N=1536;P=np.asarray(Image.open('P.png').convert('RGB'));a=np.asarray(Image.open('a.png').convert('RGB'))
g=lambda v:cv2.GaussianBlur(cv2.cvtColor(v,cv2.COLOR_RGB2GRAY),(0,0),2)
k=np.zeros((N,N),np.uint8);cv2.fillPoly(k,[np.int32([(-60,250),(960,250),(1010,300),(1130,310),(1300,330),(1360,420),(1400,520),(1405,840),(1330,1000),(1230,1200),(1000,1330),(560,1330),(-60,1230)])],1)
inn=cv2.distanceTransform(k,2,5);u=1-np.clip(inn/170,0,1);u=u*u*(3-2*u)          # 1 at the seam, 0 well inside
d=cv2.DISOpticalFlow_create(2);d.setFinestScale(2);f=d.calc(g(P),g(a),None);gam=np.zeros((N,N),np.uint8);cv2.rectangle(gam,(925,415),(1300,1035),1,-1);cv2.rectangle(gam,(0,430),(925,1000),1,-1)
ok=cv2.GaussianBlur(((gam==0)&(np.hypot(f[...,0],f[...,1])<45)).astype(np.float32),(0,0),14);f=np.dstack([cv2.GaussianBlur(f[...,c]*((gam==0)&(np.hypot(f[...,0],f[...,1])<45)),(0,0),14)/np.maximum(ok,.05) for c in(0,1)])
y,x=np.mgrid[:N,:N].astype(np.float32);w=cv2.remap(a,x+f[...,0]*u,y+f[...,1]*u,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
m=np.clip(inn/22,0,1)
r=np.minimum.reduce([x/30,np.ones_like(x)]);m=m*np.clip(r,0,1);m=m[...,None]
o=P*(1-m)+w*m;Image.fromarray(o.clip(0,255).astype(np.uint8)).save('b.png');Image.fromarray(w).save('w.png')
D=Image.open('d-for.png');D.paste(Image.open('b.png').resize((960,960),1),(1560,740));D.save('d1.png');D.crop((1400,640,2700,1940)).save('se.png')
