import cv2,numpy as np;from PIL import Image;import hull
N=1536;q=cv2.imread('q0.png');m=hull.hvile(q);cv2.imwrite('hull0.png',m*255)
for n in('trykk','rent'):
    w=np.load(f'j_{n}.npy').clip(0,255);wa=w[...,3:]/255;u=q[...,::-1]*(1-wa)+w[...,:3]*wa
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)[...,None];Image.fromarray((q[...,::-1]*(1-a)+u*a).astype(np.uint8)).save(f's0_{n}.png')
