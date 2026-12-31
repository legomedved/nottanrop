"""Mother's raspberry jam, redrawn on the table (Lego 30 Dec: «this needs more detail too», of the cloth lid). Drawn at 6x over the old jar, same
place and size: gingham laid over lid, side and frill as one cloth, with weave, folds, hem and stitches; twisted string; raspberries.
legg(*plates) takes and returns plates (2880 px wide, before the 80 px are added on top)."""
import cv2,numpy as np
S=6;X0,Y0,W,H=1935,1015,250,240                                 # window on the plate
C=lambda *c:np.float32(c);INK,KREM,ROED,MOERK,GULL,LYS=C(30,17,8),C(243,228,188),C(198,46,26),C(132,27,14),C(214,152,66),C(250,226,164)
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s)
yy,xx=np.mgrid[:H*S,:W*S].astype(np.float32);px,py=xx/S+X0,yy/S+Y0+80      # py in the finished plate's px, as read off S.png
cx,rx=2061.5,78.
s1=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
def rute(u,v,rot=.16,P=21.):                                   # gingham: 0 cream, 1 one thread red (drawn as weave), 2 both red
    c,s=np.cos(rot),np.sin(rot);a,b=u*c-v*s,u*s+v*c;fa,fb=((a/P)%1<.5),((b/P)%1<.5);t=((a+b)/2.3)%1
    return fa.astype(int)+fb,np.where(fa,(a/1.9)%1,(b/1.9)%1),t
def stoff(u,v,sk):
    """cloth colour; sk = shade 0..1"""
    n,tr,t=rute(u,v);col=np.where((n==2)[...,None],ROED,KREM);mid=(n==1);k=np.clip((.62+.22*sk-np.abs(t-.5)*2)*4+.5,0,1)
    col=np.where(mid[...,None],KREM*(1-k[...,None])+(ROED*1.02)*k[...,None],col);tr=np.clip((np.abs(tr-.5)*2-.62)*3,0,1)
    col=col*(1-.13*tr[...,None]);d=np.where(n==2,.62,.40);col=col*(1-(d*sk)[...,None])+np.where((n==2)[...,None],MOERK*.62,C(150,92,48))*(d*sk)[...,None];return col
def strek(b,p,t,farge,lukk=False):                              # tapered line through points, plate px
    p=np.float32(p);n=400;k=np.linspace(0,len(p)-1,n);i=np.clip(k.astype(int),0,len(p)-2);f=(k-i)[:,None];P=lambda j:p[np.clip(j,0,len(p)-1)]
    q=.5*((2*P(i))+(-P(i-1)+P(i+1))*f+(2*P(i-1)-5*P(i)+4*P(i+1)-P(i+2))*f**2+(-P(i-1)+3*P(i)-3*P(i+1)+P(i+2))*f**3);t=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(t)),t)
    m=np.zeros((H*S,W*S),np.uint8);q=(q-(X0,Y0+80))*S
    for a,c,w in zip(q[:-1],q[1:],t):cv2.line(m,tuple(int(v*16) for v in a),tuple(int(v*16) for v in c),255,max(1,round(w*S)),cv2.LINE_AA,4)
    m=m[...,None].astype(np.float32)/255;b[...,:3]=b[...,:3]*(1-m)+farge*m
    if b.shape[2]>3:b[...,3:]=np.maximum(b[...,3:],m)
    return q
def baer(b,mask):
    rng=np.random.default_rng(12);lag=np.zeros_like(b[...,:3])+C(74,14,8);R=11.5;pos=[]
    for j,y in enumerate(np.arange(1206,1336,15.5)):
        for x in np.arange(1980+(j%2)*10,2152,20.5):pos.append((x+rng.uniform(-3,3),y+rng.uniform(-2.5,2.5)))
    for x,y in sorted(pos,key=lambda p:p[1]):
        X,Y=(x-X0)*S,(y-Y0-80)*S;v0=rng.uniform(0,6.28);r=R*rng.uniform(.88,1.06);fl=rng.uniform(.82,.95)
        cv2.ellipse(lag,(int(X),int(Y)),(int(r*S*1.06),int(r*S*fl*1.06)),0,0,360,INK.tolist(),-1,cv2.LINE_AA)
        dr=[(0,0)]+[(.42,v0+k*6.283/5) for k in range(5)]+[(.80,v0+.3+k*6.283/10) for k in range(10)]
        for a,w in dr[::-1]:
            qx,qy=X+a*r*S*np.cos(w),Y+a*r*S*fl*np.sin(w);l=.5-.5*(np.cos(w-.75)*a);rr=r*S*.235*(1.12 if a<.6 else 1.);c=C(120,20,12)*(1-l)+C(222,58,38)*l
            cv2.circle(lag,(int(qx),int(qy)),int(rr*1.12),(64,10,6),-1,cv2.LINE_AA);cv2.circle(lag,(int(qx),int(qy)),int(rr*.9),c.tolist(),-1,cv2.LINE_AA)
            if l>.42:cv2.circle(lag,(int(qx-rr*.28),int(qy-rr*.32)),max(1,int(rr*.27)),(248,176,140),-1,cv2.LINE_AA)
    sk=(s1(px,2070,2145)*.55+s1(1236-py,0,30)*.75+s1(1996-px,0,16)*.35).clip(0,.85)[...,None];lag=lag*(1-sk)+C(44,9,5)*sk
    for a,bb,k in((1984.5,1987.,.85),(2003.5,2009.,.95),(2010.6,2013.2,.8),(2134.6,2136.8,.75)):
        g=(np.clip((px-a)*3,0,1)*np.clip((bb-px)*3,0,1)*s1(py,1212,1226)*k)[...,None];lag=lag*(1-g)+C(247,224,182)*g
    b[...,:3]=b[...,:3]*(1-mask)+lag*mask;b[...,3:]=np.maximum(b[...,3:],mask)
def tegn():
    b=np.zeros((H*S,W*S,4),np.float32)
    # glass and jam, down to the knife (which stays the old drawing)
    kniv=np.interp(px[0],[1980,1990,2000,2012,2060,2100,2142],[1294.5,1292,1289,1294.5,1301.5,1308.5,1316]);m=(np.clip((px-1982.5)*S,0,1)*np.clip((2139.5-px)*S,0,1)*np.clip((kniv[None]-py)*S,0,1)*np.clip((py-1185)*S,0,1))[...,None]
    baer(b,m)
    # frill: from the string outwards, folded, back to front from the sides to the middle
    NT,NS=900,46;th=np.linspace(-1.72,1.72,NT);ss=np.linspace(0,1,NS);n=9.;F=lambda t:np.sin(n*t+.5)+.35*np.sin(2.3*n*t+1.7)
    def pos(t,s):
        w=F(t);L=1+.13*np.cos(4*t+.4)+.07*np.sin(7*t);k=np.abs(np.sin(t))
        return cx+rx*np.sin(t)+np.sin(t)*30*s*L+2.6*np.cos(n*t+.5)*s,1168+15*np.cos(t)+s*L*(41-13*k)+3.4*w*s-5*k*s*(1-s)
    fr=np.zeros((H*S,W*S,4),np.float32);UV=np.zeros((H*S,W*S,3),np.float32)
    P=np.stack(pos(*np.meshgrid(th,ss,indexing='ij')),-1);Q=np.int32((P-(X0,Y0+80))*S*16);w=F(th);dw=np.gradient(w,th)
    for i in np.argsort(-np.abs(th[:-1])):
        for j in range(NS-1):
            r=rx+30+44*ss[j];u,v=r*np.sin(th[i]),r*np.cos(th[i]);sk=np.clip(.30-.055*dw[i]*ss[j]**.6+.5*(1-ss[j])**2.2+.18*np.sin(th[i]),0,1)
            cv2.fillConvexPoly(UV,Q[[i,i+1,i+1,i],[j,j,j+1,j+1]],(float(u),float(v),float(sk)+1),cv2.LINE_8,4)
    mf=(UV[...,2]>0).astype(np.float32);kn=cv2.dilate(mf,np.ones((3,3)));UV=np.where(mf[...,None]>0,UV,cv2.dilate(UV,np.ones((3,3))))
    fr[...,:3]=stoff(UV[...,0],UV[...,1],np.clip(UV[...,2]-1,0,1));fr[...,3]=G(mf,1.6)
    kant=np.clip((cv2.dilate(mf,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))-mf),0,1)[...,None]
    sh=G(np.roll(mf,(7*S,2*S),(0,1)),2.5*S)[...,None]*m*(1-mf[...,None])*.8;b[...,:3]=b[...,:3]*(1-sh)+C(34,8,4)*sh                    # its shadow on the glass
    b[...,:3]=b[...,:3]*(1-kant)+INK*kant;b[...,3:]=np.maximum(b[...,3:],kant);A=mf[...,None];b[...,:3]=b[...,:3]*(1-A)+fr[...,:3]*A;b[...,3:]=np.maximum(b[...,3:],A)
    hem=np.array([pos(t,.88) for t in th])                       # hem: a stitched line, small dashes
    for i in range(0,NT-9,13):strek(b,hem[i:i+7:3],[.9,.9],MOERK*.8)
    fold=[t for t in np.linspace(-1.6,1.6,1200)[1:-1] if F(t)<F(t-.0027) and F(t)<F(t+.0027)]
    for t in fold:
        strek(b,[pos(t+.02*np.sin(5*s),s) for s in(0,.25,.5,.8)],[2.1,1.5,1.,.3],INK)
        for d,l in((.035,.42),(.065,.3),(-.035,.34)):strek(b,[pos(t+d,s) for s in(.02,l*.5,l)],[1.,.8,.25],INK)
    # side of the lid and top of it
    X=(px-cx)/rx;in_=np.abs(X)<1;t=np.arcsin(np.clip(X,-1,1));rim=1135.5+19*np.sqrt(np.clip(1-X**2,0,1));bunn=1168+15*np.sqrt(np.clip(1-X**2,0,1));side=in_&(py>=1135.5)&(py<=bunn);h=np.clip((py-rim)/30,0,1)
    topp=in_&(((px-cx)/rx)**2+((py-1135.5)/19.5)**2<=1);w=F(t)
    u=np.where(topp,(px-cx),(rx+30*h)*np.sin(t));v=np.where(topp,(py-1135.5)*4.0,(rx+30*h)*np.cos(t))
    d_=np.gradient(w,axis=1)*S*20;skt=np.where(topp,np.clip(.05+.22*s1(X,.2,1)+.1*s1(1123-py,0,9),0,1),np.clip(.26+.35*s1(X,0,1)+.12*np.sin(n*t+2.)*h+.45*h**3,0,1))
    m=(topp|side);M_=G(m.astype(np.float32),1.4)[...,None];kant=np.clip(cv2.dilate(m.astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29)))-m,0,1)[...,None]*(py<1172)[...,None]
    b[...,:3]=b[...,:3]*(1-kant)+INK*kant;b[...,3:]=np.maximum(b[...,3:],kant);k=stoff(u,v,skt);b[...,:3]=b[...,:3]*(1-M_)+k*M_;b[...,3:]=np.maximum(b[...,3:],M_)
    rl=lambda a,o=0:[(cx+rx*np.sin(q),1135.5+o+19*np.cos(q)) for q in a];strek(b,rl(np.linspace(-1.5,1.5,9)),[.5,1.,.8,1.2,.7,1.2,1.,1.4,.8],INK*1.3)
    for q in np.linspace(-1.35,1.35,15):
        q+=.03*np.sin(q*19);l=.45+.3*np.sin(q*23)**2;lo=(cx+rx*np.sin(q),1167+15*np.cos(q));hi=(cx+rx*np.sin(q*.985),1137+19*np.cos(q)+(1-l)*26);strek(b,[lo,((lo[0]+hi[0])/2+.8,(lo[1]+hi[1])/2),hi],[1.7,1.,.25],INK)
    for q,l in((-.9,16),(-.35,12),(.5,17),(1.0,13)):                  # light creases across the top
        p=np.array([cx+rx*.93*np.sin(q),1135.5+17.5*np.cos(q)]);i=np.array([cx+rx*.93*np.sin(q)*(1-l/60),1135.5+17.5*np.cos(q)*(1-l/22)]);strek(b,[p,(p+i)/2+(.8,0),i],[1.1,.7,.2],MOERK*.7)
    # string: ink, gold, light along the top, and its twist
    def snor(p,t=4.6,tv=True,sp=(1,1)):
        tt=np.linspace(sp[0],sp[1],8)*t;strek(b,p,tt+3.2,INK);q=strek(b,p,tt,GULL);q=q/S+(X0,Y0+80);n_=np.gradient(q,axis=0);n_/=np.maximum(np.hypot(*n_.T),1e-6)[:,None];N_=np.c_[n_[:,1],-n_[:,0]];N_*=np.where(N_[:,1:]>0,-1,1);strek(b,(q+N_*t*.2)[::20],tt*.32,LYS)
        if tv:
            s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
            for d in np.arange(2,s[-1]-1.5,3.3):
                i=np.searchsorted(s,d);a=q[i]+N_[i]*t*.42-n_[i]*.9;c=q[i]-N_[i]*t*.42+n_[i]*.9;strek(b,[a,(a+c)/2,c],[.7,.9,.5],C(92,52,20))
    snor([(cx+(rx+1)*np.sin(q),1168.5+15*np.cos(q)) for q in np.linspace(-1.5,1.5,14)],4.8)
    K=np.array([2063,1186.])
    snor([K+(-3,4),K+(-14,22),K+(-27,38),K+(-43,54)],3.6,sp=(1,.7));snor([K+(3,4),K+(14,17),K+(27,33),K+(41,54)],3.6,sp=(1,.7))
    for e in(-1,1):snor([K+(3*e,0),K+(17*e,-13),K+(31*e,-20),K+(42*e,-17),K+(44*e,-4),K+(36*e,4),K+(20*e,3),K+(3*e,2)],4.4)
    snor([K+(-6,-5),K+(1,-1),K+(6,6)],7.2,False);snor([K+(-6,4),K+(0,1),K+(6,-5)],6.4)
    return b
def legg(*plater):
    b=tegn();A=G(cv2.resize(np.dstack([b[...,:3]*b[...,3:],b[...,3:]]),(W,H),interpolation=cv2.INTER_AREA),.45);ut=[]
    for z in plater:
        z=z.copy();y0,y1=1117,1150                              # the old cloth's tips: the table's own wood from beside them
        for x0,x1,d in((1938,1979,-46),(2145,2184,46)):
            t=G(np.pad(np.ones((y1-y0-6,x1-x0-(4 if d<0 else 6)),np.float32),((3,3),(4,0) if d<0 else (0,6))),1.2)[...,None];z[y0:y1,x0:x1]=z[y0:y1,x0:x1]*(1-t)+z[y0:y1,x0+d:x1+d]*t
        r=z[Y0:Y0+H,X0:X0+W];r[:]=r*(1-A[...,3:])+A[...,:3];ut.append(z)
    return ut
if __name__=='__main__':
    from PIL import Image
    z=np.asarray(Image.open('S.png').convert('RGB')).astype(np.float32)[80:];o=legg(z)[0];Image.fromarray(np.hstack([v[1005:1265,1930:2190] for v in(z,o)]).clip(0,255).astype(np.uint8)).resize((1560,780),1).save('sylt.png')
