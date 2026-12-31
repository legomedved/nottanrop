"""Helt Nøtta afloat: his approved drawing (kilder/strekker.png) without its cape, and a new cape that opens like the bell of a jellyfish.
Coordinates called v are the drawing at 1120 x 1500."""
import sys,os,numpy as np,cv2
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE+'/../roten')
import roten as R
from roten import W,H,X,Y,hx,ss,lay,blur,soft,spl,noise,SCR,SCF,INK,ORA,ORL,CREAM
LINE=hx('#5b3216');RED=hx('#d2422a');REDD=hx('#8f241c');REDL=hx('#f0705a');LIN=hx('#ff8a2e');LIND=hx('#c9561a');LINL=hx('#ffc07a');TRIM=hx('#6e401c')
def poly(P,h,w,s=.7,k=1.6):
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(P)*k*8)],255,cv2.LINE_AA,3);return blur(m/255.,s)
ROLL=[(538,352),(566,360),(588,374),(600,392),(604,410)]
CAPE_R=[(536,325),(1080,325),(1080,640),(1000,600),(900,680),(745,655),(702,673),(696,655),(688,641),(668,614),(655,597),(640,574),(630,556),(622,536),(612,516),(622,508),(634,513),(646,532),(660,545),(675,559),(684,574),(691,597),(699,617),(709,624),(716,616),(722,609),(731,625),(740,634),(752,632),(764,622),(766,604),(764,594),(757,579),(745,567),(724,556),(714,530),(704,506),(694,484),(682,461),(668,443),(652,431),(636,423),(606,411)]+ROLL[::-1]
CAPE_L=[(391,580),(400,571),(404,590),(409,612),(417,632),(430,652),(437,664),(441,690),(449,716),(457,748),(460,757),(454,770),(395,850),(330,860),(330,690),(372,606),(386,594)]
def figure():
    s=np.asarray(Image.open(HERE+'/kilder/strekker.png').convert('RGB')).astype(np.float32);h,w=s.shape[:2];bg=np.median(s[:80,:80].reshape(-1,3),0)
    d=np.sqrt(((s-bg)**2).sum(2));grey=(s.max(2)-s.min(2))<22;near=((d<30)&grey).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(near,connectivity=4);big=np.zeros(n,bool);big[1:]=st[1:,4]>260;out=big[l]
    out|=(near>0)&(cv2.dilate(out.astype(np.uint8),np.ones((31,31)))>0)
    band=cv2.dilate(out.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))>0;soft_=np.clip((d-14)/(.72*np.sqrt(((LINE-bg)**2).sum())),0,1);a=np.where(out,0,np.where(band,soft_,1.)).astype(np.float32)
    c=np.where(band[...,None],np.minimum(cv2.erode(s,np.ones((5,5))),LINE*1.25),s)      # the rim is ink, never the grey paper behind him
    cut=np.clip(poly(CAPE_R,h,w)+poly(CAPE_L,h,w),0,1);a=a*(1-cut);ln=np.zeros((h,w),np.uint8);cv2.polylines(ln,[np.int32(np.float32(ROLL)*12.8)],False,255,8,cv2.LINE_AA,3);ln=(ln/255.)[...,None];c=c*(1-ln)+LINE*ln
    return np.dstack([c*a[...,None],a]).astype(np.float32)
def chin(F):
    """a clean chin: a corner of the old arm was left under it"""
    h,w=F.shape[:2];o=F.copy();c=np.r_[hx('#fce0b4'),1];m=poly([(319,483),(330,483),(345,484),(352,487),(345,491),(332,493),(322,491)],h,w,.8)[...,None];o=o*(1-m)+c*m
    q=spl([(310,484),(316,490),(326,493.5),(338,493.5),(350,490),(362,484.5)],20);o=o*(1-poly(np.r_[q,[(361,492),(352,502),(330,503),(306,496)]],h,w,.7))[...,None]
    li=np.zeros((h,w),np.uint8);cv2.polylines(li,[np.int32(q*12.8)],False,255,7,cv2.LINE_AA,3);li=(li/255.)[...,None];return o*(1-li)+np.r_[hx('#5a3018'),1]*li
def closed(F,lid=1.,near=True):
    """his eyes shut: the fur comes down over the eye, a soft lash line, the frown goes"""
    h,w=F.shape[:2];o=F.copy();yy,xx=np.mgrid[:h,:w].astype(np.float32);xx/=1.6;yy/=1.6
    p=[(337,381),(344,352),(382,334),(414,337),(423,356),(408,392),(372,404),(343,400)];m=poly(p,h,w,3.2)      # plain fur over the eye, with its own dots and a few hairs
    src=np.zeros_like(F);src[...]=np.r_[hx('#f08030'),1];u_,v_=(xx+yy)/4.4,(xx-yy)/4.4;dt=.5-.25*(np.cos(2*np.pi*u_)+np.cos(2*np.pi*v_));up=soft(dt<.42*np.exp(-(((xx-378)/34)**2+((yy-356)/15)**2)),.6)[...,None];src[...,:3]=src[...,:3]*(1-up)+hx('#f8b26e')*up
    o=o*(1-m[...,None])+src*m[...,None]
    m=poly([(291,370),(296,374),(303,384),(299,398),(293,396),(291,384)],h,w,1.6)*F[...,3];o=o*(1-m[...,None])+src*m[...,None]
    li=np.zeros((h,w),np.uint8)
    cv2.polylines(li,[np.int32(spl([(285,384),(291,390),(298,389)],8)*12.8)],False,255,4,cv2.LINE_AA,3);cv2.polylines(li,[np.int32(spl([(287,370),(288,384),(290,400)],8)*12.8)],False,255,5,cv2.LINE_AA,3)
    if not near: li=(li/255.*F[...,3])[...,None];o[...,:3]=o[...,:3]*(1-li)+LINE*li;return o
    q=spl([(350,371),(364,383),(382,386),(398,379),(408,364)],20);n=len(q)
    for i in range(n-1): cv2.line(li,tuple(np.int32(q[i]*12.8)),tuple(np.int32(q[i+1]*12.8)),255,int(round(2+7*np.sin(np.pi*(i+.5)/n)**.7)),cv2.LINE_AA,3)
    for a,b in(((399,379),(409,384)),((404,372),(416,375)),((356,378),(349,384))): cv2.line(li,tuple(np.int32(np.array(a)*12.8)),tuple(np.int32(np.array(b)*12.8)),255,3,cv2.LINE_AA,3)
    q=spl([(356,354),(374,346),(396,346)],16)
    for i in range(len(q)-1): cv2.line(li,tuple(np.int32(q[i]*12.8)),tuple(np.int32(q[i+1]*12.8)),150,3,cv2.LINE_AA,3)
    li=(li/255.*F[...,3])[...,None];o[...,:3]=o[...,:3]*(1-li)+LINE*li;return F*(1-lid)+o*lid
def awake(F,up=1.):
    """awake and calm: the eye from his approved flying picture (art/roten/kilder/flyr-mot-venstre.png), on a brow without a frown. up: how far the lid is open"""
    o=closed(F,near=False);h,w=o.shape[:2];s=np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../roten/kilder/flyr-mot-venstre.png')).convert('RGB')).astype(np.float32)
    P=[(357,238),(361,222),(374,211),(394,206),(414,209),(428,217),(432,228),(424,240),(412,250),(394,255),(376,252),(362,246)];m=poly([(x/1.6,y/1.6) for x,y in P],*s.shape[:2],1.6)
    a=np.deg2rad(-9);k=1.32;c,q=np.cos(a)*k,np.sin(a)*k;y0=246;M=lambda x,y:(c*(x-393)-q*up*(y-y0)+377*1.6,q*(x-393)+c*up*(y-y0)+386*1.6)
    A=cv2.getAffineTransform(np.float32([(393,y0),(430,y0),(393,210)]),np.float32([M(393,y0),M(430,y0),M(393,210)]));l=cv2.warpAffine(np.dstack([s*m[...,None],m]),A,(w,h),flags=cv2.INTER_CUBIC);l=np.clip(l,0,255);l[...,3]=np.clip(l[...,3],0,1);return over(l,o)

# ---------- the bell ----------
class Bell:
    """The cape as a jellyfish bell seen a little from below, in its own measure: x -1..1 across, y down, 0 at his neck.
    w,h: half width and height in picture px; puls 0..1 how far the rim is drawn in; lob: lobes of the rim; sway: the rim trails to one side"""
    def __init__(s,at,w=430,h=330,drop=130,rot=-7,puls=0.,phase=0.,lob=9,sway=0.): s.__dict__.update(at=at,w=w,h=h,drop=drop,rot=np.deg2rad(rot),puls=puls,phase=phase,lob=lob,sway=sway)
    def out(s,x,y): x=x+s.sway*(y/s.w);c,q=np.cos(s.rot),np.sin(s.rot);return np.stack([s.at[0]+x*c-y*q,s.at[1]+x*q+y*c],-1)
    def dome(s,n=160):
        a=np.linspace(np.pi,2*np.pi,n);k=1-.13*s.puls;x=np.cos(a);y=np.sin(a);r=s.w*np.sign(x)*np.abs(x)**.86;yy=-s.h*np.abs(y)**.92*(1+.05*s.puls)
        t=np.linspace(0,1,40);e=s.w*(1-.05*np.sin(t*np.pi)*1.0-(1-k)*t**1.5+.03*t**4)      # from the widest place the cloth turns in a little, and the rim flares
        L=np.stack([-e[::-1],s.drop*t[::-1]],1);R_=np.stack([e,s.drop*t],1);return np.r_[L,np.stack([r,yy],1),R_]
    def rim(s,side,n=400):
        """side -1: the near rim, arching up over his head; +1: the far rim, behind him. Lobes hang from it"""
        a=np.linspace(0,np.pi,n);kx=s.w*(1-.13*s.puls+.03);x=-kx*np.cos(a);m=s.lob;env=ss(0,.42,np.sin(a)) if side>0 else ss(.25,.85,np.sin(a))
        y=s.drop+(np.sin(a)*s.h*.27 if side>0 else -np.sin(a)**.82*(s.h*.74+s.drop));P=np.stack([x,y],1);g=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];g/=g[-1];u=g*m+(.34*np.sin(2*np.pi*g+s.phase+.5)+.24*np.sin(6*np.pi*g+1))*np.sin(np.pi*g)
        d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None];lobe=np.abs(np.sin(np.pi*u))**.55-.5;q=lobe*env*(25 if side>0 else 17)*(1+.45*np.sin(3*a+s.phase+.6));x=x-d[:,1]*q;y=y+d[:,0]*q
        return np.stack([x,y],1),u
def fill(P,s=.6):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(np.round(P*16))],255,cv2.LINE_AA,4);return blur(m/255.,s)
def brush(paths,s=.45):
    """ink strokes: [(points, width along)]"""
    m=np.zeros((H,W),np.uint8)
    for P,wd in paths:
        d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None]+1e-6;nn=np.stack([-d[:,1],d[:,0]],1)*np.asarray(wd)[:,None]/2;cv2.fillPoly(m,[np.int32(np.round(np.r_[P+nn,(P-nn)[::-1]]*16))],255,cv2.LINE_AA,4)
    return blur(m/255.,s)
def curve(a,b,c,n=40): t=np.linspace(0,1,n)[:,None];return (1-t)**2*np.float32(a)+2*t*(1-t)*np.float32(b)+t*t*np.float32(c)
def draw_bell(B,glow=0.,nape=(0,-20),edges=()):
    """-> premultiplied RGBA. glow: how much of his own lamp falls on the lining"""
    dm=B.dome();nr,nu=B.rim(-1);fr,fu=B.rim(1);O=B.out;dx,dy=X-B.at[0],Y-B.at[1];c_,q_=np.cos(B.rot),np.sin(B.rot);lx,ly=dx*c_+dy*q_,-dx*q_+dy*c_;lx=lx-B.sway*ly/B.w
    Sdome=np.r_[dm,nr[::-1]];Slin=np.r_[nr,fr[::-1]];mo=fill(O(*Sdome.T));ml=fill(O(*Slin.T));T=20.
    tri=(np.r_[nr,fr[::-1]])
    # ---- the lining: dark behind him, the evening light coming through the cloth towards the rim, darker in every fold
    vx,vy=lx-nape[0],ly-nape[1];ang=np.arctan2(vy*1.25,vx);rr=np.hypot(vx/B.w,vy/(B.h*.92));fold=np.cos(ang*11+.7*np.sin(2*ang+B.phase)+B.phase*.6)
    li=np.clip(.06+.86*ss(.25,1.02,rr)+.24*fold*ss(.04,.45,rr)-.25*ss(0,B.h*.6,vy),0,1);c=np.zeros((H,W,3),np.float32)+hx('#7a2c14');c=lay(c,hx('#b84a18'),soft(SCR<np.clip(li*2.3-.05,0,1)));c=lay(c,hx('#f07a24'),soft(SCR<np.clip(li*2.0-.72,0,.96)));c=lay(c,hx('#ffb469'),soft(SCR<np.clip(li*1.9-1.28,0,.75)))
    if glow>0: g=glow*np.exp(-(rr/.55)**2);c=lay(c,hx('#e23c2e'),soft(SCR<np.clip(g*.9,0,.8)))
    st=[]
    for P,u,sd in((fr,fu,1),(nr,nu,-1)):
        for k in range(1,B.lob):
            i=int(np.argmin(np.abs(u-k)));e=P[i];s0=np.float32(nape)+(e-np.float32(nape))*(.13+.13*((k*7)%3));mid=(s0+e)/2+np.float32([0,-10*sd])*(1+.4*np.sin(k*2.1));q=curve(s0,mid,e);t=np.linspace(0,1,len(q));st.append((O(*q.T),.6+5.2*t**1.5))
            if k%2: s1=s0+(e-s0)*.35+np.float32([14,6]);e1=e+(s0-e)*.18+np.float32([20*np.sign(e[0]+1e-3),0]);q=curve(s1,(s1+e1)/2+np.float32([0,-6*sd]),e1);st.append((O(*q.T),.5+2.6*np.sin(np.pi*t)))
    for k in range(26):      # the gathers, drawn together at his neck
        an=np.pi*(-1.06+1.12*k/25)+.05*np.sin(k*5.);v0=np.float32([np.cos(an),np.sin(an)*.8]);L=B.w*(.20+.16*((k*11)%5)/4);q=curve(np.float32(nape)+v0*34,np.float32(nape)+v0*L*.5+np.float32([0,-5]),np.float32(nape)+v0*L,24);t=np.linspace(0,1,24);st.append((O(*q.T),.4+2.7*np.sin(np.pi*np.clip(t+.12,0,1))))
    c=lay(c,LINE*.8,brush(st))
    for p0,p1,p2,w0 in edges:
        q=curve(p0,p1,p2,60);t=np.linspace(0,1,60);wd=w0*(1-t)**1.15*(1+.08*np.sin(t*9))+.4;n_=np.gradient(q,axis=0);n_/=np.hypot(*n_.T)[:,None];n_=np.stack([n_[:,1],-n_[:,0]],1)*np.sign(p2[0]-p0[0]);P=np.r_[q+n_*wd[:,None],q[::-1]];mk=fill(O(*P.T));tt=ss(0,1,rr);c=lay(c,INK,np.clip(np.roll(blur(mk,8),(12,0),(0,1))-mk,0,1)*.55*ml)
        e=np.zeros_like(c)+RED;e=lay(e,REDD,soft(SCF<np.clip(.75-tt*1.1,0,.8)));e=lay(e,REDL,soft(SCF<np.clip(tt*.9-.35,0,.5)));e=lay(e,LINE*.8,brush([(O(*(q+n_*(wd*.55)[:,None])[4:44].T),2.6*np.sin(np.pi*np.linspace(0,1,40)))]))
        c=c*(1-mk[...,None])+e*mk[...,None];e_=np.float32(p2);dr=e_-np.float32(p1);dr/=np.hypot(*dr);far_=curve(p2,e_+dr*60,(e_+(np.float32([np.sign(p2[0])*B.w*.99,p2[1]+B.h*.17])-e_)),30);c=lay(c,LINE*.8,brush([(O(*(q+n_*wd[:,None]).T),4.4*(1-t)**.3+.8),(O(*q.T),4.8-1.6*t),(O(*far_.T),3.2+2.2*np.linspace(0,1,30))]))
    # its hem, brown, all the way round the opening
    def band(P,u,w0,inn):
        d=np.gradient(P,axis=0);k_=np.hanning(23);k_/=k_.sum();d=np.stack([np.convolve(np.pad(d[:,i],11,mode='edge'),k_,'valid') for i in(0,1)],1);d/=np.hypot(*d.T)[:,None]+1e-6;s_=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];q_=np.minimum(s_,s_[-1]-s_);return P+np.stack([d[:,1],-d[:,0]],1)*(w0*np.sqrt(np.clip(q_/46,0,1)))[:,None]      # it narrows into the corners, as sewn
    f2=band(fr,fu,19,1);hem=fill(O(*np.r_[fr,f2[::-1]].T));c=lay(c,TRIM,hem);c=lay(c,hx('#95602f'),brush([(O(*((fr*.45+f2*.55)).T),1.6+2.6*np.abs(np.sin(np.pi*fu)))]));c=lay(c,LINE*.8,brush([(O(*f2.T),np.full(len(f2),3.2))]))
    # ---- the red outside of the dome
    r=np.zeros_like(c)+RED;top=-ly/B.h;sh=np.clip(lx/B.w,-1.2,1.2);mer=np.arcsin(np.clip(lx/(B.w*np.sqrt(np.clip(1-np.clip(top,0,.985)**2,.03,1))),-1,1));fo=np.cos(mer*B.lob*.98+B.phase*.6+np.pi*(B.lob%2))
    lt=np.clip(.52+.42*ss(.2,1.,top)-.42*np.abs(sh)**1.6-.22*sh+.16*fo,0,1);r=lay(r,REDD,soft(SCR<np.clip(.92-lt*1.7,0,.9)));r=lay(r,REDL,soft(SCR<np.clip((lt-.62)*1.9,0,.72)));r=lay(r,hx('#ffb08a'),soft(SCR<np.clip((lt-.90)*2.4,0,.4)))
    st=[]
    for k in range(1,B.lob):
        i=int(np.argmin(np.abs(nu-k)));e=nr[i];x1=e[0]/B.w;tp=np.float32([x1*B.w*.42,-B.h*1.0*np.sqrt(max(0,1-(x1*.42)**2))]);s0=e+(tp-e)*(.80+.12*((k*5)%3)/2);q=curve(s0,(s0+e)/2+np.float32([x1*34,-8]),e);t=np.linspace(0,1,len(q));st.append((O(*q.T),.6+5*t**1.3))
    r=lay(r,LINE*.8,brush(st));n2=band(nr,nu,17,-1);hem=fill(O(*np.r_[nr,n2[::-1]].T));r=lay(r,TRIM,hem);r=lay(r,hx('#95602f'),brush([(O(*((nr*.5+n2*.5)).T),1.4+2.4*np.abs(np.sin(np.pi*nu)))]));r=lay(r,LINE*.8,brush([(O(*n2.T),np.full(len(n2),3.))]))
    # the near rim throws its shadow on the lining
    shd=np.clip(blur(np.roll(mo,(16,0),(0,1)),9)*ml,0,1);c=lay(c,hx('#3a140c'),shd*.55*soft(SCR<.8));c=c*(1-mo[...,None])+r*mo[...,None]
    c=lay(c,LINE*.8,brush([(O(*nr.T),np.full(len(nr),5.)),(O(*fr.T),np.full(len(fr),6.5)),(O(*dm.T),np.full(len(dm),7.5))]))
    m=np.clip(np.maximum(np.maximum(mo,ml),brush([(O(*fr.T),np.full(len(fr),6.5)),(O(*dm.T),np.full(len(dm),7.5))])),0,1);return np.dstack([c*m[...,None],m]).astype(np.float32)
def swing(l,S,ang,ramp,axis):
    """everything beyond the joint S turns ang degrees, the joint itself bends softly"""
    h,w=l.shape[:2];S=np.float32(S)*1.6;ax=np.float32(axis)/np.hypot(*axis);an=np.deg2rad(ang);yy,xx=np.mgrid[:h:4,:w:4].astype(np.float32);ox,oy=xx-S[0],yy-S[1];px,py=ox,oy
    for _ in range(12):
        r=ss(-ramp*.8,ramp*.8,px*ax[0]+py*ax[1]);c,s_=np.cos(an*r),np.sin(an*r);px,py=px*.4+(c*ox+s_*oy)*.6,py*.4+(-s_*ox+c*oy)*.6
    big=lambda z:cv2.warpAffine(np.float32(z),np.float32([[.25,0,0],[0,.25,0]]),(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    return cv2.remap(l,big(px+S[0]),big(py+S[1]),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
def loose(F,left=-84,right=-46,wl=-22,wr=22):
    """both forearms let go: they float out from the elbow, the wrists hang"""
    h,w=F.shape[:2];o=F.copy();L=poly([(150,420),(232,420),(244,480),(262,500),(300,519),(324,527),(350,508),(362,506),(376,530),(393,560),(390,602),(352,640),(250,640),(150,600)],h,w,.8);R_=poly([(634,455),(700,430),(800,520),(800,660),(716,660),(692,622),(668,590),(652,552),(638,532),(630,508)],h,w,3.5)
    for m,S,a,ax,W0,aw,wx in((L,(330,575),left,(-1,-.6),(228,528),wl,(-.35,-1)),(R_,(676,500),right,(.8,.6),(712,566),wr,(.45,1))):
        l=F*m[...,None]
        if S[0]<400: op=cv2.dilate(cv2.morphologyEx(l[...,3],cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))),np.ones((3,3)));l=np.where((np.mgrid[:h,:w][1]<262*1.6)[...,None],l*np.minimum(1,op)[...,None],l)      # no loose ends of whisker
        l=swing(l,W0,aw,34,wx);o=o*(1-(m if S[0]<400 else blur(cv2.erode(m,np.ones((15,15))),1.))[...,None]);l=swing(l,S,a,34 if S[0]<400 else 36,ax);o=over(l,o)
    top=spl([(371,508),(346,522),(316,546),(290,574),(272,592)],24);o=o*(1-poly(np.r_[top,[(250,592),(250,490),(300,494.5),(330,497.5),(364,500)]],h,w,.7)[...,None])      # the shoulder line of the lowered arm, in ink, with fur
    ln=np.zeros((h,w),np.uint8);cv2.polylines(ln,[np.int32(top[:-10]*12.8)],False,255,6,cv2.LINE_AA,3);r=np.random.default_rng(2)
    for i in range(6,len(top)-14,6): p=top[i]+(0,1);q=p+np.float32([-9-4*r.random(),1.5+3*r.random()]);cv2.fillPoly(ln,[np.int32(np.float32([p+(2,-1.6),q,p+(-1,2.6)])*12.8)],255,cv2.LINE_AA,3)
    for x,y,dx,dy in((634,474,15,5),(645,484,16,7),(631,490,13,6),(652,470,15,7),(641,503,14,3),(657,492,14,8),(648,512,13,2),(628,503,11,3),(662,481,13,8)): cv2.fillPoly(ln,[np.int32(np.float32([(x,y-1.2),(x+dx,y+dy),(x+1,y+1.2)])*12.8)],255,cv2.LINE_AA,3)      # hairs over the elbow
    m=ln/255.;o=o*(1-m[...,None])+np.r_[LINE,1].astype(np.float32)*m[...,None]
    return np.clip(o,0,255)
def over(a,b): return a+b*(1-np.clip(a[...,3:],0,1))
TAIL=[(742,650),(1100,650),(1100,1100),(900,1480),(630,1480),(638,1240),(700,1130),(728,1010),(742,930),(738,840),(746,760)]
LEGL=[(505,935),(560,940),(622,965),(622,1040),(600,1150),(490,1150),(490,1060)];LEGR=[(640,930),(735,930),(728,985),(716,1040),(704,1090),(696,1128),(686,1152),(660,1162),(596,1165),(604,1060),(634,1000)]
def alive(F,tail=0.,ll=0.,lr=0.):
    """tail and shins move in the water, in degrees"""
    F=np.pad(F,((0,480),(0,640),(0,0)));h,w=F.shape[:2];yy,xx=np.mgrid[:h,:w].astype(np.float32);base=F;L=[]      # room for the tail to swing
    for P,S,a,ramp,ax,near in((TAIL,(770,790),tail,620,(.35,1),120),(LEGL,(588,965),ll,46,(-.25,1),44),(LEGR,(690,965),lr,46,(-.25,1),44)):      # all three are cut from the drawing first, then moved
        m=poly(P,h,w,2.);L.append(swing(F*m[...,None],S,a,ramp,ax) if abs(a)>.05 else F*m[...,None]);k=np.exp(-(((xx-S[0]*1.6)**2+(yy-S[1]*1.6)**2)/(near*1.6)**2)**2);base=base*(1-(m*(1-k)+blur(cv2.erode(m,np.ones((11,11))),1.)*k))[...,None]
    def one(z): c,lab,st,_=cv2.connectedComponentsWithStats((z[...,3]>.45).astype(np.uint8));return z*blur(cv2.dilate((lab==1+int(np.argmax(st[1:,4]))).astype(np.float32),np.ones((7,7))),.6)[...,None]
    base=one(base);L[1:]=[one(z) for z in L[1:]]                 # no loose tufts left behind
    o=over(L[2],over(L[1],over(base,L[0])))
    return np.clip(o,0,255)
def place(F,at,sc,rot=0.,piv=(480,470)):
    """the drawing into the picture: point piv (v) lands on at"""
    M=cv2.getRotationMatrix2D((piv[0]*1.6,piv[1]*1.6),-rot,sc/1.6);M[:,2]+=np.array(at)-np.array(piv)*1.6;return np.clip(cv2.warpAffine(cv2.GaussianBlur(F,(0,0),max(.01,.36*1.6/sc-.25)),M,(W,H),flags=cv2.INTER_AREA if sc<.8 else cv2.INTER_CUBIC),0,255)
def over(a,b): return a+b*(1-a[...,3:])
if __name__=='__main__':
    F=closed(figure());bg=np.zeros((H,W,3),np.float32)+hx('#3c8e97');at=(500,730);b=place(F,at,.80);B=draw_bell(Bell((at[0]+20,at[1]-60)));l=over(b,B);Image.fromarray(np.clip(l[...,:3]+bg*(1-l[...,3:]),0,255).astype(np.uint8)).save(sys.argv[1])
