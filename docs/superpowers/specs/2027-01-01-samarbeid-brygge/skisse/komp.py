from PIL import Image,ImageDraw,ImageFilter
import json,sys
B=json.load(open('plass.json'));S=2;Z=4
OFF={'vaar':(0,0),'hylla':(0,0),'stand':(0,0),'gaver':(0,0)}
OFF.update(json.load(open('flytt.json')))
aqua=[(800,0),(1536,0),(1536,478),(1325,473),(1250,485),(1200,492),(1150,497),(1100,499.5),(1050,500),(1000,498),(950,490),(900,471),(850,441),(820,410)]
oransj=[(500,0),(1100,0),(1100,505),(955,523),(900,530),(850,535),(800,537),(750,535),(700,530),(650,520),(600,503),(573,487),(500,440)]
inA=[(905,462),(985,436),(1100,434),(1200,449),(1300,468),(1200,492),(1050,500),(950,490)];inO=[(592,498),(590,478),(690,446),(770,454),(900,500),(945,521),(800,537),(700,530)]
base=Image.open('../brygge/pier.png').convert('RGB').resize((3072,1536),Image.LANCZOS)
def poly(p,blur=0):
    m=Image.new('L',(3072*2,1536*2),0);ImageDraw.Draw(m).polygon([(x*S*2,y*S*2) for x,y in p],fill=255);m=m.resize((3072,1536),Image.LANCZOS);return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
MA,MO,SA,SO=poly(aqua),poly(oransj),poly(inA,5),poly(inO,5);dark=Image.new('RGB',base.size,(42,26,16))
def kant(im,a,M): # a soft shade where the load goes down behind the rail
    from PIL import ImageChops
    up=ImageChops.offset(M,0,-16);b=ImageChops.subtract(M,up).filter(ImageFilter.GaussianBlur(5));b=ImageChops.multiply(b,a);return Image.composite(ImageChops.multiply(im,Image.new('RGB',im.size,(150,104,74))),im,b)
def legg(im,k,M,SH):
    im=Image.composite(dark,im,SH.point(lambda v:int(v*.62)));c=Image.open(f'last-{k}.png').convert('RGBA');c=c.convert('RGBa').resize((c.width*S//Z,c.height*S//Z),Image.LANCZOS).convert('RGBA');L=Image.new('RGBA',base.size);x,y=B[k]['r'][:2];dx,dy=OFF[k];L.paste(c,(int((x+dx)*S),int((y+dy)*S)));a=L.getchannel('A');from PIL import ImageChops
    return Image.composite(L.convert('RGB'),im,ImageChops.multiply(a,M)).copy() if not SH else kant(Image.composite(L.convert('RGB'),im,ImageChops.multiply(a,M)),ImageChops.multiply(a,M),M)
for k in ['hylla','stand','gaver']:
    im=legg(base,k,MA,SA);im=legg(im,'vaar',MO,SO);im.save(f'../brygge/scene-{k}.png')
T=Image.new('RGB',(1700,3*640),'#222')
for i,k in enumerate(['hylla','stand','gaver']): T.paste(Image.open(f'../brygge/scene-{k}.png').crop((1060,660,2760,1300)),(0,i*640))
T.save('see-baat.png')
