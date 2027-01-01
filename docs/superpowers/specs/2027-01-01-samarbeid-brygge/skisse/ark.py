import json,re,sys,glob,numpy as np
from PIL import Image,ImageDraw,ImageFont
lin=lambda c:np.where(c<=.03928,c/12.92,((c+.055)/1.055)**2.4)
L=lambda a:(lin(a/255.)*[.2126,.7152,.0722]).sum(-1)
worst={}
for k in ['hylla','stand','gaver']:
  for w in (1440,390):
   im=np.asarray(Image.open(f'bare-{k}-{w}.png').convert('RGB')).astype(float);d=json.load(open(f't-{k}-{w}.json'));print(k,w,'side scroll',d['over'])
   for t in d['T']:
    x,y,a,b=[int(v*2) for v in (t['x'],t['y'],t['x']+t['w'],t['y']+t['h'])];r=im[y:b,x:a]
    r=np.asarray(Image.fromarray(r.astype('uint8')).resize((max(1,r.shape[1]//6),max(1,r.shape[0]//6)),Image.BOX)).astype(float)
    bg=L(r).ravel();c=L(np.array([float(v) for v in re.findall(r'[\d.]+',t['c'])[:3]]));q=np.percentile(bg,5 if c<.2 else 95);hi,lo=max(q,c),min(q,c);v=(hi+.05)/(lo+.05);worst[(w,t['s'])]=min(v,worst.get((w,t['s']),99))
for s,v in sorted(worst.items()): print(s,round(v,1),'' if v>=4.5 else '<<<')
f=[p for p in glob.glob('font/*') if 'Mono' in p and 'edium' in p][0];ink,cream='#1b1108','#fbf7f3';mono=ImageFont.truetype(f,30)
def put(S,im,x,y,lab):
    D=ImageDraw.Draw(S);D.text((x,y-48),lab,font=mono,fill=ink);D.rectangle([x-4,y-4,x+im.width+3,y+im.height+3],fill=ink);S.paste(im,(x,y))
o=lambda k,w:Image.open(f'side-{k}-{w}.png').convert('RGB')
A=Image.new('RGB',(3040,3310),cream);put(A,o('hylla',1440),80,110,'1  I hylla')
for k,x,l in [('stand',80,'2  På stand'),('gaver',1550,'3  I gaveesken')]: put(A,o(k,1440).resize((1410,989),Image.LANCZOS),x,2240,l)
A.save('samarbeid-skisse-pc.png')
B=Image.new('RGB',(2640,2210),cream)
for i,(k,l) in enumerate([('hylla','1  I hylla'),('stand','2  På stand'),('gaver','3  I gaveesken')]): put(B,o(k,390),80+i*850,110,l)
B.save('samarbeid-skisse-mobil.png')
