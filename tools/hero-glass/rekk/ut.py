import cv2,numpy as np,json,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
N=1536;ANT=15;KOL=5;B=[np.load(f'b_{i:02d}.npz') for i in range(ANT)];ref=np.asarray(Image.open('P.png')).astype(np.float32)
AL=[b['al'].astype(np.float32)/255 for b in B];C=[b['trykk'].astype(np.float32) for b in B];rent=B[-1]['rent'].astype(np.float32);ja=B[-1]['ja'].astype(np.float32)/255
D='../skisse2/';os.makedirs('ut',exist_ok=True);info={}
for c in'dm':
    P=np.asarray(Image.open(f'../arbeid/plate/{c}.png').convert('RGB')).astype(np.float32);H,W=P.shape[:2]
    if c=='d': q,ox,oy=800/N,1620,740
    else:
        r=(540/1.0089/1.8)/540;q,ox,oy=800/N*r,145-6.45/1.8/1.0089+(1620-1773)*r,900-3.28/1.8/1.0078+(740-846)*r
    A=np.float32([[q,0,ox],[0,q,oy]]);bak=cv2.warpAffine(P,A,(N,N),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    ok=(1-np.maximum(np.max(AL,0),np.load('maake.npy')))[...,None];g=lambda v:cv2.GaussianBlur(v,(0,0),50);tone=g((bak-ref)*ok)/np.maximum(g(ok[...,0])[...,None],.02) if c=='m' else 0
    F=[(k+tone).clip(0,255) for k in C];s=max(.01,.42/q-.3)
    if q<1: s=.42/q-.25
    gl=np.load('maake.npy')[...,None];bg0=(np.load('lag.npz')['bg']+tone).clip(0,255);al0=AL[0][...,None];f0=F[0]*al0+bg0*(1-al0);al=np.maximum(AL[0],gl[...,0]);w=cv2.warpAffine(cv2.GaussianBlur(np.dstack([f0*al[...,None],al]),(0,0),s),A,(W,H));rom=P*(1-w[...,3:])+w[...,:3];Image.fromarray(rom.clip(0,255).astype(np.uint8)).save(f'ut/rom-{c}.png')
    M=np.max(AL,0);ys,xs=np.where(M>.02);bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);z=.36 if c=='d' else q;fw,fh=round((bx[2]-bx[0])*z),round((bx[3]-bx[1])*z)
    ark=np.zeros((fh*3,fw*KOL,4),np.uint8);k=lambda v:cv2.resize(v[bx[1]:bx[3],bx[0]:bx[2]],(fw,fh),interpolation=cv2.INTER_AREA)
    for i in range(ANT):ark[i//KOL*fh:(i//KOL+1)*fh,i%KOL*fw:(i%KOL+1)*fw]=np.dstack([k(F[i]),k(AL[i])*255]).clip(0,255)
    Image.fromarray(ark,'RGBA').save(f'ut/ark-{c}.png')
    ys,xs=np.where(ja>.02);rb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);z2=.5 if c=='d' else .4;r=np.dstack([rent,ja*255])[rb[1]:rb[3],rb[0]:rb[2]].clip(0,255).astype(np.uint8);Image.fromarray(cv2.resize(r,None,fx=z2,fy=z2,interpolation=cv2.INTER_AREA),'RGBA').save(f'ut/rent-{c}.png')
    b=lambda v:[round(float(a),3) for a in((ox+v[0]*q)/W*100,(oy+v[1]*q)/H*100,(v[2]-v[0])*q/W*100,(v[3]-v[1])*q/H*100)]
    kd=Image.open(f'../arbeid/plate/kappe-{c}.png');kp=(2130,998) if c=='d' else(338,982)
    info['desktop' if c=='d' else 'mobil']=dict(ark=b(bx),rent=b(rb),kappe=[round(v,3) for v in(kp[0]/W*100,kp[1]/H*100,kd.width/W*100,kd.height/H*100)],fw=fw,fh=fh)
import re
f=D+'index.html';s=open(f).read();s,n=re.subn(r'const B=.*?;\n','const B='+json.dumps(info,separators=(',',':'))+';\n',s,count=1);assert n==1
s=s.replace('TID=[70,60,55,55,60,60,55,60,60,55,60,65,55,60,70]','TID=[50,70,60,50,45,45,45,45,45,50,55,60,70,70,70]');open(f,'w').write(s);json.dump(info,open('info.json','w'))
def p(a):
    s,u,ql=a;Image.open(s).save(D+u,quality=ql,speed=6);return u,os.path.getsize(D+u)//1024,Image.open(s).size
print(*TP(4).map(p,[(f'ut/{n}-{c}.png',f'{n}-{c}.avif',ql) for c in'dm' for n,ql in(('rom',52),('ark',46),('rent',60))]),sep='\n');print(info)
