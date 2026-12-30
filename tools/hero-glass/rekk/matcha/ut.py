import cv2,numpy as np,json,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);N=1536;OX,OY,q,dx=1440,740,1.6,192;ANT,KOL=15,5;os.makedirs('ut',exist_ok=True);os.makedirs('../skisse3',exist_ok=True);S='../skisse3/'
D0=np.asarray(Image.open('d-for.png').convert('RGB'));M0=np.asarray(Image.open('/home/user/nottanrop/assets/produktunivers/cashewdrom-med-matcha/nan-hero-matcha-morgentaake-mobil.webp').convert('RGB'))
# desktop plate → phone plate, from the drawing itself
sf=cv2.SIFT_create(6000);gy=lambda v:cv2.cvtColor(v,cv2.COLOR_RGB2GRAY);c=D0[600:2210,1300:2880];c2=cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
k1,d1=sf.detectAndCompute(gy(c2),None);k2,d2=sf.detectAndCompute(gy(M0),None);mm=[m for m,n in cv2.BFMatcher().knnMatch(d1,d2,k=2) if m.distance<.7*n.distance]
p1=np.float32([k1[m.queryIdx].pt for m in mm])*2+[1300,600];p2=np.float32([k2[m.trainIdx].pt for m in mm]);T,inl=cv2.estimateAffine2D(p1.astype(np.float32),p2,ransacReprojThreshold=2);print('mobil',len(mm),int(inl.sum()),T.round(4).tolist())
U=np.load('hvile.npz')['U'];K=np.load('kappe.npz');B=[np.load(f'b_{i:02d}.npz') for i in range(ANT)];H,W=U.shape[:2]
old=cv2.resize(D0[OY:OY+960,OX:OX+1080].astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);dif=(G(np.abs(U-old).max(-1),4)>5).astype(np.uint8);dif=cv2.dilate(cv2.morphologyEx(dif,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8)),np.ones((15,15),np.uint8));e=np.zeros((H,W),np.float32);e[14:-14,14:-14]=1;mk=G(dif*e,5)*(e>0)
info={}
for c in'dm':
    P=(D0 if c=='d' else M0).astype(np.float32);h,w=P.shape[:2]
    A=np.float32([[1/q,0,OX],[0,1/q,OY]]);A=A if c=='d' else (T@np.vstack([A,[0,0,1]])).astype(np.float32);z=float(np.hypot(A[0,0],A[1,0]));sg=max(.01,.42/z-.25)
    ned=lambda v:cv2.warpAffine(G(v,sg),A,(w,h),flags=cv2.INTER_LINEAR)
    lg=lambda v:G(v,40/ (1 if c=='d' else 2));tone=0
    r=ned(np.dstack([U*mk[...,None],mk]));rom=P*(1-r[...,3:])+r[...,:3];Image.fromarray(rom.clip(0,255).astype(np.uint8)).save(f'ut/rom-{c}.png')
    kk=ned(np.dstack([K['u']*K['m'][...,None],K['m']]));al=kk[...,3];ys,xs=np.where(al>.02);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    Image.fromarray(np.dstack([kk[...,:3]/np.maximum(al,1e-3)[...,None],al*255])[y0:y1,x0:x1].clip(0,255).astype(np.uint8),'RGBA').save(f'ut/kappe-{c}.png')
    AL=np.max([b['al'] for b in B],0);ys,xs=np.where(AL>.02);bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);f=.36 if c=='d' else z*1.0;fw,fh=round((bx[2]-bx[0])*f),round((bx[3]-bx[1])*f)
    def pos(v):
        p=[(A@np.float32([v[0]+dx,v[1],1])),(A@np.float32([v[2]+dx,v[3],1]))];return[round(float(t),3) for t in(p[0][0]/w*100,p[0][1]/h*100,(p[1]-p[0])[0]/w*100,(p[1]-p[0])[1]/h*100)]
    ut=lambda pm,a,b,s_:(lambda r:np.dstack([r[...,:3]/np.maximum(r[...,3:],1e-3),r[...,3]*255]).clip(0,255).astype(np.uint8))(cv2.resize(np.dstack([pm,a])[b[1]:b[3],b[0]:b[2]],s_,interpolation=cv2.INTER_AREA))
    ark=np.zeros((fh*3,fw*KOL,4),np.uint8)
    for i,b in enumerate(B):ark[i//KOL*fh:(i//KOL+1)*fh,i%KOL*fw:(i%KOL+1)*fw]=ut(b['trykk'],b['al'],bx,(fw,fh))
    Image.fromarray(ark,'RGBA').save(f'ut/ark-{c}.png')
    ja=B[-1]['ja'];ys,xs=np.where(ja>.02);rb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);z2=.5 if c=='d' else .42;Image.fromarray(ut(B[-1]['rent']*ja[...,None],ja,rb,(round((rb[2]-rb[0])*z2),round((rb[3]-rb[1])*z2))),'RGBA').save(f'ut/rent-{c}.png')
    info['desktop' if c=='d' else 'mobil']=dict(ark=pos(bx),rent=pos(rb),kappe=[round(float(v),3) for v in(x0/w*100,y0/h*100,(x1-x0)/w*100,(y1-y0)/h*100)],fw=fw,fh=fh)
json.dump(info,open('info.json','w'))
def pk(t):s,u,ql=t;Image.open(s).save(S+u,quality=ql,speed=7);return u,os.path.getsize(S+u)//1024,Image.open(s).size
print(*TP(4).map(pk,[(f'ut/{n}-{c}.png',f'{n}-{c}.avif',ql) for c in'dm' for n,ql in(('rom',52),('ark',46),('rent',60),('kappe',50))]),sep='\n');print(info)
o=Image.new('RGB',(1900,1000));o.paste(Image.open('ut/rom-d.png').resize((1300,998)),(0,0));o.paste(Image.open('ut/rom-m.png').crop((0,500,752,1545)).resize((590,820)),(1305,0));o.save('se5.png')
