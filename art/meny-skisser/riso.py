import numpy as np, math, os, sys
from PIL import Image, ImageDraw, ImageFilter
rng=np.random.default_rng(3)
HER=os.path.dirname(os.path.abspath(__file__))
INK={'aqua':(0xBE,0xE6,0xDB),'matcha':(0x66,0x82,0x29),'red':(0xE2,0x3C,0x2E),'brown':(0x24,0x17,0x0B)}
ANG={'aqua':15,'matcha':75,'red':45,'brown':45}; OFF={'aqua':(0,0),'matcha':(-1.2,1.0),'red':(1.6,1.1),'brown':(.5,-.6)}
PAPER=(0xFB,0xF7,0xF3)
class Sheet:
    def __init__(s,x0,y0,w,h,K,pitch):
        s.x0,s.y0,s.K,s.W,s.H,s.pitch=x0,y0,K,int(w*K),int(h*K),pitch
        s.P={k:np.zeros((s.H,s.W),np.float32) for k in INK}; s.paper=np.zeros((s.H,s.W),np.float32)
        yy,xx=np.mgrid[0:s.H,0:s.W].astype(np.float32); s.X=xx/K+x0; s.Y=yy/K+y0
    def pt(s,p): return [((x-s.x0)*s.K,(y-s.y0)*s.K) for x,y in p]
    def mask(s,draw):
        im=Image.new('L',(s.W,s.H),0); draw(ImageDraw.Draw(im)); return np.asarray(im,np.float32)/255
    def poly(s,p): return s.mask(lambda d:d.polygon(s.pt(p),fill=255))
    def ell(s,cx,cy,rx,ry): return s.mask(lambda d:d.ellipse(s.pt([(cx-rx,cy-ry),(cx+rx,cy+ry)])[0]+s.pt([(cx+rx,cy+ry)])[0],fill=255))
    def line(s,p,w,taper=True):
        def f(d):
            q=s.pt(p); n=len(q)
            for i in range(n-1):
                t=i/max(1,n-2); ww=w*s.K*((.45+.55*math.sin(math.pi*min(1,max(0,t*.9+.05)))) if taper else 1)*rng.uniform(.8,1.15)
                d.line([q[i],q[i+1]],fill=255,width=max(1,int(ww))); r=ww/2; d.ellipse([q[i+1][0]-r,q[i+1][1]-r,q[i+1][0]+r,q[i+1][1]+r],fill=255)
        return s.mask(f)
    def put(s,m,inks={},paper=True,keep=()):
        for k in s.P:
            if k not in keep: s.P[k]*=1-m
        for k,v in inks.items(): s.P[k]=np.maximum(s.P[k],m*v)
        if paper: s.paper=np.maximum(s.paper,m)
    def over(s,m,ink,v): s.P[ink]=np.maximum(s.P[ink],m*v)   # overprint, no knock-out
    def render(s,path=None,korn=True):   # korn=False: no grain or dropouts (the menu adds grain in the browser)
        K=s.K; out=np.ones((s.H,s.W,3),np.float32)*np.array(PAPER,np.float32)/255
        yy,xx=np.mgrid[0:s.H,0:s.W].astype(np.float32); cov=np.zeros((s.H,s.W),np.float32)
        for k,c in s.P.items():
            dx,dy=OFF[k]; c=np.roll(c,(int(round(dy*K)),int(round(dx*K))),(0,1))
            a=math.radians(ANG[k]); p=s.pitch*K; u=(xx*math.cos(a)+yy*math.sin(a))/p; v=(-xx*math.sin(a)+yy*math.cos(a))/p
            scr=(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))/4+.5
            ink=np.clip((c-scr*.96-.02)*(p*.45)+.5,0,1); ink=np.where(c>.97,1,ink)
            if korn:
                g=rng.random((s.H//3+2,s.W//3+2)).astype(np.float32); g=np.asarray(Image.fromarray((g*255).astype(np.uint8)).resize((s.W,s.H),Image.BICUBIC),np.float32)/255
                f=rng.random((s.H,s.W)).astype(np.float32)
                ink=ink*(.86+.14*g)*np.where(f<.035,.45,1)
            ink=ink*(.97 if k!='brown' else 1)
            col=np.array(INK[k],np.float32)/255; out*=1-ink[...,None]*(1-col); cov=np.maximum(cov,ink)
        al=np.maximum(s.paper,cov); al=np.asarray(Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)),np.float32)/255
        im=Image.fromarray(np.dstack([np.clip(out,0,1)*255,al*255]).astype(np.uint8),'RGBA')
        if path: im.save(path)
        return im

def land(fil='land.png',korn=True):
    p=np.load(os.path.join(HER,'pano.npz')); az,d,z=p["az"],p["d"],np.nan_to_num(p["z"],nan=0)
    ang=np.degrees(np.arctan2(z-d**2/(2*6371000)*0.87-4.0,d)); ld=z>0.5
    A0,A1,W,WL,EX=183.0,263.0,1440,200,1.5; Sx=W/(A1-A0)
    def band(lo,hi):
        m=(d>=lo)&(d<hi); a=np.where(ld[:,m],ang[:,m],-9).max(1); a=np.where(a<0,0,a); return np.convolve(a,[.25,.5,.25],"same")
    S=Sheet(0,0,1440,460,2,5.2); xs=np.arange(0,1441,1.0)
    sky=lambda lo,hi:WL-np.interp(xs,(az-A0)*Sx,band(lo,hi))*Sx*EX
    X,Y=S.X,S.Y
    # far shore: aqua tint, a whisper of key
    y=sky(7000,31000); m=S.poly(list(zip(xs,y))+[(1440,WL),(0,WL)]); S.put(m,{'aqua':1,'brown':.16})
    y=sky(3000,7000);  m=S.poly(list(zip(xs,y))+[(1440,WL),(0,WL)]); S.put(m,{'matcha':.55,'aqua':.45})
    for lo,hi,amp in ((950,3000,2.2),(0,950,4.2)):
        y0=sky(lo,hi); h=WL-y0; n=rng.uniform(0,1,len(xs)); n=np.convolve(n,[.3,.4,.3],'same')
        y=y0-n*amp*np.clip(h/10,0,1)*np.where(np.arange(len(xs))%3==0,1.6,.5)
        m=S.poly(list(zip(xs,y))+[(1440,WL),(0,WL)])
        if m.max()==0: continue
        ys=np.convolve(y0,np.ones(41)/41,'same'); sl=np.gradient(ys)            # >0: ridge falls to the right = in shade
        shade=np.clip(sl*3.2,-1,1); sh=np.interp(X[0],xs,shade)[None,:]; top=np.interp(X[0],xs,y0)[None,:]
        depth=np.clip((Y-top)/np.maximum(WL-top,1),0,1)
        S.put(m,{'matcha':np.clip(.86+.14*sh+.1*depth,.55,1),'brown':np.clip(.16+.34*sh+.30*depth**1.5,0,.8)})
        # tree marks: short brush ticks in key, lit flecks knocked out of the green
        def ticks(n,lit):
            def f(dr):
                for _ in range(n):
                    x=rng.uniform(0,1440); t=np.interp(x,xs,y0); hh=WL-t
                    if hh<7: continue
                    yy=t+rng.uniform(.05,.95)*hh; q=rng.uniform(2.2,4.6)*(1.5 if lo==0 else 1); s2=np.interp(x,xs,shade)
                    if lit and s2>.1: continue
                    if lit: dr.line(S.pt([(x,yy),(x-q*.5,yy+q)]),fill=255,width=3)
                    else: dr.polygon(S.pt([(x,yy-q),(x+q*.55,yy+q*.7),(x,yy+q*.35)]),fill=255)
            return S.mask(f)*m
        S.over(ticks(5200 if lo else 2600,False),'brown',.95)
        k=ticks(1500 if lo else 700,True); S.P['matcha']*=1-k*.75; S.P['brown']*=1-k
        # bare rock at the shore: paper, key line underneath
        def rocks(dr):
            x=0
            while x<1440:
                w=rng.uniform(12,30); hh=rng.uniform(2.5,5.5)
                if WL-np.interp(x,xs,y0)>9: dr.ellipse(S.pt([(x,WL-hh)])[0]+S.pt([(x+w,WL+hh)])[0],fill=255)
                x+=w+rng.uniform(6,40)
        r=S.mask(rocks)*(Y<WL); S.put(r,{'brown':.14})
    # boathouses on the island
    for x,c in ((636,'red'),(668,None),(1104,'red')):
        b=S.poly([(x,WL),(x,WL-11),(x+8,WL-18),(x+16,WL-11),(x+16,WL)]); S.put(b,{c:1} if c else {'brown':.08})
        S.put(S.poly([(x+9,WL-18),(x+16,WL-11),(x+16,WL),(x+12,WL)]),{'brown':.5,**({c:1} if c else {})})
    # water: flat aqua, forest mirrored in broken bands, paper strokes for light on the swell
    w=(Y>=WL).astype(np.float32); S.put(w,{'aqua':1})
    top=np.interp(X[0],xs,np.minimum(sky(950,3000),sky(0,950)))[None,:]; hgt=(WL-top)*.5
    refl=((Y-WL)<hgt)*(Y>=WL)*(np.sin(Y*1.9+np.sin(X*.045)*2.2)>-.25)
    S.over(refl.astype(np.float32),'matcha',np.clip(.8-(Y-WL)/np.maximum(hgt,1)*.6,0,1)); S.over(refl.astype(np.float32),'brown',.22)
    S.over(((Y>WL+70)).astype(np.float32),'aqua',1)
    dk=(Y>=WL)*(np.sin(Y*.5+np.sin(X*.018)*3)>.55)*np.clip((Y-WL-20)/260,0,1); S.over(dk.astype(np.float32),'matcha',.22)
    def waves(dr):
        for _ in range(46):
            yy=WL+6+rng.uniform(0,1)**1.6*250; x=rng.uniform(-40,1440); L=rng.uniform(30,90)*(1+(yy-WL)/120); n=12
            pts=[(x+L*i/n,yy+math.sin(i/n*math.pi*2.2)*(1.2+(yy-WL)/90)) for i in range(n+1)]
            q=S.pt(pts); ww=int((1.6+(yy-WL)/60)*2)
            for i in range(n): dr.line([q[i],q[i+1]],fill=255,width=max(2,int(ww*math.sin(math.pi*(i+.5)/n))))
    S.put(S.mask(waves)*w,{})
    S.over(S.line([(x,WL+.6+rng.uniform(-.5,.5)) for x in range(0,1441,24)],2.6,False),'brown',1)
    return S.render(fil,korn)

def fyr(fil='fyr.png',korn=True):
    S=Sheet(-130,-24,580,452,4,3.5); X,Y=S.X,S.Y; G=289
    el=lambda cx,cy,rx,ry,t:(cx+rx*math.cos(math.radians(t)),cy+ry*math.sin(math.radians(t)))
    cx,cy,rx,ry,H=100,302,172,46,40
    grad=lambda a,b,lo,hi:np.clip(lo+(X-a)/(b-a)*(hi-lo),min(lo,hi),max(lo,hi))
    # breakwater running off to the right: rubble in key tint, bushes in green
    # the molo: runs from the pier head back towards the shore, narrowing with distance
    A_=(226,298); B_=(452,214); far=lambda t:(A_[0]+(B_[0]-A_[0])*t,A_[1]+(B_[1]-A_[1])*t); sc_=lambda t:1-.58*t
    for t in np.linspace(.16,1,9):
        x,y=far(t); r=rng.uniform(15,22)*sc_(t); bb=S.ell(x,y-r*.45,r,r*.7); S.put(bb,{'matcha':1,'brown':np.clip(.12+((X-x)/r+(Y-y+r*.45)/r)*.38,0,.75)})
    near=lambda t:(far(t)[0]+16*sc_(t),far(t)[1]+38*sc_(t)); low=lambda t:(near(t)[0]+4*sc_(t),near(t)[1]+40*sc_(t))
    T=np.linspace(0,1,12)
    path=S.poly([far(t) for t in T]+[near(t) for t in T[::-1]]); S.put(path,{'aqua':.35})
    def grit2(dr):
        for _ in range(650):
            t=rng.uniform(0,1); u=rng.uniform(0,1); x=far(t)[0]*(1-u)+near(t)[0]*u; y=far(t)[1]*(1-u)+near(t)[1]*u; dr.ellipse(S.pt([(x-.9,y-.6)])[0]+S.pt([(x+.9,y+.6)])[0],fill=255)
    S.over(S.mask(grit2)*path,'brown',.55)
    mt=np.linspace(.14,1,8)
    for i,t in enumerate(mt):
        x,y=far(t); y+=2; k=sc_(t)
        if i<len(mt)-1:
            q=far(mt[i+1]); k2=sc_(mt[i+1]); pts=[((1-u)*x+u*q[0],(1-u)*(y-15*k)+u*(q[1]+2-15*k2)+16*k*u*(1-u)) for u in np.linspace(0,1,13)]
            for j in range(12): S.put(S.line([pts[j],pts[j+1]],2.8*k*(1 if j%2 else .5),False),{'brown':1})
        S.put(S.poly([(x-2*k,y),(x-2*k,y-20*k),(x+2*k,y-20*k),(x+2*k,y)]),{'brown':1}); S.put(S.ell(x,y-23*k,3.3*k,3.3*k),{'brown':1})
    bw=S.poly([near(t) for t in T]+[low(t) for t in T[::-1]]); S.put(bw,{'brown':.34,'aqua':1})
    def stones(dr):
        for t in np.linspace(.02,.98,13):
            for row in (0,1):
                k=sc_(t); x,y=near(t); x+=rng.uniform(-4,4)*k; y+=(4+row*18+rng.uniform(-3,3))*k; w=rng.uniform(22,34)*k; h=rng.uniform(13,20)*k
                dr.polygon(S.pt([(x,y+h*.3),(x+w*.45,y-h*.2),(x+w,y+h*.1),(x+w*.85,y+h*.7),(x+w*.12,y+h*.8)]),fill=255)
    st=S.mask(stones)*bw; S.put(st,{'aqua':.3}); S.over(np.roll(st,(10,4),(0,1))*bw*(1-st),'brown',1)
    S.over(S.line([near(t) for t in T],2.0,False),'brown',1)
    # pier head: dark stone drum, joints knocked out to a lighter tint
    wall=S.poly([el(cx,cy,rx,ry,t) for t in range(180,-1,-4)]+[el(cx,cy+H,rx,ry,t) for t in range(0,181,4)])
    S.put(wall,{'brown':1})
    def joints(dr):
        for k,(a,b) in enumerate(((0,20),(20,H))):
            for i in range(-9,10):
                t=90-(i+(.5 if k else 0))*12.5
                if 3<t<177: x,y=el(cx,cy,rx,ry,t); dr.line(S.pt([(x,y+a+1),(x,y+b-1)]),fill=255,width=4)
        dr.line(S.pt([el(cx,cy+20,rx,ry,t) for t in range(178,1,-3)]),fill=255,width=4)
    S.P['brown']*=1-S.mask(joints)*wall*.5*(X<cx+60)
    alg=S.poly([el(cx,cy+H-9,rx,ry,t) for t in range(180,-1,-4)]+[el(cx,cy+H,rx,ry,t) for t in range(0,181,4)]); S.over(alg,'matcha',1)
    deck=S.ell(cx,cy,rx,ry); S.put(deck,{'aqua':np.clip((X-cx+40)/rx,0,1)*.9})
    # sign on the wall
    S.put(S.poly([(-30,344),(-4,347),(-4,366),(-30,363)]),{}); S.put(S.ell(-17,355,5.5,5.5),{'red':1})
    # cast shadow of the lantern, falling to the lower right
    sh=S.poly([(170,300),(330,316),(318,338),(150,322)])*deck; S.over(sh,'brown',.3); S.over(sh,'aqua',1)
    posts=[]
    def fence(ring,h,rows,wch,front):
        for i,(t,p) in enumerate(ring):
            t2,q=ring[(i+1)%len(ring)]; fr=0<t<180
            if fr!=front and not (front and 0<t2<180 and not fr and False): 
                if not(front and (0<t2<180) ): continue
            sc=1 if fr else .85
            for yo in rows:
                pts=[((1-u)**2*p[0]+2*u*(1-u)*(p[0]+q[0])/2+u*u*q[0], (1-u)**2*(p[1]-yo*sc)+2*u*(1-u)*((p[1]+q[1])/2-yo*sc+9*sc)+u*u*(q[1]-yo*sc)) for u in np.linspace(0,1,15)]
                for j in range(14):
                    S.put(S.line([pts[j],pts[j+1]],wch*(1 if j%2 else .5),False),{'brown':1},paper=True)
            if fr==front:
                x,y=p; S.put(S.poly([(x-2.4,y),(x-2.4,y-h*sc),(x+2.4,y-h*sc),(x+2.4,y)]),{'brown':1}); S.put(S.ell(x,y-h*sc-3,3.9,3.9),{'brown':1}); S.put(S.ell(x,y,4.6,1.8),{'brown':1})
                S.put(S.line([(x-1,y-h*sc+2),(x-1,y-4)],.9,False),{'brown':.35})
    ring=[((22.5*i+11)%360,el(cx,cy,rx-12,ry-4,22.5*i+11)) for i in range(16)]
    bx,by,brx,bry,bh=100,287,112,21,10; ring2=[((36*i+18)%360,el(bx,by,brx-9,bry-2,36*i+18)) for i in range(10)]
    fence(ring,30,(25,13),3.4,False)
    # bench on the deck
    S.put(S.poly([(-44,312),(-6,309),(-4,315),(-42,318)]),{'brown':.18}); S.put(S.poly([(-40,321),(-4,318),(-1,324),(-37,327)]),{'brown':.3})
    for xx in (-35,-8): S.put(S.line([(xx,325),(xx,335)],2.4,False),{'brown':1})
    # raised gravel bed with its granite kerb
    kerb=S.poly([el(bx,by,brx,bry,t) for t in range(180,-1,-4)]+[el(bx,by+bh,brx,bry,t) for t in range(0,181,4)]); S.put(kerb,{'brown':grad(bx-brx,bx+brx,.25,.7),'aqua':1})
    def kj(dr):
        for t in range(14,170,17): x,y=el(bx,by,brx,bry,t); dr.line(S.pt([(x,y+1),(x,y+bh)]),fill=255,width=4)
    S.P['brown']=np.maximum(S.P['brown'],S.mask(kj)*kerb)
    bed=S.ell(bx,by,brx,bry); S.put(bed,{})
    def grit(dr):
        for _ in range(520):
            a=rng.uniform(0,2*math.pi); r=rng.uniform(0,1)**.5; x,y=bx+brx*r*math.cos(a),by+bry*r*math.sin(a); dr.ellipse(S.pt([(x-.9,y-.6)])[0]+S.pt([(x+.9,y+.6)])[0],fill=255)
    S.over(S.mask(grit)*bed,'brown',.55); q=S.poly([(160,284),(236,290),(226,303),(150,298)])*bed; S.over(q,'brown',.3); S.over(q,'aqua',1)
    fence(ring2,26,(19,),3.2,False)
    # the lantern: shapes carried by the plates, ink line only where the shadow falls
    base=S.poly([(13,G),(13,G-54),(16,G-62),(27,G-66),(173,G-66),(184,G-62),(187,G-54),(187,G)])
    S.put(base,{'brown':np.clip((X-110)/77,0,1)**1.4*.6,'aqua':np.clip((X-70)/60,0,1)})
    body=S.poly([(37,G-66),(37,G-158),(163,G-158),(163,G-66)])
    S.put(body,{'brown':np.where(X>130,.5,0),'aqua':np.where(X>130,1,np.where(X>70,.45,0))})
    S.over(S.poly([(37,G-66),(163,G-66),(165,G-60),(35,G-60)])*base,'brown',.4)     # body's shadow on the base
    door=S.poly([(86,G-66),(86,G-110),(114,G-110),(114,G-66)]); S.over(door,'aqua',1); S.over(S.line([(86,G-66),(86,G-110),(114,G-110),(114,G-66)],2.6,False),'brown',1); S.put(S.ell(108,G-86,2.2,2.2),{'brown':1})
    for xx,yy in ((44,74),(63,74),(77,74),(123,74),(44,150),(63,150),(77,150),(123,150)): S.over(S.ell(xx,G-yy,1.2,1.2),'brown',1)
    S.over(S.line([(70,G-66),(70,G-158)],1.3,False),'brown',.8)
    S.over(S.line([(52,G-92),(53,G-74)],1.1),'brown',.5); S.over(S.line([(146,G-40),(150,G-12)],1.4),'brown',.6)
    glass=S.poly([(37,G-158),(21,G-186),(179,G-186),(163,G-158)]); S.put(glass,{'red':np.where(X>146,.6,np.where(X>100,.3,.14)),'brown':np.where(X>146,.3,0)})
    for a,b in (((58,G-158),(47,G-186)),((100,G-158),(100,G-186)),((142,G-158),(153,G-186)),((37,G-158),(163,G-158))): S.put(S.line([a,b],3.4,False),{'brown':1})
    roof=S.poly([(13,G-186),(187,G-186),(111,G-250),(89,G-250)]); S.put(roof,{'red':1,'brown':np.where((X-100)>(G-186-Y)*.45+6,.62,np.where(X>100,.12,0))})
    S.put(S.line([(11,G-186),(189,G-186)],3.4,False),{'brown':1})
    S.over(S.line([(93,G-250),(62,G-188)],1.2,False),'brown',.7)
    pipe=S.poly([(92,G-250),(92,G-280),(108,G-280),(108,G-250)]); S.put(pipe,{'red':1,'brown':np.where(X>101,.6,0)})
    S.put(S.poly([(89,G-263),(111,G-263),(111,G-268),(89,G-268)]),{'red':1,'brown':.55})
    cap=S.poly([(88,G-280),(112,G-280),(102,G-294),(98,G-294)]); S.put(cap,{'red':1,'brown':np.where(X>101,.6,0)}); S.put(S.line([(100,G-296),(100,G-302)],2.2,False),{'brown':1})
    # heavy brush line on the shadow side and underneath only
    S.put(S.line([(163,G-158),(163,G-66)],4.2),{'brown':1}); S.put(S.line([(187,G-56),(187,G)],4.6),{'brown':1}); S.put(S.line([(187,G),(13,G)],4.2),{'brown':1})
    S.put(S.line([(179,G-186),(163,G-158)],3.2,False),{'brown':1}); S.put(S.line([(187,G-186),(111,G-250)],3.4),{'brown':1})
    S.put(S.line([(37,G-66),(37,G-158)],1.5,False),{'brown':1}); S.put(S.line([(13,G-54),(13,G)],1.6,False),{'brown':1}); S.put(S.line([(13,G-186),(89,G-250)],1.6,False),{'brown':1}); S.put(S.line([(21,G-186),(37,G-158)],1.6,False),{'brown':1})
    fence(ring2,26,(19,),3.2,True); fence(ring,30,(25,13),3.6,True)
    # water round the pier: paper laps, key shadow under the wall
    def laps(dr):
        for x,y,L in ((-124,cy+H+12,60),(-40,cy+H+40,80),(120,cy+H+52,90),(250,cy+H+30,70)):
            q=S.pt([(x+L*i/10,y+math.sin(i*.9)*2.5) for i in range(11)])
            for i in range(10): dr.line([q[i],q[i+1]],fill=255,width=max(3,int(10*math.sin(math.pi*(i+.5)/10))))
    S.put(S.mask(laps),{},paper=True)
    return S.render(fil,korn)

GLASS='mandelykke cashewdrom sunntella cashewdrom-med-jordbaer cashewdrom-med-matcha pistasjel'.split()

def eksport(ut):
    """The pictures the menu loads, written to the folder ut."""
    global rng
    os.makedirs(ut,exist_ok=True)
    def skaler(im,w): return im if im.width==w else im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    def lagre(im,navn,**hvordan):
        f=os.path.join(ut,navn); im.save(f,'WEBP',method=6,**hvordan); b=os.path.getsize(f); print(f'{navn}: {im.width}x{im.height}, {b} B'); return b
    def kilde(navn): return Image.open(os.path.join(HER,'kilde',navn)).convert('RGBA')
    # The halftone is saved lossless with a palette (fewer colours on fyr-880 to hold the budget): lossy WebP at these budgets needs the pictures
    # at about half the width, and it smears the dots.
    def trykk(im,navn,w,farger=256):
        p=skaler(im,w).quantize(farger,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert('RGBA')
        return lagre(p,navn,lossless=True,quality=100)
    scene={}
    for tegn in (land,fyr):
        rng=np.random.default_rng(3)   # same drawing as a run on its own
        scene[tegn.__name__]=tegn(None,korn=False)
    mobil=trykk(scene['land'],'land-780.webp',1560)+trykk(scene['fyr'],'fyr-460.webp',460)
    pc=(trykk(scene['land'],'land-1440.webp',2880)+trykk(scene['fyr'],'fyr-880.webp',880,160)
        +lagre(skaler(kilde('nan-ill-notteskrike-roper.webp'),560),'skrike-560.webp',quality=70,alpha_quality=80))
    print(f'mobil: {mobil} B of {350*1024} B\npc: {pc} B of {600*1024} B')
    for h in GLASS:
        lagre(skaler(kilde(f'glass-{h}.webp'),120),f'mini-{h}.webp',quality=80)
        stor=skaler(kilde(f'glass-{h}.webp'),360)   # the info card, fetched on hover: it only shows the top of the jar
        lagre(stor.crop((0,0,360,round(stor.height*.6))),f'kort-{h}.webp',quality=45,alpha_quality=50)
    # lantern glass centre: rect x 83-117, y 103-131 on the sheet x -130..450, y -24..428
    print(f'lampe: {(100+130)/580:.4f} {(117+24)/452:.4f}')

if __name__=='__main__':
    if sys.argv[1]=='eksport': eksport(sys.argv[2])
    else: {'land':land,'fyr':fyr}[sys.argv[1]]()
