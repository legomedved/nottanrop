"""Fjorden, the place: under water in the Oslofjord at dusk, moon jellyfish, and Helt Nøtta held by the water.
Run:  python3 fjord.py OUT.png [drawing]"""
import sys,os,numpy as np,cv2
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import figur as G
from figur import *
SEA=[hx(c) for c in('#f6c08a','#8fcfc4','#4fa3a4','#2b7484','#1c4f6e','#143558','#0d2140')];HEAD=196
import functools
noise=functools.lru_cache(40)(G.noise)
def water(n=0,N=144,wave=None):
    """from the light on the surface down into the deep"""
    ph=2*np.pi*n/N;surf=HEAD-70+16*np.sin(X/150+ph)+9*np.sin(X/61-2*ph+1)+5*np.sin(X/27+3*ph)+(0 if wave is None else wave);d=(Y-surf)/(H-HEAD+70);wob=noise(H,W,(70,260),5,3)*.012;d=d+wob+.05*((X-620)/540)**2
    im=np.zeros((H,W,3),np.float32)+SEA[1];st=[(-.01,.10),(.10,.26),(.24,.46),(.42,.68),(.62,.90)]
    for (a,b),c in zip(st,SEA[2:]): im=lay(im,c,soft(SCR<ss(a,b,d)*1.06-.03))
    # light falling in from the sun, low in the west
    sh=np.zeros((H,W),np.float32)
    for x0,w,a,k in((150,60,.20,.8),(330,34,.16,.6),(500,92,.13,1.),(730,40,.17,.7),(880,70,.22,.8)): xc=x0+(Y-HEAD)*a+14*np.sin(ph+x0);wd=w*(1+(Y-HEAD)/900);sh=np.maximum(sh,k*np.exp(-((X-xc)/wd)**8)*np.exp(-np.maximum(Y-HEAD,0)/(230+330*k)))
    im=lay(im,hx('#bfe6da'),soft(SCR<np.clip(sh*.62-.06,0,.55)))
    # the underside of the surface: a bright broken skin, the dusk above it
    sky=soft(Y<surf,.8);c=np.zeros_like(im)+hx('#ff9a5c');c=lay(c,SEA[0],soft(SCR<np.clip((Y-10)/120,0,1)));im=lay(im,c,sky)
    f=(Y-surf)/88;rip=np.sin(X/(34+46*np.clip(f,0,1.4))+3.2*np.sin(Y/19+ph)+ph)+.8*np.sin(X/57-Y/11-ph);m=(f>0)&(f<1.25)&(rip>(-.35+1.9*np.clip(f,0,2)));im=lay(im,hx('#ffd9ae'),soft(m,.8));im=lay(im,hx('#f7efe2'),soft((np.abs(Y-surf-3)<4.5),.9));im=lay(im,SEA[4],soft(np.abs(Y-surf+3)<2.2,.7))
    return im
def moonjelly(im,x,y,w,puls=0.,rot=0.,dim=1.,sharp=.5,seed=0):
    """glassmanet: a clear bell with its four rings, short fringe and four soft arms"""
    R_=w*2.4;x0,x1,y0,y1=[int(v) for v in(max(0,x-R_),min(W,x+R_),max(0,y-R_),min(H,y+R_*1.1))]
    if x1<=x0 or y1<=y0: return im
    c,s=np.cos(rot),np.sin(rot);O=lambda P:np.stack([x+P[:,0]*c-P[:,1]*s,y+P[:,0]*s+P[:,1]*c],1);k=1-.16*puls;h=w*(.62+.12*puls);t=np.linspace(np.pi,2*np.pi,90);D=np.stack([w*k*np.sign(np.cos(t))*np.abs(np.cos(t))**.85,h*np.sin(t)],1);b=np.linspace(0,np.pi,120)
    E=np.stack([w*k*np.cos(b),w*.17*np.sin(b)*(1+.25*puls)+w*.028*np.abs(np.sin(b*8))],1);body=O(np.r_[D,E]);r=np.random.default_rng(seed)
    CL,LN=hx('#d9f1ea'),hx('#eafaf4');lt=np.clip(((Y-y)*c-(X-x)*s)/-h,0,1);side=np.clip(((X-x)*c+(Y-y)*s)/w,-1,1);m=fill(body);ph=seed*1.7
    arms=[]
    for i,a in enumerate((-.42,-.14,.16,.44)):
        L=w*(1.15+.8*((i*7+seed*2)%3)/2);q=np.linspace(0,1,36);P=np.stack([w*a*k+q*w*.13*np.sin(4.2*q+i*.8+ph)*2-w*.10*q**2,w*.10+L*q],1);arms.append((O(P),w*(.115*(1-q)**.7*(1+.30*np.sin(q*24+i))+.004)))
    am=brush(arms,.6);im=lay(im,CL,am*soft(SCF<.62)*.75*dim);im=lay(im,LN,np.clip(am-cv2.erode(am,np.ones((3,3))),0,1)*.75*dim)
    fr=[]
    for a in np.linspace(.12,np.pi-.12,int(18+w/5)): p0=np.float32([w*k*np.cos(a),w*.17*np.sin(a)]);q=np.linspace(0,1,12);L=w*(.20+.10*r.random());fr.append((O(np.stack([p0[0]+w*.05*np.sin(q*2+a*5+ph),p0[1]+L*q],1)),np.full(12,max(1.,w*.013))))
    im=lay(im,LN,brush(fr)*.7*dim);im=lay(im,CL,m*soft(SCF<np.clip(.30+.55*lt+.18*side**2,0,.9))*.85*dim)
    rings=[]
    for a,sz in((-.47,.8),(-.16,1.05),(.18,1.05),(.50,.8)): q=np.linspace(.75,2*np.pi-.75,40);rings.append((O(np.stack([w*k*(a+.135*sz*np.sin(q)),-h*(.50-.16*abs(a))+w*.15*sz*np.cos(q)],1)),np.full(40,max(1.6,w*.042))))
    im=lay(im,hx('#f3a98a'),brush(rings)*.92*dim);im=lay(im,LN,brush([(O(np.r_[D,E[:1]]),np.full(91,max(1.6,w*.03))),(O(E),np.full(120,max(1.3,w*.022)))],sharp)*.95*dim)
    hl=np.linspace(np.pi*1.12,np.pi*1.42,30);return lay(im,hx('#fffaf0'),brush([(O(np.stack([w*k*.84*np.cos(hl),h*.80*np.sin(hl)],1)),w*.05*np.sin(np.linspace(0,np.pi,30)))])*.9*dim)
def bottom(im,ph=0.):
    """far down: a sleeping slope and blades of sugar kelp, darker than the water"""
    r=np.random.default_rng(4);wob=noise(H,W,60,3,3);far=1770-150*ss(300,1080,X)-22*np.sin(X/90)+wob*9;g=soft(Y>far,1.);im=lay(im,hx('#10294b'),g);im=lay(im,hx('#1c4f6e'),g*soft(SCF<np.clip(.46-(Y-far)/150+noise(H,W,(16,50),6,2)*.08,0,.6)));near=1836-66*ss(420,0,X)-20*ss(800,1080,X)+wob*7
    bl=[]
    for x,y,L,a in((40,1770,250,.06),(120,1790,215,.24),(200,1830,210,.34),(-30,1720,250,.12),(1040,1850,430,-.12),(960,1880,290,-.26),(1085,1800,520,-.04)):
        t=np.linspace(0,1,70);bl.append((np.stack([x+L*t*np.sin(a+.5*t+.10*t*np.sin(2*ph+x*.01))+12*np.sin(t*6+x-3*ph),y-L*t],1),(6+34*np.sin(np.pi*np.clip(t*1.02,0,1))**.7)*(1+.10*np.sin(t*46+x))))
    b=brush(bl,.7);im=lay(im,hx('#0b1c38'),b);im=lay(im,hx('#2b7484'),b*soft(SCF<np.clip((1800-Y)/700,0,.42)));im=lay(im,hx('#4f9aa0'),np.clip(b-np.roll(b,(2,3),(0,1)),0,1)*.6);im=lay(im,hx('#071429'),brush([(p,np.full(len(p),2.4)) for p,_ in bl])*.8)
    g=soft(Y>near,1.);im=lay(im,hx('#0b1c38'),g);im=lay(im,hx('#1c4f6e'),g*soft(SCF<np.clip(.62-(Y-near)/70+noise(H,W,(12,40),8,2)*.08,0,.7)))
    for x,y,a,b_ in((330,1846,64,30),(420,1860,38,20),(700,1858,86,34),(792,1866,42,22),(560,1880,46,20)):      # rounded stones, light on their upper side
        q=np.hypot((X-x)/a,(Y-y)/b_)*(1+.07*np.sin(2*np.arctan2(Y-y,X-x)+x)+.05*np.sin(5*np.arctan2(Y-y,X-x)+x*2)+.015*noise(H,W,9,x,2));m=soft(q<1,.8);im=lay(im,hx('#071429'),soft(q<1.07,.8));im=lay(im,hx('#12305a'),m);im=lay(im,hx('#2f7489'),m*soft(SCF<np.clip((y-Y)/b_*.75+.05,0,.7)))
    return im
def specks(im,seed,num,lo,hi,dim,ph=0.):
    r=np.random.default_rng(seed);m=np.zeros((H,W),np.uint8)
    for i in range(num): cv2.circle(m,(int((r.uniform(0,W)+9*np.sin(ph+i))*8),int((r.uniform(HEAD+60,H)+7*np.cos(ph+i*2))*8)),int(r.uniform(lo,hi)*8),int(255*r.uniform(.3,1)),-1,cv2.LINE_AA,3)
    return lay(im,hx('#cdeee6'),m/255.*dim)
def under_water(l,k=.22,ph=0.,face=(420,730)):
    """the same light on him as on the water: cool from below, the evening on his upper side"""
    m=np.clip(l[...,3],0,1);c=l[...,:3]/np.maximum(m,1e-3)[...,None];z=blur(m,6)*.4+blur(m,18)*.6;gy=np.gradient(z,axis=0);up=np.clip(gy*46,0,1);dn=np.clip(-gy*40,0,1);lum=c.mean(2)/255
    c=c*(1-.10*k)+SEA[3]*.10*k;c=lay(c,c*np.float32([.62,.66,.80]),soft(SCF<dn*.8)*.8);c=lay(c,hx('#ffdcae'),soft(SCF<up*.42)*np.clip(lum*2-.5,0,1)*.8);deep=ss(840,1640,Y);c=lay(c,c*np.float32([.50,.64,.92]),soft(SCF<deep*.58-.03))
    n_=noise(H,W,(46,92),21,2)*np.cos(ph)+noise(H,W,(46,92),22,2)*np.sin(ph);net=np.clip((.13-np.abs(n_))/.05,0,1)*ss(1250,700,Y)*np.clip(lum*1.9-.55,0,1);keep=1-np.exp(-(((X-face[0])/120)**2+((Y-face[1])/95)**2)**2)      # the net of light that small waves throw, not over his face
    c=lay(c,hx('#ffe6b8'),soft(net,.8)*keep*.42);return np.dstack([c*m[...,None],m]).astype(np.float32)
def finish(im,n=0):
    sl=im.copy();sl[1:,2:,1:]=im[:-1,:-2,1:];im=im*.35+sl*.65;rng=np.random.default_rng(4+n%8);im=im*(1+.05*rng.normal(0,1,(H,W)).astype(np.float32))[...,None];return im+5*np.clip(blur(rng.normal(0,1,(H,W)),1.1)*3-1.2,0,1)[...,None]
def put(im,l): return im*(1-np.clip(l[...,3:],0,1))+l[...,:3]
def hero(im,at=(520,790),sc=.78,n=0):
    F=G.loose(G.closed(G.figure()));b=under_water(G.place(F,at,sc));k=sc/.86;B=under_water(G.draw_bell(G.Bell((at[0]+22*k,at[1]-62*k),w=470*k,h=358*k,drop=138*k),edges=[((-30*k,52*k),(-190*k,40*k),(-330*k,96*k),30*k),((50*k,14*k),(190*k,-46*k),(350*k,44*k),52*k)]),.5)
    m=np.clip(b[...,3],0,1);sh=(np.roll(blur(m,9),(12,8),(0,1))*np.clip(B[...,3],0,1)*.55)[...,None];l=B.copy();l[...,:3]=l[...,:3]*(1-sh)+hx('#2a0f0c')*sh*B[...,3:];return put(put(im,l),b),np.maximum(m,np.clip(B[...,3],0,1))
def still():
    im=water();im=moonjelly(im,112,392,46,.3,-.12,.6,seed=2);im=moonjelly(im,952,392,40,.8,.2,.5,seed=5);im=bottom(im);im=specks(im,3,150,1,2.6,.5)
    im=moonjelly(im,188,1190,98,.10,.20,.95,seed=1);im=moonjelly(im,900,1530,62,1.3,-.34,.75,seed=3)
    im,m=hero(im);im=im*m[...,None]+specks(im,9,26,1.6,3.6,.8)*(1-m[...,None]);return finish(im)
if __name__=='__main__': Image.fromarray(np.clip(still(),0,255).astype(np.uint8)).save(sys.argv[1])
