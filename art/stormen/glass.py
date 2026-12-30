"""Cleans the jar on the source plate: one emblem, one lid edge, no cut-paper leftovers.   clean(plate RGBA float) -> plate"""
import numpy as np,cv2
def clean(P):
    P=P.copy();h,w=P.shape[:2]
    a=lambda q:[(860+x/4.839,1500+y/4.839) for x,y in q];b=lambda q:[(720+x/3.125,1250+(y-680)/2.929) for x,y in q]
    def fill(q): m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(q)*8)],255,cv2.LINE_AA,3);return m/255.
    def put(c,m): P[...,:3]=P[...,:3]*(1-m[...,None])+c*m[...,None]
    # the stripe under the ribbon: a second emblem stuck up here
    put(np.float32([222,92,26]),fill(a([(366,238),(560,236),(800,214),(1000,188),(1225,150),(1228,172),(1118,192),(1000,229),(800,269),(600,302),(366,336)])))
    put(np.float32([247,245,242]),fill(a([(76,352),(108,380),(108,428),(80,428)])))
    for x,y in((871,1645),(862,1661)): put(np.float32([240,238,235]),fill([(x-5,y-5),(x+5,y-5),(x+5,y+5),(x-5,y+5)]))      # stray specks
    # white scissor edges by the drip
    m=(fill(a([(1190,60),(1412,40),(1440,240),(1200,240)]))>.5)&(P[...,:3].min(2)>105);m=cv2.dilate(m.astype(np.uint8),np.ones((5,5)))
    s=np.s_[1480:1580,1080:1170];P[...,:3][s]=cv2.inpaint(np.clip(P[...,:3][s],0,255).astype(np.uint8),m[s],4,cv2.INPAINT_TELEA)
    # one lid, one lower edge
    low=b([(176,1284),(300,1304),(480,1308),(700,1286),(900,1246),(1040,1214),(1200,1156),(1290,1110),(1328,1062)])
    up=np.roll(P[...,:3],30,0);put(up,fill(b([(1322,1040),(1262,1084),(620,1214),(176,1214)])+low))
    L=np.zeros((h,w),np.uint8);cv2.polylines(L,[np.int32(np.float32(low)*8)],False,255,6,cv2.LINE_AA,3);put(np.float32([58,24,10]),L/255.)
    return P

def strap(P):
    """the cape's band ended in a round red tab that read as an earring: now one band, from his neck to the emblem"""
    h,w=P.shape[:2];P=P.copy();q=lambda pts:np.int32([(8*(1380+x/4),8*(1080+y/4)) for x,y in pts]);S=lambda m,s:cv2.GaussianBlur(m,(0,0),s).astype(np.float32)/255
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[q([(495,0),(392,110),(330,290),(262,520),(236,640),(228,720),(240,815),(380,812),(418,740),(448,560),(478,300),(505,60)])],255,cv2.LINE_AA,3)
    r=S(m,.7)*np.clip((P[...,0]-P[...,1]*1.9-40)/50,0,1)*np.clip((P[...,0]-140)/40,0,1);P[...,:3]=P[...,:3]*(1-r[...,None])+np.float32([250,112,10])*r[...,None]
    m[:]=0;cv2.fillPoly(m,[q([(266,570),(425,560),(404,700),(398,850),(236,850),(238,690)])],255,cv2.LINE_AA,3);r=S(m,.9);P[...,:3]=P[...,:3]*(1-r[...,None])+np.float32([250,112,10])*r[...,None]
    m[:]=0
    for pts,k in(([(300,440),(268,560),(248,690),(238,860)],4),([(362,440),(338,560),(322,690),(318,850)],2),([(462,430),(432,560),(412,700),(400,860)],4)): cv2.polylines(m,[q(pts)],False,255,k,cv2.LINE_AA,3)
    r=S(m,.6);P[...,:3]=P[...,:3]*(1-r[...,None])+np.float32([92,40,18])*r[...,None];return P
def label(P,S):
    """empties the label and sets the real lettering (kilder/etikett.webp) so it can be read in a film.   -> plate, dark ink, red ink
    Left out on purpose: tagline and web address, which are only specks at this size."""
    P=P.copy();h,w=P.shape[:2];ss=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
    def area(q): m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(q)*8)],255,cv2.LINE_AA,3);return cv2.GaussianBlur(m,(0,0),2)/255.
    G=P[...,:3]@np.float32([.35,.5,.15])/255;sat=(P[...,0]-P[...,2])/255
    wipe=area([(908,1682),(1096,1652),(1140,1700),(1148,1766),(1112,1780),(1112,1888),(950,1906),(922,1850),(916,1784),(916,1752),(872,1756),(872,1722)])
    keep=area([(975,1842),(1062,1828),(1066,1872),(978,1886)])                 # 230 g
    old=wipe*np.maximum(ss(.66,.52,G),ss(.10,.22,sat))
    ov=np.clip(cv2.dilate((old*(1-keep)).astype(np.float32),np.ones((7,7)))*1.4,0,1)*(wipe>.4);y,x=np.mgrid[:h,:w];pap=np.float32([242,239,234])*(1-.16*ss(1060,1140,x))[...,None]
    P[...,:3]=P[...,:3]*(1-ov[...,None])+pap*ov[...,None]
    m=area([(1147,1760),(1180,1758),(1188,1790),(1191,1846),(1154,1848)])       # the seal is cut by the jar's edge and unreadable: left out
    v=np.interp((1192+(y-1760)*.11)-x,[0,12,45],[118,165,206]);P[...,:3]=P[...,:3]*(1-m[...,None])+v[...,None]*m[...,None]
    g=S@np.float32([.35,.5,.15])/255;st=(S[...,0]-S[...,2])/255
    def lay(M,box,c,wide,rot=-10.5):                                            # box in the lettering picture -> centre and width on the plate
        x0,y0,x1,y1=box;f=wide/(x1-x0);m=np.zeros_like(M);m[y0:y1,x0:x1]=M[y0:y1,x0:x1];a=np.deg2rad(rot);A=f*np.float32([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);o=np.float32(c)-A@np.float32([(x0+x1)/2,(y0+y1)/2])
        return cv2.warpAffine(m.astype(np.float32),np.c_[A,o],(w,h),flags=cv2.INTER_CUBIC)
    ink=ss(.50,.34,g);ink[:430,190:232]=0      # not the tip of the emblem above it
    z=np.zeros(ink.shape,np.uint8);cv2.line(z,(1192,3646),(1322,3476),255,2,cv2.LINE_AA,3);ink=np.maximum(ink,z/255.)      # the stroke of the ø a little heavier, so it survives the size
    D=np.maximum(lay(ink,(110,419,322,460),(1000,1698),224),keep*ss(.60,.40,G))
    O=lay(ss(.30,.52,st)*ss(.80,.66,g),(45,460,390,530),(1028,1755),204)
    return P,np.clip(D,0,1)*255,np.clip(O,0,1)*255
