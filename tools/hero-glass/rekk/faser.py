"""Register p0..p3 to g1, fit the jar in each, report."""
import cv2,numpy as np,json
L=lambda f:cv2.imread(f)[:,:,:3]
N=1536; g1=cv2.resize(L('g1.webp'),(N,N)); inn=cv2.resize(L('inn3.png'),(N,N))
G=lambda i:cv2.cvtColor(i,cv2.COLOR_BGR2GRAY)
# still region: head, ear, cloud, medallion
m=np.zeros((N,N),np.uint8); m[60:760,930:1500]=255; m[930:1290,1110:1330]=255; m[40:290,560:1200]=255
sift=cv2.SIFT_create(6000)
jm=np.zeros((N,N),np.uint8); jm[330:1310,310:860]=255
k0,d0=sift.detectAndCompute(G(inn),jm); bf=cv2.BFMatcher()
ut={}
for i in range(5):
    p=cv2.resize(L(f'p{i}.png'),(N,N),interpolation=cv2.INTER_AREA)
    W=np.eye(2,3,dtype=np.float32)
    try: cc,W=cv2.findTransformECC(G(g1),G(p),W,cv2.MOTION_AFFINE,(3,200,1e-6),m,9)
    except cv2.error as e: cc=-1
    q=cv2.warpAffine(p,W,(N,N),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(f'q{i}.png',q)
    k,d=sift.detectAndCompute(G(q),None)
    ma=[a for a,b in bf.knnMatch(d0,d,k=2) if a.distance<.8*b.distance]
    A=np.float32([k0[a.queryIdx].pt for a in ma]);B=np.float32([k[a.trainIdx].pt for a in ma])
    H,inl=cv2.findHomography(A,B,cv2.RANSAC,6); 
    A2,_=cv2.estimateAffinePartial2D(A,B,ransacReprojThreshold=8)
    print(i,'reg',round(cc,3),W.round(3).tolist(),'n',len(ma),int(inl.sum()),'scale',round(float(np.hypot(*A2[:,0])),3),'rot',round(float(np.degrees(np.arctan2(A2[1,0],A2[0,0]))),2))
    ut[i]=H.tolist()
json.dump(ut,open('faser.json','w'))
# overlay check: warp inn jar outline
o=[]
for i in range(5):
    q=cv2.imread(f'q{i}.png'); w=cv2.warpPerspective(inn,np.array(ut[i]),(N,N)); mk=cv2.warpPerspective(jm,np.array(ut[i]),(N,N))
    x=np.where(mk[...,None]>0,cv2.absdiff(q,w),q//2); o.append(cv2.resize(x,(700,700),interpolation=cv2.INTER_AREA))
cv2.imwrite('se.png',np.hstack(o)[:, :])
