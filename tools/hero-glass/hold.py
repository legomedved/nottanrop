import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import sys, numpy as np
from PIL import Image, ImageFilter, ImageChops
S=os.environ.get('HERO_ARBEID','arbeid')+'/'
def hsv(a):
    im=Image.fromarray(a).convert('HSV'); h=np.asarray(im,np.float32); return h[...,0]*360/255,h[...,1]/255,h[...,2]/255
def grain(size,rng,amt):
    n=rng.normal(0,1,(size[1],size[0])).astype(np.float32)
    n=np.asarray(Image.fromarray(((n*40)+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)),np.float32)/128-1
    return n*amt
def prep_jar(jar, w, tint, k=0.28, outline=3, gr=0.06, seed=3):
    jar=jar.resize((w,round(jar.height*w/jar.width)),Image.LANCZOS)
    # solid silhouette: nothing of the painted jar behind may show through the glass base
    from scipy import ndimage
    al=np.asarray(jar.split()[3]); sil=ndimage.binary_fill_holes(al>40); core=ndimage.binary_erosion(sil,iterations=2)
    al2=np.where(core,255,al).astype(np.uint8); jar.putalpha(Image.fromarray(al2))
    a=np.asarray(jar,np.float32)
    rgb=a[...,:3]; t=np.array(tint,np.float32)/255
    rgb=rgb*(1-k)+rgb*t*k*1.15                       # scene light
    rng=np.random.default_rng(seed); rgb=rgb*(1+grain(jar.size,rng,gr)[...,None])
    out=np.dstack([rgb.clip(0,255),a[...,3]]).astype(np.uint8); out=Image.fromarray(out,'RGBA')
    import printpass; out=printpass.printed(out, levels=8, dot=0.32, offset=(0,0), grain=0.06)
    # brown-darkest ink contour around the jar, like the drawn scene
    al=out.split()[3].point(lambda v:255 if v>90 else 0)
    ring=ImageChops.subtract(al.filter(ImageFilter.MaxFilter(outline*2+1)),al)
    ink=Image.new('RGBA',out.size,(27,17,8,0)); ink.putalpha(ring.filter(ImageFilter.GaussianBlur(0.7)))
    base=Image.new('RGBA',out.size,(0,0,0,0)); base.alpha_composite(ink,(-2,-1)); base.alpha_composite(out); return base
def paw_mask(scene, box, hue=None, smin=None, vmin=None, zones=None):
    from scipy import ndimage
    from PIL import ImageDraw
    z=Image.new('L',scene.size,0); d=ImageDraw.Draw(z)
    for poly in zones: d.polygon(poly,fill=255)
    a=np.asarray(scene.convert('RGB')); h,s,v=hsv(a)
    jarlike=((s<0.32)&(v>0.68)) | ((h>=40)&(h<=80)&(s>0.4)&(v>0.45))
    jarlike=ndimage.binary_opening(jarlike,iterations=1)
    m=(np.asarray(z)>0)&~jarlike
    m=ndimage.binary_opening(m,iterations=1)
    return Image.fromarray((m*255).astype(np.uint8))
def run(key, jarfile, jbox, tint, pawzone, outname, hue=(14,38), zones=None):
    sc=Image.open(S+f'up/{key}-2x.png').convert('RGBA')
    jx0,jy0,jx1,jy1=jbox; jw=jx1-jx0; jh=jy1-jy0
    jar=Image.open(jarfile).convert('RGBA')
    sc_w=max(jw, round(jh*jar.width/jar.height))       # cover the painted jar
    J=prep_jar(jar, sc_w+8, tint)
    cx=(jx0+jx1)/2; px=round(cx-J.width/2); py=jy1+4-J.height
    pm=paw_mask(sc, pawzone, hue, zones=zones)
    out=sc.copy(); out.alpha_composite(J,(px,py))
    paw=sc.copy(); paw.putalpha(pm.filter(ImageFilter.GaussianBlur(0.8)))
    out.alpha_composite(paw)
    out.save(S+f'comp/{outname}.png'); 
    m=60; c=out.crop((px-m,py-m,px+J.width+m,py+J.height+m)); c.save(S+f'comp/{outname}-zoom.png')
    print(outname,(px,py,J.size))
if __name__=='__main__':
    J=S+'jar/hold/'
    run('jord-d', J+'nan-glass-jordbaer-250g.webp', (2080,1178,2305,1442), (255,236,215), (2040,1330,2360,1470), 'jord-d', zones=[[(2050,1418),(2075,1412),(2100,1418),(2112,1440),(2120,1490),(2050,1490)]])
    run('matc-d', J+'nan-glass-matcha-250g.webp', (2383,1248,2617,1527), (255,226,190), (2350,1380,2660,1545), 'matc-d', zones=[[(2370,1430),(2383,1423),(2403,1413),(2420,1411),(2431,1417),(2429,1430),(2450,1432),(2470,1429),(2488,1433),(2497,1456),(2510,1454),(2519,1460),(2518,1477),(2510,1491),(2503,1503),(2510,1520),(2514,1540),(2370,1540)]])
    run('pist-d', J+'nan-glass-pistasjel-250g.webp', (1655,860,2030,1185), (255,190,130), (1630,1060,2060,1200), 'pist-d', zones=[[(1630,1085),(1660,1078),(1676,1095),(1696,1117),(1709,1135),(1709,1205),(1630,1205)],[(1865,1160),(1880,1157),(1895,1150),(1912,1152),(1930,1160),(1960,1170),(1990,1172),(2000,1160),(2005,1140),(2015,1127),(2030,1129),(2041,1145),(2046,1205),(1860,1205)]])
    run('pist-m', J+'nan-glass-pistasjel-250g.webp', (230,1735,547,2005), (255,190,130), None, 'pist-m', zones=[[(205,1930),(232,1925),(250,1940),(265,1960),(278,1985),(282,2005),(282,2035),(205,2035)],[(400,1990),(412,1980),(440,1978),(470,1985),(500,1985),(525,1975),(535,1965),(550,1968),(562,1990),(562,2045),(400,2045)]])
    run('jord-m', J+'nan-glass-jordbaer-250g.webp', (397,2025,622,2300), (255,236,215), None, 'jord-m', zones=[[(386,2266),(410,2260),(425,2280),(432,2312),(386,2312)]])
    run('matc-m', J+'nan-glass-matcha-250g.webp', (745,1955,967,2235), (255,226,190), None, 'matc-m', zones=[[(690,2135),(745,2128),(760,2122),(778,2122),(790,2128),(808,2138),(830,2142),(850,2143),(862,2150),(873,2163),(880,2180),(870,2200),(840,2215),(820,2245),(690,2245)]])
