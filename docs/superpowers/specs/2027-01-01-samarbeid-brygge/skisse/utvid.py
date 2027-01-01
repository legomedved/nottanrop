from PIL import Image,ImageDraw
import numpy as np,sys
T,B,s=560,285,2;k=sys.argv[1]
runs=[[990,995],[1277,1279],[1340,1346],[1351,1359],[1378,1383],[1434,1443],[1494,1499]]
a=np.asarray(Image.open(f'scene-{k}.png').convert('RGB'));H,W=a.shape[:2]
out=np.zeros((H+(T+B)*s,W,3),np.uint8);out[T*s:T*s+H]=a
x=np.arange(W);L=700*s;xs=np.where(x<L,x,2*L-1-x);xs=np.abs(xs);P=180*s
near=np.where(x<860*s,x,np.clip(1720*s-x,0,W-1))
def low(r):
    r=r.astype(float).copy();ok=r.sum(1)>330;v=np.stack([np.interp(x,x[ok],r[ok,c]) for c in range(3)],1);n=121*s+1;pad=np.pad(v,((n//2,n//2),(0,0)),'edge');return np.stack([np.convolve(pad[:,c],np.ones(n)/n,'valid') for c in range(3)],1)
off=low(a[2:10].mean(0))-low(a[2:10][:,near].mean(0))
for i in range(1,T*s+1):
    q=(i-1)%(2*P);q=q if q<P else 2*P-1-q
    row=a[q,xs].astype(float)
    if i<60*s: f=i/(60*s);row=row*f+a[i-1,near]*(1-f)
    if i<130*s: row=row+off*(1-i/(130*s))
    out[T*s-i]=np.clip(row,0,255)
wood=np.array([184,118,80])
full=out
for i in range(B*s):
    r=a[H-1-(i%(36*s))].copy() if i<36*s else a[H-1-((i//(36*s))%2*(36*s)+(-1)**((i//(36*s))%2)*(i%(36*s)))%H].copy()
    edge=int((590-5.2*i/s)*s)
    Y=T*s+H+i
    sh=int(400*s);src=Y-int(76.5*s)
    xx=np.arange(max(edge,0),W);ok=xx+sh<W;xa=xx[ok];r[xa]=full[src,xa+sh]
    xb=xx[~ok]
    if len(xb): r[xb]=full[src,np.clip(2*(W-1)-(xb+sh),0,W-1)]
    out[Y]=r
im=Image.fromarray(out);d=ImageDraw.Draw(im)
for x0,x1 in runs:
    w=(x1-x0+1)*s;c=(x0+x1)/2*s+1;h=30+w*1.5
    d.polygon([(c-w/2-1,T*s+3),(c-w*.22,T*s-h*.45),(c-w*.5-4,T*s-h*.36),(c-2,T*s-h*.72),(c,T*s-h),(c+2,T*s-h*.72),(c+w*.5+4,T*s-h*.36),(c+w*.22,T*s-h*.45),(c+w/2+1,T*s+3)],fill=(42,26,16))
im.save(f'full-{k}.jpg',quality=90)
