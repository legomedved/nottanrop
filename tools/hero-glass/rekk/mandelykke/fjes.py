"""The wink and the small smile when the jar has reached you, as on Sunntella (rekk/sunntella/fjes.py), with this drawing's own eye and mouth traced.
No new drawing: his own fur is pulled down as a lid, his own cheek lifted, two ink strokes drawn. ramme(a, c, s): c = lid 0..1, s = smile 0..1."""
import cv2,numpy as np
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);N=1536;BOKS=(696,208,856,344);INK=np.float32([38,20,8])
RUTER=[(0,0),(.12,.4),(.55,.8),(1,1),(.5,1),(.14,1),(.05,.5)]     # 0 rest, 1-3 the lid falls and the smile comes, 4-5 opens and stays smiling, 6 the way back
yF=lambda x:np.interp(x,[751,757,764,772,780,792,801],[247,236,229,226,225,226,232]);yU=lambda x:np.interp(x,[750,756,761,766,772,780,786,792,801],[259.5,255,249.5,244.5,242.3,242.3,243.8,246.5,247.5])
yL=lambda x:np.interp(x,[750,757,762,768,775,782,787,791,796,801],[260.5,260.5,261.8,262.8,263,261.4,258.4,254.8,250.3,248.5])
def strek(o,p,t):
    p=np.float32(p);k=np.linspace(0,len(p)-1,120);q=np.stack([np.interp(k,range(len(p)),p[:,i]) for i in(0,1)],1);q=np.stack([np.convolve(np.pad(q[:,i],15,'edge'),np.ones(31)/31,'valid') for i in(0,1)],1);t=np.interp(np.linspace(0,1,120),np.linspace(0,1,len(t)),t);x0,y0=640,190;m=np.zeros((180*4,240*4),np.uint8)
    for a,b,w in zip(q[:-1],q[1:],t):cv2.line(m,tuple(int((v-c)*4*16) for v,c in zip(a,(x0,y0))),tuple(int((v-c)*4*16) for v,c in zip(b,(x0,y0))),255,max(1,round(w*4)),cv2.LINE_AA,4)
    m=G(cv2.resize(m,(240,180),interpolation=cv2.INTER_AREA).astype(np.float32)/255,.4)[...,None];o=o.copy();o[y0:y0+180,x0:x0+240]=o[y0:y0+180,x0:x0+240]*(1-m)+INK*m;return o
yy,xx=np.mgrid[:N,:N].astype(np.float32);g=lambda x,y,a,b:np.exp(-((xx-x)/a)**2-((yy-y)/b)**2)
def ramme(a,c,s):
    if not c and not s:return a.copy()
    dx=3.4*g(732,311,13,11)*s;dy=(-5.2*g(732,311,14,11)-2.6*g(758,292,22,12)-1.5*g(776,267,20,6))*s          # the corner of the mouth, the cheek, the lower lid
    o=cv2.remap(a,(xx-dx).astype(np.float32),(yy-dy).astype(np.float32),cv2.INTER_CUBIC);x=xx[0];u,l,f=yU(x),yL(x)-1.5*s,yF(x)
    if c:
        e=u+c*(l-.8-u);inn=((x>751)&(x<800))[None];ny=(inn&(yy>f)&(yy<=e)).astype(np.float32);src=f+(yy-f)*np.clip((u-1.6-f)/np.maximum(e-f,1),0,1);lok=cv2.remap(o,xx,src.astype(np.float32),cv2.INTER_CUBIC)
        sk=(.2*c*np.clip((yy-e+6)/6,0,1))[...,None];lok=lok*(1-sk)+np.float32([120,48,12])*sk;m=G(ny,.5)[...,None];o=o*(1-m)+lok*m
        X=np.linspace(751,801,13);E=yU(X)+c*(yL(X)-1.5*s-.8-yU(X));o=strek(o,np.c_[X,E],np.float32([.6,1.3,2.,2.3,2.4,2.3,2.,1.5,1.])*(.85+.15*c))
        if c>.8:o=strek(o,[(761,250),(773,248),(786,249)],[.3,.8,.3])
    if s:o=strek(o,[(731+s,316.5-4*s),(735+1.5*s,312-4.5*s),(738+2.5*s,307.5-6*s)],[2.*s,1.5*s,.4*s])
    return o
def ark(a,al,kol=4):
    """the sheet: only what differs from rest, soft edges, never outside him"""
    x0,y0,x1,y1=BOKS;w,h=x1-x0,y1-y0;ut=np.zeros((h*2,w*kol,4),np.uint8)
    for i,(c,s) in enumerate(RUTER):
        o=ramme(a,c,s);d=G(cv2.dilate((np.abs(o-a).max(-1)>5).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),1.)*al;d[y0:y0+2]=0;d[y1-2:]=0;ut[i//kol*h:(i//kol+1)*h,i%kol*w:(i%kol+1)*w]=np.dstack([o,d*255])[y0:y1,x0:x1].clip(0,255)
    return ut,(w,h)
