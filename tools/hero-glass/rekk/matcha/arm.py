"""Matcha: one arm drawing moved from the elbow, the real jar on the palm. 15 frames that always cover the rest pose."""
import cv2,numpy as np,sys
from PIL import Image
from multiprocessing import Pool
N=1536;yy,xx=np.mgrid[:N,:N].astype(np.float32);G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);L=np.float32([.3,.59,.11])
rgba=lambda f:np.asarray(Image.open(f)).astype(np.float32)
REG=[(212,829),(226,827),(246,833),(262,848),(266,838),(280,836),(288,824),(300,822),(312,838),(330,862),(341,850),(346,828),(353,819),(361,834),(374,842),(386,872),(430,868),(470,861),(500,858),(530,852),(562,864),(620,876),(700,880),(780,874),(815,838),(850,800),(890,755),(940,700),(1000,665),(1060,658),(1160,675),(1200,740),(1120,850),(1060,875),(1005,950),(965,1030),(900,1075),(800,1082),(700,1066),(640,1024),(600,994),(566,970),(540,955),(510,946),(480,939),(440,936),(400,939),(360,937),(330,930),(300,918),(240,895),(205,848)]
def armmaske(a):
    r=np.zeros((N,N),np.uint8);cv2.fillPoly(r,[np.int32(REG)],1);b=G(a,.7);R,Gr,B=b[...,0],b[...,1],b[...,2]
    f=((R>105)&(Gr/np.maximum(R,1)>.36)&(r>0)).astype(np.uint8);f[(B>150)&(yy<862)&(xx<540)&(R-B<60)]=0
    f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));f=cv2.dilate(f,cv2.getStructuringElement(2,(5,5)))&r
    z=(yy<868)&(xx<400);kl=np.zeros((N,N),np.uint8)
    for p in([(286,848),(284,833),(288,829),(294,848)],[(293,832),(297,826),(302,840),(306,852),(299,857),(294,844)],[(348,840),(352,823),(357,838),(361,852),(355,860),(349,853)],[(266,850),(270,838),(275,850),(277,860),(268,860)]):cv2.fillPoly(kl,[np.int32(p)],1)
    fz=((R-Gr>42)&(R>95)&(Gr/np.maximum(R,1)>.36)&(r>0)).astype(np.uint8);fz=cv2.morphologyEx(fz,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))|kl;f[z]=fz[z]
    n,l,s,_=cv2.connectedComponentsWithStats(f);f=(l==1+s[1:,4].argmax()).astype(np.uint8)
    q=1-f;n,l,s,_=cv2.connectedComponentsWithStats(q)
    for i in range(1,n):
        if s[i,4]<3000:f[l==i]=1
    return f
JW=332;FOT=865;MIDT=384
def glass(f):
    j=rgba(f);k=JW/700;w,h=round(j.shape[1]*k),round(j.shape[0]*k);p=np.dstack([j[...,:3]*j[...,3:]/255,j[...,3]/255]);p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA)
    o=np.zeros((N,N,4),np.float32);x=round(MIDT-w/2);y=round(FOT+24*k-h);o[y:y+h,x:x+w]=p;return o
E0,W0=np.float32([870,985]),np.float32([575,905]);dd=W0-E0;LL=np.hypot(*dd);dd=dd/LL
def vekt(x,y):u=np.clip(((x-E0[0])*dd[0]+(y-E0[1])*dd[1])/LL,0,1);return u*u*(3-2*u)
C=np.float32([392,868])
def T(t):
    s=1+.23*t;v=np.deg2rad(-2.6*t);R=np.array([[np.cos(v),-np.sin(v)],[np.sin(v),np.cos(v)]])*s;M=np.eye(3);M[:2,:2]=R;M[:2,2]=C+np.array([-3,3.])*t-R@C;return M
def felt(M):
    x,y=xx.copy(),yy.copy()
    for _ in range(24):
        w=vekt(x,y);X=M[0,0]*x+M[0,1]*y+M[0,2];Y=M[1,0]*x+M[1,1]*y+M[1,2];x,y=x+.8*(xx-(x+w*(X-x))),y+.8*(yy-(y+w*(Y-y)))
    return x.astype(np.float32),y.astype(np.float32)
def ramme(z):
    i,t=z;D=np.load('lag.npz');x,y=felt(T(t));rm=lambda v:cv2.remap(v,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    A=rm(D['a']).clip(0,255);u=rm(D['arm']).clip(0,1);kd=rm(D['kont']).clip(0,1);ut={}
    for n in('trykk','rent') if i==14 else('trykk',):
        j=cv2.warpAffine(D[n],T(t)[:2],(N,N),flags=cv2.INTER_CUBIC).clip(0,255);ja=j[...,3:].clip(0,1)
        c=j[...,:3];al=ja;c=c*(1-u[...,None])+A*u[...,None];al=al*(1-u[...,None])+u[...,None]
        sk=kd[...,None]*(1-al);c=c+np.float32([40,22,12])*sk;al=al+sk
        ut[n]=c.clip(0,255);ut['ja']=ja[...,0]*(1-u)
        if n=='trykk':ut['al']=al[...,0]
    np.savez(f'b_{i:02d}.npz',**{k:v.astype(np.float32) for k,v in ut.items()})
Tt=[0,.005,.02,.09,.22,.38,.54,.68,.80,.89,.96,1.015,1.03,1.012,1.0]
if __name__=='__main__':
    a=np.asarray(Image.open('b.png')).astype(np.float32)
    # the generator's blot on the clasp: the cape's own red, taken from beside it
    m=np.zeros((N,N),np.float32);cv2.fillPoly(m,[np.int32([(1218,640),(1262,630),(1312,644),(1318,704),(1262,700),(1222,688)])],1);m=G(m,3)[...,None];sh=cv2.warpAffine(a,np.float32([[1,0,100],[0,1,17]]),(N,N));a=a*(1-m)+sh*m
    arm=armmaske(a)
    # what is left of the generated jar outside the real one: sky from beside it
    q=np.zeros((N,N),np.float32);cv2.fillPoly(q,[np.int32([(505,318),(560,318),(560,560),(505,560)])],1);q=G(q,5)[...,None];sk=cv2.warpAffine(a,np.float32([[1,0,-75],[0,1,0]]),(N,N));a=a*(1-q)+sk*q
    q=np.zeros((N,N),np.float32);cv2.fillPoly(q,[np.int32([(206,318),(262,318),(262,574),(206,584)])],1);q=G(q,5)[...,None];sk=cv2.warpAffine(a,np.float32([[1,0,72],[0,1,0]]),(N,N));a=a*(1-q)+sk*q
    k=np.zeros((N,N),np.float32);cv2.fillPoly(k,[np.int32([(262,852),(545,852),(552,866),(470,874),(430,878),(392,888),(380,880),(330,874)])],1)
    armf=G(arm.astype(np.float32),.8);tr,re=glass('j_trykk.png'),glass('j_rent.png');al=np.maximum(np.maximum(tr[...,3],armf),k)
    Image.fromarray(a.clip(0,255).astype(np.uint8)).save('c.png')
    np.savez('lag.npz',a=a,arm=armf,kont=G(k,1.2),trykk=tr,rent=re)
    with Pool(4) as p:p.map(ramme,list(enumerate(Tt)))
    B=[np.load(f'b_{i:02d}.npz') for i in range(15)];r=B[0]['al'];mn=np.min([np.where(r>.5,b['al'],1) for b in B],0);print('uncovered px',int((mn<.5).sum()),[int(((r>.5)&(b['al']<.5)).sum()) for b in B])
    np.save('alltid.npy',mn.astype(np.float32));print('sky',int(((mn<.5)&(yy<570)).sum()));ys,xs=np.where(mn<.5);print(xs.min() if len(xs) else 0,xs.max() if len(xs) else 0,ys.min() if len(ys) else 0,ys.max() if len(ys) else 0)
    v=lambda b,n='trykk':(a*(1-b['al'][...,None])+b[n])[200:1200,40:1140].clip(0,255).astype(np.uint8)
    Image.fromarray(np.vstack([np.hstack([v(B[0]),v(B[7])]),np.hstack([v(B[14]),v(B[14],'rent')])])).resize((1760,1600),1).save('se.png')
    Image.fromarray((a*(1-r[...,None])+B[0]['trykk'])[780:1000,180:620].clip(0,255).astype(np.uint8)).resize((1320,660),1).save('se2.png')
