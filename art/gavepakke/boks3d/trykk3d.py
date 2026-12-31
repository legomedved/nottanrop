"""From the lit model to a print beside the jay: python trykk3d.py klassisk|cashew [out-folder]   (first: modell.py)
Ink that swells in the shade, hatching that follows the shadow, then the scene's own dot screen and grain (see ../skrike/lag.py)."""
import cv2,numpy as np,os,sys,tempfile
from PIL import Image
K=sys.argv[1]; UT=sys.argv[2] if len(sys.argv)>2 else os.path.dirname(os.path.abspath(__file__))+'/../../../assets/gavepakke'; T=tempfile.gettempdir()+'/'
les=lambda n:np.array(Image.open(T+f'{n}-{K}.png').convert('RGBA')).astype(np.float32); L,N,I=les('lys'),les('normal'),les('id')
G=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s); H,W=L.shape[:2]; k=W/2000; rng=np.random.default_rng(7); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
a=L[...,3]/255; c=L[...,:3]; stoy=lambda s:(lambda n:n/n.std())(G(rng.standard_normal((H,W)),s))
def kant(P,terskel):
    P=G(P*(P[...,3:]/255),.7*k)[...,:3]; d=np.sqrt(sum(cv2.Scharr(P,cv2.CV_32F,x,1-x)**2 for x in (0,1)).max(-1))/16; return (d>terskel).astype(np.uint8)
ytre=(np.abs(cv2.Laplacian(G(a,1),cv2.CV_32F))>.02).astype(np.uint8); del_=kant(I,9); kne=kant(N,9)
# --- the drawing's light: warmer paper, deeper shade
lum=G(c.mean(-1)/255,2*k); c=c/255; c=np.clip(c,0,1)**1.10
glod=np.array([1.0,.945,.845]); c=c*glod; s=np.clip((.50-lum)/.42,0,1)[...,None]; c=c*(1-.16*s*np.array([.7,1,1.15]))
B=I[...,2]/255; stoff=lambda v:G((np.abs(B-v)<.1)&(a>.5),.8*k); papp=stoff(1.)[...,None]                       # the card: from orange to kraft, as brown as the bird's back
gr=c.mean(-1,keepdims=True); c=c*(1-papp)+(gr+(c-gr)*.80)*np.array([.985,.968,.95])*papp
u=(xx/W-.5)*.8+(yy/H-.5)*.75; c=c*(1.05-.17*np.clip(u+.25,0,1)[...,None]*np.array([.9,1,1.1]))                 # the light falls off away from the sun
c=c*(1+.035*stoy(45*k)[...,None])
# --- hatching: fine engraved lines on the slant, thicker the darker it is, crossed in the deepest shade; the labels stay clean
R=stoff(.75).clip(0,1)                                                       # the ribbon: one clear orange, edge to edge, lying on top of the card
flytt=lambda dx,dy,s:G(cv2.warpAffine(R,np.float32([[1,0,dx*k],[0,1,dy*k]]),(W,H)),s*k)
sk=np.maximum(flytt(5,8,3)*.50,flytt(12,20,9)*.42)*(1-R)*(B>.9); c=c*(1-sk[...,None]*np.array([.85,1,1.1]))
lr=G(lum*R,5*k)/np.maximum(G(R,5*k),1e-3); mid=np.median(lum[R>.9]); sats=np.clip(1+(lr/mid-1)*.60,.80,1.10)[...,None]; c=c*(1-R[...,None])+(np.array([255,116,30])/255*sats).clip(0,1)*R[...,None]
kart=papp[...,0]*(1-R); v=stoy(26*k)*1.3*k; pit=7.4*k
strek=lambda A,B,t:np.clip((t-np.abs(((A*xx+B*yy+v)/pit)%1-.5)*2)*pit/2/1.1/k+.5,0,1)*(t>.03)
t1=np.clip((.66-lum)*1.25,0,.60)*(.8+.2*stoy(9*k).clip(-1,1)); t2=np.clip((.40-lum)*1.4,0,.45)
ink=np.array([52,31,17])/255; h=np.maximum(strek(.55,.835,t1),strek(-.62,.785,t2))*kart*.46; c=c*(1-h[...,None])+ink*h[...,None]
# --- light catches every raised edge on the side towards the sun
kne=kne*(cv2.dilate((R>.3).astype(np.uint8),np.ones((round(9*k)|1,)*2))==0); indre=np.maximum(del_,kne); lyskant=G(np.roll(indre,(round(4*k),round(4*k)),(0,1)),1.3*k)*(lum>.42)*kart*.30; c=c+(1-c)*lyskant[...,None]*np.array([1,.86,.62])
# --- ink: outer line heavy, parts lighter, creases lightest; the line swells away from the sun and thins into it
def linje(m,b0,b1):
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3))); d=cv2.distanceTransform(1-m,cv2.DIST_L2,5); tykk=G(np.clip((.62-lum)/.45,0,1),6*k); puls=stoy(20*k).clip(-1.6,1.6)*.17+stoy(3*k).clip(-2,2)*.05
    return np.clip((b0+(b1-b0)*tykk)*(1+puls)*k-d+.5,0,1)
gul=G(np.abs(B-.5)<.1,2*k)
bl=np.maximum.reduce([linje(ytre,.9,2.1)*.88,linje(del_,.25,1.35)*.80*(1-.55*gul)*(1-.45*R),linje(kne,.05,.9)*.62*(1-.8*gul)]); al=np.maximum(a,linje(ytre,.9,2.1)*.9); rgb=np.where((a>.02)[...,None],c/np.maximum(1,1),ink); rgb=rgb*(1-bl[...,None])+ink*bl[...,None]
# --- crop to the frame the page has kept room for (900 x 683), the middle of the handle in the middle
ys,xs=np.where(al>.5); y0,y1,x0,x1=ys.min()-2,ys.max()+3,xs.min()-2,xs.max()+3; w=max(x1-x0,(y1-y0)*900/683); hh=w*683/900; x0=(x0+x1)/2-w/2
Mx=np.float32([[1,0,-x0],[0,1,-y0]]); st=(round(w),round(hh)); rgb=cv2.warpAffine(rgb.astype(np.float32),Mx,st,flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); al=cv2.warpAffine(al.astype(np.float32),Mx,st).clip(0,1); lum=cv2.warpAffine(lum,Mx,st)
def ferdig(b,navn,kv):
    hb=round(b*683/900); q=cv2.resize(rgb,(b,hb),interpolation=cv2.INTER_AREA); A=cv2.resize(al,(b,hb),interpolation=cv2.INTER_AREA); e=b/560/1.5       # pixels per scene pixel in lag.py
    q=q+.55*(q-cv2.GaussianBlur(q,(0,0),1.1)); y,x=np.mgrid[0:hb,0:b]/e; lu=q.mean(-1); prikk=((np.sin((x+y)*np.pi/7)*np.sin((x-y)*np.pi/7))+1)/2; q=q*(1-.11*(prikk<np.clip(.74-lu,0,.42))[...,None])
    g=np.random.default_rng(5).standard_normal((hb,b)); g=cv2.GaussianBlur(g,(0,0),.75*e); g/=g.std(); q=q*(1+g[...,None]*.034); q[...,0]=cv2.warpAffine(q[...,0],np.float32([[1,0,.7],[0,1,.4]]),(b,hb),borderMode=cv2.BORDER_REPLICATE)
    f=f'{UT}/nan-skrike-eske-{K}{navn}.webp'; Image.fromarray((np.dstack([q,A]).clip(0,1)*255).round().astype(np.uint8)).save(f,quality=kv,method=6); print(os.path.basename(f),(b,hb),os.path.getsize(f)//1000,'kB')
ferdig(1200,'',80); ferdig(620,'-mobil',78)
