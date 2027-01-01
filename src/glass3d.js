import * as T from 'three';
/* A jar in real 3D, printed live in the comic style (art/glass-3d/README.md): shade becomes halftone dots, edges become ink.
   window.NanGlass3D.mount(canvas, { etikett, lokk, farger, papir, sving, skjult }) → Promise<{ til(view), snu(rad), stopp() }>
   farger: the filling and the seal strip, FARGER.mandelykke unless given (the ribbon is orange on every jar).
   papir: draw the paper too (else transparent, only the jar and its shadow's dots); sving: one welcoming swing when first seen.
   aapning: the jar that opens («Ut av glasset», src/utavglasset.js). It takes no mouse or keys; the handle gets
     apne({ segl, lokk, tipp, dykk }), each 0..1: turn round and tear the seal, unscrew the lid and lay it down, look into the
     mouth, dive until the filling covers the canvas; and fyll(), the filling's colour as printed. Without aapning nothing here changes. */
const FARGER={
 // filling: light, dark, dark crumbs, pale crumbs, thin at the foot; segl: the lid label's strip; glans: glints on pale
 // surfaces; tone: how much ink texture the filling takes (a pale one looks dirty with much); fin: below 1, dots step
 // aside for fainter lettering too
 mandelykke:{lys:[.93,.60,.26],mork:[.86,.50,.18],smule:[.40,.21,.08],korn:[1.,.78,.48],fot:[.97,.78,.52],segl:[1.,.435,.13],glans:[1.,.83,.60],tone:1,fin:1},
 sunntella:{lys:[.41,.215,.12],mork:[.31,.155,.085],smule:[.18,.085,.045],korn:[.66,.43,.26],fot:[.60,.37,.22],segl:[.886,.215,.165],glans:[1.,.83,.60],tone:1,fin:1},
 cashewdrom:{lys:[.975,.875,.69],mork:[.935,.80,.585],smule:[.78,.60,.37],korn:[1.,.95,.83],fot:[.985,.92,.79],segl:[.735,.872,.775],glans:[1.,.975,.90],tone:.3,fin:.4},
 'cashewdrom-med-jordbaer':{lys:[.88,.485,.415],mork:[.79,.40,.34],smule:[.58,.12,.12],korn:[.98,.72,.61],fot:[.93,.60,.51],segl:[.886,.314,.431],glans:[1.,.90,.82],tone:.4,fin:.6,form:'g230'},
 'cashewdrom-med-matcha':{lys:[.60,.585,.355],mork:[.51,.495,.285],smule:[.27,.30,.11],korn:[.76,.74,.52],fot:[.68,.66,.44],segl:[.498,.635,.2],glans:[1.,.95,.80],tone:.6,fin:.6,form:'g230'},
 pistasjel:{lys:[.475,.52,.255],mork:[.385,.43,.19],smule:[.25,.23,.11],korn:[.68,.68,.42],fot:[.58,.61,.37],segl:[.576,.596,.345],glans:[1.,.93,.74],tone:.7,fin:.7,form:'g100'},
};
// the glass, in units of its own radius. dy: taller than the 350 g by this; LR: lid; lr: lid label (55 mm on every jar);
// Hl, y0: label height and its foot. 230 g: 63.2 mm wide, 113 high, lid 68 (art/etiketter-v8/glassbilde.py); its printed label is 149 x 58 mm (print sheet, Canva DAHYBnCHKAs)
// 100 g: 59.8 wide, 60 high, same lid; printed label 144.7 x 30.1 mm (same Canva file, page 16). An: how far round the label goes, U0: where its front is;
// s: size in the picture (a low jar fills the width, not the height)
const FORM={g100:{dy:-.94,LR:1.137,lr:.92,Hl:1.008,y0:.29,An:4.839,U0:.5,s:1.01},g350:{dy:0,LR:1.035,lr:.715,Hl:1.75,y0:.36},g230:{dy:.55,LR:1.076,lr:.87,Hl:1.832,y0:.36}};
function mount(cv, o) {
const F=o.farger||FARGER.mandelykke,M=FORM[F.form||'g350'],AP=!!o.aapning;
const R=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:!o.papir,premultipliedAlpha:true,preserveDrawingBuffer:true});
R.outputColorSpace=T.LinearSRGBColorSpace; R.autoClear=false; R.setClearColor(0,0);
const load=s=>new Promise((ok,no)=>new T.TextureLoader().load(s,t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;ok(t)},undefined,no));
const VS=`in vec3 position;in vec3 normal;in vec2 uv;uniform mat4 modelViewMatrix,projectionMatrix;uniform mat3 normalMatrix;out vec3 vN,vP,vV;out vec2 vU;void main(){vN=normalMatrix*normal;vP=position;vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vV=p.xyz;gl_Position=projectionMatrix*p;}`;
const FS=(AP?'#define AAPNING\n':'')+`precision highp float;in vec3 vN,vP,vV;in vec2 vU;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform int kind;uniform float id;uniform sampler2D map;uniform vec3 axis;// jar axis in view space (screen x, z)
uniform vec3 up,lys,mork,smule,korn,fot,segl;uniform float tone,fin,dy,ls;
#ifdef AAPNING
uniform float ap;// the jar: how open it is (no shade under a lid that is gone); the filling: how deep we are in it
uniform vec3 ls2;// the lid's own shadow: x, z, strength
#endif
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float br(float ph,float c,float w,float y,float k){float e=n3(vec3(y*7.,c*9.,k))-.5,e2=n3(vec3(y*38.,ph*26.,k+3.))-.5;float x=abs(ph-c-e*.035)/(w*(1.+e*.7));float gap=smoothstep(.26,.40,n3(vec3(y*3.1,c*21.,k+7.))+e2*.25);return smoothstep(1.,.55,x+e2*.55)*gap;}
float g(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float top=clamp(dot(n,up),0.,1.);float ph=atan(n.x,max(n.z,.001));float side=1.-top;
 // light stays with the room, not with the jar: shade grows to the right, two window glints on the left
 float sh=pow(clamp((sin(ph)-.12)/.88,0.,1.),1.25)*.66+clamp((-sin(ph)-.93)/.07,0.,1.)*.35;
 float li=.95*g(ph,-.94,.075)+.8*g(ph,-.70,.06)+.3*g(ph,-.50,.1);
 vec3 a=vec3(1.);float pt=n3(vec3(vP.y*5.,ph*4.,2.))-.5;sh=clamp(sh*(1.+pt*.35)+pt*.05*step(.02,sh),0.,1.4);
 if(kind==0){ // glass with almond butter
  float b=vP.y;vec3 q=vP;q.y*=1.25;float f1=n3(q*7.),f2=n3(q*24.),f3=n3(q*80.);
  a=mix(lys,mork,clamp(f1*.75+f2*.35-.05,0.,1.));a*=.93+.14*f3; // ground almonds: soft clouds, then crumbs
  a=mix(a,smule,smoothstep(.83,.87,n3(q*44.+4.))*.75);a=mix(a,smule,smoothstep(.83,.87,n3(q*85.+11.))*.8);a=mix(a,korn,smoothstep(.80,.86,n3(q*38.+19.))*.5);
  sh=sh*.98+tone*(.10*(1.-smoothstep(.0,.9,f1))+.05);
  float in_=smoothstep(.10,.145,b+.012*(f1-.5));a=mix(fot,a,in_);sh=mix(sh*.8+.12,sh,in_);
  sh+=1.7*smoothstep(.011,.003,abs(b-.115-.006*(f1-.5)))+.5*smoothstep(.055,.0,b);
#ifdef AAPNING
  sh+=.8*smoothstep(2.31,2.385,b-dy)*step(b-dy,2.4)+2.*step(2.57,b-dy)*(1.-ap);
#else
  sh+=.8*smoothstep(2.31,2.385,b-dy)*step(b-dy,2.4)+2.*step(2.57,b-dy);
#endif
  li=br(ph,-.93,.075,b,1.)+.95*br(ph,-.70,.05,b,2.)+.55*br(ph,-.60,.018,b,3.)+.7*br(ph,1.17,.035,b,4.)*step(.5,n3(vec3(b*2.,3.,1.)))+.16*g(ph,-.5,.2);
  li*=smoothstep(.13,.2,b);li+=.85*smoothstep(.016,.004,abs(b-.075))*br(ph,-.55,.55,ph*1.4,5.);}
 else if(kind==1){vec3 tx=texture(map,vU).rgb;float de=smoothstep(.05*fin,.22*fin,length(tx-textureLod(map,vU,4.6).rgb));float ro=smoothstep(.05,.14,tx.b-tx.g)*step(tx.b,tx.r);vec3 pa=mix(vec3(.995,.912,.80),vec3(.98,.965,.895),max(smoothstep(.02,.10,tx.b-tx.r),ro));float sa=max(tx.r,max(tx.g,tx.b))-min(tx.r,min(tx.g,tx.b));tx.g-=.075*sa*smoothstep(.75,.95,tx.r);tx.b-=.05*sa*smoothstep(.75,.95,tx.r)*(1.-ro);a=clamp(tx,0.,1.)*pa;float e=min(vU.y,1.-vU.y);a=mix(vec3(1.,.93,.82),a,smoothstep(.002,.006,e));sh*=.66*(1.-.72*de);li=(.55*br(ph,-.93,.06,vP.y,1.)+.35*g(ph,-.80,.14))*(1.-de);}
 else if(kind==2){ // black lid
  float s=n3(vP*70.),f=n3(vP*9.);a=mix(vec3(.20,.12,.075),vec3(.31,.195,.12),s*.6+f*.4);sh=0.;float r=length(vP.xz)/ls,vx=vV.x-axis.x,y=vP.y-dy;
  float ww=n3(vec3(ph*5.,y*30.,1.))-.5;
  float rim=pow(clamp((sin(ph)-.2)/.8,0.,1.),1.5)*.62;
  float st=br(ph,-.93,.05,y,11.)+.9*br(ph,-.70,.055,y,12.)*smoothstep(3.03,2.9,y)+.6*br(ph,-.80,.014,y,13.);
  float ed=smoothstep(.013,.004,abs(y-3.012+ww*.012))*(1.2*br(ph,-.75,.5,ph*2.,14.)+.75*br(ph,.75,.45,ph*2.,15.)); // brushed light along the bend
  float un=.8*smoothstep(.012,.0,abs(y-2.665))*br(ph,.1,1.2,ph*3.,16.);
  li=side*(st+rim+.24*s*(.5+.5*f))+ed+un*side;
  float az=atan(vx,-(vV.z-axis.z)),wr=n3(vec3(az*6.,r*20.,5.))-.5;
  float ring=smoothstep(.014,.004,abs(r-.885+wr*.012)),ring2=smoothstep(.012,.003,abs(r-.975+wr*.01));
  li+=top*(.20+.26*max(vx,0.)+.22*g(vx,-.75,.22)+.18*s+1.1*ring*(.25+.9*smoothstep(-.1,.9,abs(vx)))*smoothstep(.25,.45,n3(vec3(az*3.5,1.,8.)))+.9*ring2*smoothstep(.35,.55,n3(vec3(az*2.6,4.,8.))));}
 else if(kind==3){ // ribbon, uv.x runs along it, uv.y across
  float w=.5+.5*cos(vU.x*520.);a=vec3(1.,.435,.13)*(1.-.07*w);float e=abs(vU.y-.5)*2.;a=mix(a,vec3(.84,.33,.063),g(e,.86,.05)*.7);li=.85*br(ph,-.93,.07,vP.y*2.,21.)+.75*br(ph,-.70,.055,vP.y*2.,22.)+.3*g(ph,-.55,.16)+.22*g(e,.97,.03)*step(ph,.4);sh=sh*1.02+.04+.25*smoothstep(.75,1.,(1.-vU.y))*.6;}
 else if(kind==4){vec2 q=vU;vec3 tx=texture(map,q).rgb;float de=smoothstep(.04,.18,length(tx-textureLod(map,q,5.).rgb));tx.g-=.05*(max(tx.r,tx.b)-min(tx.r,tx.b))*smoothstep(.75,.95,tx.r);a=tx*mix(vec3(.995,.918,.81),vec3(.98,.965,.895),max(smoothstep(.02,.10,tx.b-tx.r),smoothstep(.05,.14,tx.b-tx.g)*step(tx.b,tx.r)));float vx=vV.x-axis.x;sh=pow(clamp((vx-.1)/.75,0.,1.),1.3)*.24*(1.-.9*de);li=.42*g(vx*.9-(q.y-.5)*.5,-.52,.1)*(1.-de);}
 else if(kind==5){a=segl;sh=sh*side+top*.12;li*=side*.8;}
 else if(kind==6){vec2 k=vP.xz-vec2(.34,-.02);k.x*=k.x>0.?1.34:1.;/* ends inside the picture, 1.43 wide to each side */float d=length(k*vec2(1.0,1.35));sh=smoothstep(1.32,.62,d)*.5;
#ifdef AAPNING
  vec2 k2=vP.xz-ls2.xy-vec2(.45,-.03);k2.x*=k2.x>0.?1.34:1.;sh=max(sh,smoothstep(1.36,.66,length(k2*vec2(1.,1.25)))*.5*ls2.z);
#endif
  a=vec3(.996,.916,.815);o0=vec4(a,sh);o1=vec4(0.,0.,0.,1.);return;}
 else if(kind==7){ // bow
  float w=.5+.5*cos(vU.x*90.);a=vec3(1.,.435,.13);float e=abs(vU.y-.5)*2.;sh=clamp((n.x*.55-n.y*.55+.12),0.,1.)*.62;li=.8*pow(clamp(dot(n,normalize(vec3(-.45,.35,.82))),0.,1.),22.);
  sh*=.72;if(id<8.5&&vU.x>.5){sh=.62;li=0.;a*=.93;}sh+=1.6*smoothstep(.86,.92,e);float c=smoothstep(.0,.25,vU.x)*smoothstep(1.,.75,vU.x);sh+=(1.-c)*.25;}
 else if(kind==8){a=vec3(1.,.435,.13);float f=abs(fract(vU.x*9.)-.5);sh=clamp(n.x*.6-n.y*.4,0.,1.)*.6+1.5*smoothstep(.07,.02,f)*step(.2,vU.y)*step(vU.y,.8);li=.6*pow(clamp(dot(n,normalize(vec3(-.5,.55,.67))),0.,1.),16.);}
#ifdef AAPNING
 else if(kind==9||kind==10){vec3 q=vP;float r=length(vP.xz),f1=n3(q*7.),f2=n3(q*24.),f3=n3(q*80.);
  vec3 m=mix(lys,mork,clamp(f1*.75+f2*.35-.05,0.,1.))*(.93+.14*f3);m=mix(m,smule,smoothstep(.83,.87,n3(q*44.+4.))*.75);m=mix(m,smule,smoothstep(.83,.87,n3(q*85.+11.))*.8);m=mix(m,korn,smoothstep(.80,.86,n3(q*38.+19.))*.5);
  if(kind==9){ // the filling from above: a spoon's swirl, lit from the upper left, the glass wall's shade along its left side
   a=m;float la=dot(n,normalize(vec3(-.5,.55,.67))),vx=(vV.x-axis.x);
   sh=clamp((.735-la)*mix(1.9,.9,ap),0.,.8)+tone*.05+.55*smoothstep(.74,.92,r)*smoothstep(.35,-.7,vx);
   li=.95*smoothstep(.955,.995,dot(n,normalize(vec3(-.42,.50,.755))))*smoothstep(.30,.52,n3(q*9.+3.))*(1.-smoothstep(.80,.9,r));}
  else{ // the glass neck: clear above the filling, green below it; its inside is lit on the right
   float y=vP.y-dy,inne=smoothstep(.962,.958,r),u=smoothstep(2.846,2.832,y+.008*(n3(vec3(ph*5.,1.,1.))-.5))*(1.-inne);
   a=mix(mix(vec3(.945,.935,.845),lys,.10+.12*inne),m,u);sh=sh*(.55+.45*u)+(1.-inne)*clamp(-n.y*1.1,0.,.75)+inne*.10;
   li=(1.-inne)*(li*.8+.9*smoothstep(.35,.8,n.y)*br(ph,-.55,.7,ph*2.,31.)+.5*br(ph,.9,.16,y*3.,32.))+inne*.5*br(ph,-.8,.3,ph*2.,33.);}}
#endif
 o0=vec4(a,sh);o1=vec4(id,li,axis.z-vV.z,1.);}`;
const mats=[];const mat=(kind,id,map)=>{const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,blending:T.NoBlending,uniforms:{kind:{value:kind},id:{value:id},map:{value:map||null},axis:{value:new T.Vector3},up:{value:new T.Vector3},...Object.fromEntries(Object.entries(F).filter(([k])=>k!='glans'&&k!='form').map(([k,v])=>[k,{value:v}])),dy:{value:M.dy},ls:{value:M.LR/1.035},...(AP?{ap:{value:0},ls2:{value:new T.Vector3}}:{})}});mats.push(m);return m};
function grid(nu,nv,f){const p=[],u=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);u.push(q[3]??i/nu,q[4]??j/nv)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,d,a,d,c)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 return g}
const seam=g=>{const n=g.attributes.normal,p=g.attributes.position,m=new Map;for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join();(m.get(k)||m.set(k,[]).get(k)).push(i)}for(const l of m.values())if(l.length>1){const s=new T.Vector3;l.forEach(i=>s.add(new T.Vector3().fromBufferAttribute(n,i)));s.normalize();l.forEach(i=>n.setXYZ(i,s.x,s.y,s.z))}return g};
const lathe=(pr)=>{const L=pr.length-1;return seam(grid(192,L,(u,v)=>{const k=Math.round(v*L),a=u*Math.PI*2;return[pr[k][0]*Math.sin(a),pr[k][1],pr[k][0]*Math.cos(a)]}))};
const arc=(cx,cy,r,a0,a1,n=8)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
return (async()=>{
const [lab,lid]=await Promise.all([load(o.etikett),load(o.lokk)]);
const S=new T.Scene,J=new T.Group;S.add(J);const add=(g,m,p=J)=>{const x=new T.Mesh(g,m);x.frustumCulled=false;p.add(x);return x};
const {dy,LR,lr,Hl,y0}=M,ls=LR/1.035,An=M.An||Hl*681/265,U0=M.U0||.486;
add(lathe([[0,0.02],[.8,0],...arc(.88,.12,.12,-90,0),[1,.3],[1,1],[1,2],[1,2.64+dy]]),mat(0,1));
add(grid(160,1,(u,v)=>{const a=(u-U0)*An;return[1.006*Math.sin(a),y0+Hl*v,1.006*Math.cos(a)]}),mat(1,2,lab));
const yb=2.62+dy,yt=3.05+dy;const Sk=M.s||3.05/yt,ned=(3.05-yt*Sk)/2;/* a low jar stands in the middle of the picture */J.scale.setScalar(Sk); // every jar fills the picture's height
const Lo=AP?new T.Group:J,lokkmat=mats.length;/* the lid, on its own when it can come off */if(AP)S.add(Lo);
add(lathe([[1.0,yb],[LR,yb],[LR,yb+.03]]),mat(2,3),Lo);
add(lathe([[LR,yb+.03],[LR,yb+.2],[LR,yt-.05],...arc(LR-.05,yt-.05,.05,0,90)]),mat(2,3),Lo);
add(lathe([[LR-.05,yt],[.93*ls,yt],[.90*ls,yt-.012],[.86*ls,yt-.012],[0.001,yt-.012]]),mat(2,3),Lo);
const Li=new T.Group;/* lid label and front label face the same way (Lego, 31 Dec 2026) */Lo.add(Li);const yl=yt-.006;
add(grid(128,1,(u,v)=>{const a=u*Math.PI*2,r=v*lr;return[r*Math.sin(a),yl,r*Math.cos(a),.5+.5*v*Math.sin(a),.5-.5*v*Math.cos(a)]}),mat(4,4,lid),Li);
// seal strip: over the back of the lid, down the skirt, onto the glass
const w=.182*lr,path=[[lr-.015,yl],[.9*ls,yl+.002],[LR-.05,yt+.005],...arc(LR-.05,yt-.05,.056,90,0,6),[LR+.006,yb+.02],[LR+.004,yb-.004],[1.008,yb-.05],[1.008,2.19+dy]];
const sp=[];for(let i=0;i<path.length;i++)sp.push([path[i][0],path[i][1],0]);
for(const s of [w*.93,w*.8,w*.55,w*.2])sp.push([1.008,2.19+dy-(w-0)*Math.sqrt(1-(s/w)**2)*.95,s]);
const remse=(rs,p)=>add(grid(10,rs.length-1,(u,v)=>{const q=rs[Math.round(v*(rs.length-1))],hw=(q[2]||w)*(u*2-1);const a=hw/q[0];return[-q[0]*Math.sin(a)*(1),q[1],-q[0]*Math.cos(a)]}),mat(5,5),p);
let bro,flenger,lokkmats=[],fyllmat;
if(!AP)remse(sp,Li);
else{const k=path.length-2;remse(sp.slice(0,k),Li);bro=remse(sp.slice(k-1,k+1),Li); // the strip in three: over the lid, the bridge that tears, down the glass
 // torn paper: a ragged edge on each side, there only once it is torn
 const tagg=(u,n)=>Math.abs(((u*n+.21)%1)-.5)*1.3+.25*Math.abs(Math.sin(u*41)),flenge=(r,y,d,p)=>add(grid(32,1,(u,v)=>{const a=w*(u*2-1)/r;return[-r*Math.sin(a),y+v*d*tagg(u,4),-r*Math.cos(a)]}),mat(5,5),p);
 flenger=[flenge(LR+.004,yb+.0,-.085,Li)];lokkmats=mats.slice(lokkmat);remse(sp.slice(k),J);flenger.push(flenge(1.008,yb-.052,.06,J));
 // the open jar: neck with two threads, the lip, the inside, and the filling
 const gj=y=>[[.985,y-.035],[1.004,y-.022],[1.022,y-.006],[1.022,y+.006],[1.004,y+.022],[.985,y+.035]],rr=(a)=>a.map(([r,y])=>[r,y+dy]);
 add(lathe(rr([[1,2.58],[.985,2.64],...gj(2.715),...gj(2.825),[.985,2.90]])),mat(10,1));
 add(lathe([...rr([[.985,2.90],[.998,2.915]]),...arc(.964,2.935+dy,.034,0,180),...rr([[.93,2.915]])]),mat(10,12));
 add(lathe(rr([[.93,2.915],[.93,2.87],[.93,2.80]])),mat(10,13));
 add(seam(grid(192,72,(u,v)=>{const s=v*.998+.002,a=u*2*Math.PI,r=.93*s,h=.042*Math.pow(.5+.5*Math.sin(s*15-a),1.7)*Math.pow(s,.5)*(1-Math.pow(s,8))+.05*Math.exp(-((s/.15)**2));return[r*Math.sin(a),2.815+dy+h,r*Math.cos(a)]})),fyllmat=mat(9,14));}
add(grid(192,1,(u,v)=>{const a=u*Math.PI*2;return[1.016*Math.sin(a),2.39+dy+.19*v,1.016*Math.cos(a)]}),mat(3,6));
// bow
const B=new T.Group;B.position.set(Math.sin(.47)*1.03,2.485+dy,Math.cos(.47)*1.03);B.rotation.set(0,.47,0);J.add(B);const B2=new T.Group;B2.rotation.set(.30,0,.05);B.add(B2);
const loop=(sg,L,id)=>add(grid(64,8,(t,v)=>{const s=Math.sin(Math.PI*t),x=sg*(L*Math.pow(s,.85)),z=.045+.085*Math.sin(2*Math.PI*t)*Math.pow(s,.25)-x*x*.45,wd=.075+.135*Math.pow(s,.8);const c=(v-.5);return[x,c*wd+.045*s+.012*Math.sin(9*t)*c,z+ .02*Math.cos(c*3.)]}),mat(7,id),B2);
loop(-1,.30,7);loop(1,.285,8);
const tail=(sg,L,id)=>add(grid(8,24,(u,v)=>{const c=u-.5,wd=.07+.055*Math.min(1,v*1.6),x=sg*(.02+.17*v*(1-.15*v)),y=-.01-L*v-(v>.95?(-.055*(1-Math.abs(c)*2)):0),z=.05+.03*Math.sin(v*4.)-.055*v;return[x+c*wd*.98,y+sg*c*wd*.35,z,v,u]}),mat(7,id),B);
tail(-1,.30,9);tail(1,.27,10);
const kn=new T.SphereGeometry(1,32,20);kn.scale(.052,.066,.05);const km=add(kn,mat(8,11),B2);km.position.z=.075;
const G=add(new T.PlaneGeometry(AP?16:6,AP?16:6).rotateX(-Math.PI/2),mat(6,0),S);G.position.y=-.002;G.scale.setScalar(Sk);
// ---- print pass
const cam=new T.PerspectiveCamera(9,.75,AP?.5:8,60);let rt;
const PS=new T.Scene,PC=new T.Camera,post=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,vertexShader:`in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}`,uniforms:{A:{value:null},I:{value:null},res:{value:new T.Vector2},trykk:{value:1},papir:{value:o.papir?1:0},glans:{value:F.glans}},fragmentShader:`precision highp float;uniform sampler2D A,I;uniform vec2 res;uniform float trykk,papir;uniform vec3 glans;out vec4 O;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy;float s=max(min(res.y,res.x/.75)/1024.,.62);vec2 q=vec2(p.x,res.y-p.y)/s; // q: units of the drawing
 vec2 mis=vec2(-.9,.7)*s*trykk;vec4 a=texture(A,(p+mis)/res),b=texture(I,(p+mis)/res),c=texture(I,p/res);
 float gr=vn(q*1.25)-.5,gf=vn(q*2.6+40.)-.5,gl=vn(q*.35+9.)-.5;
 vec3 pap=vec3(.996,.916,.815);vec3 col=a.rgb+pap*(1.-b.a);
 float sh=texture(A,p/res).a,li=c.g;vec3 ink=vec3(.20,.105,.055);
 // plain light, for comparison
 vec3 plain=mix(mix(col,col*vec3(.45,.33,.28),clamp(sh,0.,1.)*.95),vec3(1.,.9,.74),clamp(li,0.,1.)*.75);plain=mix(plain,ink,clamp(sh-1.,0.,1.));
 // halftone: every dot is its own little accident
 float P=5.57;vec2 u=(q+vec2(gr,gl)*.7)/P,ce=floor(u+.5);vec2 jt=vec2(h(ce),h(ce+17.3))-.5;float sz=h(ce+5.1)-.5;vec2 w=6.28318*(u-jt*.16);float d=(cos(w.x)+cos(w.y))*.5+gr*.42+sz*.16;float aa=4.2*max(1.,s*.75);
 float t=clamp(sh,0.,1.);float dt=clamp((d-(1.-2.*sqrt(t)*.72))*aa,0.,1.)*smoothstep(.045,.12,t);
 vec2 u2=(q+.45*vec2(gf,gr))/3.5,c2=floor(u2+.5);vec2 w2=6.28318*(u2-(vec2(h(c2+3.),h(c2+31.))-.5)*.2);float d2=(cos(w2.x)+cos(w2.y))*.5+gf*.75+(h(c2+9.)-.5)*.3;float dl=clamp((d2+li*2.-1.05)*3.,0.,1.)*step(.02,li);
 vec3 pr=col*mix(vec3(1.),vec3(.84,.70,.58),smoothstep(.05,.8,t))*mix(vec3(1.),vec3(1.05,1.05,1.06),clamp(li,0.,1.)*.5);pr=pr*(1.+gf*.17+gr*.12)+gl*.02;pr=mix(pr,mix(ink,col*.33,.35),dt*(.86+gr*.3));pr=mix(pr,mix(vec3(1.,.83,.60),glans,smoothstep(.55,.72,dot(col,vec3(.3,.6,.1)))),dl*.86);pr=mix(pr,ink,clamp(sh-1.,0.,1.));
 col=mix(plain,pr,trykk);
 // ink line from what lies in front of what
 float ow=vn(q*.045+3.);vec2 wb=vec2(vn(q*.12)-.5,vn(q*.12+50.)-.5)*.75*s*trykk;float r=(1.05+vn(q*.09)*.8+gr*.6)*s,r2=(1.7+ow*1.5+gr*.9)*s,e=0.,ou=0.;for(int k=0;k<16;k++){float an=float(k)*.392699;vec2 dd=vec2(cos(an),sin(an));vec4 m=texture(I,(p+dd*r)/res);float i1=abs(m.r-c.r);e+=step(.5,i1)+step(i1,.5)*smoothstep(.035,.07,abs(m.b-c.b))*step(6.5,c.r);ou+=abs(step(.5,texture(I,(p+wb+dd*r2)/res).r)-step(.5,texture(I,(p+wb)/res).r));}
 float ln=max(smoothstep(.12,.34,e/16.),smoothstep(.10,.30,ou/16.));col=mix(col,ink*(1.+gf*.5),ln*mix(.25,.96,trykk));
 col*=1.+(gf*.05+gr*.035)*trykk;float obj=max(clamp(c.r,0.,1.),ln),al=max(papir,max(obj,dt*.9));if(papir<.5&&obj<1.)col=mix(ink*(1.+gf*.3),col,obj);O=vec4(clamp(col,0.,1.)*al,al);}`});
PS.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
const V={y:0,e:.31,ty:0,te:.31,d:1,td:1,cy:1.47,tcy:1.47};let q=1,lt=0,slow=0,drag=null,rolig=matchMedia('(prefers-reduced-motion: reduce)').matches,auto=!rolig&&!!o.sving,sett=false,t0=0,dirty=3,pr=1,tpr=1;
const views={front:[0,.31,1,1.47],lid:[0,1.08,o.papir?.66:.95,o.papir?2.55:1.5],back:[Math.PI,.30,1,1.47]};
const go=n=>{const v=views[n];auto=false;let y=v[0];y+=Math.round((V.ty-y)/(2*Math.PI))*2*Math.PI;[V.ty,V.te,V.td,V.tcy]=[y,v[1],v[2],v[3]];dirty=3};
if(!AP){cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,V.ty,V.te];auto=false;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag)return;V.ty=drag[2]+(e.clientX-drag[0])*.0085;if(e.pointerType!=='touch'||o.papir)V.te=Math.min(1.25,Math.max(.05,drag[3]+(e.clientY-drag[1])*.004));dirty=3};cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.onkeydown=e=>{const k={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(!k)return;e.preventDefault();auto=false;V.ty+=k[0];V.te=Math.min(1.25,Math.max(.05,V.te+k[1]));dirty=3}}
function size(){const d0=Math.min(AP?1.5:2,devicePixelRatio||1),dpr=Math.max(Math.min(1,d0),d0*q),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(rt&&rt.width==w&&rt.height==h)return;R.setSize(w,h,false);rt&&rt.dispose();rt=new T.WebGLRenderTarget(w,h,{count:2,samples:4,type:T.HalfFloatType});rt.textures[1].minFilter=rt.textures[1].magFilter=T.LinearFilter;post.uniforms.A.value=rt.textures[0];post.uniforms.I.value=rt.textures[1];post.uniforms.res.value.set(w,h);cam.aspect=w/h;dirty=3}
const X=new T.Vector3;let mvd=0;const AX=new T.Vector3;
// the opening, as a fixed function of its four numbers: the same picture on the way back
const A={segl:0,lokk:0,tipp:0,dykk:0},kl=x=>Math.min(1,Math.max(0,x)),ss=(x,a=0,b=1)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,x)=>a+(b-a)*x,RISS=.74,BAK=.87*Math.PI;
function apent(){const{segl,lokk,tipp,dykk}=A,tn=Math.tan(Math.PI/40),asp=cam.aspect;
 V.y=BAK*ss(segl,0,.66)+(2*Math.PI-BAK)*ss(lokk,0,.62);const spinn=.3*ss(segl,RISS,1)+(4*Math.PI-.3)*ss(lokk,0,.6),revet=segl>=RISS;
 bro.visible=!revet;flenger.forEach(f=>f.visible=revet);
 // the camera: back a little to make room for the lid, up over the mouth, then straight down into it
 const D0=24.2*Math.max(1,.75/asp),Dl=D0*mx(1,asp>1?1.2:1.08,ss(lokk,0,.5)),Dt=mx(Dl,D0*(asp>1?.74:.72),ss(tipp)),Ds=.80*.93*Sk/(tn*Math.hypot(1,asp)),fy=(2.84+dy)*Sk;
 const e=mx(mx(.31,1.13,ss(tipp)),1.5,ss(dykk,0,.8)),D=Dt*Math.pow(Ds/Dt,ss(dykk)*.35+.65*dykk),cy=mx(V.cy-ned,fy,ss(tipp));
 // the lid: two turns up, a low arc, down beside the jar (in front of it where the picture is narrow)
 const hw=Dl*tn*asp,lx=Math.min(2.55,Math.max(.34,hw-(asp>1?1.75:1.3))),lz=Math.max(.35,Math.sqrt(Math.max(0,2.5**2-lx*lx))),opp=.5*ss(lokk,0,.52),b=kl((lokk-.46)/.54),bx=ss(b,0,.82);
 const y=(opp+.42*Math.sin(Math.PI*Math.min(1,b*1.15)))*(1-ss(b,.35,1))-yb*ss(b,.35,1);
 Lo.scale.setScalar(Sk);Lo.position.set(lx*bx,y*Sk,lz*bx);Lo.rotation.set(0,0,-.30*Math.sin(Math.PI*b)**2);Lo.rotateY(V.y+spinn);
 G.material.uniforms.ls2.value.set(lx*bx/Sk,lz*bx/Sk,kl(1-(y+yb)/1.5)*ss(b,.1,.5));fyllmat.uniforms.ap.value=ss(dykk);
 mats[0].uniforms.ap.value=ss(lokk,0,.12);return{D,cy,e}}
function draw(){const a=AP?apent():{D:24.2*V.d*Math.max(1,.75/cam.aspect),cy:V.cy-ned,e:V.e},{D,cy,e}=a;J.rotation.y=V.y;cam.position.set(0,cy+D*Math.sin(e),D*Math.cos(e));cam.lookAt(0,cy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();X.set(0,1,0).transformDirection(cam.matrixWorldInverse);mats.forEach(m=>m.uniforms.up.value.copy(X));AX.set(0,yt*Sk,0).applyMatrix4(cam.matrixWorldInverse);mats.forEach(m=>m.uniforms.axis.value.copy(AX));if(AP){AX.set(Lo.position.x,Lo.position.y+yt*Sk,Lo.position.z).applyMatrix4(cam.matrixWorldInverse);lokkmats.forEach(m=>m.uniforms.axis.value.copy(AX))}post.uniforms.trykk.value=pr;R.setRenderTarget(rt);R.clear();R.render(S,cam);R.setRenderTarget(null);R.render(PS,PC)}
new ResizeObserver(()=>dirty=3).observe(cv);
new IntersectionObserver(l=>{sett=l[l.length-1].isIntersecting;if(sett){dirty=3;if(!gaar){gaar=1;lt=0;requestAnimationFrame(loopF)}}},{rootMargin:'80px'}).observe(cv);let gaar=0;
function loopF(t){if(!sett||borte){gaar=0;return}const ms=t-lt;lt=t;if(mvd&&ms<400){slow=slow*.9+(ms>30?1:0)*.1;if(slow>.75&&q>.55){q*=.8;slow=0}}size();if(auto){t0=t0||t;const f=(t-t0)/(o.sving*1000);if(f>=1){auto=false;V.ty=0}else V.ty=.5*Math.sin(f*2*Math.PI)*Math.sin(f*Math.PI)}const k=rolig?1:.11;let mv=0;if(!AP)for(const[a,b]of[['y','ty'],['e','te'],['d','td'],['cy','tcy']]){const f=(V[b]-V[a]);mv+=Math.abs(f);V[a]=Math.abs(f)<.0006?V[b]:V[a]+f*k}const f=tpr-pr;mv+=Math.abs(f);pr+=f*(rolig?1:.12);if(auto||mv>0||dirty>0){draw();dirty--;mvd=1}else mvd=0;requestAnimationFrame(loopF)}
let borte=false;cv.addEventListener('webglcontextlost',()=>{borte=true;o.skjult&&o.skjult()});
size();draw();
if(AP)return{apne:s=>{for(const k in A)if(k in s){const x=kl(s[k]);if(x!==A[k]){A[k]=x;dirty=3}}},fyll:()=>'rgb('+[0,1,2].map(i=>Math.round(255*mx(F.lys[i],F.mork[i],.4)*[1.02,.99,.93][i])).join(',')+')',bilde:()=>{size();draw();return cv.toDataURL('image/png')}};
return{til:go,snu:r=>{auto=false;V.ty+=r;dirty=3},trykk:v=>{tpr=v?1:0;dirty=3},bilde:(y,e,d,cy,p=1)=>{auto=false;Object.assign(V,{y,ty:y,e,te:e,d,td:d,cy,tcy:cy});pr=tpr=p;size();draw();return cv.toDataURL('image/png')}};
})();
}
window.NanGlass3D={mount,FARGER};
