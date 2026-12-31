"""Helt Nøtta cut out of the drawing (a.png tone-matched, in the crop frame 1500 px)."""
import cv2,numpy as np
from PIL import Image
G=lambda v,s:cv2.GaussianBlur(v,(0,0),s);O=np.load('D.npy').astype(np.float32);c=O[620:2120,1330:2830].clip(0,255);S=1500
P=[(352,735),(370,727),(400,733),(440,752),(465,745),(500,780),(560,820),(585,800),(612,775),(628,715),(640,692),(668,668),(676,640),(648,628),(630,600),(626,575),(632,556),(690,505),(735,485),(745,440),(790,385),(815,365),(812,450),(838,440),(870,385),(903,362),(908,420),(893,500),(888,570),(880,630),(905,655),(940,690),(985,770),(1010,800),(1050,770),(1100,742),(1160,728),(1225,745),(1275,775),(1320,840),(1345,910),(1343,980),(1315,1060),(1275,1100),(1215,1118),(1150,1150),(1085,1180),(1020,1165),(960,1140),(965,1175),(940,1192),(890,1185),(870,1165),(820,1190),(740,1225),(690,1290),(705,1330),(680,1390),(665,1460),(600,1492),(545,1478),(548,1440),(590,1380),(600,1300),(560,1200),(520,1130),(520,1155),(436,1158),(470,1110),(520,1020),(560,900),(505,860),(470,820),(420,792),(380,778)]
p=np.int32(np.float32(P)/1.024);m=np.zeros((S,S),np.uint8);cv2.fillPoly(m,[p],1);inn=cv2.erode(m,np.ones((23,23)));ut=cv2.dilate(m,np.ones((27,27)))
gc=np.where(inn>0,3,np.where(ut>0,np.where(m>0,3,2),0)).astype(np.uint8);z=cv2.erode(m,np.ones((55,55)));gc[z>0]=1
b=cv2.cvtColor(c.astype(np.uint8),cv2.COLOR_RGB2BGR);cv2.grabCut(b,gc,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
f=((gc==1)|(gc==3)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(f);f=(l==1+s[1:,4].argmax()).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(1-f)
for i in range(1,n):
    if s[i,4]<500:f[l==i]=1
np.save('fmat.npy',f);o=np.where(f[...,None]>0,c,np.float32([255,0,255]));q=c.copy();e=cv2.dilate(m,np.ones((3,3)))-m;q[e>0]=(0,255,255)
Image.fromarray(np.hstack([o,q]).astype(np.uint8)[250:1480]).resize((2000,820),1).save('matte.png')
