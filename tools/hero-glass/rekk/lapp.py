# bench patch + cape mask, on the desktop plate (2880 px)
import cv2,numpy as np
from PIL import Image
rom=np.asarray(Image.open('ut/desktop-rom.png').convert('RGB')).astype(np.float32)
b=np.asarray(Image.open('c_benk.png').convert('RGB').resize((558,558),1)).astype(np.float32)
x,y=2322,1350
src=rom[y:y+558,x:x+558]
g=lambda a:cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32)
m=np.zeros((558,558),np.uint8);m[:110]=1;m[455:]=1;m[:,:200]=1
w=np.eye(2,3,dtype=np.float32);c,w=cv2.findTransformECC(g(src),g(b),w,cv2.MOTION_AFFINE,(3,200,1e-6),m,3);print('benk',c,w.round(3).tolist())
b=cv2.warpAffine(b,w,(558,558),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
d=cv2.GaussianBlur(np.abs(b-src).mean(-1),(0,0),6);cv2.imwrite('benkdiff.png',np.clip(d*4,0,255))
Image.fromarray(np.hstack([src,b.clip(0,255)]).astype(np.uint8)).save('benkpar.png')
