from h import hent
import numpy as np, math, concurrent.futures as cf
V=(10.59198,59.73243); 
az=np.arange(170,300.01,0.25); d=200*1.045**np.arange(0,115); d=d[d<30000]
pts=[]
for a in az:
    for r in d:
        pts.append((V[0]+r*math.sin(math.radians(a))/56100, V[1]+r*math.cos(math.radians(a))/111320))
b=[pts[i:i+50] for i in range(0,len(pts),50)]
with cf.ThreadPoolExecutor(10) as ex: r=list(ex.map(lambda x:hent(x,None),b))
z=np.array([np.nan if v is None else v for x in r for v in x],float).reshape(len(az),len(d))
np.savez("pano.npz",az=az,d=d,z=z); print(z.shape,np.isnan(z).mean(),np.nanmax(z))
