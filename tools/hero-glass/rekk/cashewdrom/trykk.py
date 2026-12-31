"""Print version of a pale label: inks unmixed from the clean jar (same outline), dots and contour from trykk()."""
import cv2,numpy as np
from PIL import Image
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);S=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
p=np.asarray(Image.open('j0.png')).astype(np.float32);c=np.asarray(Image.open('j1.png')).astype(np.float32)
H,W=p.shape[:2];Lw=np.float32([.3,.59,.11]);ys,xs=np.where(p[...,3]>128);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();h=y1-y0
lab=np.zeros((H,W),np.float32);a_,b_=int(y0+.277*h)+1,int(y0+.881*h);lab[a_:b_]=1
rgb=G(c[...,:3],.5);R,Gr,B=rgb[...,0],rgb[...,1],rgb[...,2];hy=rgb.max(-1)
aq=S(G(Gr-R,.8),8,17)*(hy>120);cam=S(R-B,28,60)*(1-aq);mork=S(-(rgb@Lw),-165,-105)*(1-aq)
ny=(yy_:=np.arange(H)[:,None]*np.ones((1,W)));lum=rgb@Lw;lok=G(cv2.dilate(lum,np.ones((61,61))),20);navn=S(lok-lum,20,52)*(ny>y0+.572*h)*(ny<y0+.634*h)*(np.abs((np.arange(W)-x0)/(x1-x0)-.475)<.36);cam=np.maximum(cam,navn);aq=aq*(1-navn)
papir=np.float32([252,240,216]);o=np.zeros((H,W,3),np.float32)+papir
o=o*(1-aq[...,None])+np.float32([150,206,192])*aq[...,None]
kilde_n=np.float32([176,128,78]);farge=np.maximum(cam,mork)[...,None];kilde=rgb*np.float32([.93,.88,.8]);kilde=np.where((navn>.05)[...,None],kilde_n,kilde);o=o*(1-farge)+kilde*farge
# the dots of the shadow side, laid over everything on the label
L0=p[...,:3]@Lw;prikk=S(-L0,-190,-120)*(1-cv2.dilate((np.maximum(farge[...,0],aq)>.25).astype(np.float32),np.ones((3,3))))
xn=(np.arange(W)-x0)/(x1-x0);yy,xx=np.mgrid[:H,:W].astype(np.float32);P=18;u,w=(xx+yy)/2**.5,(yy-xx)/2**.5
st=np.clip((xn-.80)/.20,0,1)*.62+np.clip((.07-xn)/.07,0,1)*.3;r=np.sqrt(st)*P*.62;d=np.clip(r-np.hypot(u-P*np.round(u/P),w-P*np.round(w/P))+.5,0,1)[...,None]*.85
o=o*(1-d)+np.float32([64,82,74])*d
rng=np.random.default_rng(3);o+=G(rng.standard_normal((H,W)).astype(np.float32),.9)[...,None]*14
kant=S(-L0,-70,-45)*((xn<.045)|(xn>.955));lab*=1-kant       # the ink contour stays
q=p.copy();q[...,:3]=p[...,:3]*(1-lab[...,None])+o*lab[...,None]
# cream above and below: cooler, brown-grey dots like the kitchen's own
Image.fromarray(q.clip(0,255).astype(np.uint8),'RGBA').save('jt.png');Image.fromarray(q.clip(0,255).astype(np.uint8),'RGBA').resize((W//1,H//1)).save('jt2.png')
b=Image.new('RGB',(W+300,H),(60,80,76));j=Image.open('jt.png');b.paste(j,(0,0),j);k=j.resize((195,round(195*H/W)),1);b.paste(k,(W+50,200),k);b.save('jar2.png')
