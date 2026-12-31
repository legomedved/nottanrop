"""Cashewdrøm: his body and light, after mobel.py and before scene.py. Lego, 30 Dec 2026: «a little too bulky here ... lacks a little more dynamics of light
on his body or some tweaking his shaping». Next to Jordbær, Matcha and Pistasjel at the same head size he was not bigger but more human: sleeve-thick arm,
a man's thighs, flat light. So: slimmer arm and legs, a lower belly, and light from the upper left with ink strokes in the fur.
Reads N0.npy, W.npy, fw.npy; writes Nf.npy, Wf.npy, ff.npy. Points are in the crop (1700,1000) of the plate."""
import os,sys,cv2,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
import orer                                                      # the locked ears
from PIL import Image
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);Lw=np.float32([.3,.59,.11]);DX,DY=1700-1272,1000
k=np.load('N0.npy').astype(np.float32);W=np.load('W.npy');fw=np.load('fw.npy').astype(np.float32);H,B=fw.shape
x0,y0,x1,y1=DX-160,DY-200,DX+1000,DY+1060;a=k[y0:y1,x0:x1].copy();f=fw[y0:y1,x0:x1];h,b=f.shape;ox,oy=DX-x0,DY-y0
yy,xx=np.mgrid[:h,:b].astype(np.float32);xx-=ox;yy-=oy
st=lambda v,lo,hi:(lambda t:t*t*(3-2*t))(np.clip((v-lo)/(hi-lo),0,1))
poly=lambda p,s:G(cv2.fillPoly(np.zeros((h,b),np.uint8),[np.int32(np.float32(p)+[ox,oy])],1).astype(np.float32),s)
# ---- light: every limb is a cylinder lit from the upper left
def lem(p,q,r0,r1):                                             # signed position across the limb (-1 lit .. 1 shaded) and where the limb is
    p,q=np.float32(p),np.float32(q);d=q-p;l=np.hypot(*d);d/=l;n=np.float32([-d[1],d[0]]);n=n if n@np.float32([.75,.66])>0 else -n
    u=((xx-p[0])*d[0]+(yy-p[1])*d[1])/l;r=r0+(r1-r0)*np.clip(u,0,1);v=((xx-p[0])*n[0]+(yy-p[1])*n[1])/r;return v,st(u,-.22,.06)*(1-st(u,.94,1.22))*(1-st(np.abs(v),1.15,1.5))
sk=np.zeros((h,b),np.float32);ly=sk.copy();vk=sk.copy()+1e-4
for p,q,r0,r1 in[((432,300),(488,480),46,38),((488,470),(498,650),38,26),((240,305),(200,430),34,36),((205,425),(60,340),34,20),
                 ((440,640),(300,650),95,72),((300,640),(272,820),58,28),((195,585),(178,640),62,56),((172,630),(240,820),50,26),((262,840),(190,950),30,26)]:
    v,w=lem(p,q,r0,r1);sk+=w*st(v,.05,1.);ly+=w*st(-v,.25,.95);vk+=w
sk/=np.maximum(vk,1);ly/=np.maximum(vk,1)
fl=np.maximum.reduce([poly([(392,320),(440,420),(462,540),(400,560),(385,470),(398,420)],14),            # the flank behind the arm
    poly([(312,195),(395,170),(385,240),(340,262)],10)*.75,poly([(320,408),(368,350),(385,400),(352,452),(318,432)],9)*.8,   # under the chin, under the crest
    poly([(270,770),(350,745),(465,690),(470,730),(360,790),(290,812)],12),                                    # under the near thigh
    poly([(238,600),(270,600),(262,700),(262,800),(238,770),(232,680)],9)*.9])                                 # between the legs
sk=np.maximum(sk,fl)
kropp=np.clip(G(cv2.erode((f>.6).astype(np.uint8),np.ones((3,3))).astype(np.float32),1.2),0,1)
hode=poly([(225,130),(240,40),(330,-120),(480,-120),(470,150),(455,190),(300,205),(240,175)],10);bm=cv2.medianBlur(a.clip(0,255).astype(np.uint8),9).astype(np.float32)
pels=1-poly([(350,262),(470,190),(545,250),(620,400),(800,650),(700,730),(560,700),(530,560),(515,400),(470,300),(440,285),(375,290)],2)   # not the cape
pels*=1-poly([(280,205),(300,250),(290,290),(238,270),(262,225)],2);pels*=1-poly([(150,470),(240,450),(232,520),(140,590),(110,690),(40,690)],3)
pels*=1-poly([(262,330),(318,262),(365,330),(360,380),(440,410),(436,430),(355,398),(312,418),(280,392),(240,405),(245,380),(268,370)],2)
m=kropp*pels*(1-hode);sk=np.clip(sk,0,1)*m;ly=np.clip(ly,0,1)*m;lys_pels=st(bm[...,1]/np.maximum(bm[...,0],1),.66,.76)          # 1 on the cream belly: soft shade, no ink there
sk*=1-.45*lys_pels
L=a@Lw;fin=L-G(L,5);mork=np.clip(-fin/22,0,1);lys=np.clip(fin/22,0,1)
s_=(sk*(.40+.32*mork))[...,None];o=a*(1-s_)+a*np.float32([.50,.30,.20])*s_                                 # a darker step of his own orange
l_=(ly*(.16+.42*lys))[...,None];o=o*(1-l_)+np.float32([250,186,104])*l_*(.35+.65*(L[...,None]/160).clip(0,1.1))
# ink strokes along the fur, thick in the shade, none in the light
lum=G(L,1.5);gx,gy=cv2.Sobel(lum,cv2.CV_32F,1,0),cv2.Sobel(lum,cv2.CV_32F,0,1);xx_,yy_,xy_=G(gx*gx,9),G(gy*gy,9),G(gx*gy,9);th=.5*np.arctan2(2*xy_,xx_-yy_)+np.pi/2
rng=np.random.default_rng(1965);T=4;ink=np.zeros((h*2,b*2),np.uint8);n=0
for y,x in np.stack([rng.uniform(4,h-4,150000),rng.uniform(4,b-4,150000)],1):
    i,j=int(y),int(x);p=max(0.,float(sk[i,j]*(1-lys_pels[i,j])))
    if rng.random()>p**1.7*.62:continue
    t=th[i,j]+rng.normal(0,.09);d=np.float32([np.cos(t),np.sin(t)]);d=d if d[1]>0 else -d;l=rng.uniform(7,14)*(.8+.5*p);q=np.float32([x,y]);nn=np.float32([-d[1],d[0]])*rng.uniform(.55,.95)
    c=rng.normal(0,1.2);tri=np.float32([q-nn,q+d*l*.5+nn*(c-.6),q+d*l,q+d*l*.5+nn*(c+.6),q+nn])*2;cv2.fillPoly(ink,[np.int32(tri)],255);n+=1
ink=cv2.resize(ink,(b,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255*m;ink=(ink*.72)[...,None];o=o*(1-ink)+np.float32([62,28,10])*ink
P=lambda x,y:(x+ox,y+oy)
gammel=(f>.3)*np.maximum(poly([(380,34),(445,24),(478,24),(520,20),(520,-100),(424,-100),(404,-20)],1),poly([(332,-2),(400,2),(420,-10),(420,-100),(332,-100)],1))
w=(poly([(420,20),(470,-40),(478,0),(440,40)],1)>.5)&(o@Lw>70);o,f=orer.sett(o,f.copy(),(P(408,82),P(481,-68)),(P(355,58),P(401,-62)),222,o[w].mean(0),gammel,True)
k[y0:y1,x0:x1]=o;fw[y0:y1,x0:x1]=f
# ---- shape: narrow across an axis, smoothly back to nothing at R
sx,sy=xx.copy(),yy.copy()
def smal(p,q,g,R,e=.25,bare=0):                                       # inverse map: sample further out = slimmer
    global sx,sy
    p,q=np.float32(p),np.float32(q);d=q-p;l=np.hypot(*d);d/=l;n=np.float32([-d[1],d[0]]);u=((sx-p[0])*d[0]+(sy-p[1])*d[1])/l;v=(sx-p[0])*n[0]+(sy-p[1])*n[1]
    w=st(u,-e,e*.6)*(1-st(u,1-e*.6,1+e))*np.clip(1-(v/R)**2,0,1)**2*(st(v*bare,0,20) if bare else 1);sx=sx+n[0]*v*g*w;sy=sy+n[1]*v*g*w
smal((438,320),(490,480),.34,120);smal((490,470),(498,640),.24,95)      # the arm he leans on
smal((235,600),(250,850),.25,215,.3)                                     # both legs together
smal((455,665),(285,665),.24,190,.3,1)                                     # the near thigh, lower
smal((325,440),(330,600),-.12,130,.35)                                   # the belly, fuller and lower
sx=G(sx,3);sy=G(sy,3);mx,my=sx+ox+x0,sy+oy+y0
rand=np.minimum.reduce([xx+ox,yy+oy,b-1-xx-ox,h-1-yy-oy]);r=st(rand,0,60);mx=(xx+ox+x0)*(1-r)+mx*r;my=(yy+oy+y0)*(1-r)+my*r
X,Y=np.meshgrid(np.arange(B,dtype=np.float32),np.arange(H,dtype=np.float32));X[y0:y1,x0:x1]=mx;Y[y0:y1,x0:x1]=my
np.save('Nf.npy',cv2.remap(k,X,Y,cv2.INTER_CUBIC).astype(np.float16));np.save('Wf.npy',cv2.remap(W,X,Y,cv2.INTER_LINEAR));np.save('ff.npy',cv2.remap(fw,X,Y,cv2.INTER_LINEAR).astype(np.float16))
flyt=np.hypot(X-np.arange(B)[None],Y-np.arange(H)[:,None]);print('strokes',n,'max move px',flyt.max())
if __name__=='__main__':
    u=np.load('Nf.npy').astype(np.float32)[DY:DY+1150,DX:DX+980].clip(0,255).astype(np.uint8);g=np.load('N0.npy').astype(np.float32)[DY:DY+1150,DX:DX+980].clip(0,255).astype(np.uint8);Image.fromarray(np.hstack([g,u])).save('form.png');z=lambda v:cv2.resize(v[:300,180:600],None,fx=2,fy=2,interpolation=3);t=lambda n:np.load(n).astype(np.float32)[DY-150:DY+150,DX:DX+980].clip(0,255).astype(np.uint8);Image.fromarray(np.hstack([z(t('N0.npy')),z(t('Nf.npy'))])).save('orer.png')
