import cv2,numpy as np
from PIL import Image
P=np.asarray(Image.open('../arbeid/plate/d.png').convert('RGB').crop((1620,740,2420,1540)).resize((1536,1536),1))
a=np.asarray(Image.open('a0.png').convert('RGB'))
g=lambda v:cv2.GaussianBlur(cv2.cvtColor(v,cv2.COLOR_RGB2GRAY),(0,0),1.5).astype(np.float32)
m=np.zeros((1536,1536),np.uint8);m[120:1000,900:1500]=255;m[1240:1500,900:1500]=255
W=np.eye(2,3,dtype=np.float32);c,W=cv2.findTransformECC(g(P),g(a),W,cv2.MOTION_AFFINE,(3,60,1e-5),m,5);print(c,W.round(4).tolist())
r=cv2.warpAffine(a,W,(1536,1536),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
t=cv2.GaussianBlur(P.astype(np.float32)-r,(0,0),60)*0
sk=lambda v:v[200:1000,60:360].reshape(-1,3).mean(0);print('sky',sk(P),sk(r))
f=lambda v:v[860:1200,1200:1380].reshape(-1,3).mean(0);print('fur',f(P),f(r))
Image.fromarray(r.clip(0,255).astype(np.uint8)).save('a.png');Image.fromarray(P).save('P.png')
