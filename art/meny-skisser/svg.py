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
cols=[(7000,31000,"#98B8AF",0),(3000,7000,"#B8BE6E",0),(950,3000,"#668229",1),(0,950,"#668229",2)]
for lo,hi,c,ink in cols:
    a=band(lo,hi)[sel]; x=(az[sel]-A0)*S; y=WL-a*S*EX
    if a.max()<=0: continue
    x0,y0=x.copy(),y.copy()
    rng=np.random.default_rng(lo+7)
    if ink:
        xs=np.arange(x[0],x[-1],3.2); ys=np.interp(xs,x,y); hh=WL-ys
        t=rng.uniform(1.5,6.5,len(xs))*np.clip(hh/14,0,1)*(1.5 if ink==2 else 1); t[::2]*=.15; x,y=xs,ys-t
    pts=" ".join("%.1f,%.1f"%(X,Y) for X,Y in zip(x,y))
    P='%.1f,%d %s %.1f,%d'%(x[0],WL+2,pts,x[-1],WL+2)
    out.append('<polygon points="%s" fill="%s"/>'%(P,c))
    if not ink:  # far land: a few soft ridge strokes so it reads as wooded hills, not a flat shape
        d_=[];
        for X in np.arange(x0[0],x0[-1],7):
            Y=np.interp(X,x0,y0); h=WL-Y
            if h>5: d_.append("M%.1f %.1fl1.6 %.1f"%(X+rng.uniform(-2,2),Y+rng.uniform(2,h*.5),rng.uniform(2,4)))
        out.append('<path d="%s" stroke="%s" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".55"/>'%("".join(d_),"#668229" if lo<7000 else "#4C5C57"))
        continue
    # forest: rows of spruces, sunlit on the left, in shade on the right; bigger on the nearer shore
    sz=(7.5,12.5) if ink==2 else (4.5,7.5); dk=[];lt=[];tr=[]
    ry=sz[0]*1.15
    for row in np.arange(0,120,ry):
        for X in np.arange(x0[0]+(row%2)*sz[0]*.5,x0[-1],sz[0]*1.05):
            Yt=np.interp(X,x0,y0); Y=Yt+row+rng.uniform(-2,2)
            if Y>WL-3 or WL-Yt<6: continue
            q=rng.uniform(*sz)*.5; X2=X+rng.uniform(-1.5,1.5); hgt=q*rng.uniform(2.3,3.1)
            dk.append("M%.1f %.1fl%.1f %.1fh%.1fz"%(X2,Y,q,hgt,-q))
            lt.append("M%.1f %.1fl%.1f %.1fh%.1fz"%(X2,Y,-q,hgt,q))
            if rng.random()<.3: tr.append("M%.1f %.1fl%.1f %.1fl%.1f %.1f"%(X2,Y,-q*.8,hgt*.75,q*1.5,-hgt*.1))
    out.append('<clipPath id="k%d"><polygon points="%s"/></clipPath>'%(lo,P))
    out.append('<g clip-path="url(#k%d)"><path d="%s" fill="#7FA233"/><path d="%s" fill="#334114"/><path d="%s" stroke="#1B1108" stroke-width=".9" fill="none" opacity=".8"/>'%(lo,"".join(lt),"".join(dk),"".join(tr)))
    # bare rock along the water, as on every Oslofjord shore
    rk=[]
    for X in np.arange(x0[0],x0[-1],rng.uniform(16,22)):
        if WL-np.interp(X,x0,y0)>8:
            w=rng.uniform(10,26); h=rng.uniform(3,6.5); rk.append("M%.1f %dq%.1f %.1f %.1f 0z"%(X,WL+1,w/2,-h*2,w))
    out.append('<path d="%s" fill="#C49A6C" stroke="#1B1108" stroke-width="1.1"/></g>'%"".join(rk))
    out.append('<polygon points="%s" fill="none" stroke="#1B1108" stroke-width="2.3" stroke-linejoin="round"/>'%P)
    i=a.argmax(); print(lo,hi,"peak x %.0f"%(x0[i]))
svg=('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 460" preserveAspectRatio="xMaxYMax slice"><defs>'
 '<pattern id="lp" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="1.6" fill="#1B1108"/></pattern>'
 '<pattern id="vp" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.5" cy="4.5" r="1.9" fill="#98B8AF"/></pattern>'
 '<linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="vm"><rect y="200" width="1440" height="260" fill="url(#vg)"/></mask></defs>'
 '<filter id="lw" x="-2%" y="-10%" width="104%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -11 8.6" result="h"/><feComposite in="d" in2="h" operator="in"/></filter>'
 '<rect y="200" width="1440" height="260" fill="#BEE6DB"/><rect y="200" width="1440" height="260" fill="url(#vp)" mask="url(#vm)"/>'
 +'<g filter="url(#lw)">'+"".join(out)+"</g>"+
 '<path d="M0 201H1440" stroke="#1B1108" stroke-width="2.4" filter="url(#lw)"/>'
 '<g stroke="#FBF7F3" stroke-linecap="round" fill="none" filter="url(#lw)"><path stroke-width="3" d="M110 224q22-5 44 0t44 0M250 242q36-6 72 0t72 0M520 217q18-4 36 0t36 0M640 252q40-6 80 0t80 0M900 228q26-5 52 0t52 0M300 292q50-7 100 0t100 0M60 334q40-6 80 0t80 0M700 320q55-7 110 0t110 0"/><path stroke-width="2" d="M180 262q20-4 40 0M480 276q30-5 60 0M840 286q24-4 48 0M1010 250q20-4 40 0"/></g>'
 '<g stroke="#1B1108" stroke-width="1.3" stroke-linejoin="round"><path d="M968 199v-8l6-5 6 5v8z" fill="#E23C2E"/><path d="M986 199v-6l5-4 5 4v6z" fill="#FBF7F3"/><path d="M1216 199v-7l5.500-4.500 5.500 4.500v7z" fill="#E23C2E"/><path d="M962 200h40M1211 200h20" stroke-width="1.6"/></g>'
 '<g stroke="#1B1108" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M612 236h34l-5 8h-24z" fill="#FBF7F3"/><path d="M630 236v-40l17 34z" fill="#FBF7F3"/><path d="M628 236v-34l-11 28z" fill="#F5E0C6"/></g>'
 '<g stroke="#98B8AF" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9"><path d="M40 208h120M230 206h260M600 209h90M760 206h200M1040 208h160M1260 206h140"/></g>'
 '</g></svg>')
open("../m/land.svg","w").write(svg); print(len(svg))
