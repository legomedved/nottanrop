import numpy as np
from PIL import Image, ImageFilter
def halftone(lum, pitch=5.0, ang=45):
    h,w=lum.shape; y,x=np.mgrid[0:h,0:w].astype(np.float32)
    a=np.deg2rad(ang); u=(x*np.cos(a)+y*np.sin(a))/pitch; v=(-x*np.sin(a)+y*np.cos(a))/pitch
    du=u-np.round(u); dv=v-np.round(v); d=np.sqrt(du*du+dv*dv)      # 0 centre .. ~0.7 corner
    r=np.sqrt(np.clip(1-lum,0,1))*0.62                                # darker -> bigger dot
    return np.clip((r-d)*pitch*1.2+0.5,0,1)                           # antialiased dot coverage
def printed(img, levels=7, dot=0.55, pitch=5.0, grain=0.07, offset=(2,1), seed=5):
    a=np.asarray(img.convert('RGBA'),np.float32)/255; rgb=a[...,:3]; al=a[...,3]
    q=np.round(rgb*(levels-1))/(levels-1); rgb=rgb*0.6+q*0.4          # flatten the tones
    lum=rgb@np.array([.299,.587,.114],np.float32)
    h,w=lum.shape; xx=np.linspace(-1,1,w)[None,:]; yy=np.linspace(-1,1,h)[:,None]
    side=np.clip((xx*0.8+yy*0.5)*0.9+0.15,0,1)                          # light from upper left: dots on the lower right
    shadow=np.clip((0.62-lum)/0.62,0,1)*side
    ht=halftone(1-shadow,pitch)
    ink=np.array([27,17,8],np.float32)/255
    rgb=rgb*(1-ht[...,None]*dot)+ink*ht[...,None]*dot
    rng=np.random.default_rng(seed); n=rng.normal(0,1,(h,w)).astype(np.float32)
    n=np.asarray(Image.fromarray(((n*40)+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5)),np.float32)/128-1
    rgb=rgb*(1-grain*0.5+n[...,None]*grain)
    out=Image.fromarray((np.dstack([rgb.clip(0,1),al])*255).astype(np.uint8),'RGBA')
    # plate offset: the warm plate sits 2 px right/1 down of the ink, as in the scene
    return out
