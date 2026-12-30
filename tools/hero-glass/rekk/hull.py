"""The hole in each pose: everything inside the drawn glass contour. Then the real jar, printed, fitted to the four edges."""
import cv2,numpy as np,json,sys
sys.path.insert(0,'/home/user/nottanrop/tools/hero-glass')
from PIL import Image
from trykkglass import trykk,PAD
N=1536; Hs={int(k):np.array(v) for k,v in json.load(open('faser.json')).items()}
inn=cv2.resize(cv2.imread('inn3.png')[:,:,:3],(N,N)); rng=np.random.default_rng(1)
P0=np.float32([[290,305],[885,305],[885,1330],[290,1330]])
def hull(q,H,tid=62):
    g=cv2.GaussianBlur(cv2.cvtColor(q,cv2.COLOR_BGR2GRAY),(0,0),1.2)
    lys=(g>tid).astype(np.uint8)
    ram=np.zeros((N,N),np.uint8);cv2.fillPoly(ram,[np.int32(cv2.perspectiveTransform(P0[None],H)[0])],1)
    k,lab,st,_=cv2.connectedComponentsWithStats(lys*ram,connectivity=4)
    c=cv2.perspectiveTransform(np.float32([[[420,1080],[600,760],[420,760],[600,1120]]]),H)[0].astype(int)
    m=np.zeros((N,N),np.uint8)
    for x,y in c:
        if lab[y,x]: m|=(lab==lab[y,x]).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m[:]=0
    cv2.drawContours(m,[max(cs,key=cv2.contourArea)],-1,1,-1);return m
def linje(p):                                   # RANSAC line a*x+b*y=c
    best=(0,None)
    for _ in range(600):
        a,b=p[rng.choice(len(p),2,replace=False)];d=b-a;n=np.hypot(*d)
        if n<150: continue
        e=np.abs((p-a)@np.array([-d[1],d[0]])/n)<3
        if e.sum()>best[0]: best=(e.sum(),e)
    q=p[best[1]];c=q.mean(0);v=np.linalg.svd(q-c)[2][0];return c,v
def kryss(l,m):
    t=np.linalg.solve(np.stack([l[1],-m[1]],1),m[0]-l[0]);return l[0]+t[0]*l[1]
def hjorner(m,H):
    Hi=np.linalg.inv(H);f=cv2.warpPerspective(m,Hi,(N,N),flags=0)   # upright frame, edges by row/column
    r=np.arange(560,1180);l=np.array([[np.argmax(f[y]),y] for y in r if f[y].any()],float);h=np.array([[N-1-np.argmax(f[y][::-1]),y] for y in r if f[y].any()],float)
    x=np.arange(400,760);o=np.array([[u,np.argmax(f[:,u])] for u in x],float);n=np.array([[u,N-1-np.argmax(f[::-1,u])] for u in x],float)
    L,Hh,O,Ne=map(linje,(l,h,o,n));c=np.float32([kryss(O,L),kryss(O,Hh),kryss(Ne,Hh),kryss(Ne,L)])
    return c, cv2.perspectiveTransform(c[None],H)[0]
def hvile(q):                                   # the rest pose: the jar as it stood, less the thumb
    m=hull(inn,np.eye(3)); cv2.rectangle(m,(316,700),(840,1280),1,-1); cv2.rectangle(m,(346,1270),(810,1310),1,-1); cv2.circle(m,(346,1280),30,1,-1); cv2.circle(m,(810,1280),30,1,-1); t=np.zeros((N,N),np.uint8)
    cv2.fillPoly(t,[np.int32([(634,1236),(644,1222),(664,1212),(700,1200),(754,1195),(820,1199),(850,1180),(900,1180),(900,1340),(726,1340),(708,1312),(692,1284),(682,1262),(652,1260),(638,1248)])],1)
    return m&(1-t)
if __name__=='__main__':
    m0=hull(inn,np.eye(3));c0,_=hjorner(m0,np.eye(3));print('inn',c0.round(0).tolist())
    Q=5.12;f='jar/hold/nan-glass-jordbaer-230g-marked.webp'
    ut=[]
    import os
    jt=None if os.path.exists('j_trykk.npy') else trykk(Image.open(f),round(112*Q),4*Q,2.5*Q,etikett=(.277,.881),gleam=(.066,.088));jr=jt and trykk(Image.open(f),round(112*Q),4*Q,2.5*Q,rent=True)
    if jt: x0=round(113*Q-jt.width/2);y0=round(257*Q-jt.height+PAD)
    fl={}
    for n,j in(('trykk',jt),('rent',jr)):
        if j is None: fl[n]=np.load(f'j_{n}.npy');continue
        a=np.zeros((N,N,4),np.float32);j=np.asarray(j,np.float32);a[y0:y0+j.shape[0],x0:x0+j.shape[1]]=j;fl[n]=a
        np.save(f'j_{n}.npy',a)
    res={}
    for i in range(5):
        q=cv2.imread(f'q{i}.png');m=hull(q,Hs[i]) if i else hvile(q);c=hjorner(m,Hs[i])[1] if i else c0;H=cv2.getPerspectiveTransform(c0,c.astype(np.float32));res[i]=H.tolist()
        cv2.imwrite(f'hull{i}.png',m*255)
        print(i,c.round(0).tolist(),int(m.sum()))
        rad=[]
        for n in('trykk','rent'):
            w=cv2.warpPerspective(fl[n],H,(N,N),flags=cv2.INTER_CUBIC).clip(0,255);wa=w[...,3:]/255
            under=q[...,::-1]*(1-wa)+w[...,:3]*wa
            a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)[...,None];o=q[...,::-1]*(1-a)+under*a
            Image.fromarray(o.astype(np.uint8)).save(f's{i}_{n}.png');rad.append(o)
        ut.append(np.vstack(rad))
    json.dump(res,open('glass.json','w'))
    v=np.hstack(ut);cv2.imwrite('se.png',cv2.resize(v[...,::-1],(2400,1200),interpolation=cv2.INTER_AREA))
