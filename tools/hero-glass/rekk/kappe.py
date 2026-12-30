import cv2,numpy as np,sys
from PIL import Image
KAPPE=[(268,410),(300,383),(370,338),(480,278),(560,256),(640,256),(690,258),(740,212),(820,142),(900,97),(970,77),(1050,82),(1120,107),(1180,142),(1212,165),(1250,163),(1300,188),(1370,237),(1402,268),(1462,308),(1512,358),(1547,430),(1563,520),(1561,612),(1530,562),(1480,522),(1400,492),(1320,482),(1252,502),(1204,542),(1154,612),(1104,648),(1066,634),(1000,592),(900,574),(800,582),(720,596),(660,628),(600,672),(566,672),(558,520),(520,440),(470,405),(420,402),(340,427),(300,432),(275,428)]
KRAGE=[(100,430),(112,402),(140,388),(168,352),(182,360),(176,395),(160,428),(128,440)]
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
R={'darkest':h('441821'),'darker':h('5a202c'),'dark':h('b54058'),'base':h('e2506e'),'light':h('eb849a'),'lighter':h('f9dae1'),'lightest':h('fcecef')}
def ramp(L,pkt):
    xs=[p[0] for p in pkt];return np.dstack([np.interp(L,xs,[p[1][c] for p in pkt]) for c in range(3)])
def kappe(rom):
    x,y,w,hh=2080,960,800,340;a=rom[y:y+hh,x:x+w].astype(np.float32)
    big=np.zeros((hh*2,w*2),np.uint8)
    for p in(KAPPE,KRAGE):cv2.fillPoly(big,[np.int32(p)],255)
    m=cv2.GaussianBlur(cv2.resize(big,(w,hh),interpolation=cv2.INTER_AREA),(0,0),.8).astype(np.float32)/255
    L=a@np.array([.3,.59,.11],np.float32)
    b=cv2.medianBlur(a.astype(np.uint8),9).astype(np.float32);r,g,bl=b[...,0],b[...,1],b[...,2];rel=g/np.maximum(r,1)
    s=lambda v,lo,hi:np.clip((v-lo)/(hi-lo),0,1)
    krem=s(bl,95,135)*s(rel,.72,.82);ora=s(rel,.42,.52)*(1-krem)*s(r,110,150);rod=1-krem-ora
    krem,ora,rod=[cv2.GaussianBlur(z,(0,0),1.2)[...,None] for z in(krem,ora,rod)]
    ink=h('1b1108')
    u=rod*ramp(L,[(20,ink),(45,R['darkest']),(75,R['dark']),(100,R['base']),(135,R['light']),(185,R['lighter'])])\
     +ora*ramp(L,[(20,ink),(50,R['darkest']),(100,R['base']),(145,R['light']),(180,R['lighter']),(220,R['lightest'])])\
     +krem*ramp(L,[(20,ink),(80,R['dark']),(150,R['lighter']),(200,R['lightest']),(240,R['lightest'])])
    return (x,y),np.dstack([u.clip(0,255),m*255]).astype(np.uint8)
if __name__=='__main__':
    rom=np.asarray(Image.open('ut/desktop-rom.png').convert('RGB'));(x,y),k=kappe(rom)
    c=Image.fromarray(rom[y:y+340,x:x+800]).convert('RGBA');c.alpha_composite(Image.fromarray(k,'RGBA'));c.convert('RGB').resize((1600,680),1).save('kappe_p.png')
