import numpy as np
from PIL import Image,ImageDraw,ImageFilter
m=Image.open('orig.png').convert('RGB'); A=np.asarray(m).astype(float); H,W=A.shape[:2]; O=A.copy()
Y,X=np.mgrid[0:H,0:W].astype(float)
SS=4
def poly(p,feather=.6):
    i=Image.new('L',(W*SS,H*SS)); ImageDraw.Draw(i).polygon([(x*SS,y*SS) for x,y in p],fill=255)
    i=i.resize((W,H),1)
    return np.asarray(i.filter(ImageFilter.GaussianBlur(feather)) if feather else i)/255.
def grow(p,d):
    i=Image.new('L',(W,H)); dr=ImageDraw.Draw(i); dr.polygon(p,fill=255); dr.line(p+[p[0],p[1]],fill=255,width=2*d,joint='curve')
    return np.asarray(i.filter(ImageFilter.GaussianBlur(.7)))/255.
tag=grow([(564,316),(609,301),(656,329),(720,477),(630,524),(620,518),(550,367)],7)
snor=grow([(562,312),(549,350),(545,372),(537,392),(538,408),(551,410),(556,372),(570,330)],3)
loop=grow([(570,300),(630,240),(690,238),(694,262),(664,288),(600,296)],8)
rest=grow([(520,336),(634,336),(634,350),(620,366),(572,390),(526,398),(520,398)],1)
skygge=grow([(548,392),(556,392),(584,452),(596,476),(606,505),(600,505),(584,478),(566,440),(552,412)],3)
ute_=grow([(633,236),(640,236),(640,530),(633,530)],2)
kont=((X>619)&(X<641)&(Y>262)&(Y<400)).astype(float)
M=np.clip(tag+snor+loop+rest+skygge+ute_+kont,0,1)
def topp(x): # label's top edge, right half
    return np.interp(x,[520,540,555,569,583,597,610,620,627,632],[397.6,394,389.6,386,381.5,376,369,361.5,353,345])
def shift(dx,dy): return np.roll(np.roll(O,-int(dy),0),-int(dx),1)
# choose shifts so the dots line up with what surrounds the hole
def best(dys,dxs,reg):
    y0,y1,x0,x1=reg; keep=M[y0:y1,x0:x1]<.02; b=(1e9,)
    for dy in dys:
        for dx in dxs:
            s=O[y0+dy:y1+dy,x0+dx:x1+dx]; e=((s-O[y0:y1,x0:x1])**2).mean(2)[keep].mean(); b=min(b,(e,dy,dx))
    return b
e,dy,dx=best(range(138,147),range(-3,4),(440,535,572,630)); print('papir',e,dy,dx); papir=shift(dx,dy)
smorV=shift(-28,0)       # butter just left of the tail
smorH=shift(0,540)       # butter at the bottom right for the outer edge
ute=shift(0,292)
p2=shift(0,185); w0=(Y<411)[...,None]; papir=np.where(w0,p2,papir); R=papir.copy()
# orange field + drips over the paper dots
org=[(500,380)]+[(x,topp(x)) for x in range(520,634,3)]+[(633,452)]
kant=[(633,446),(629,449),(626,470),(623,482),(619,487),(615,482),(613,462),(609,443),(602,433),(594,431),(586,436),(580,446),(576,458),(572,470),(560,470),(540,440)]
om=poly([p for p in org[1:-1]]+kant,.5)
pap=np.array([247,226,196.]); orf=np.array([249,97,24.])
lum=np.clip((R[...,2]/pap[2]),0,1.0)[...,None]*np.ones(3); orange=orf*(lum**.8)
R=R*(1-om[...,None])+orange*om[...,None]
# butter above the label
over=np.clip((topp(X)-Y)+.5,0,1)[...,None]
w=np.clip((X-518)/10,0,1)[...,None]
smor=smorV*(1-w)+smorH*w
R=R*(1-over)+smor*over
kl=np.exp(-((Y-topp(X)+.2)/1.3)**2)[...,None]*(X>517)[...,None]; R=R*(1-kl*.75)+np.array([255,214,160.])*kl*.75
kl=np.exp(-((Y-topp(X)+3)/1.1)**2)[...,None]*(X>517)[...,None]; R=R*(1-kl*.7)+np.array([70,40,22.])*kl*.7
# glass edge and paper outside
kant=shift(0,150); kx=np.clip((X-621.5)/2,0,1)[...,None]; R=R*(1-kx)+kant*kx
kx2=((X>620)&(X<633)&(Y<400))[...,None]*np.clip((X-621.5)/2,0,1)[...,None]; k2=shift(0,270); R=R*(1-kx2)+k2*kx2
u=np.clip(X-631,0,1)[...,None]; R=R*(1-u)+ute*u
ut=O*(1-M[...,None])+R*M[...,None]
Image.fromarray(np.clip(ut,0,255).astype('uint8')).save('rep.png')
L=np.asarray(m.convert('L')).astype(float)
for x in range(110,640,40): print(x,[int(v) for v in L[215:330:5,x]])
i=Image.open('rep.png'); i.crop((430,200,730,560)).resize((1200,1440),0).save('naer.png'); i.crop((430,800,730,1000)).resize((900,600),0).save('naer2.png')
