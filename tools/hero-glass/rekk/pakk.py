from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
import os
D='../skisse2/'
def g(a):
    s,u,k=a;im=Image.open(s);im.save(D+u,**k);return u,os.path.getsize(D+u)//1024,im.size
J=[]
for c in'dm': J+=[(f'ut2/rom-{c}.png',f'rom-{c}.avif',dict(quality=52,speed=6)),(f'ut2/ark-{c}.png',f'ark-{c}.avif',dict(quality=48,speed=6)),(f'ut2/rent-{c}.png',f'rent-{c}.avif',dict(quality=60,speed=6)),(f'plate/kappe-{c}.png',f'kappe-{c}.avif',dict(quality=55,speed=6))]
Image.open('ut2/ark-d.png').crop((0,0,10,10))
im=Image.open('../etikett/jordbaer.png');im.thumbnail((1600,700));im.save(D+'etikett.webp',quality=86);print('etikett',im.size)
im=Image.open('../etikett/cash.png');im.thumbnail((1600,700));im.save(D+'etikett-ekte.webp',quality=86)
print(*T(4).map(g,J),sep='\n')
