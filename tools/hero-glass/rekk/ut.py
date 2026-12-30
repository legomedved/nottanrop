import cv2,numpy as np,json,os
from PIL import Image
import albue
N=768;n=15;POSE=[0,0,0,1,1,1,1,2,2,2,3,3,3,4,4];F=[np.load(f'r_{i:02d}.npz') for i in range(n)]
g1=cv2.resize(cv2.imread('g1.webp')[:,:,:3],(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)[...,::-1]
J={k:np.load(f'j_{k}.npy') for k in('trykk','rent')};S=np.diag([.5,.5,1])
def ramme(f,n_='trykk'):
    w=cv2.warpPerspective(J[n_],f['H']@S,(N,N),flags=cv2.INTER_AREA).clip(0,255);a=w[...,3:]/255;h=cv2.GaussianBlur(f['hull'].astype(np.float32)/255,(0,0),.6)[...,None]
    b=f['bg'][...,::-1].astype(np.float32);return b*(1-h)+(b*(1-a)+w[...,:3]*a)*h,f['lapp'].astype(np.float32)/255,h[...,0]
os.makedirs('ut2',exist_ok=True);info={}
R=[ramme(f) for f in F];rent=ramme(F[-1],'rent')
for c in'dm':
    P=np.asarray(Image.open(f'plate/{c}.png').convert('RGB')).astype(np.float32);H,W=P.shape[:2]
    if c=='d': s=1.8*300;ox,oy=985*1.8,470*1.8
    else: s=540/1.0089/1.8;ox,oy=145-6.45/1.8/1.0089,900-3.28/1.8/1.0078
    q=s/N;T=np.float32([[q,0,ox],[0,q,oy]])
    def til(im,T=T,wh=(W,H)): return cv2.warpAffine(cv2.GaussianBlur(im,(0,0),max(.01,.35/q-.3)),T,wh,flags=cv2.INTER_LINEAR)
    # the plate's tone against the crop's, low frequency, so no patch shows
    x0,y0=int(ox),int(oy);m=round(s);inv=cv2.invertAffineTransform(T);bak=cv2.warpAffine(P,inv,(N,N),flags=cv2.INTER_LINEAR)
    tone=cv2.GaussianBlur(bak-g1,(0,0),40)
    under=cv2.warpAffine(P,inv,(N,albue.H),flags=cv2.INTER_LINEAR);E=[]
    for i,(col,al,h) in enumerate(R):
        k2,a2=albue.legg((col+tone).clip(0,255),al,under,POSE[i])
        if POSE[i]>2: J2=cv2.dilate(h,np.ones((11,11)));J2=np.vstack([J2,np.zeros((albue.H-N,N),np.float32)])[...,None]; k0=np.vstack([(col+tone).clip(0,255),under[N:]]); k2=k2*(1-J2)+k0*J2
        E.append((k2,a2))
    a0=cv2.GaussianBlur(cv2.dilate((E[0][1]>.02).astype(np.float32),np.ones((9,9))),(0,0),1.2);E=E[:1]+[(k,np.maximum(a,a0)) for k,a in E[1:]]            # every drawing also covers the rest pose baked into the still
    tone=0;col,al=E[0];C=til(np.dstack([(col+tone).clip(0,255)*al[...,None],al]));rom=P*(1-C[...,3:])+C[...,:3]
    Image.fromarray(rom.clip(0,255).astype(np.uint8)).save(f'ut2/rom-{c}.png')
    # the motion sheet, cropped to what moves; frame 0 is the plate itself, so it only covers itself when he comes home
    M=np.max([r[1] for r in E],0);ys,xs=np.where(M>.02);bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    z=.5 if c=='d' else q; fw,fh=round((bx[2]-bx[0])*z),round((bx[3]-bx[1])*z);kol=5
    ark=np.zeros((fh*3,fw*kol,4),np.uint8)
    for i,(col,al) in enumerate(E):
        rg=(col+tone).clip(0,255);k=lambda v:cv2.resize(v[bx[1]:bx[3],bx[0]:bx[2]],(fw,fh),interpolation=cv2.INTER_AREA)
        ark[i//kol*fh:(i//kol+1)*fh,i%kol*fw:(i%kol+1)*fw]=np.dstack([k(rg),k(al)*255]).clip(0,255)
    Image.fromarray(ark,'RGBA').save(f'ut2/ark-{c}.png')
    ys,xs=np.where(rent[2]>.02);rb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);z2=.8 if c=='d' else .62
    r=np.dstack([rent[0],rent[2]*255])[rb[1]:rb[3],rb[0]:rb[2]].clip(0,255).astype(np.uint8);r=cv2.resize(r,None,fx=z2,fy=z2,interpolation=cv2.INTER_AREA);Image.fromarray(r,'RGBA').save(f'ut2/rent-{c}.png')
    b=lambda v:[round(float(a),3) for a in((ox+v[0]*q)/W*100,(oy+v[1]*q)/H*100,(v[2]-v[0])*q/W*100,(v[3]-v[1])*q/H*100)]
    kd=Image.open(f'plate/kappe-{c}.png');kp=(2130,998) if c=='d' else(338,982)
    info[c]=dict(ark=b(bx),rent=b(rb),kappe=[round(v,3) for v in(kp[0]/W*100,kp[1]/H*100,kd.width/W*100,kd.height/H*100)],fw=fw,fh=fh)
json.dump(info,open('ut2/info.json','w'));print(info)
