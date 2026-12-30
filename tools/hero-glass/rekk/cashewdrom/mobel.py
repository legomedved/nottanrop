"""The redrawn kitchen (k1.png, Canva MAHfNIKBz7A) as the plate, with the approved drawing of Helt Nøtta eased onto its figure.
Writes N.npy (plate before the print pass) and W.npy (for each pixel of the crop: where it was in the old drawing)."""
import cv2,numpy as np
from PIL import Image
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);O=np.load('D.npy').astype(np.float32);H,W=O.shape[:2];X0=1272
k=np.asarray(Image.open('k1.png').convert('RGB').resize((1608,2412),1)).astype(np.float32);k=k+.6*(k-G(k,1.3))
g=lambda v:cv2.cvtColor(v.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY)
old=O[:,X0:];fo=np.zeros((H,W),np.uint8);fo[620:2120,1330:2830]=np.load('fmat.npy');fo=fo[:,X0:]
yy,xx=np.mgrid[:H,:W-X0].astype(np.float32)
# coarse to fine: a similarity by ECC on him, then a smooth flow
s=.25;t=lambda v:cv2.resize(v,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);M=np.float32([[1,0,0],[0,1,0]])
sf=cv2.SIFT_create(9000);md=cv2.dilate(fo,np.ones((15,15)))*255;ka,da=sf.detectAndCompute(g(G(old,1.5)),md);kb,db=sf.detectAndCompute(g(k),cv2.dilate(md,np.ones((101,101))))
ms=[m for m,n in cv2.BFMatcher().knnMatch(db,da,k=2) if m.distance<.8*n.distance];M,i=cv2.estimateAffine2D(np.float32([kb[m.queryIdx].pt for m in ms]),np.float32([ka[m.trainIdx].pt for m in ms]),ransacReprojThreshold=14);print(i.sum(),M)
mx=M[0,0]*xx+M[0,1]*yy+M[0,2];my=M[1,0]*xx+M[1,1]*yy+M[1,2]
for r in range(3):
    ow=cv2.remap(old,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR);fw=cv2.remap(fo.astype(np.float32),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR)
    # him alone on a flat ground in both, so the furniture cannot pull
    d=cv2.DISOpticalFlow_create(2);d.setFinestScale(1);n8=cv2.createCLAHE(3,(8,8)).apply;fl=d.calc(n8(g(G(k,1.4))),n8(g(G(ow,1.4))),None)
    w=(cv2.erode((fw>.5).astype(np.uint8),np.ones((9,9)))).astype(np.float32);sg=(22,12,7)[r]
    fl=np.dstack([G(fl[...,j]*w,sg)/(G(w,sg)+1e-3) for j in(0,1)]);print(r,np.abs(fl[w>0]).mean(0));mx=mx+fl[...,0]*np.clip(G(w,sg)*8,0,1);my=my+fl[...,1]*np.clip(G(w,sg)*8,0,1)
ow=cv2.remap(old,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC);fw=cv2.remap(fo.astype(np.float32),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR)
i=(fw>.5).astype(np.uint8);inn=G(cv2.erode(i,np.ones((13,13))).astype(np.float32),2.5)[...,None]
lo=lambda v:np.dstack([G(v[...,c]*fw,30)/(G(fw,30)+1e-3) for c in range(3)])
o=k*(1-inn)+(ow+.5*(lo(k)-lo(ow)))*inn
np.save('N0.npy',o.astype(np.float16));np.save('W.npy',np.dstack([mx,my]).astype(np.float32));np.save('fw.npy',fw.astype(np.float16))
b=slice(700,2130),slice(120,1500);Image.fromarray(np.hstack([(ow*.5+k*.5)[b],o[b]]).clip(0,255).astype(np.uint8)).resize((2000,1036),1).save('reg.png')
Image.fromarray(np.hstack([o[960:1420,560:1060],o[1240:1600,340:840][:460].repeat(1,0) if 0 else o[1180:1640,340:840],o[1700:2160,440:940]]).clip(0,255).astype(np.uint8)).save('reg2.png')
