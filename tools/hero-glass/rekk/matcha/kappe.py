"""The Matcha cape in the matcha ramp, as its own layer. Coordinates: 2x of the crop (1450,980,2210,1480) of the 2880 plate."""
import cv2,numpy as np
from PIL import Image
K=[(66,600),(74,540),(95,470),(125,420),(180,350),(250,310),(320,286),(420,264),(520,240),(580,200),(640,150),(700,115),(780,82),(860,66),(930,70),(1000,82),(1080,108),(1160,132),(1240,136),(1310,134),(1396,104),(1400,470),(1380,470),(1340,510),(1290,560),(1272,620),(1280,700),(1305,760),(1350,790),(1410,800),(1500,806),(1500,900),(1440,900),(1370,885),(1280,890),(1180,915),(1110,950),(1060,935),(1010,937),(950,910),(880,860),(800,846),(720,860),(660,875),(634,907),(580,875),(545,840),(515,790),(490,720),(460,660),(410,610),(350,570),(270,560),(190,568),(120,610),(85,680),(68,680)]
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
R=dict(darkest=h('26310f'),dark=h('668229'),base=h('7fa233'),light=h('a5be70'),lighter=h('e4ebd4'),lightest=h('f1f5e9'));X,Y=1450,980;W,H=760,500;ink=h('1b1108')
ramp=lambda L,q:np.dstack([np.interp(L,[p[0] for p in q],[p[1][c] for p in q]) for c in range(3)])
def kappe(D):
    a=D[Y:Y+H,X:X+W].astype(np.float32);big=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(big,[np.int32(K)],255)
    m=cv2.GaussianBlur(cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA),(0,0),.8).astype(np.float32)/255
    L=a@np.array([.3,.59,.11],np.float32);b=cv2.medianBlur(a.astype(np.uint8),9).astype(np.float32);r,g,bl=b[...,0],b[...,1],b[...,2];rel=g/np.maximum(r,1)
    s=lambda v,lo,hi:np.clip((v-lo)/(hi-lo),0,1);kr=s(bl,95,135)*s(rel,.72,.82);o=s(rel,.42,.52)*(1-kr)*s(r,110,150);ro=1-kr-o
    kr,o,ro=[cv2.GaussianBlur(z,(0,0),1.2)[...,None] for z in(kr,o,ro)]
    u=ro*ramp(L,[(20,ink),(45,R['darkest']),(75,R['dark']*.8),(100,R['dark']),(135,R['base']),(185,R['lighter'])])+o*ramp(L,[(20,ink),(50,R['darkest']),(100,R['base']),(145,R['light']),(180,R['lighter']),(220,R['lightest'])])+kr*ramp(L,[(20,ink),(80,R['dark']),(150,R['lighter']),(200,R['lightest']),(240,R['lightest'])])
    # trim to the ink from outside, never into the fur
    ute=(m<.5).astype(np.uint8);lys=(L>75).astype(np.uint8)
    for _ in range(7):ute|=cv2.dilate(ute,cv2.getStructuringElement(2,(3,3)))&lys
    m=np.minimum(m,1-cv2.GaussianBlur(ute.astype(np.float32),(0,0),.7))
    return u.clip(0,255),m
if __name__=='__main__':
    D=np.asarray(Image.open('d-for.png'));u,m=kappe(D);a=D[Y:Y+H,X:X+W];o=a*(1-m[...,None])+u*m[...,None]
    Image.fromarray(o.astype(np.uint8)).resize((1520,1000),1).save('ks.png')
