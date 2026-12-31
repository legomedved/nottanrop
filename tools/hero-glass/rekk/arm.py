"""One anatomically drawn arm, moved from the elbow. Shoulder still, forearm bends, hand and jar come forward as one."""
import cv2,numpy as np,json,os
from PIL import Image
from multiprocessing import Pool
N=1536;yy,xx=np.mgrid[:N,:N].astype(np.float32)
Z=lambda p:np.int32(np.round(np.float32(p)/3+np.float32([360,940])))
a=np.asarray(Image.open('a.png')).astype(np.float32);P=np.asarray(Image.open('P.png')).astype(np.float32)
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s)
# ---- the arm, cut out
FING=Z([(185,470),(192,390),(180,300),(172,240),(205,185),(217,190),(224,232),(262,250),(272,310),(296,345),(290,240),(298,165),(325,138),(336,142),(336,195),(362,215),(374,250),(384,215),(392,155),(425,143),(434,150),(426,195),(466,222),(478,290),(505,365),(545,400),(560,400),(532,345),(520,285),(530,196),(550,192),(562,238),(600,262),(622,330),(655,380),(700,415),(700,470)])
UNDER=Z([(170,385),(700,412),(1110,412),(1168,385),(1190,340),(1300,355),(1400,365),(1480,330),(1560,220),(1615,130),(1660,130),(1745,130),(1735,180),(1712,300),(1700,440),(1680,560),(1650,690),(1615,790),(1560,850),(1500,885),(1400,880),(1250,800),(1130,730),(1000,670),(900,625),(760,615),(640,640),(480,610),(380,570),(270,480),(195,420)])
def bygg():
    pr=np.zeros((N,N),np.uint8);cv2.fillPoly(pr,[UNDER],1)
    b=cv2.GaussianBlur(a,(0,0),.8);R,Gr,B=b[...,0],b[...,1],b[...,2];lum=b@np.float32([.3,.59,.11])
    fur=((B/np.maximum(R,1)<.56)&(R>80))|(lum<98)|((B/np.maximum(R,1)<.7)&(R>225)&(yy<1080)&(yy>1050)&(xx>745)&(xx<880))
    m=(fur&(pr>0)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8)
    inv=1-m;n,l,st,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n):
        if st[i,4]<4000:m[l==i]=1
    f=np.zeros((N*4,N*4),np.uint8);cv2.fillPoly(f,[FING*4],255);f=cv2.resize(f,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    under=G(m.astype(np.float32),.9)
    return under,G(f,.7)
def jar():
    f=np.load('../arbeid/r_00.npz');o={}
    for k in('trykk','rent'):
        J=np.load(f'../arbeid/j_{k}.npy');H=f['H']@np.diag([.5,.5,1])
        w=cv2.warpPerspective(J,H,(768,768),flags=cv2.INTER_AREA).clip(0,255)
        if k=='trykk': ys,xs=np.where(w[...,3]>128);bx=(xs.min(),ys.min())
        # printed jar placed exactly as in the drawing: scale .703*1.92 from the old grid, corner at (369,404)
        s=.703*1.92;M=np.array([[s,0,369-bx[0]*s],[0,s,404-bx[1]*s],[0,0,1]]);o[k]=(J,M@H)
    return o
# ---- the sky behind him, without the arm: own colours, own crosshatch
def himmel(under,fing):
    pr=np.zeros((N,N),np.uint8);cv2.fillPoly(pr,[Z([(150,150),(1500,150),(1560,220),(1640,60),(1750,60),(1735,180),(1705,440),(1650,690),(1615,790),(1560,860),(1500,900),(1250,830),(900,690),(500,640),(200,560),(120,350)])],1)
    b=cv2.GaussianBlur(P,(0,0),1);fur=((b[...,2]/np.maximum(b[...,0],1)<.56)|(b@np.float32([.3,.59,.11])<110))&(pr>0)&(yy>990)
    m=cv2.morphologyEx(fur.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));m=np.maximum(m,(under>.05).astype(np.uint8));m=np.maximum(m,(fing>.05).astype(np.uint8))
    m=cv2.dilate(m,np.ones((17,17),np.uint8));seam=np.zeros((N,N),np.uint8);cv2.fillPoly(seam,[Z([(1755,40),(1735,180),(1712,300),(1700,440),(1680,560),(1650,690),(1605,800),(1580,870),(1900,900),(1900,0)])],1);m[seam>0]=0;m[(yy<985)&(xx>840)]=0
    body=(xx>800).astype(np.float32)*0;ok=((m==0)&(seam==0)&~((b[...,2]/np.maximum(b[...,0],1)<.56)&(yy>950))).astype(np.float32)
    wsum=G(ok,28);lav=G(P*ok[...,None],28)/np.maximum(wsum,1e-3)[...,None]
    hp=P-G(P,28);src=np.roll(hp,300,axis=0)                       # crosshatch lifted from the sky above
    k=G(m.astype(np.float32),3)[...,None];ut=P*(1-k)+(lav+src*.8).clip(0,255)*k
    # the gull that would collide with the lid
    g=np.zeros((N,N),np.float32);cv2.fillPoly(g,[np.int32([(160,340),(290,300),(330,300),(370,262),(505,235),(505,270),(420,365),(425,405),(360,410),(280,378),(165,378)])],1);g=cv2.dilate(g,np.ones((9,9)))
    o=1-cv2.dilate(g,np.ones((9,9)));lav=G(P*o[...,None],28)/np.maximum(G(o,28),1e-3)[...,None];g=G(g,4)
    np.save('maake.npy',g);g=g[...,None];ut=ut*(1-g)+(lav+np.roll(hp,-320,axis=0)*.95).clip(0,255)*g
    return ut,m
E0=np.float32([853,1173]);W0=np.float32([660,1100]);d=(W0-E0);L=np.hypot(*d);d/=L
def vekt(x,y):
    u=np.clip(((x-E0[0])*d[0]+(y-E0[1])*d[1])/L,0,1);return u*u*(3-2*u)
HS=.62                                                 # the hand, measured against the paw on the rail
def liten(*v):
    """hand smaller, eased in through the wrist; the line where the jar rests stays put"""
    x,y=xx.copy(),yy.copy()
    for _ in range(40):
        u=np.clip((815-x)/165,0,1);w=u*u*(3-2*u)*np.clip((y-930)/40,0,1);X=672+(x-700)*HS;Y=1079+(y-1079)*HS;x,y=x+.6*(xx-(x+w*(X-x))),y+.6*(yy-(y+w*(Y-y)))
    return [cv2.remap(q,x.astype(np.float32),y.astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for q in v]
def T(t):
    s=1+.17*t;v=np.deg2rad(-5.5*t);R=np.array([[np.cos(v),-np.sin(v)],[np.sin(v),np.cos(v)]])*s;c=np.array([570,1080.]);mv=np.array([-34,14.])*t
    M=np.eye(3);M[:2,:2]=R;M[:2,2]=c+mv-R@c;return M
def ramme(arg):
    i,t=arg;D=np.load('lag.npz');under,fing,bg,m0=D['under'],D['fing'],D['bg'],D['m0'];M=T(t)
    x,y=xx.copy(),yy.copy()
    for _ in range(24):
        w=vekt(x,y);X=M[0,0]*x+M[0,1]*y+M[0,2];Y=M[1,0]*x+M[1,1]*y+M[1,2];x,y=x+.8*(xx-(x+w*(X-x))),y+.8*(yy-(y+w*(Y-y)))
    rm=lambda v:cv2.remap(v,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    A=rm(D['a']).clip(0,255);u=rm(under).clip(0,1);f=rm(fing).clip(0,1);J=jar();ut={}
    for k in('trykk','rent') if i==ANT-1 else('trykk',):
        j,H=J[k];w=cv2.warpPerspective(j,M@H,(N,N),flags=cv2.INTER_AREA).clip(0,255);ja=w[...,3]/255
        c=bg*(1-u[...,None])+A*u[...,None];c=c*(1-ja[...,None])+w[...,:3]*ja[...,None];c=c*(1-f[...,None])+A*f[...,None];ut[k]=c.clip(0,255).astype(np.uint8);ut['ja']=(ja*(1-f)*255).astype(np.uint8)
    al=np.maximum(np.maximum(u,f),ja);al=np.maximum(al,m0)
    np.savez(f'b_{i:02d}.npz',al=(al*255).astype(np.uint8),**ut)
Tt=[0,-.05,-.03,.08,.22,.38,.54,.68,.80,.89,.96,1.015,1.03,1.012,1.0];ANT=15
if __name__=='__main__':
    under,fing=bygg();bg,m=himmel(under,fing);J=jar()['trykk'];w=cv2.warpPerspective(J[0],J[1],(N,N))[...,3]/255
    m0=np.maximum(np.maximum(m.astype(np.float32),(w>.03)),0);m0=G(cv2.dilate(m0.astype(np.float32),np.ones((7,7))),2)
    sm=np.zeros((N,N),np.float32);cv2.fillPoly(sm,[Z([(1755,40),(1735,180),(1712,300),(1700,440),(1680,560),(1650,690),(1605,800),(1580,870),(1900,900),(1900,0)])],1);m0=m0*(1-G(sm,1.5))
    m0=m0*(1-G(((yy<985)&(xx>840)).astype(np.float32),1.5))
    a2,under,fing=liten(a,under,fing);under=under.clip(0,1);fing=fing.clip(0,1)
    np.savez('lag.npz',a=a2,under=under,fing=fing,bg=bg.astype(np.float32),m0=m0.astype(np.float32))
    with Pool(4) as p:p.map(ramme,list(enumerate(Tt)))
    v=[np.load(f'b_{i:02d}.npz') for i in(0,4,7,14)];h=lambda z:cv2.resize(z[150:1350,150:1350],(700,700),interpolation=cv2.INTER_AREA)
    z=v[0]['trykk'][850:1536,340:1240];Image.fromarray(np.hstack([z,v[3]['trykk'][850:1536,340:1240]])).save('se2.png');Image.fromarray(np.vstack([np.hstack([h(bg.clip(0,255).astype(np.uint8)),h(v[0]['trykk']),h(v[1]['trykk'])]),np.hstack([h(v[2]['trykk']),h(v[3]['trykk']),h(v[3]['rent'])])])).save('se.png')
