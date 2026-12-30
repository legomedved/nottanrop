"""In-betweens at 768 px: the real jar moved by its own homography (always sharp), hands and arm morphed between the poses."""
import cv2,numpy as np,json
from multiprocessing import Pool
cv2.setNumThreads(1)
N=768; S=np.diag([.5,.5,1]); Si=np.linalg.inv(S)
G={int(k):S@np.array(v)@Si for k,v in json.load(open('glass.json')).items()}
q=[cv2.resize(cv2.imread(f'q{i}.png'),(N,N),interpolation=cv2.INTER_AREA).astype(np.float32) for i in range(5)]
m=[cv2.resize(cv2.imread(f'hull{i}.png',0),(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255 for i in range(5)]
g1=cv2.resize(cv2.imread('g1.webp')[:,:,:3],(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)
J={n:np.load(f'j_{n}.npy') for n in('trykk','rent')}
C=np.float32([[157,214],[421,214],[421,656],[157,656]])
hj=lambda H:cv2.perspectiveTransform(C[None],H)[0]
yy,xx=np.mgrid[:N,:N].astype(np.float32)
def felt(H): 
    p=cv2.perspectiveTransform(np.dstack([xx,yy]).reshape(1,-1,2),H)[0];return p.reshape(N,N,2)
def jar(H,n):
    w=cv2.warpPerspective(J[n],H@S,(N,N),flags=cv2.INTER_AREA).clip(0,255);return w[...,2::-1],w[...,3:]/255
def ramme(arg):
    i,t,navn=arg
    if t==0: Ht=G[i];bg=q[i];mk=m[i]
    else:
        Ht=cv2.getPerspectiveTransform(C,((1-t)*hj(G[i])+t*hj(G[i+1])).astype(np.float32))
        n=i if t<.5 else i+1; xy=np.dstack([xx,yy])          # a clean cut between drawings, like cel animation: no double exposure
        A=felt(G[n]@np.linalg.inv(Ht))
        k=hj(Ht).astype(int);L=np.zeros((N,N),np.uint8);l=k.copy();l[0]+=(-90,-95);l[3]+=(-90,45);l[1]+=(30,-95);l[2]+=(30,30);cv2.fillPoly(L,[l],1)
        w=cv2.GaussianBlur(L.astype(np.float32),(0,0),16)[...,None]; W=(A*w+xy*(1-w)).astype(np.float32)
        R=lambda im:cv2.remap(im,W[...,0],W[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        bg=R(q[n]).clip(0,255);u=cv2.GaussianBlur((W[...,1]>N-3).astype(np.float32),(0,0),1.5)[...,None];bg=bg*(1-u)+g1*u;mk=R(m[n]).clip(0,1)
    # still parts are the plate's own, so nothing shimmers
    # what moves: the jar, the fingers, the arm and chest. The sky stays the plate's own
    org=lambda im:(cv2.medianBlur((im[...,2]-im[...,0]).clip(0,255).astype(np.uint8),9)>78).astype(np.uint8)
    k=hj(Ht).astype(int);s=np.zeros((N,N),np.uint8);p=k.copy();p[0]+=(-24,-66);p[1]+=(24,-66);p[2]+=(16,16);p[3]+=(-14,16);cv2.fillPoly(s,[p],1)
    f=org(bg)|org(g1); f[:300]=0; f[640:,:62]=0; f[:,k[1][0]:]=0; f[:, :70]=0; s|=cv2.dilate(f,np.ones((19,19),np.uint8))
    kr=np.zeros((N,N),np.uint8);cv2.fillPoly(kr,[np.int32([[k[1][0]-6,390],[480,395],[505,372],[560,380],[650,415],[767,395],[767,767],[k[2][0]-90,767],[k[2][0]-10,k[2][1]-60]])],1);s|=kr
    s=cv2.morphologyEx(s,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));s=cv2.GaussianBlur(s.astype(np.float32),(0,0),2.5)
    e=np.minimum(1,np.minimum((N-1-xx)/14,(N-1-yy)/5)); jq=cv2.dilate(mk,np.ones((13,13)));s*=np.maximum(e,jq)
    np.savez_compressed(f'r_{navn}.npz',bg=bg.astype(np.uint8),hull=(mk*255).astype(np.uint8),lapp=(s*255).astype(np.uint8),H=Ht)
    c,a=jar(Ht,'trykk');h=cv2.GaussianBlur(mk,(0,0),.6)[...,None];o=bg*(1-h)+(bg*(1-a)+c*a)*h;o=g1*(1-s[...,None])+o*s[...,None]
    cv2.imwrite(f'r_{navn}.png',o.clip(0,255).astype(np.uint8));return navn
T=[(0,0),(0,.22),(0,.44),(0,.66),(0,.85),(1,0),(1,.4),(1,.7),(2,0),(2,.4),(2,.7),(3,0),(3,.4),(3,.75),(4,0)]
if __name__=='__main__':
    with Pool(4) as p: p.map(ramme,[(i,t,f'{n:02d}') for n,(i,t) in enumerate(T)])
    v=[cv2.resize(cv2.imread(f'r_{n:02d}.png'),(660,660),interpolation=cv2.INTER_AREA) for n in(0,3,9,14)]
    ms=[cv2.cvtColor(cv2.resize(np.load(f'r_{n:02d}.npz')['lapp'],(660,660)),8) for n in(0,3,9,14)]
    cv2.imwrite('se.png',np.vstack([np.hstack(v),np.hstack(ms)]))
