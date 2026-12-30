import numpy as np,json
from PIL import Image
I=json.load(open('ut2/info.json'))['d'];P=Image.open('ut2/rom-d.png').convert('RGBA');A=Image.open('ut2/ark-d.png');W,H=P.size;x,y,w,h=I['ark']
v=[]
for i,n in((0,0),(1,5),(2,8),(3,11),(4,14)):
    f=A.crop((n%5*I['fw'],n//5*I['fh'],(n%5+1)*I['fw'],(n//5+1)*I['fh'])).resize((round(w*W/100),round(h*H/100)),1);p=P.copy();p.alpha_composite(f,(round(x*W/100),round(y*H/100)))
    c=p.convert('RGB').crop((1773,1130,2313,1670));c.resize((1536,1536),1).save(f'under{i}.png');v.append(np.asarray(c.resize((500,500),1)))
Image.fromarray(np.hstack(v)).save('se.png')
