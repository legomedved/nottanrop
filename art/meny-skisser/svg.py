import numpy as np, json
p=np.load("pano.npz"); az,d,z=p["az"],p["d"],np.nan_to_num(p["z"],nan=0)
eye=4.0; ang=np.degrees(np.arctan2(z-d**2/(2*6371000)*0.87-eye,d)); land=z>0.5
A0,A1,W,WL,EX=183.0,263.0,1440,200,1.5; S=W/(A1-A0)
sel=(az>=A0-1)&(az<=A1+1)
def band(lo,hi):
    m=(d>=lo)&(d<hi); a=np.where(land[:,m],ang[:,m],-9).max(1)
    a=np.where(a<0,0,a)
    k=np.convolve(a,[.25,.5,.25],"same")
    return k
out=[]
cols=[(7000,31000,"#98B8AF",0),(3000,7000,"#B8BE6E",0),(950,3000,"#7FA233",1),(0,950,"#668229",1)]
for lo,hi,c,ink in cols:
    a=band(lo,hi)[sel]; x=(az[sel]-A0)*S; y=WL-a*S*EX
    if a.max()<=0: continue
    pts=" ".join("%.1f,%.1f"%(X,Y) for X,Y in zip(x,y))
    out.append('<polygon points="%.1f,%d %s %.1f,%d" fill="%s"%s/>'%(x[0],WL+2,pts,x[-1],WL+2,c,' stroke="#1B1108" stroke-width="2.2" stroke-linejoin="round"' if ink else ''))
    if ink: # halftone shadow on right-facing slopes: polygon shifted
        out.append('<polygon points="%.1f,%d %s %.1f,%d" fill="url(#lp)" opacity=".55" clip-path="url(#k%d)"/>'%(x[0],WL,pts,x[-1],WL,lo))
        out.insert(len(out)-2,'<clipPath id="k%d"><polygon points="%.1f,%d %s %.1f,%d" transform="translate(9 10)"/></clipPath>'%(lo,x[0],WL+40,pts,x[-1],WL+40))
    i=a.argmax(); print(lo,hi,"peak %.2f° az %.1f x %.0f h %.0fpx"%(a.max(),az[sel][i],x[i],a.max()*S*EX))
svg=('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 460" preserveAspectRatio="xMaxYMax slice"><defs>'
 '<pattern id="lp" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="1.6" fill="#1B1108"/></pattern>'
 '<pattern id="vp" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.5" cy="4.5" r="1.9" fill="#98B8AF"/></pattern>'
 '<linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="vm"><rect y="200" width="1440" height="260" fill="url(#vg)"/></mask></defs>'
 '<rect y="200" width="1440" height="260" fill="#BEE6DB"/><rect y="200" width="1440" height="260" fill="url(#vp)" mask="url(#vm)"/>'
 +"".join(out)+
 '<path d="M0 201H1440" stroke="#1B1108" stroke-width="2"/>'
 '<g stroke="#FBF7F3" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M120 222h90M260 240h150M520 216h70M640 250h170M880 226h110M980 262h190M300 290h210M60 330h160M700 318h230"/></g></svg>')
open("../m/land.svg","w").write(svg); print(len(svg))
