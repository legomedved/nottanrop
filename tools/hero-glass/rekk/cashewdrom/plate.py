from PIL import Image,ImageChops
import sys
C='/home/user/nottanrop/assets/produktunivers/cashewdrom/nan-hero-cashewdrom-'
def cover(im,w,h):
    k=max(w/im.width,h/im.height);im=im.resize((round(im.width*k),round(im.height*k)),1);x=(im.width-w)//2;y=(im.height-h)//2;return im.crop((x,y,x+w,y+h))
def contain(im,w,h):
    k=min(w/im.width,h/im.height);return im.resize((round(im.width*k),round(im.height*k)),1)
def lag(W,H,L):
    o=Image.new('RGB',(W,H),(43,54,52))
    for f,b,m in L:
        x,y,w,h=[round(v) for v in(b[0]*W/100,b[1]*H/100,b[2]*W/100,b[3]*H/100)];i=Image.open(C+f).convert('RGBA')
        i=contain(i,w,h) if m=='c' else cover(i,w,h);x+=(w-i.width)//2;y+=(h-i.height)//2
        if m=='x':
            g=o.crop((x,y,x+i.width,y+i.height));q=ImageChops.multiply(g,i.convert('RGB'));o.paste(q,(x,y),i.getchannel('A'))
        else:o.paste(i,(x,y),i)
    return o
D=[('vietnam-desktop-2x.webp',(80.1,21.8,19.9,46.2),'o'),('fjordplate-natt-desktop.webp',(80.1,39.7,19.9,10.3),'x'),('rom-desktop-2x.webp',(0,0,100,100),'o')]
F=[('heltnotta.webp',(65.1,30.8,12,10.46),'c'),('glass-2x.webp',(61.66,60.65,9.51,20.06),'c')]
M=[('vietnam-mobil.webp',(59,40,41,40),'o'),('fjordplate-natt-mobil.webp',(59,50,41,8),'x'),('rom-mobil.webp',(0,0,100,100),'o')]
MF=[('heltnotta.webp',(15,44.2,34,11.07),'c'),('glass-2x.webp',(34.66,75.07,28.67,22.59),'c')]
if __name__=='__main__':
    r=Image.open(C+'rom-desktop-2x.webp');W,H=r.size;print(W,H)
    lag(W,H,D).save('tom.png');lag(W,H,D+F).save('full.png');lag(752,1546,M).save('m-tom.png');lag(752,1546,M+MF).save('m-full.png')
