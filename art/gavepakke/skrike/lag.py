"""The nøtteskrike scene for the gift packs: python3 lag.py   (first: node ../boks.js; python3 ../trykk.py klassisk ren; … cashew ren)
Coordinates: the flat is 2600 x 1200 units; the bird's drawing (skrike.webp) starts at x = 1000. The same numbers are in src/skrike.js."""
import cv2,numpy as np,os,tempfile
from PIL import Image
from scipy import ndimage as nd
D=os.path.dirname(os.path.abspath(__file__))+'/'; UT=D+'../../../assets/gavepakke/'; TMP=tempfile.gettempdir()+'/'
les=lambda f:cv2.cvtColor(np.array(Image.open(f).convert('RGB')),cv2.COLOR_RGB2BGR).astype(np.float32)
A=les(D+'skrike.webp'); V=cv2.resize(les(D+'venstre.webp'),(1600,1200),interpolation=cv2.INTER_CUBIC)
H,W=1200,1600; yy,xx=np.mgrid[0:H,0:W]; rng=np.random.default_rng(3); G=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def poly(p,s=1.2):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],255); return G(m,s)/255
# --- the bird, cut out
gc=np.full((H,W),cv2.GC_BGD,np.uint8)
o=np.array([(676,424),(684,340),(704,240),(745,200),(850,190),(960,235),(1150,280),(1330,370),(1410,440),(1555,570),(1500,592),(1340,505),(1205,500),(1125,560),(1190,570),(1110,670),(1085,630),(1000,690),(955,660),(985,600),(1080,530),(960,490),(850,395),(770,375),(720,428)],np.int32)
z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[o],1); z=cv2.dilate(z,np.ones((9,9))); gc[z>0]=cv2.GC_PR_FGD; gc[cv2.erode(z,np.ones((61,61)))>0]=cv2.GC_FGD
gren=np.array([(985,672),(1030,600),(1180,578),(1260,560),(1599,680),(1599,930),(1400,860),(1270,740),(1030,725)],np.int32)
eske=(yy>401)&(yy<735)&(xx>528)&(xx<884)
nebb=poly([(676,420),(680,385),(700,345),(745,335),(760,358),(738,378),(715,399),(706,400),(697,401),(690,412),(683,421)],.8)
gc[eske&(nebb<.5)&~((xx>846)&(yy<455)&(xx-846>(yy-395)*.75))]=cv2.GC_BGD
ben=np.zeros((H,W),np.uint8)
for p in ([(1172,516),(1160,545),(1141,580)],[(1141,580),(1128,605)],[(1145,583),(1188,573)],[(1055,592),(1094,583)]): cv2.polylines(ben,[np.array(p,np.int32)],False,1,9)
gc[ben>0]=cv2.GC_FGD
cv2.setRNGSeed(1); cv2.grabCut(A.astype(np.uint8),gc,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
m=((gc==1)|(gc==3)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); m[nebb>.5]=1
m[(yy>532)&(xx>1000)&(xx<1215)&(ben==0)&(np.abs(A-A[560:580,900:950].mean((0,1))).max(-1)<62)&(cv2.GaussianBlur(A,(0,0),2).min(-1)>105)]=0
n,l,st,_=cv2.connectedComponentsWithStats(m); m=(l==1+np.argmax(st[1:,4])).astype(np.uint8); f=nd.binary_fill_holes(m); m[(yy<530)&f]=1; fugl=G(m,.9)
# --- the wing patch: aqua-green, as the nøtteskrike on the globe card (Lego 1 Jan 2027); the drawing has it blue. Bars and grain stay. After the cut-out, so that stays the same
vinge=poly([(932,330),(1000,330),(1050,334),(1095,345),(1128,375),(1145,405),(1142,428),(1080,426),(1020,415),(975,390),(945,362)],1.5)
bla=np.clip((A[...,0]-A[...,2]+4)/22,0,1)*vinge; ly=A@np.array([.114,.587,.299],np.float32)
A=A*(1-bla[...,None])+np.clip(np.clip(ly/140,0,1.14)[...,None]*np.array([146,184,154],np.float32),0,255)*bla[...,None]
# --- clean sky behind the bird and the first box
gz=np.zeros((H,W),np.uint8); cv2.fillPoly(gz,[gren],1); hull=cv2.dilate(((m>0)|eske).astype(np.uint8),np.ones((19,19)))>0; himmel=hull&(gz==0)
kjent=((~hull)&(yy<765)&(gz==0)&~((xx>880)&(yy<200))&(xx<1420)).astype(np.float32); v=G(kjent,60)+1e-5
lav=np.dstack([G(A[...,c]*kjent,60)/v for c in range(3)])
hoy=A-cv2.GaussianBlur(A,(0,0),12); k=hoy[60:360,150:450]; k=np.concatenate([k,k[:,::-1]],1); T=np.tile(np.concatenate([k,k[::-1]],0),(3,4,1))[:H,:W]
T=(T+np.roll(T,(137,91),(0,1)))/1.414; a=G(cv2.dilate(himmel.astype(np.uint8),np.ones((5,5))),3)*(1-G(gz,1.2)); a[yy>=760]=0; BG=A*(1-a[...,None])+(lav+T)*a[...,None]
# --- the wide flat: calm fjord to the left; the two islands get a shore of their own
V=np.vstack([V[4:39][::-1],V[4:-31]])                                # same horizon as the bird's drawing
k=V[765:905,10:390]; k=np.concatenate([k,k[:,::-1]],1)[:,:720]; w=np.zeros((H,W),np.float32); w[772:898,884:]=1; w=G(w,5); P=V.copy(); P[765:905,880:]=k+(cv2.GaussianBlur(V,(0,0),40)[765:905,860:861]-cv2.GaussianBlur(k,(0,0),40)); V=V*(1-w[...,None])+P*w[...,None]
V=V[:,120:1520]                                                     # its own right-hand islands gone; flat x 0..1400
rA=np.median(A[:,2:90],1); rA[778:1036]=rA[777]+(rA[1037:1100].mean(0)-rA[777])*np.linspace(0,1,258)[:,None]; rA=nd.gaussian_filter1d(rA,14,axis=0)
rV=nd.gaussian_filter1d(np.median(V[:,960:1100],1),14,axis=0); lp=cv2.GaussianBlur(V,(0,0),60); u=np.clip((np.arange(1400)-100)/860,0,1)[None,:,None]
V=V+(rA-rV)[:,None]*u+(rA[:,None]+6-lp)*.6*(1-u)
F=np.zeros((H,2600,3),np.float32); F[:,:1400]=V; Y,X=np.mgrid[0:H,0:W]; al=np.clip((X-4)/330,0,1); al=al*al*(3-2*al)
isl=np.zeros((H,W),np.uint8)                                        # the islands themselves are never faded
cv2.fillPoly(isl,[np.array([(-5,803),(60,800),(160,798),(250,797),(340,803),(400,822),(505,853),(420,858),(200,868),(-5,871)],np.int32)],1); cv2.fillPoly(isl,[np.array([(-5,950),(0,936),(60,938),(88,920),(150,890),(230,882),(350,890),(400,908),(540,960),(675,994),(600,1006),(300,1022),(-5,1014)],np.int32)],1)
al=np.maximum(al,G(isl,2.5)*np.clip((X+3)/3,0,1))
def flat(I):
    R=F.copy(); R[:,1000:1400]=F[:,1000:1400]*(1-al[:,:400,None])+I[:,:400]*al[:,:400,None]; R[:,1400:]=I[:,400:]
    for vann,topp,L,g in ((870,803,235,.62),(1013,930,150,.8)):      # their left ends: the shore turned round, drawn in and tapered to the water
        for i in range(1,L):
            h=(1-(i/L)**1.7)*(1+.05*np.sin(i/9.)+.03*np.sin(i/3.7)); 
            hs=max(h,.6)
            if h<=.03: continue
            y=np.arange(int(vann-(vann-topp)*h),vann+2); kol=np.interp(vann+(y-vann)/hs,np.arange(H),np.arange(H)); y0=np.floor(kol).astype(int).clip(0,H-2); t=(kol-y0)[:,None]; x=int(i*g)+1
            c=I[y0,x]*(1-t)+I[y0+1,x]*t; q=np.clip((y-y[0])/3,0,1)[:,None]*np.clip((vann+2-y)/2,0,1)[:,None]; R[y,1000-i]=R[y,1000-i]*(1-q)+c*q
    return R
# --- print: enlarged, sharpened, one grain and one screen over everything
Q=1.5
def trykk(I,fro=5,a=None):
    J=cv2.resize(I,None,fx=Q,fy=Q,interpolation=cv2.INTER_LANCZOS4); J=J+.7*(J-cv2.GaussianBlur(J,(0,0),1.6)); h,w=J.shape[:2]; g=np.random.default_rng(fro)
    y,x=np.mgrid[0:h,0:w]; lum=J.mean(-1)/255; prikk=((np.sin((x+y)*np.pi/7)*np.sin((x-y)*np.pi/7))+1)/2
    J=J*(1-.13*(prikk<np.clip(.72-lum,0,.4))[...,None]); return np.clip(J*(1+G(g.standard_normal((h,w)),.7)[...,None]*.05),0,255)
def lagre(I,al,navn,x,y,w,h,r,q,typ):
    c=I[round(y*Q):round((y+h)*Q),round(x*Q):round((x+w)*Q)]; c=cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB)
    if al is not None: b=al[round(y*Q):round((y+h)*Q),round(x*Q):round((x+w)*Q)]; c=np.dstack([c,(b*255).round().clip(0,255).astype(np.uint8)])
    f=UT+f'nan-skrike-{navn}.{typ}'; Image.fromarray(c).resize((round(w*r),round(h*r)),1).save(f,quality=q,**({'method':6} if typ=='webp' else {'speed':2})); print(navn,os.path.getsize(f)//1000,'kB')
if __name__=='__main__':
    os.makedirs(UT,exist_ok=True); st=lambda al:cv2.resize(np.pad(al,((0,0),(1000,0))),None,fx=Q,fy=Q,interpolation=cv2.INTER_CUBIC).clip(0,1)
    hel=trykk(flat(A*fugl[...,None]+BG*(1-fugl[...,None])))
    lagre(hel,None,'scene',0,0,2600,1200,1.2,72,'webp'); lagre(hel,None,'scene-mobil',1300,60,1000,1140,1.2,60,'webp')
    
    # neck: the head fades out over the shoulder, the body is whole under the fade
    hals=np.clip((X-(842+(Y-300)*.05))/46,0,1); hals=hals*hals*(3-2*hals); hode=fugl*(1-hals); kropp=fugl*np.clip((X-808)/30,0,1)
    fot=np.clip((Y-588)/14,0,1)*(X<1230); kropp=kropp*(1-fot)                                   # the claws stay in the scene below
    klo=fugl*np.clip((Y-574)/14,0,1)*(X<1230); K=BG*(1-klo[...,None])+A*klo[...,None]; ren2=trykk(flat(K)); lagre(ren2,None,'himmel',1660,180,900,540,1.2,52,'avif')
    lagre(hel,st(kropp),'kropp',1800,180,760,440,1.4,56,'avif'); lagre(hel,st(hode),'hode',1660,180,250,270,1.6,58,'avif')
    n=nebb*fugl; sk=G(poly([(684,424),(735,392),(752,420),(706,452)],1),6)*.4*(Y>404); a=np.clip(n+sk*(1-n),0,1); N=A*(n/np.maximum(a,1e-4))[...,None]
    lagre(trykk(flat(N*(a>0)[...,None])),st(a),'nebb',1660,320,120,150,1.6,82,'webp')
    # the lid: the pale feathers of the cheek drawn over the eye, one ink line where it closes
    L=A.copy(); e=((X-768)/19.)**2+((Y-299)/18.)**2; ring=(e>1.5)&(e<2.6)&(Y<316); lm=np.clip((1.2-e)*3.2,0,1); L[...]=np.median(A[ring],0)*(1-.16*np.clip((Y-299)/18,-1,1))[...,None]+hoy*.35
    bue=np.abs(Y-(303+6*(1-((X-768)/17.)**2))); L=L*(1-np.clip(1.9-bue,0,1)[...,None]*(np.abs(X-768)<17)[...,None])+np.array([26,44,66])*(np.clip(1.9-bue,0,1)*(np.abs(X-768)<17))[...,None]
    lagre(trykk(flat(L)),st(lm),'lokk',1740,272,56,54,1.6,84,'webp')
    for k in('klassisk','cashew'):
        q=cv2.imread(TMP+f'ren-{k}.png',-1).astype(np.float32); hq,wq=q.shape[:2]; h0,w0=np.mgrid[0:hq,0:wq]/np.array([hq,wq])[:,None,None]; s=q[...,:3]
        hull_=cv2.morphologyEx(((s.min(-1)>205)&(h0<.2)&(w0>.3)&(w0<.72)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))); q[...,3]*=1-G(hull_,1.2)   # the hand hole is a hole
        s+=np.array([20,38,62])*np.clip(1-s.max(-1)/90,0,1)[...,None]*.7                # softer ink, as the bird's
        s*=np.array([.86,.95,1.0]); s*=(1.04-.18*w0-.10*h0)[...,None]; s+=np.array([2,8,14]); s*=1+G(rng.standard_normal((hq,wq)),1.3)[...,None]*.10
        q[...,:3]=s; p=Image.fromarray(cv2.cvtColor(q.clip(0,255).astype(np.uint8),cv2.COLOR_BGRA2RGBA))
        for n_,b,kv in (('',900,78),('-mobil',620,74)): f=UT+f'nan-skrike-eske-{k}{n_}.webp'; p.resize((b,round(b*hq/wq)),1).save(f,quality=kv,method=6); print(f[-26:],os.path.getsize(f)//1000,'kB')
