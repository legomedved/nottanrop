"""Cashewdrøm, step 1: the drawing of Helt Nøtta (a.png) set into the first kitchen (tom.png, P.png). Writes D.npy, used by figur.py and mobel.py."""
import cv2,numpy as np
from PIL import Image
N=1536;EXT=200;G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);E_=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
les=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
a,P0=les('a.png'),les('P.png');a=a+.55*(a-G(a,1.4))                       # the drawing is a little softer than the plate
df=G(np.abs(a-P0).mean(-1),6);fig=(df>32).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(fig);fig=np.isin(l,[i for i in range(1,n) if st[i,4]>2500]).astype(np.uint8);fig[60:960,404:905]=1
cn,_=cv2.findContours(cv2.morphologyEx(fig,cv2.MORPH_CLOSE,E_(20)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);fig=cv2.dilate(cv2.drawContours(np.zeros_like(fig),cn,-1,1,-1),E_(12))
sm=lambda z:cv2.resize(G(z,14),(192,192),interpolation=cv2.INTER_AREA);d=sm(P0)-sm(a);inn=cv2.resize(cv2.dilate(fig,E_(10)),(192,192),interpolation=cv2.INTER_NEAREST)>0
u=np.where(inn[...,None],0,d).astype(np.float32);u[inn]=d[~inn].mean(0)
for _ in range(6000):u=np.where(inn[...,None],cv2.blur(u,(3,3),borderType=cv2.BORDER_REPLICATE),d)
ma=G(fig.astype(np.float32),8)[...,None];a=(a+cv2.resize(u,(N,N),interpolation=cv2.INTER_CUBIC))*ma+P0*(1-ma)
D=les('tom.png');bunn=cv2.copyMakeBorder(D,0,EXT,0,0,cv2.BORDER_REFLECT_101)[-EXT:];t=np.minimum(np.minimum(np.arange(1500),np.arange(1500)[::-1])/30,1);T=np.minimum.outer(t,t)[...,None].astype(np.float32)
D[620:2120,1330:2830]=D[620:2120,1330:2830]*(1-T)+cv2.resize(a,(1500,1500),interpolation=cv2.INTER_CUBIC)*T
D=np.vstack([D,bunn]);H,W=D.shape[:2];f=np.zeros((H,W),np.float32);f[620:2120,1330:2830]=cv2.resize(fig.astype(np.float32),(1500,1500))
np.save('D.npy',D.astype(np.float16))
