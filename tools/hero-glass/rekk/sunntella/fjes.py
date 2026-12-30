"""The wink and the small smile when the jar has reached you (Lego 30 Dec: «blink with the eye and smile?»). No new drawing: his own fur is pulled
down as a lid, his own cheek lifted, and two ink strokes drawn. ramme(a, c, s): a = the working frame (1536), c = lid 0..1, s = smile 0..1."""
import cv2,numpy as np
from PIL import Image
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);N=1536;BOKS=(742,412,972,596);INK=np.float32([32,18,8])
RUTER=[(0,0),(.12,.4),(.55,.8),(1,1),(.5,1),(.14,1),(.05,.5)]     # 0 rest · 1-3 the lid falls, the smile comes · 4-5 opens, stays smiling · 6 the way back
yF=lambda x:np.interp(x,[866,872,880,900,920,940,952],[462,446,433,425,422,428,440]);yU=lambda x:np.interp(x,[866,870,876,884,892,900,910,920,930,940,950],[471,470,466,458,451,448.5,448.5,451,454,454,448])
yL=lambda x:np.interp(x,[866,870,876,890,905,915,925,933,940,950],[472,472.5,474,476.5,478,476,469.5,462,457.5,448.5])
def strek(o,p,t):
    p=np.float32(p);k=np.linspace(0,len(p)-1,160);q=np.stack([np.interp(k,range(len(p)),p[:,i]) for i in(0,1)],1);q=np.stack([np.convolve(np.pad(q[:,i],20,'edge'),np.ones(41)/41,'valid') for i in(0,1)],1);t=np.interp(np.linspace(0,1,160),np.linspace(0,1,len(t)),t);m=np.zeros((N*2//1,N*2),np.uint8)
    for a,b,w in zip(q[:-1],q[1:],t):cv2.line(m,tuple(int(v*32) for v in a),tuple(int(v*32) for v in b),255,max(1,round(w*2)),cv2.LINE_AA,4)
    m=G(cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255,.45)[...,None];return o*(1-m)+INK*m
yy,xx=np.mgrid[:N,:N].astype(np.float32);g=lambda x,y,a,b:np.exp(-((xx-x)/a)**2-((yy-y)/b)**2)
def ramme(a,c,s):
    if not c and not s:return a.copy()
    # smile: the corner of the mouth up and back, cheek and lower lid lifted with it
    dx=5.5*g(858,533,19,17)*s;dy=(-8.5*g(858,533,20,17)-4.*g(890,505,34,18)-2.6*g(908,482,30,9))*s
    o=cv2.remap(a,xx-dx,yy-dy,cv2.INTER_CUBIC);x=xx[0];u,l,f=yU(x),yL(x)-2.6*s,yF(x)
    if c:
        e=u+c*(l-1.2-u);inn=((x>867)&(x<950))[None];ny=(inn&(yy>f)&(yy<=e)).astype(np.float32);src=f+(yy-f)*np.clip((u-2.2-f)/np.maximum(e-f,1),0,1);lok=cv2.remap(o,xx,src.astype(np.float32),cv2.INTER_CUBIC)
        sk=(.20*c*np.clip((yy-e+9)/9,0,1))[...,None];lok=lok*(1-sk)+np.float32([120,48,12])*sk;m=G(ny,.6)[...,None];o=o*(1-m)+lok*m
        X=np.linspace(867,951,15);E=yU(X)+c*(yL(X)-2.6*s-1.2-yU(X));o=strek(o,np.c_[X,E],np.float32([.7,2.,3.1,3.6,3.7,3.5,2.9,1.9,.5])*(.8+.2*c))
        if c>.8:
            o=strek(o,[(884,452),(902,449),(922,452)],[.4,1.1,.4])
    if s:o=strek(o,[(856,540-5*s),(862+2*s,535-7*s),(866+4*s,528-10*s)],[2.3*s,1.7*s,.4*s])
    return o
def ark(a,kol=4):
    """the sheet: only what differs from rest, soft edges; None for the rest frame"""
    x0,y0,x1,y1=BOKS;w,h=x1-x0,y1-y0;ut=np.zeros((h*2,w*kol,4),np.uint8)
    for i,(c,s) in enumerate(RUTER):
        o=ramme(a,c,s);d=G(cv2.dilate((np.abs(o-a).max(-1)>5).astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32),1.2);d[y0:y0+3]=0;d[y1-3:]=0;ut[i//kol*h:(i//kol+1)*h,i%kol*w:(i%kol+1)*w]=np.dstack([o,d*255])[y0:y1,x0:x1].clip(0,255)
    return ut,(w,h)
if __name__=='__main__':
    a=cv2.resize(np.asarray(Image.open('S.png').convert('RGB')).astype(np.float32)[80:1740,1220:2880],(N,N),interpolation=cv2.INTER_CUBIC);x0,y0,x1,y1=BOKS
    r=[ramme(a,*q)[y0:y1,x0:x1] for q in RUTER[:6]];Image.fromarray(np.vstack([np.hstack(r[:3]),np.hstack(r[3:])]).clip(0,255).astype(np.uint8)).resize((1725,920),1).save('fjes.png')
