"""The gift box as a real, lit object: python modell.py klassisk|cashew [width] [samples]   (pip install bpy; first: node band.js)
Units: 1 = 100 units in ../boks.js. x to the right, y into the box, z up; the front panel is at y = 0. Writes lys-, normal- and id-*.png to tmp."""
import bpy,math,os,sys,tempfile
from mathutils import Vector as V
YAW,PITCH=math.radians(11.5),math.radians(6); K=sys.argv[1]; BR=int(sys.argv[2]) if len(sys.argv)>2 else 1800; SP=int(sys.argv[3]) if len(sys.argv)>3 else 96
D=os.path.dirname(os.path.abspath(__file__))+'/../'; T=tempfile.gettempdir()+'/'
JAR={'klassisk':['sunntella','mandelykke','cashewdrom'],'cashew':['matcha-c','cashewdrom-c','jordbaer-c']}[K]
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
rgb=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))+(1,)
def mat(navn):
    m=bpy.data.materials.new(navn); m.use_nodes=True; n=m.node_tree.nodes; return m,n,m.node_tree.links.new,n['Principled BSDF']
def kraft(navn,akse,lys='#d2a673',mork='#a67a4a',rille=1):
    """open corrugated kraft: flutes across `akse`, long fibres, dark and light flecks"""
    m,n,l,p=mat(navn); tc=n.new('ShaderNodeTexCoord'); sep=n.new('ShaderNodeSeparateXYZ'); l(tc.outputs['Object'],sep.inputs[0])
    def N(skala,detalj=3):
        mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=skala; l(tc.outputs['Object'],mp.inputs[0]); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; t.inputs['Detail'].default_value=detalj; l(mp.outputs[0],t.inputs['Vector']); return t.outputs[0]
    def M(op,a,b=0.,c=0.):
        q=n.new('ShaderNodeMath'); q.operation=op
        for i,x in enumerate((a,b,c)):
            if hasattr(x,'links'): l(x,q.inputs[i])
            else: q.inputs[i].default_value=x
        return q.outputs[0]
    ax='XYZ'.index(akse); langs=[2.5,2.5,2.5]; langs[ax]=1.5
    vugg=M('MULTIPLY',N((.8,.8,1.4)),.05); fase=M('MULTIPLY',M('ADD',sep.outputs[ax],vugg),2*math.pi/.098); bolge=M('MULTIPLY_ADD',M('SINE',fase),.5,.5); bolge=M('POWER',bolge,.6)
    sf=[7,7,7]; sf['XYZ'.index(akse)]=60; fiber=N(tuple(sf)); flekk=N((48,48,30),2); sky=N((.9,.9,.9),2)
    v=M('MULTIPLY_ADD',bolge,.62*rille,.30*rille+.55*(1-rille)); v=M('ADD',v,M('MULTIPLY',M('SUBTRACT',fiber,.5),.55)); v=M('ADD',v,M('MULTIPLY',M('SUBTRACT',sky,.5),.5))
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=rgb(mork); r.color_ramp.elements[1].color=rgb(lys); r.color_ramp.elements[0].position=.12; r.color_ramp.elements[1].position=.85; l(v,r.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l(M('MULTIPLY',M('GREATER_THAN',flekk,.69),.55),mx.inputs[0]); l(r.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=rgb('#6d4a28'); l(mx.outputs[2],p.inputs['Base Color'])
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.75; b.inputs['Distance'].default_value=.028; l(M('ADD',M('MULTIPLY',bolge,rille),M('MULTIPLY',fiber,.35)),b.inputs['Height']); l(b.outputs[0],p.inputs['Normal'])
    p.inputs['Roughness'].default_value=.86; p.inputs['Specular IOR Level'].default_value=.2; return m
def sateng(navn,h,r=.34):
    m,n,l,p=mat(navn); p.inputs['Base Color'].default_value=rgb(h); p.inputs['Roughness'].default_value=r; p.inputs['Anisotropic'].default_value=.6; p.inputs['Sheen Weight'].default_value=.25; p.inputs['Specular IOR Level'].default_value=.55
    uv=n.new('ShaderNodeUVMap'); w=n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=9; l(uv.outputs[0],w.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.10; b.inputs['Distance'].default_value=.01; l(w.outputs[1],b.inputs['Height']); l(b.outputs[0],p.inputs['Normal']); return m
def bilde(navn,fil,ru,coat=0.):
    m,n,l,p=mat(navn); t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(fil); t.extension='EXTEND'; l(t.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=ru; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.06; return m
KX,KY,KM,KL=kraft('kraftx','X'),kraft('krafty','Y'),kraft('mork','X','#a67c4e','#744f2b'),kraft('glatt','X','#d8b080','#b58a59',0)
nr=0
def ob(navn,verts,flater,m,uv=None,glatt=False):
    me=bpy.data.meshes.new(navn); me.from_pydata([tuple(v) for v in verts],[],flater); me.update(); o=bpy.data.objects.new(navn,me); S.collection.objects.link(o); me.materials.append(m)
    if uv:
        u=me.uv_layers.new()
        for lp in me.loops: u.data[lp.index].uv=uv(lp.vertex_index)
    if glatt: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return merk(o)
def merk(o):
    global nr; nr+=1; o.color=((nr*37%97)/97,(nr*61%89)/89,(nr*23%83)/83,1); return o
def tykk(o,t,off=-1,bev=.012):
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=t; s.offset=off; s.use_even_offset=True
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
    return o
def plate(navn,ringer,y,t,m,kant=.012):
    """a flat die-cut sheet in the x-z plane at depth y, with holes"""
    c=bpy.data.curves.new(navn,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=t/2-kant; c.bevel_depth=kant; c.bevel_resolution=2; c.offset=-kant
    for r in ringer:
        s=c.splines.new('POLY'); s.points.add(len(r)-1); s.use_cyclic_u=True
        for p,(x,z) in zip(s.points,r): p.co=(x,z,0,1)
    o=bpy.data.objects.new(navn,c); S.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o=bpy.context.object
    for v in o.data.vertices: v.co=(v.co.x,y-v.co.z,v.co.y)
    o.data.materials.clear(); o.data.materials.append(m); o.select_set(False); return merk(o)
def rund(x0,z0,x1,z1,r,n=12):
    return [(cx+r*math.cos(a),cz+r*math.sin(a)) for cx,cz,a0 in ((x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)) for a in [math.radians(a0+90*i/n) for i in range(n+1)]]
def vindu(c,d=0.):
    w=1.12-d; b=[(c-w,.52+d),(c+w,.52+d),(c+w,3.23)]; P=[V((c+w-.14*(1-d),3.40-d*.6)),V((c+.62,3.74-d)),V((c-.62,3.74-d)),V((c-w+.14*(1-d),3.40-d*.6))]
    for i in range(21):
        t=i/20; q=P[0]*(1-t)**3+P[1]*3*t*(1-t)**2+P[2]*3*t*t*(1-t)+P[3]*t**3; b.append((q.x,q.y))
    return b+[(c-w,3.23)]
CX=(-2.85,0,2.85); B,H,DY=4.66,4.80,2.5; RY,RZ,RX=1.25,5.72,3.42                    # half width, wall height, depth; the ridge
# --- box
plate('front',[[(-B,0),(B,0),(B,H),(-B,H)]]+[vindu(c) for c in CX],.045,.09,KX)
plate('innside',[[(-B+.1,.1),(B-.1,.1),(B-.1,H-.1),(-B+.1,H-.1)]]+[vindu(c,.075) for c in CX],.125,.06,KL)
for s in (-1,1): tykk(ob('side',[(s*B,.0,0),(s*B,DY,0),(s*B,DY,H),(s*B,0,H)],[(0,1,2,3)] if s>0 else [(3,2,1,0)],KY),.09)
ob('bak',[(-B,DY,0),(B,DY,0),(B,DY,H),(-B,DY,H)],[(0,1,2,3)],KM); ob('bunn',[(-B,0,.4),(B,0,.4),(B,DY,.4),(-B,DY,.4)],[(0,1,2,3)],KM); ob('lokk',[(-B,0,H-.02),(B,0,H-.02),(B,DY,H-.02),(-B,DY,H-.02)],[(0,1,2,3)],KM)
# --- roof: two slopes to the ridge, gable ends folded in along a crease, the rounded ears behind
for y0,sn in ((0,1),(DY,-1)): tykk(ob('tak',[(-B,y0,H),(B,y0,H),(RX,RY-.05*sn,RZ),(-RX,RY-.05*sn,RZ)],[(0,1,2,3)] if sn>0 else [(3,2,1,0)],KX),.08)
for s in (-1,1):
    a,b,c,m=(s*B,0,H),(s*B,DY,H),(s*(RX+.02),RY,RZ+.34),(s*(B-.62),RY,H+.12)
    tykk(ob('gavl',[a,b,c,m],[(0,3,2),(3,1,2),(0,1,3)] if s<0 else [(2,3,0),(2,1,3),(3,1,0)],KY),.07)
    tykk(ob('brett',[(s*B,0,H),(s*(B-.02),.16,H+.02),(s*(RX-.04),RY+.02,RZ+.36),(s*(RX-.10),RY-.16,RZ+.24)],[(0,1,2,3)] if s>0 else [(3,2,1,0)],KL),.07,0)
    e=[(s*3.05,H+.1),(s*4.30,H+.1)]+[(s*(3.72+.62*math.cos(math.radians(t))),5.42+.62*math.sin(math.radians(t))) for t in range(0,91,9)]+[(s*3.05,6.04)]
    plate('ore',[e if s>0 else e[::-1]],RY+.12,.08,KM)
# --- handle with the hand hole
top=7.14; haandtak=[(-RX,RZ-.12),(RX,RZ-.12),(RX-.02,6.0),(RX-.17,6.12),(RX-.27,6.32)]+[(RX-.27-.46+.46*math.cos(math.radians(t)),top-.46+.46*math.sin(math.radians(t))) for t in range(0,91,9)]
haandtak+=[(-x,z) for x,z in haandtak[:1:-1]]
plate('haandtak',[haandtak,rund(-1.22,5.86,1.22,6.52,.32)],RY,.13,KX,.02)
# --- paper band
bnd=bilde('band',T+f'band-{K}.png',.62); f=.035; z0,z1=3.92,4.81
tykk(ob('band',[(-B-f,-f,z0),(B+f,-f,z0),(B+f,-f,z1),(-B-f,-f,z1)],[(0,1,2,3)],bnd,lambda i:((0,0),(1,0),(1,1),(0,1))[i]),.02,-1,0)
for s in (-1,1): tykk(ob('bandside',[(s*(B+f),-f,z0),(s*(B+f),DY+f,z0),(s*(B+f),DY+f,z1),(s*(B+f),-f,z1)],[(0,1,2,3)] if s>0 else [(3,2,1,0)],bnd,lambda i:((.01,0),(.09,0),(.09,1),(.01,1))[i]),.02,-1,0)
# --- jars: the wrapped label pictures (../glass) laid on turned glass
for c,j in zip(CX,JAR):
    w,h,z=2.46,3.32,.38; r=w/2; q=lambda px,py:(r*px,z+h*(1-py))
    pr=[(0,0.),(.86,1.),(.90,.985),(.905,.96),(.905,.125),(.87,.105),(.87,.096),(.99,.096),(1.0,.085),(1.0,.012),(.985,.003),(0,.0)][1:]; n=72; vs=[]; fl=[]
    for px,py in pr:
        rr,zz=q(px,py)
        vs+=[(c-.12+rr*math.sin(2*math.pi*i/n),RY-rr*math.cos(2*math.pi*i/n),zz) for i in range(n)]
    fl=[(a*n+i,a*n+(i+1)%n,(a+1)*n+(i+1)%n,(a+1)*n+i) for a in range(len(pr)-1) for i in range(n)]
    o=ob('glass-'+j,vs,fl,bilde(j,D+f'glass/{j}.webp',.45,1.),lambda i,vs=vs,c=c:(((vs[i][0]-c+.12)*math.cos(YAW)+(vs[i][1]-RY)*math.sin(YAW))/w+.5,(vs[i][2]-z)/h),True)
    o.modifiers.new('e','EDGE_SPLIT').split_angle=math.radians(35)
# --- ribbon and bow
def kurve(P,n=90):
    ut=[]; Q=[2*V(P[0])-V(P[1])]+[V(p) for p in P]+[2*V(P[-1])-V(P[-2])]
    for i in range(1,len(Q)-2):
        for k in range(n//(len(P)-1)):
            t=k/(n//(len(P)-1)); a,b,c,d=Q[i-1:i+3]; ut.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return ut+[V(P[-1])]
def baand(navn,P,bredde,retning,m,t=.014,n=90,smal=None,bue=.0):
    """a ribbon along the points P; `retning(s)` is the direction of its width"""
    C=kurve(P,n); L=len(C); vs=[]; W=5
    for i,p in enumerate(C):
        s=i/(L-1); d=V(retning(s)).normalized(); tan=(C[min(i+1,L-1)]-C[max(i-1,0)]).normalized(); d=(d-tan*d.dot(tan)).normalized(); nn=tan.cross(d); b=bredde*(smal(s) if smal else 1)
        for k in range(W): u=k/(W-1)*2-1; vs.append(p+d*u*b/2+nn*bue*(1-u*u)*b)
    fl=[(i*W+k,i*W+k+1,(i+1)*W+k+1,(i+1)*W+k) for i in range(L-1) for k in range(W-1)]
    o=ob(navn,vs,fl,m,lambda i:(i%W/(W-1),i//W/12),True); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=t; s.offset=0; return o
OR=sateng('oransje','#f26a1c')
zb=5.36; hoyde=lambda x:zb+.035*math.cos(x*.42); skr=lambda z:(z-H)/(RZ-H)*(RY-.05)-.05        # lies on the slope, under the handle
baand('omkrets',[(x,skr(hoyde(x)),hoyde(x)) for x in (-4.05,-3,-1.8,-.6,.6,1.8,3,4.05)],.30,lambda s:(0,RY-.05,RZ-H),OR,.016,140,None,.015)
if K=='klassisk':
    P=[(-.62,1.75,5.72),(-.46,1.30,5.98),(-.34,1.02,5.90),(-.10,.66,5.52),(.45,.34,5.16),(1.20,.22,5.04),(1.98,.34,5.26),(2.52,.66,5.80),(2.76,.98,6.55),(2.80,1.13,7.04),(2.80,1.25,7.17),(2.80,1.37,7.04),(2.78,1.42,6.3)]
    L=kurve(P,220); tn=lambda s:(L[min(int(s*(len(L)-1))+1,len(L)-1)]-L[max(int(s*(len(L)-1))-1,0)]).normalized()
    vri=lambda s:V((0,-1,.55*math.sin(s*7.5-.6)))                                      # it turns a little on its way, so the light runs along it
    baand('sloyfeband',P,.33,lambda s:V((1,0,0)) if s>.70 else tn(s).cross(vri(s)).lerp(V((1,0,0)),max(0,(s-.58)/.12)),OR,.014,220,None,.02)
GU=sateng('gull','#ffb52e',.22); import random; R=random.Random(4)
for ring,(ant,lengde,opp) in enumerate(((13,.80,.0),(11,.68,.45),(8,.52,.85),(4,.34,1.2))):    # a star bow behind the hand hole
    for i in range(ant):
        a=2*math.pi*(i+ring*.5)/ant+R.uniform(-.09,.09); ut=V((math.cos(a)*math.cos(opp),-math.sin(opp)*.75,math.sin(a)*math.cos(opp))).normalized(); o=V((0,RY+.74,5.96)); L=lengde*R.uniform(.92,1.07)
        sd=V((-math.sin(a),0,math.cos(a))); fr=sd.cross(ut).normalized(); fr=fr if fr.y<0 else -fr
        for skift,k0 in ((0,1.),(1,.97)): baand('sloyfe',[o,o+ut*L*.5+fr*(.02+.13*skift),o+ut*L*k0+fr*.012*skift],.27,lambda s,sd=sd:sd,GU,.006,24,lambda s:(.45+.55*min(1,s*2.2))*(1 if s<.78 else 1-(s-.78)*3.6),.03)
# --- light: a low sun from the upper left, warm sky, a little cool bounce from the fjord
def lys(type,ener,farge,rot,str_=None,loc=(0,0,0),blank=1.):
    d=bpy.data.lights.new('l',type); d.energy=ener; d.specular_factor=blank; d.color=farge
    if type=='SUN': d.angle=math.radians(5)
    else: d.shape='RECTANGLE'; d.size,d.size_y=str_
    o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=[math.radians(r) for r in rot]
lys('SUN',2.9,(1,.86,.66),(50,0,-40)); lys('AREA',420,(1,.93,.82),(78,0,-28),(2.2,7),(-6,-9,7)); lys('AREA',260,(1,.9,.7),(90,0,0),(3,2),(0,-6,7),0.); lys('AREA',35,(.80,.92,1),(95,0,42),(6,5),(10,-7,1.5))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.88,.72,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
# --- camera: from a little to the right and above, long lens
yaw,pitch,avst=YAW,PITCH,90; sikte=V((0,1.0,3.62)); c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co
co.location=sikte+V((math.sin(yaw)*math.cos(pitch),-math.cos(yaw)*math.cos(pitch),math.sin(pitch)))*avst; co.rotation_euler=(sikte-co.location).to_track_quat('-Z','Y').to_euler(); co.rotation_euler.rotate_axis('Z',math.radians(-.55)); c.sensor_width=36; c.lens=36*avst/10.6
S.render.engine='CYCLES'; S.cycles.samples=SP; S.cycles.use_denoising=True; S.cycles.device='CPU'; S.render.film_transparent=True; S.render.resolution_x=BR; S.render.resolution_y=round(BR*.80); S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'; S.view_settings.look='None'
S.render.filepath=T+f'lys-{K}.png'; bpy.ops.render.render(write_still=True)
for o in S.objects:                                                               # the blue of the part picture says what it is made of
    if o.type=='MESH': n=o.data.materials[0].name; o.color[2]=1. if n in ('kraftx','krafty','mork','glatt') else .75 if n=='oransje' else .5 if n=='gull' else 0.
# --- helper pictures for the ink: true normals, and one colour per part
S.cycles.use_denoising=False; S.cycles.samples=12; S.view_settings.view_transform='Raw'
for navn in ('normal','id'):
    m=bpy.data.materials.new(navn); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links.new; e=n.new('ShaderNodeEmission'); l(e.outputs[0],n['Material Output'].inputs[0])
    if navn=='id': l(n.new('ShaderNodeObjectInfo').outputs['Color'],e.inputs[0])
    else:
        q=n.new('ShaderNodeVectorMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=(.5,)*3; q.inputs[2].default_value=(.5,)*3; l(n.new('ShaderNodeNewGeometry').outputs['Normal'],q.inputs[0]); l(q.outputs[0],e.inputs[0])
    bpy.context.view_layer.material_override=m; S.render.filepath=T+f'{navn}-{K}.png'; bpy.ops.render.render(write_still=True)
