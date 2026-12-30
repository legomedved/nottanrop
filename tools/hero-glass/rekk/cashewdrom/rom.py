import numpy as np,cv2
from PIL import Image
import plate as p
def aapne(im,x0,y0,y1):
    a=np.asarray(im.convert('RGB')).astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2]
    t=((R<48)&(G>R+14)&(B>R+12)&(np.abs(a-cv2.GaussianBlur(a,(0,0),3)).mean(-1)<9)).astype(np.uint8)
    H,W=t.shape;t[:, :int(W*x0)]=0;t[:int(H*y0)]=0;t[int(H*y1):]=0
    t=cv2.morphologyEx(t,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(t);k=np.isin(l,[i for i in range(1,n) if s[i,4]>W*H*.004]).astype(np.uint8)
    print([tuple(s[i]) for i in range(1,n) if s[i,4]>W*H*.004])
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));k=cv2.dilate(k,np.ones((5,5),np.uint8))
    al=255-cv2.GaussianBlur(k.astype(np.float32)*255,(0,0),1.2)
    return Image.fromarray(np.dstack([a,al]).astype(np.uint8),'RGBA')
def bygg(rom,L,F,x0,y0,y1):
    r=aapne(Image.open(p.C+rom),x0,y0,y1);W,H=r.size;o=p.lag(W,H,L);o.paste(r,(0,0),r)
    f=o.copy()
    for n,b,m in F:
        x,y,w,h=[round(v) for v in(b[0]*W/100,b[1]*H/100,b[2]*W/100,b[3]*H/100)];i=p.contain(Image.open(p.C+n).convert('RGBA'),w,h);f.paste(i,(x+(w-i.width)//2,y+(h-i.height)//2),i)
    return o,f
o,f=bygg('rom-desktop-2x.webp',p.D[:2],p.F,.78,.2,.7);o.save('tom.png');f.save('full.png');o.crop((1330,620,2830,2120)).resize((1536,1536),1).save('P.png')
o,f=bygg('rom-mobil.webp',p.M[:2],p.MF,.56,.38,.72);o.save('m-tom.png');f.save('m-full.png')
a=Image.open('full.png').resize((1300,998));b=Image.open('m-full.png').resize((486,998));c=Image.open('P.png').resize((998,998));q=Image.new('RGB',(2800,998));q.paste(a,(0,0));q.paste(b,(1305,0));q.paste(c,(1800,0));q.save('se.png')
