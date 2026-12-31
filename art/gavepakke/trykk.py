"""Print pass and sticker edge for the gift box: node boks.js, then python3 trykk.py klassisk|cashew"""
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
W,H=2400,1534
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
INK=rgb('#1b1108'); PAPIR=rgb('#fbf7f3')
yy,xx=np.mgrid[0:H,0:W]
def legg(L,col,a):
    a=np.clip(a,0,1)[...,None]; A=L[...,3:]; na=a+A*(1-a)
    L[...,:3]=np.where(na>0,(col*a+L[...,:3]*A*(1-a))/np.maximum(na,1e-6),0); L[...,3:]=na
myk=lambda d:np.clip(d+.5,0,1)

import os,tempfile; TMP=tempfile.gettempdir(); UT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/gavepakke/')
def ferdig(o,k):
    x0,y0,x1,y1=o.getbbox(); w=1844; h=round(w*984/1200); c=Image.new('RGBA',(w,h)); c.paste(o.crop((x0,y0,x1,y1)),((w-x1+x0)//2,(h-y1+y0)//2))
    for n,b,q in (('',1200,80),('-mobil',760,76)): c.resize((b,round(b*984/1200)),1).save(UT+f'nan-gavepakke-{k}{n}.webp',quality=q,method=6)
def kartong(im,k,rng):
    """real corrugated card in place of the flat stripes: round flutes lit from the left, fibres, flecks, creases"""
    M=np.array(Image.open(TMP+f'/raa-{k}-m.png').convert('RGB').resize((W,H))).astype(float); A=np.array(im).astype(float)
    lang=lambda sy,sx: (lambda n:n/n.std())(nd.gaussian_filter(rng.standard_normal((H,W)),(sy,sx)))
    vugg=lang(90,14)*1.1                                         # the flutes are never perfectly straight
    bol=(xx+vugg)*2*np.pi/18; rund=np.cos(bol); lys=np.cos(bol+1.15)
    fiber=lang(9,.7)*.5+lang(.8,5)*.35; flekk=lang(1.6,1.1); sky=lang(60,60)
    v=1+.15*lys-.13*(rund<-.72)*1.+.030*fiber+.035*sky
    v+=-.20*(flekk>3.05)+.10*(flekk<-3.1)                        # dark and light fibres in recycled card
    for y0,a in ((292,.13),(1010,.09)):                          # pressed creases, as in the photos
        d=yy-y0-np.sin(xx/310)*3; v+=-a*np.exp(-(d/4)**2)+a*.8*np.exp(-((d-9)/4)**2)
    v*=1.05-.11*(xx/W)-.07*np.clip(yy/H-.55,0,1)
    for nokkel,farge in (((255,0,255),'#c99e6b'),((0,255,255),'#a67c4e'),((0,255,0),'#c79a68'),((0,0,255),'#94693d')):
        m=np.clip(1.6-np.abs(M-np.array(nokkel)).max(-1)/90,0,1)
        # what the drawing itself laid over the card (cast shadows) stays: ratio to the flat card
        u={'#c99e6b':rgb('#cba57a'),'#a67c4e':rgb('#ad824f')}.get(farge)
        sk=np.ones((H,W))
        if u is not None:
            L=nd.uniform_filter1d(A[...,:3].mean(-1),18,axis=1)/u.mean(); sk=np.clip(np.where(m>.9,L,1),.35,1.0); sk=np.where(sk>.93,1,sk)
        f=rgb(farge)*(v*sk)[...,None]; f=f*(1+np.array([.012,0,-.03])*(lys[...,None]))
        A[...,:3]=A[...,:3]*(1-m[...,None])+np.clip(f,0,255)*m[...,None]
    return Image.fromarray(A.clip(0,255).astype('uint8'))
def lag(k,drypp,lys,mork):
    rng=np.random.default_rng(5); im=Image.open(TMP+f'/raa-{k}.png').convert('RGBA').resize((W,H))
    # shrink a little: room for sticker edge and drips
    im=kartong(im,k,rng)
    s=.9; q=im.resize((round(W*s),round(H*s)),1); P=Image.new('RGBA',(W,H)); P.paste(q,(round(W*(1-s)/2),44)); p=np.array(P).astype(float); ja=p[...,3]/255
    c=p[...,:3]; 
    # print pass: ink dots in the darker right and lower side, one misregistered plate, grain
    d45=((np.sin((xx+yy)*np.pi/13)*np.sin((xx-yy)*np.pi/13))+1)/2
    kr=(np.abs(c-rgb('#c49a6c')).sum(-1)<110)            # kraft only: labels and faces stay clean
    kr=nd.binary_opening(nd.binary_closing(kr,iterations=5),iterations=5)
    X=(xx-W*(1-s)/2)/s/2; Y=(yy-44)/s/2
    for c0 in (315,600,885): kr&=~((abs(X-c0)<116)&(Y>378)&(Y<700))
    kr&=~((Y>264)&(Y<358))
    t=np.clip((xx/W-.60)*.75,0,.34)+np.clip((yy/H-.70)*.9,0,.26)
    a=(d45<t)*kr*.34; c=c*(1-a[...,None])+INK*a[...,None]
    r=c.copy(); r[...,0]=nd.shift(c[...,0],(2,3),order=0,mode='nearest'); c=c*.5+r*.5
    c=np.clip(c*(1+nd.gaussian_filter(rng.standard_normal((H,W)),.7)[...,None]*.07),0,255)
    if k0=='ren': o=Image.fromarray(np.dstack([c,ja*255]).clip(0,255).astype('uint8')); o.crop(o.getbbox()).save(TMP+f'/ren-{k}.png'); return   # the box alone, for skrike/lag.py
    L=np.zeros((H,W,4)); d=-nd.distance_transform_edt(ja<.5); n=nd.gaussian_filter(rng.standard_normal((H,W)),34); n/=n.std()
    form=d+44+n*5>0; ys,xs=np.where(ja>.5); x0,x1=xs.min(),xs.max(); I=Image.new('L',(W,H)); D=ImageDraw.Draw(I)
    for u,l,b in drypp:
        x=x0+u*(x1-x0); col=np.where(form[:,int(x)])[0].max(); D.rectangle((x-b,col-60,x+b,col+l),fill=255); e=b*1.4; D.ellipse((x-e,col+l-e,x+e,col+l+e*1.3),fill=255)
    f=nd.gaussian_filter((form|(np.array(I)>0)).astype(float),7); F=myk((f-.5)*18)
    legg(L,INK,myk((nd.gaussian_filter(nd.binary_dilation(F>.5,iterations=5).astype(float),1.5)-.5)*4)); legg(L,rgb(lys),F)
    ned=(nd.distance_transform_edt(F>.5)<24)*(nd.shift(F,(-18,-16),order=0)<.5); legg(L,rgb(mork),F*ned*(d45>.38)); legg(L,PAPIR,myk(d+18)); legg(L,c,ja)
    L[...,3]*=255; o=Image.fromarray(L.round().clip(0,255).astype('uint8')); print(k,o.getbbox()); ferdig(o,k)
k=sys.argv[1]; k0=(sys.argv+[''])[2]
lag(k,[(.08,34,17),(.13,22,12),(.7,38,14),(.93,30,17)],*(('#ff7a2a','#cc6121') if k=='klassisk' else ('#bee6db','#98b8af')))
