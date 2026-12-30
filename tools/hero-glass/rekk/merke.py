"""The real Nøttanrop mark as an enamel badge on the chest straps, printed with the scene's own inks. Drawn at 8x, laid in both plates."""
import cv2,numpy as np
from PIL import Image
S=8;W,H=150,200;cx,cy=75,100                               # plate px around the badge
MID=(2167.5,1247.5);HOY=134.;VINK=5.;SMAL=1.03               # centre on the desktop plate, height of the mark, lean, width
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s)
rng=np.random.default_rng(7)
L=np.asarray(Image.open(__import__('os').environ.get('REPO','/home/user/nottanrop')+'/brand/logo/nan-favicon-256.png').convert('RGB')).astype(np.float32)
bg=np.abs(L-L[2,2]).sum(-1)<40;n,l=cv2.connectedComponents(bg.astype(np.uint8),connectivity=4);sil=(l!=l[2,2]).astype(np.float32)
ys,xs=np.where(sil>0);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
k=HOY*S/(y1-y0);v=np.deg2rad(VINK);R=np.array([[np.cos(v),-np.sin(v)],[np.sin(v),np.cos(v)]])@np.diag([k*SMAL,k]);c=np.array([(x0+x1)/2,(y0+y1)/2])
M=np.hstack([R,(np.array([cx,cy])*S-R@c)[:,None]]).astype(np.float32);N=(W*S,H*S)
# a hand's small wobble in the line, never a vector edge
yy,xx=np.mgrid[:H*S,:W*S].astype(np.float32);wob=[G(rng.standard_normal((H*S,W*S)).astype(np.float32),26)*26*1.7*2.2 for _ in'xy']
def legg(v):return cv2.remap(cv2.warpAffine(v,M,N,flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),xx+wob[0],yy+wob[1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
s=(G(legg(sil),5)>.5).astype(np.uint8)
# split the mark into its own four inks, sharp at 8x
INK={'oransje':((255,122,42),(236,122,22)),'roed':((226,60,46),(212,56,38)),'brun':((90,58,28),(92,57,30)),'krem':((251,247,243),(243,227,192))}
kart=np.stack([G(legg(np.exp(-((L-np.float32(a))**2).sum(-1)/2/38**2)),3.2) for a,_ in INK.values()]);val=kart.argmax(0)
E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
ute=cv2.dilate(s,E(int(6.2*S)));mess=cv2.dilate(s,E(int(3.6*S)));inn=cv2.dilate(s,E(int(1.5*S)))
blekk=np.float32([40,22,12]);REIM=np.float32([122,84,52])            # the brown of his straps, a touch brighter
col=np.zeros((H*S,W*S,3),np.float32)+REIM
u,w=(xx+yy)/2**.5/S,(yy-xx)/2**.5/S
def prikk(styrke,P=3.5):                                       # 45 degree halftone, same pitch as the drawing
    return np.clip((np.sqrt(np.clip(styrke,0,1))*.62-np.hypot(u/P-np.round(u/P),w/P-np.round(w/P)))*P*S+.5,0,1)
lys=((xx/S-cx)*.55+(yy/S-cy)*.35)/60                            # light from the upper left
messing=np.where((lys<-.18)[...,None],np.float32([246,224,170]),np.float32([196,146,84]));messing=messing*(1-prikk(lys*1.1+.1)[...,None]*.75)+blekk*prikk(lys*1.1+.1)[...,None]*.75
col=np.where(mess[...,None]>0,messing,col);band=prikk(lys*.9-.05)[...,None]*.5;col=np.where((mess[...,None]>0)|(ute[...,None]==0),col,REIM*(1-band)+blekk*band)
col=np.where(inn[...,None]>0,np.float32(INK['brun'][1]),col)
flate=np.float32([b for _,b in INK.values()])[val]
sk=np.clip(lys*.95-.08,0,1);d=prikk(sk)[...,None]*np.where(val==2,0,.62)[...,None];flate=flate*(1-d)+np.float32([96,38,16])*d
lysp=prikk(np.clip(-lys*.8-.22,0,1))[...,None]*np.where((val==0)|(val==1),.45,0)[...,None];flate=flate*(1-lysp)+np.float32([250,206,130])*lysp
col=np.where(s[...,None]>0,flate,col)
# rubbed paper: tiny misses in the ink
miss=G(rng.standard_normal((H*S,W*S)).astype(np.float32),5)*5*3.54;col=np.where(((miss>2.75)&(ute>0))[...,None],col*.45+np.float32([244,226,186])*.55,col)
# thickness: the badge stands off the chest to the lower right, then its shadow in dots
tykk=np.zeros_like(ute)
for i in range(0,int(3.4*S)):tykk|=cv2.warpAffine(ute,np.float32([[1,0,i],[0,1,i*.8]]),N)
skygge=G(cv2.warpAffine(cv2.dilate(ute,E(2*S)),np.float32([[1,0,6*S],[0,1,7*S]]),N).astype(np.float32),2.2*S)
kant=(tykk>0)&(ute==0);RGB=np.where(kant[...,None],np.float32([84,52,28]),col);alf=np.maximum(ute,tykk).astype(np.float32)
smal=cv2.dilate(tykk|ute,E(int(.9*S)));RGB=np.where(((smal>0)&(alf==0))[...,None],blekk,RGB);alf=smal.astype(np.float32)
ds=prikk(skygge*.62)*.8*(1-alf);RGB=np.where((alf>0)[...,None],RGB,np.float32([92,52,26]));A=np.maximum(alf,ds)
np.savez_compressed('merke.npz',rgb=RGB.astype(np.uint8),a=(A*255).astype(np.uint8))
def inn_i(P,mid,q):
    """premultiplied, area-sampled into any plate or crop; q = target px per plate px"""
    h,w_=P.shape[:2];z=q/S;pm=np.dstack([RGB*A[...,None],A]);pm=G(pm,max(.3,.42/z-.3))
    T=np.float32([[z,0,mid[0]-cx*q],[0,z,mid[1]-cy*q]]);r=cv2.warpAffine(pm,T,(w_,h),flags=cv2.INTER_LINEAR);return P*(1-r[...,3:])+r[...,:3]
if __name__=='__main__':
    r=(540/1.0089/1.8)/540
    for c in'dm':
        P=np.asarray(Image.open(f'../arbeid/plate/{c}-uten.png').convert('RGB')).astype(np.float32)
        mid,q=(MID,1.) if c=='d' else((145-6.45/1.8/1.0089+(MID[0]-1773)*r,900-3.28/1.8/1.0078+(MID[1]-846)*r),r)
        o=inn_i(P,mid,q).clip(0,255).astype(np.uint8);Image.fromarray(o).save(f'../arbeid/plate/{c}.png')
        k=110 if c=='d' else 60;b=[int(mid[0]-k),int(mid[1]-k),int(mid[0]+k),int(mid[1]+k)];Image.fromarray(o).crop(b).resize((900,900),1).save(f'm-{c}.png')
    Image.fromarray(np.hstack([np.asarray(Image.open('m-d.png')),np.asarray(Image.open('m-m.png'))])).save('se.png')
