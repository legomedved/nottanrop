import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, printpass
from PIL import Image, ImageFilter, ImageChops
S=os.environ.get('HERO_ARBEID','arbeid')+'/'
def layer(jarfile, tint, w, k=0.22, seed=3):
    jar=Image.open(jarfile).convert('RGBA'); jar=jar.resize((w,round(jar.height*w/jar.width)),Image.LANCZOS)
    a=np.asarray(jar,np.float32); rgb=a[...,:3]; t=np.array(tint,np.float32)/255
    rgb=rgb*(1-k)+rgb*t*k*1.15
    out=Image.fromarray(np.dstack([rgb.clip(0,255),a[...,3]]).astype(np.uint8),'RGBA')
    out=printpass.printed(out, levels=8, dot=0.32, offset=(0,0), grain=0.06, seed=seed)
    al=out.split()[3].point(lambda v:255 if v>150 else 0)          # the jar, not its soft shadow
    o=max(2,round(w/150))
    ring=ImageChops.subtract(al.filter(ImageFilter.MaxFilter(o*2+1)),al)
    ink=Image.new('RGBA',out.size,(27,17,8,0)); ink.putalpha(ring.filter(ImageFilter.GaussianBlur(0.7)))
    pad=4; base=Image.new('RGBA',(out.width+pad*2,out.height+pad*2),(0,0,0,0))
    base.alpha_composite(out,(pad,pad)); base.alpha_composite(ink,(pad-2,pad-1)); return base
def newbox(box, fmt, img):
    x,y,w,h=box; asp=img.width/img.height
    nw=(1.3*w*h*asp/fmt)**0.5; nh=nw*fmt/asp; cx=x+w/2; bot=y+h
    return [round(cx-nw/2,2), round(bot-nh,2), round(nw,2), round(nh,2)]
if __name__=='__main__':
    J=S+'jar/'
    jobs=[('mand','nan-glass-mandelykke-250g.webp',(255,214,165),{'d':((67.65,52.5,11.7,28.5),1344/752),'m':((44.75,72.4,20.5,13.6),752/1546)}),
          ('sunn','nan-glass-sunntella-250g.webp',(255,196,165),{'d':((74.1,48.7,9.9,15.6),1600/1049),'m':((47,63.5,23,16.6),752/1546)}),
          ('cash','nan-glass-cashewdrom-250g.webp',(255,212,178),{'d':((62.1,63.7,8.63,17.01),1920/1475),'m':((36,78.5,26,19.16),752/1546)})]
    for key,f,tint,crops in jobs:
        L=layer(J+f,tint,560); L.save(S+f'comp/{key}-glass-2x.png')
        for c,(box,fmt) in crops.items():
            nb=newbox(box,fmt,L); print(key,c,'old',list(box),'new',nb)
            sc=Image.open(S+f'up/{key}-{c}-2x.png').convert('RGBA'); W,H=sc.size
            bg=Image.new('RGBA',sc.size,(60,150,150,255)); bg.alpha_composite(sc)
            jw=round(nb[2]/100*W); jh=round(nb[3]/100*H); g=L.resize((jw,jh),Image.LANCZOS)
            bg.alpha_composite(g,(round(nb[0]/100*W),round(nb[1]/100*H)))
            m=0.6; x0=int((nb[0]-nb[2]*m*2)/100*W); y0=int((nb[1]-nb[3]*m)/100*H)
            bg.crop((max(0,x0),max(0,y0),min(W,int((nb[0]+nb[2]*(1+m*2))/100*W)),min(H,int((nb[1]+nb[3]*(1+m))/100*H)))).convert('RGB').save(S+f'comp/{key}-{c}-zoom.jpg',quality=90)
