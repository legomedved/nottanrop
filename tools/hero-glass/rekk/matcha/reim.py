"""The top of the raised strap (Lego, 30 Dec: «little more red masking with green here»): the cape layer stopped in a hard line
below the red lip and spilled onto the fur. Repaints that part inside a traced outline, on a layer a little wider and higher.
Reads and writes rekk-kappe-{desktop,mobil}.avif and prints the new boxes. Run once on the layers from eksport.py."""
import cv2,numpy as np,os,sys
from PIL import Image
from kappe import R,ink,ramp
A=os.environ.get('REPO','/home/user/nottanrop')+'/assets/produktunivers/cashewdrom-med-matcha/nan-hero-matcha-'
# box: today's layer in % of the plate; rute: the traced window in plate px; kant: outline in a 490x790 view of it; snitt: join
V=dict(desktop=dict(scene='morgentaake-desktop-2x.webp',box=(51.458,41.448,36.042,25.068),rute=(2440,890,130,210),mer=(24,8),
         kant=[(172,172),(174,142),(200,118),(240,102),(268,112),(290,96),(312,92),(334,102),(350,126),(326,136),(311,180),(296,232),(276,300),(262,350),(250,420),(88,420),(110,372),(128,312),(152,250),(170,200)]),
       mobil=dict(scene='morgentaake-mobil.webp',box=(4.255,56.893,71.144,18.511),rute=(526,866,67,108),mer=(10,4),
         kant=[(176,170),(186,134),(222,104),(262,92),(300,90),(338,104),(330,122),(308,150),(293,196),(282,240),(268,300),(256,360),(246,420),(94,420),(112,360),(128,300),(146,240),(166,190)]))
Q=[(20,ink),(45,R['darkest']),(75,R['dark']*.8),(100,R['dark']),(135,R['base']),(200,R['light'])]
def ny(c):
    v=V[c];s=np.asarray(Image.open(A+v['scene']).convert('RGB')).astype(np.float32);H,W=s.shape[:2];k=Image.open(A+f'rekk-kappe-{c}.avif').convert('RGBA')
    x0,y0,w,h=v['box'];x0,y0,w,h=round(x0*W/100),round(y0*H/100),round(w*W/100),round(h*H/100);k=np.asarray(k.resize((w,h),1)).astype(np.float32)
    mx,my=v['mer'];o=np.zeros((h+my,w+mx,4),np.float32);o[my:,:w]=k;y0-=my;s=s[y0:y0+h+my,x0:x0+w+mx]
    rx,ry,rw,rh=v['rute'];p=lambda X,Y:((rx+X*rw/490-x0),(ry+Y*rh/790-y0))
    b=np.zeros((s.shape[0]*8,s.shape[1]*8),np.uint8);cv2.fillPoly(b,[np.int32([[q*8 for q in p(*z)] for z in v['kant']])],255)
    m=cv2.GaussianBlur(cv2.resize(b,s.shape[1::-1],interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.5)
    # above the join the traced outline rules; below it the old layer stays
    yy,xx=np.mgrid[:s.shape[0],:s.shape[1]];j=p(0,360)[1];f=np.clip((j-yy)/(rh*.05)+.5,0,1)*(xx>p(40,0)[0])
    f=f*(yy>p(0,60)[1]);u=ramp(s@np.float32([.3,.59,.11]),Q)
    al=o[...,3]/255;na=al*(1-f)+m*f;t=np.where((f*m>.02)[...,None],u*f[...,None]+o[...,:3]*(1-f[...,None]),o[...,:3])
    e=Image.fromarray(np.dstack([t,na*255]).clip(0,255).astype(np.uint8),'RGBA');e.save(A+f'rekk-kappe-{c}.avif',quality=52,speed=5)
    print(c,[round(z,3) for z in(x0/W*100,y0/H*100,e.width/W*100,e.height/H*100)],os.path.getsize(A+f'rekk-kappe-{c}.avif')//1000,'KB')
if __name__=='__main__':ny('desktop');ny('mobil')
