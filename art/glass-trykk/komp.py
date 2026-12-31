import numpy as np,sys,os,glob
from PIL import Image,ImageFilter
S=3; rep=Image.open('rep.png').convert('RGB'); W,H=768*S,1024*S
if os.path.exists('stor.0') and os.path.exists('stor.1') and os.path.exists('stor.2'):
    a=sum(np.frombuffer(open(f'stor.{i}','rb').read(),'uint8').astype('uint16') for i in range(3)).astype('uint8').reshape(H,W,3); base=a.astype(float); print('model')
else: base=np.asarray(rep.resize((W,H),3)).astype(float); print('placeholder')
th=np.radians(float(sys.argv[1]) if len(sys.argv)>1 else 24)
Y,X=np.mgrid[0:H,0:W].astype(np.float32); X=(X+.5)/S; Y=(Y+.5)/S
rng=np.random.default_rng(7)
def noise(sig,amp):
    n=Image.fromarray((rng.normal(128,60,(H,W)).clip(0,255)).astype('uint8')).filter(ImageFilter.GaussianBlur(sig)); n=np.asarray(n).astype(float)-128; return n/n.std()*amp
P=5.57
def dots(t,warp=1): # t = ink cover 0..1, on the same screen as the drawing
    c=(np.cos(2*np.pi*X/P)+np.cos(2*np.pi*Y/P))/2+noise(1.6,.07)
    return np.clip((c-(1-2*np.sqrt(np.clip(t,0,1))*.72))*4.5,0,1)*(t>.015)
def over(im,col,a): a=a[...,None]; return im*(1-a)+col*a
aa=lambda d:np.clip(d*S+.5,0,1)   # d in 1x px, positive = inside
ink=np.array([62,33,18.])
im=base.copy()
# ---- ribbon ------------------------------------------------------------
cx,R=368.2,263.6
u=(X-cx)/R; k=np.sqrt(np.clip(1-u*u,0,1)); ed=227.5-1.2*u
T=ed+67*k; B=T+50
inx=aa(R-np.abs(X-cx))
lidmask=aa(T-Y)*0
# shadow between lid and ribbon
L=np.interp(X[0],[97,110,120,145,177,220,300,370,480,530,580,615,630,640],[214,231,241,255,264,271,281,285,277,266,251,234,221,210])[None,:]
gap=aa(Y-L)*aa(T+1-Y)*aa(R+1.2-np.abs(X-cx)); im=over(im,ink*.9,gap*.97)
s=(Y-T)/50
phi=np.arcsin(np.clip(u,-1,1))
rb=np.ones((H,W,3))*np.array([255,120,40.])
rib=.5+.5*np.cos(phi*330); rb*= (1-.055*rib*np.cos(phi))[...,None]         # woven ribs
rb*=(1-.05*(np.abs(s-.5)*2)**4)[...,None]
rb+=noise(1.2,5)[...,None]*np.array([1,1.1,1.])
# satin light, in line with the glints on the glass, printed as fine dots
g=lambda c,w:np.exp(-((phi-c)/w)**2)
glans=.95*g(-.94,.075)+.8*g(-.70,.06)+.32*g(-.50,.10)
fin=(np.cos(2*np.pi*X/3.1)+np.cos(2*np.pi*Y/3.1))/2+noise(1.3,.12)
rb=over(rb,np.array([255,206,150.]),np.clip((fin+glans*2.0-1.05)*3,0,1)*.85)
t=np.clip((X-410)/215,0,1)**1.25*.62+np.clip((128-X)/24,0,1)*.42+.05*np.clip((s-.8)/.2,0,1)
rb=over(rb,np.array([112,48,18.]),dots(t)*.88)
# selvedge
for q in (.085,.915): rb=over(rb,np.array([214,84,16.]),np.exp(-((s-q)*50/.55)**2)*.75)
rb=over(rb,np.array([255,176,110.]),np.exp(-((s-.045)*50/.7)**2)*.6*(1-t))
band=aa(Y-T)*aa(B-Y)*inx
# soft printed shadow the ribbon throws on the glass
sh=np.clip(1-(Y-B)/9,0,1)*aa(Y-B)*aa(R-3-np.abs(X-cx)); im=over(im,ink,dots(sh*.75+.0)*.85)
im=im*(1-band[...,None])+rb*band[...,None]
wob=noise(7,.22)
for e,w in ((T,1.15),(B,1.5)): im=over(im,ink,aa(w+wob-np.abs(Y-e))*aa(R+1-np.abs(X-cx)))
side=aa(1.5+wob-np.abs(np.abs(X-cx)-R))*aa(Y-(T-2))*aa(B+1-Y); im=over(im,ink,side)
# ---- bow (mašľa) ------------------------------------------------------------
m_=lambda n,bl=0:np.asarray((lambda i:i.filter(ImageFilter.GaussianBlur(bl)) if bl else i)(Image.open(f'masla-{n}.png').convert('L'))).astype(float)/255
mk=m_('maske'); sk=np.roll(np.roll(m_('maske',5),14,0),11,1)*(1-mk)*aa(R-2-np.abs(X-cx))*aa(Y-T-2)
im=over(im,ink,dots(np.clip(sk,0,1)*.8)*.92); im=over(im,ink,np.clip((sk-.38)*2.2,0,1)*.8)
mb=np.ones((H,W,3))*np.array([255,120,40.])+noise(1.2,5)[...,None]; tm=m_('tone',2)
mb=over(mb,np.array([196,74,16.]),np.clip((tm-.62)*3,0,1)*.75); mb=over(mb,np.array([112,48,18.]),dots(np.clip(tm-.13,0,1)*.66)*.88)
mb=over(mb,np.array([255,206,150.]),np.clip((fin+m_('lys',3)*2.1-1.0)*3,0,1)*.85)
im=im*(1-mk[...,None])+mb*mk[...,None]; im=over(im,ink,np.clip(m_('strek',.8)*1.25+wob*0,0,1))
# ---- lid label ------------------------------------------------------------
E=Image.open('lokk-mandel.png').convert('RGB'); E=np.asarray(E.filter(ImageFilter.GaussianBlur(1.0))).astype(float)
ex,ey,a,b=369.,117.,187.,58.
px=(X-ex)/a; py=(Y-ey)/b; py=py*(1+.035*py)
lx=px*np.cos(th)+py*np.sin(th); ly=-px*np.sin(th)+py*np.cos(th)
r=np.hypot(lx,ly); sx=599+lx*599; sy=1798+ly*599
def samp(sx,sy):
    x0=np.clip(sx,0,1198.);y0=np.clip(sy,0,2398.);xi=x0.astype(int);yi=y0.astype(int);fx=(x0-xi)[...,None];fy=(y0-yi)[...,None]
    return (E[yi,xi]*(1-fx)+E[yi,xi+1]*fx)*(1-fy)+(E[yi+1,xi]*(1-fx)+E[yi+1,xi+1]*fx)*fy
ut=np.asarray(Image.open('utklipp.png').getchannel('A').filter(ImageFilter.MinFilter(3)).resize((W,H),3)).astype(float)/255
lidt=np.clip(ut*3-1,0,1)
strip=np.clip((.182-np.abs(lx))*a*S*.6+.5,0,1)*(ly<-.9)*lidt*(Y<150)
disc=np.clip((1-r)*b*S*1.3+.5,0,1); lab=np.maximum(disc,strip)
old=aa((1-np.hypot((X-369.5)/194,(Y-114)/63))*62); lid=np.array([58,40,28.])+noise(1.0,9)[...,None]; im=im*(1-old[...,None])+lid*old[...,None]
C=samp(sx,sy); C=np.where(((ly<-.985)&(np.abs(lx)<.19))[...,None],np.array([255,122,42.]),C)
C=C*np.array([252,234,208.])/255*.985+noise(1.2,4)[...,None]
tl=np.clip((X-400)/190,0,1)**1.4*.30; C=over(C,np.array([92,52,28.]),dots(tl)*.8)
C=over(C,np.array([255,250,238.]),np.exp(-((px*.9+py*.5+.55)/.16)**2)*.28)
# strip bends over the lid's back edge: darker toward the rim
ls=np.clip((-ly-1)/.35,0,1)*strip*(1-disc); C=over(C,np.array([150,58,16.]),dots(ls*.45)*.85)
def edge(m,rad): 
    i=Image.fromarray((m*255).astype('uint8')); return np.asarray(i.filter(ImageFilter.MaxFilter(rad))).astype(float)/255
old=aa(1)*0
im=im
o=np.clip(edge(lab,7)-lab,0,1)*lidt; sh=np.roll(np.roll(edge(lab,5),7,0),5,1)*(1-lab)*lidt
im=over(im,ink*.55,np.clip(sh*.8,0,1)); im=im*(1-lab[...,None])+C*lab[...,None]
inn=np.clip(lab-(np.asarray(Image.fromarray((lab*255).astype('uint8')).filter(ImageFilter.MinFilter(5))).astype(float)/255),0,1); im=over(im,ink,inn*.8)
im=np.clip(im,0,255).astype('uint8'); I=Image.fromarray(im); I.save('ferdig.png')
I.crop((200,60,2050,1300)).resize((1480,992),1).save('topp.png'); I.resize((900,1200),1).save('liten.png')
