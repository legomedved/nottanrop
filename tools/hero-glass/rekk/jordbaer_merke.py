"""Jordbær wears the locked crest bent round his chest, clean rim, no fur over it (Lego, 31 Dec 2026: «Build B»).
python3 jordbaer_merke.py <plates> <scenes> <out>: plates = {d,m}.png and {d,m}-uten.png (with and without the flat crest), scenes = rom-{d,m}.png from ut.py."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
import merke as mk,merke_pels as mp
pl,sc,ut=sys.argv[1:4];os.makedirs(ut,exist_ok=True);A=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
r=(540/1.0089/1.8)/540
for c,mid,q in(('d',mk.MID,1.),('m',(145-6.45/1.8/1.0089+(mk.MID[0]-1773)*r,900-3.28/1.8/1.0078+(mk.MID[1]-846)*r),r)):
    P,G,R=A(f'{pl}/{c}-uten.png'),A(f'{pl}/{c}.png'),A(f'{sc}/rom-{c}.png');l=mp.paa(P,mid,q,bue=6*q,runding=.16,ton=(1.,.97,.92),glisne=0)
    arm=np.abs(R-G).max(-1)>1;gml=(np.abs(G-P).max(-1)>0)&~arm                          # the flat crest goes; the arm drawn later stays as it is
    ny=np.where(gml[...,None],P,R);ny=ny*(1-l[...,3:])+l[...,:3];print(c,'crest px',gml.sum(),'left as arm',((np.abs(G-P).max(-1)>0)&arm).sum(),'arm under the new crest',((l[...,3]>.02)&arm).sum())
    Image.fromarray(ny.clip(0,255).round().astype(np.uint8)).save(f'{ut}/rom-{c}.png')
