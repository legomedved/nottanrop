"""The distance sheet: his shadow's key poses at three sizes.  python3 ark.py OUTDIR(from skyggen.py) sheet.png"""
import sys
from PIL import Image,ImageOps
o,dst=sys.argv[1:3];S=Image.new('RGB',(2400,1620),'#fbf7f3');ink=Image.new('RGB',(1080,1920),'#1b1108')
P=[]
for i in(15,27,36,37,39,43):
    m=ImageOps.invert(Image.open(f'{o}/sil-{i:03d}.png').convert('L'));b=m.point(lambda v:255*(v>20)).getbbox();P.append(m.crop(b))
def row(y,h,cw,x0):
    for n,m in enumerate(P):
        k=min(h/m.height,cw*.9/m.width);q=m.resize((max(1,int(m.width*k)),max(1,int(m.height*k))),1);S.paste(ink.crop((0,0,*q.size)),(int(x0+n*cw+(cw-q.width)/2),y+h-q.height),q)
for n in (0,1):                                                  # large: two rows of three
    for j,m in enumerate(P[n*3:n*3+3]):
        k=min(540/m.height,700/m.width);q=m.resize((int(m.width*k),int(m.height*k)),1);S.paste(ink.crop((0,0,*q.size)),(60+j*770+(740-q.width)//2,50+n*600+540-q.height),q)
row(1300,120,240,60);row(1500,42,90,60);row(1530,18,40,900)
S.save(dst)
