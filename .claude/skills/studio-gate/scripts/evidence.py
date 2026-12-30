"""Evidence for the studio gate.  python3 evidence.py CLIP OUTDIR [drawings per second, default 12]"""
import sys,os,glob,subprocess,tempfile,numpy as np
from PIL import Image,ImageDraw,ImageEnhance,ImageFilter
clip,out=sys.argv[1:3];fps=float(sys.argv[3]) if len(sys.argv)>3 else 12.;os.makedirs(out,exist_ok=True)
with tempfile.TemporaryDirectory() as d:
    subprocess.run(['ffmpeg','-loglevel','error','-i',clip,'-vf',f'fps={fps}:round=down,scale=360:-2',f'{d}/%04d.png'],check=True)
    F=[Image.open(f).convert('RGB').copy() for f in sorted(glob.glob(d+'/*.png'))]
n=len(F);w,h=F[0].size
def sheet(I,name,tw,cols,lab=True):
    th=int(h*tw/w);P=Image.new('RGB',(cols*(tw+4),((len(I)-1)//cols+1)*(th+4)),'white')
    for k,(i,im) in enumerate(I):
        x,y=k%cols*(tw+4),k//cols*(th+4);P.paste(im.resize((tw,th),1),(x,y))
        if lab: ImageDraw.Draw(P).text((x+4,y+3),f'{i}  {i/fps:.1f}s',fill='white',stroke_width=2,stroke_fill='black')
    P.save(f'{out}/{name}.png')
wall=1100 if h>w else 700
for old in glob.glob(out+'/strip-*.png'): os.remove(old)
for p,s in enumerate(range(0,n,24)): sheet([(i,F[i]) for i in range(s,min(n,s+24))],f'strip-{p+1}',240,8)
key=[int(round(k)) for k in np.linspace(0,n-1,min(n,16))]
sheet([(i,ImageEnhance.Contrast(ImageEnhance.Brightness(F[i]).enhance(.8)).enhance(.72)) for i in key],'phone',120,8,False)
sheet([(i,F[i].convert('L').convert('RGB')) for i in key],'grey',240,8)
sheet([(n-2,F[-2]),(n-1,F[-1]),(0,F[0]),(1,F[1])],'seam',360,4)
# small light things (snow, sparks, grain) are filtered away, so the jumps found are those of the figure
S=np.stack([np.asarray(f.convert('L').filter(ImageFilter.MinFilter(9)).resize((90,int(90*h/w)),3),np.float32) for f in F])
def change(a,b): return float(np.abs(a-b).mean())
D=np.array([change(S[k],S[(k+1)%n]) for k in range(n)]);m=np.median(D);print(f'{n} drawings, {n/fps:.1f} s, median change {m:.2f}')
for k in range(n):
    near=np.median(D[[(k+j)%n for j in(-3,-2,-1,1,2,3)]])
    if D[k]>max(2.2*near,near+1.5): print(f'  jump {k}->{(k+1)%n} at {k/fps:.1f}s: {D[k]:.1f} (around it {near:.1f})')
print(f'loop seam {n-1}->0: {D[-1]:.2f}');print('brightness of each second:',[round(float(S[int(s*fps):int((s+1)*fps)].mean())) for s in range(int(np.ceil(n/fps)))])
