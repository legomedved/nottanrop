"""Sunntella, step 1. In the folder: a.png (the drawing, registered on the room), ref-rom.png (the room, plate px 1220,0 + 1660 at 1536),
plate-d.png (the room, 2880 x 1888). Helt Noetta is laid in as drawn, then the whole gets the light riso print (brand manual 7.5): grain and
a small plate shift only, the room already has its dots. 80 px are added on top (behind the menu, so his ears clear it) and 376 below, for
the phone's crop. Writes S.png, B.png (same print without him), jt.png and j1.png (the jar, printed and clean)."""
import sys,os,cv2,numpy as np
R0=os.environ.get('REPO','/home/user/nottanrop')+'/tools/hero-glass';sys.path[:0]=[R0,R0+'/rekk']
from trykkglass import trykk
from PIL import Image
N=1536;G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);E_=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
les=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
a,P,D=les('a.png'),les('ref-rom.png'),les('plate-d.png');HP=P
def poly(p,s=.8):
    b=np.zeros((N*4,N*4),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(p)*4)],255);return G(cv2.resize(b,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32),s)/255
# where he is: outline of the difference, closed and filled; everything outside is the room as it was
df=G(np.abs(a-P).mean(-1),5);f=(df>30).astype(np.uint8);f[1110:]=0;f[:200]=0;f[950:,:880]=0;f[880:,:640]=0
n,l,st,_=cv2.connectedComponentsWithStats(f);f=np.isin(l,[i for i in range(1,n) if st[i,4]>3000]).astype(np.uint8)
cn,_=cv2.findContours(cv2.morphologyEx(f,cv2.MORPH_CLOSE,E_(16)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);f=cv2.drawContours(np.zeros_like(f),cn,-1,1,-1)
for q in([(775,960),(790,700),(1100,600),(1180,700),(1300,600),(1500,640),(1522,780),(1500,960),(1480,1028),(880,1028),(850,940)],[(668,1045),(690,1000),(698,960),(730,944),(845,948),(866,985),(862,1010),(880,1035),(866,1176),(690,1176)]):cv2.fillPoly(f,[np.int32(q)],1)      # body, cape and tail whole; the jam jar in front comes along
f=cv2.dilate(f,E_(9))
a=a+.35*(a-G(a,1.2));ma=G(f.astype(np.float32),4)[...,None];
a=a*ma+P*(1-ma)
f0=Image.open('nan-glass-sunntella-350g-marked.webp').convert('RGBA');AK=[(180,48,36),(226,60,46),(234,118,108),(249,216,213)]
J=[np.asarray(trykk(f0,700,18,11,AK,gleam=(.052,.074),rent=z)).astype(np.float32) for z in(False,True)]
for j,n in zip(J,('jt','j1')):Image.fromarray(j.astype(np.uint8),'RGBA').save(n+'.png')
fs=G(cv2.resize(cv2.dilate(f,E_(20)).astype(np.float32),(1660,1660)),3);br=np.zeros((1660,1660),np.float32);br[475:918,345:670]=1;fs=np.maximum(fs,G(br,4))[...,None]
K=D.copy();K[:1660,1220:]=K[:1660,1220:]*(1-fs)+cv2.resize(a,(1660,1660),interpolation=cv2.INTER_CUBIC)*fs;V=np.zeros(D.shape[:2],np.float32);V[:1660,1220:]=cv2.resize(G(f.astype(np.float32),3),(1660,1660))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import syltetoy,bordet                            # the jam jar redrawn, flowers and nuts: drawn once, laid in both
K,D=bordet.legg(*syltetoy.legg(K,D))
ut=lambda z:cv2.copyMakeBorder(z,80,376,0,0,cv2.BORDER_REFLECT_101)
src=open(R0+'/rekk/cashewdrom/scene.py').read();ns=dict(cv2=cv2,np=np,G=G,Lw=Lw);exec(src[src.index('def riso('):src.index('if __name__')],ns)
for z,n in((K,'S'),(D,'B')):Image.fromarray(ns['riso'](ut(z).clip(0,255),ut(V),korn=.045,dy=(1.6,1.1),styrke=0.).astype(np.uint8)).save(n+'.png')
