import sys,numpy as np;sys.path.insert(0,'/home/user/nottanrop/tools/hero-glass')
from trykkglass import trykk;from PIL import Image
from concurrent.futures import ProcessPoolExecutor as P
f=Image.open('nan-glass-matcha-230g-marked.webp');MA=[(102,130,41),(127,162,51),(165,190,112),(200,214,160)]
def g(r):trykk(f,700,18,11,MA,etikett=(.277,.881),gleam=(.066,.088),rent=r).save('j_rent.png' if r else 'j_trykk.png')
if __name__=='__main__':
    with P(2) as p:list(p.map(g,[0,1]))
