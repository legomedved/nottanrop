"""Stormen: night, snow, and the siren on his chest is the only lamp. 1080 x 1920.
Run:  python3 stormen.py still OUT.png [pulse 0..1]      (needs numpy, opencv-python, pillow)"""
import sys,os,numpy as np,cv2
from PIL import Image
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kilder','')
W,H=1080,1920
hx=lambda s:np.float32([int(s[i:i+2],16) for i in(1,3,5)])
NIGHT,PLUM,RDD,RED,ORA,ORL,ALM,CREAM,AQD,AQ=map(hx,('#1b1108','#250e1f','#5a1812','#e23c2e','#ff7a2a','#ffa169','#f5e0c6','#fbf7f3','#4c5c57','#98b8af'))
Y,X=np.mgrid[:H,:W].astype(np.float32)
def dots(p,ang=45):
    a=np.deg2rad(ang);u=(X*np.cos(a)+Y*np.sin(a))/p;v=(-X*np.sin(a)+Y*np.cos(a))/p
    return .5-.25*(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))
SCR,SCF=dots(11),dots(7)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
lay=lambda im,c,m:im*(1-m[...,None])+c*m[...,None]
soft=lambda m,s=.7:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
blur=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
P=np.array(Image.open(K+'henger.webp').convert('RGBA')).astype(np.float32)
# the emblem in plate pixels: middle, half width, half height
EX,EY,EW,EH=840,1426,122,220
def close(cx,cy,sc):
    """plate placed so that the emblem's middle sits at (cx, cy)"""
    M=np.float32([[sc,0,cx-EX*sc],[0,sc,cy-EY*sc]]);q=P.copy();q[...,:3]*=q[...,3:]/255
    q=cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC);a=np.clip(q[...,3]/255,0,1);return np.clip(q[...,:3]/np.maximum(a,.02)[...,None],0,255),a
def nut(cx,cy,sc,grow=1.):
    """the pointed oval of the emblem"""
    y=(Y-cy)/(EH*sc*grow);x=np.abs(X-cx)/(EW*sc*grow);return x<np.clip(1-np.abs(y)**2.1,0,1)**.92
def flakes(seed,n,r0,r1,ang,stretch):
    r=np.random.default_rng(seed);m=np.zeros((H,W),np.uint8)
    for _ in range(n):
        x,y=r.uniform(-40,W+40),r.uniform(-40,H+40);s=r.uniform(r0,r1);k=s*r.uniform(1,stretch)
        # a brush dab: ragged, thinning out behind
        a=np.deg2rad(ang+r.normal(0,8));q=np.linspace(0,2*np.pi,15)[:-1];rad=r.uniform(.84,1.08,14)
        u=np.cos(q)*rad;v=np.sin(q)*rad;u=np.where(u<0,u*(1+.45*(k/s-1)),u);v=np.where(u<-.8,v*.8,v)
        cv2.fillPoly(m,[np.int32(np.c_[x+s*(u*np.cos(a)-v*np.sin(a)),y+s*(u*np.sin(a)+v*np.cos(a))]*8)],255,cv2.LINE_AA,3)
    return m/255.
def cap(m,pts,th,seed):
    """a little ridge of snow along pts"""
    r=np.random.default_rng(seed);p=np.float32(pts);L=np.linspace(0,len(p)-1,46)
    for i,t in enumerate(L):
        x,y=[np.interp(t,range(len(p)),p[:,k]) for k in(0,1)];e=np.sin(np.pi*min(1,(i+1.2)/47))**.6;s=th*e*r.uniform(.65,1.15)
        cv2.ellipse(m,(int(x*8),int((y-s*.45)*8)),(int(s*8*1.25),int(s*8*.8)),0,0,360,255,-1,cv2.LINE_AA,3)
def still(pulse=1.,cx=652,cy=1185,sc=.88):
    rgb,a=close(cx,cy,sc);G=rgb@np.float32([.35,.5,.15])/255;lum=np.clip((G-.10)/.72,0,1)
    # a soft relief from the outline, so the lamp on his chest lights what faces it
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);h=blur(np.sqrt(np.minimum(d,150)*150),9);gy,gx=np.gradient(h)
    lx,ly=cx-X,cy-Y;r=np.hypot(lx,ly)+1;lz=230.;L=np.sqrt(r*r+lz*lz);nl=(-gx*lx-gy*ly+lz)/np.sqrt(gx*gx+gy*gy+1)/L
    I=pulse*np.clip(.55+.6*nl,.34,1.15)/(1+(r/(1010*sc))**2.6)
    t=lum*I*1.5
    rim=np.clip(a-np.roll(blur(a,5),(7,0),(0,1)),0,1)*a      # cold snow light along his upper edge
    # the night: plum on ink, a red breath around the lamp
    im=np.zeros((H,W,3),np.float32)+PLUM;g=pulse/(1+(r/330)**2.1)
    im=lay(im,NIGHT,soft(SCR<np.clip((r-650)/1100,0,.7)));im=lay(im,RDD,soft(SCR<g*1.25));im=lay(im,RED,soft(SCR<(g-.40)*.9)*.9)
    # far snow, cold
    far=flakes(5,430,1.4,3.6,24,2.6);im=lay(im,AQD,far*.9);im=lay(im,ORL,far*ss(.16,.5,g)*.8)
    # him, in four inks
    b=np.zeros_like(im)+PLUM
    b=lay(b,RDD,soft(SCF<t*2.6+.02));b=lay(b,RED,soft(SCF<(t-.17)*3.1));b=lay(b,ORA,soft(SCF<(t-.46)*2.7));b=lay(b,ALM,soft(SCF<(t-.88)*3))
    key=np.clip((.30-G)/.14,0,1);b=lay(b,AQD,soft(SCF<rim*1.5)*(1-ss(.2,.6,t)));b=lay(b,PLUM,key*.92)
    im=im*(1-a[...,None])+b*a[...,None]
    # snow resting on him
    s=np.zeros((H,W),np.uint8);f=lambda pts:[(cx+(x-EX)*sc,cy+(y+160-EY)*sc) for x,y in pts]
    for pts,th,k in CAPS: cap(s,f(pts),th*sc,k)
    s=s/255.;tt=I*1.5;c=np.zeros_like(im)+AQD;c=lay(c,AQ,soft(SCF<.35));c=lay(c,ORL,soft(SCF<(tt-.22)*2.2));c=lay(c,CREAM,soft(SCF<(tt-.62)*2))
    edge=np.clip(cv2.dilate(s,np.ones((5,5)))-s,0,1);im=lay(im,PLUM,edge*.9);im=im*(1-s[...,None])+c*s[...,None]
    # the emblem is the real mark, in its own colours; only its brightness follows the pulse
    e=soft(nut(cx,cy,sc),1);k=.34+.66*pulse;im=lay(im,rgb*k+PLUM*(1-k)*.6,e)
    # near snow, lit where it crosses the light; kept off his eyes and the emblem
    n1=flakes(11,150,3,6,24,2.4);n2=flakes(12,20,8,12,24,2);keep=1-np.clip(blur(nut(cx,cy,sc,1.12),10)+np.exp(-((X-cx+118*sc)/190)**2-((Y-cy+480*sc)/130)**2)*1.6+np.exp(-((X-cx+470*sc)/(190*sc))**4-((Y-cy-150*sc)/(230*sc))**4)*1.6,0,1)
    for q in(n1,n2): q=q*(keep>.5);im=lay(im,AQ,q*.85);im=lay(im,ORL,q*ss(.12,.45,g));im=lay(im,CREAM,q*soft(SCF<(g-.35)*1.6))
    # paper: slipped red plate and grain
    im[1:,2:,1:]=im[:-1,:-2,1:].copy();rng=np.random.default_rng(4);gr=rng.normal(0,1,(H,W)).astype(np.float32);im*=(1+.055*gr)[...,None]
    im+=5*np.clip(blur(rng.normal(0,1,(H,W)),1.1)*3-1.2,0,1)[...,None]
    return Image.fromarray(np.clip(im,0,255).astype(np.uint8))
# plate coordinates, thickness, seed: crown, brow, shoulder of the cape, lid of the jar
CAPS=[([(622,634),(652,611),(690,594),(722,588)],9,1),([(662,738),(700,712),(745,711),(782,716)],8,2),
    ([(1146,812),(1210,842),(1300,905),(1440,1015)],27,3),([(228,1040),(320,1010),(430,996),(560,1000)],20,4)]
if __name__=='__main__':
    if sys.argv[1]=='still': still(float(sys.argv[3]) if len(sys.argv)>3 else 1.).save(sys.argv[2])
