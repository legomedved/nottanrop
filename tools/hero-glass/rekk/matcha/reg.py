import cv2,numpy as np
from PIL import Image
P=np.asarray(Image.open('P.png').convert('RGB'));a=np.asarray(Image.open('a0.png').convert('RGB'));print(a.shape)
g=lambda v:cv2.GaussianBlur(cv2.cvtColor(v,cv2.COLOR_RGB2GRAY),(0,0),1.5).astype(np.float32)
m=np.zeros((1536,1536),np.uint8);m[60:400,1040:1500]=255;m[1100:1500,20:1500]=255;m[520:820,1310:1500]=255;m[850:1050,20:500]=255
W=np.eye(2,3,dtype=np.float32);c,W=cv2.findTransformECC(g(P),g(a),W,cv2.MOTION_AFFINE,(3,120,1e-5),m,5);print(c,W.round(4).tolist())
r=cv2.warpAffine(a,W,(1536,1536),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
Image.fromarray(r).save('a.png');d=cv2.GaussianBlur(np.abs(r.astype(float)-P).mean(-1).astype(np.float32),(0,0),6);cv2.imwrite('diff.png',np.clip(d*4,0,255))
