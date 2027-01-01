import * as T from 'three';
import { byggEske, oppskrift } from './eske3d.js';
/* A jar in real 3D, printed live in the comic style (art/glass-3d/README.md): shade becomes halftone dots, edges become ink.
   window.NanGlass3D.mount(canvas, { etikett, lokk, farger, papir, sving, skjult }) → Promise<{ til(view), snu(rad), stopp() }>
   farger: the filling and the seal strip, FARGER.mandelykke unless given (the ribbon is orange on every jar).
   papir: draw the paper too (else transparent, only the jar and its shadow's dots); sving: one welcoming swing when first seen.
   The gift box uses the same light, dots and ink: mount(canvas, { eske: NanGlass3D.eske(slug, folder), sving, skjult });
   its board, paper and ribbons are built in src/eske3d.js. */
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
const F=o.farger||FARGER.mandelykke,E=o.eske;
const R=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:!o.papir,premultipliedAlpha:true,preserveDrawingBuffer:true});
R.outputColorSpace=T.LinearSRGBColorSpace; R.autoClear=false; R.setClearColor(0,0);
const load=s=>new Promise((ok,no)=>new T.TextureLoader().load(s,t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;ok(t)},undefined,no));
const VS=`in vec3 position;in vec3 normal;in vec2 uv;uniform mat4 modelViewMatrix,projectionMatrix;uniform mat3 normalMatrix;out vec3 vN,vP,vV;out vec2 vU;void main(){vN=normalMatrix*normal;vP=position;vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vV=p.xyz;gl_Position=projectionMatrix*p;}`;
const FS=`precision highp float;in vec3 vN,vP,vV;in vec2 vU;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform int kind;uniform float id;uniform sampler2D map;uniform vec3 axis;// jar axis in view space (screen x, z)
uniform vec3 up,lys,mork,smule,korn,fot,segl;uniform float tone,fin,dy,ls,inne; // inne: 1 for a jar in the gift box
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
  sh+=.8*smoothstep(2.31,2.385,b-dy)*step(b-dy,2.4)+2.*step(2.57,b-dy);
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
 else if(kind==6){vec2 k=vP.xz-vec2(.34,-.02);k.x*=k.x>0.?1.34:1.;/* ends inside the picture, 1.43 wide to each side */float d=length(k*vec2(1.0,1.35));sh=smoothstep(1.32,.62,d)*.5;a=vec3(.996,.916,.815);o0=vec4(a,sh);o1=vec4(0.,0.,0.,1.);return;}
 else if(kind==7){ // bow
  float w=.5+.5*cos(vU.x*90.);a=vec3(1.,.435,.13);float e=abs(vU.y-.5)*2.;sh=clamp((n.x*.55-n.y*.55+.12),0.,1.)*.62;li=.8*pow(clamp(dot(n,normalize(vec3(-.45,.35,.82))),0.,1.),22.);
  sh*=.72;if(id<8.5&&vU.x>.5){sh=.62;li=0.;a*=.93;}sh+=1.6*smoothstep(.86,.92,e);float c=smoothstep(.0,.25,vU.x)*smoothstep(1.,.75,vU.x);sh+=(1.-c)*.25;}
 else if(kind==8){a=vec3(1.,.435,.13);float f=abs(fract(vU.x*9.)-.5);sh=clamp(n.x*.6-n.y*.4,0.,1.)*.6+1.5*smoothstep(.07,.02,f)*step(.2,vU.y)*step(vU.y,.8);li=.6*pow(clamp(dot(n,normalize(vec3(-.5,.55,.67))),0.,1.),16.);}
 else if(kind==16){ // the open jar: the filling from above, one turn of a spoon
  vec2 k=vP.xz;float r=length(k),az=atan(k.x,k.y),f1=n3(vP*7.),f2=n3(vec3(k*24.,2.));float sw=r*11.-az+.9*(f1-.5);float ri=.5+.5*cos(sw);
  a=mix(lys,mork,clamp(f1*.5+f2*.35,0.,1.));a=mix(a,smule,smoothstep(.83,.87,n3(vec3(k*44.,4.)))*.7);a=mix(a,korn,smoothstep(.80,.86,n3(vec3(k*38.,19.)))*.5);
  sh=.06+.85*pow(1.-ri,2.6)*(.55+.45*clamp(k.x+.4,0.,1.))+.5*smoothstep(.72,.9,r)*smoothstep(-.9,.3,-k.x);li=1.*smoothstep(.74,.95,ri)*smoothstep(.35,-.45,k.x-k.y*.3)*smoothstep(.3,.6,n3(vec3(k*4.,9.)));}
 else if(kind==17){ // bare glass above the filling
  float b=vP.y-dy,f1=n3(vP*7.),nv=step(b,2.845)*side;vec3 gl=mix(vec3(.985,.955,.87),vec3(.86,.89,.81),smoothstep(.3,1.,abs(sin(ph))));
  a=mix(gl,mix(lys,mork,clamp(f1*.75+n3(vP*24.)*.35-.05,0.,1.))*1.04,nv);sh=sh*mix(.45,.8,nv)*side+.9*smoothstep(.013,.004,abs(b-2.845))*side+.75*smoothstep(.012,.003,abs(fract((b-2.69+ph*.012)*9.)-.5)*.111)*step(b,2.83)*side;
  li=br(ph,-.93,.08,vP.y*3.,31.)+.8*br(ph,-.68,.05,vP.y*3.,32.)+.4*br(ph,1.1,.05,vP.y*3.,33.);}
 else if(kind>=9){ // the gift box: 9 kraft board, 10 its inside, 11 printed paper, 12 satin ribbon, 13 the shadow under it, 14 cut edge, 15 gold bow
 float L=clamp(dot(n,normalize(vec3(-.42,.44,.79))),0.,1.);float P=clamp((.77-L)*1.45,0.,.92);float pf=vU.x/.098,fw=fwidth(pf),kf=smoothstep(.62,.25,fw),rg=.5+.5*cos(6.28318*pf);float sky=n3(vP*2.3)-.5;
  if(kind==9){vec3 pa=mix(vec3(.64,.455,.285),vec3(.86,.685,.475),mix(.55,rg,kf));a=pa*(.95+.10*n3(vP*vec3(30.,4.,30.)))*(1.+sky*.06);sh=-.035+min(P,.8)*.46+(1.-rg)*.16*kf*smoothstep(.15,.5,P)+.13*smoothstep(.5,0.,vP.y)+sky*.06;li=.34*smoothstep(.72,1.,rg)*kf*smoothstep(.35,.9,L)*smoothstep(.35,.6,n3(vec3(vP.xy*2.2,4.)));}
  else if(kind==10){a=mix(vec3(.34,.235,.145),vec3(.47,.335,.21),mix(.5,rg,kf));sh=.62+.22*smoothstep(1.6,3.4,vP.y)+.1*(1.-rg)*kf;li=0.;}
  else if(kind==11){vec4 tt=texture(map,vU);if(tt.a<.5)discard;vec3 tx=tt.rgb;float de=smoothstep(.03,.16,length(tx-textureLod(map,vU,4.).rgb));a=tx*vec3(.992,.945,.875);sh=max(P-.22,0.)*.34*(1.-.9*de);li=0.;}
  else if(kind==12){float w=.5+.5*cos(vU.y*75.);a=lys*(1.-.06*w);sh=pow(1.-clamp(dot(n,normalize(vec3(-.35,.45,.82))),0.,1.),1.2)*.8;float e=abs(vU.y-.5)*2.;sh+=.18*smoothstep(.8,1.,e);li=.9*pow(clamp(dot(n,normalize(vec3(-.3,.62,.72))),0.,1.),14.);}
  else if(kind==15){a=lys;float L2=dot(n,normalize(vec3(-.4,.5,.76)));sh=.42*smoothstep(.55,-.2,L2);li=.9*smoothstep(.86,.97,L2);}
  else if(kind==13){vec2 q=abs(vP.xz-vec2(.42,.12))-vec2(3.45,1.05);float d=length(max(q,0.))+min(max(q.x,q.y),0.);sh=smoothstep(.95,-.15,d)*.62;a=vec3(.996,.916,.815);o0=vec4(a,sh);o1=vec4(0.,0.,0.,1.);return;}
  else {a=mix(vec3(.60,.43,.27),vec3(.90,.74,.54),smoothstep(.35,.6,n3(vP*vec3(34.,34.,34.))));sh=P*.6+.05;li=0.;}}
 if(kind<9&&inne>.5){sh=sh*.75+.02+.42*smoothstep(2.75,3.3,vP.y);li*=.55;}
 o0=vec4(a,sh);o1=vec4(id,li,axis.z-vV.z,1.);}`;
const mats=[];
// J: the jar this surface belongs to (none for the box itself); id: surfaces with different ids get an ink line between them
const mk=(kind,id,map,F,M,J,lys)=>{const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,blending:T.NoBlending,uniforms:{kind:{value:kind},id:{value:id},map:{value:map||null},axis:{value:new T.Vector3},up:{value:new T.Vector3},...Object.fromEntries(['lys','mork','smule','korn','fot','segl','tone','fin'].map(k=>[k,{value:F[k]}])),inne:{value:E&&J?1:0},dy:{value:M.dy},ls:{value:M.LR/1.035}}});if(lys)m.uniforms.lys.value=lys;m.J=J;mats.push(m);return m};
function grid(nu,nv,f){const p=[],u=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);u.push(q[3]??i/nu,q[4]??j/nv)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,d,a,d,c)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 return g}
const seam=g=>{const n=g.attributes.normal,p=g.attributes.position,m=new Map;for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join();(m.get(k)||m.set(k,[]).get(k)).push(i)}for(const l of m.values())if(l.length>1){const s=new T.Vector3;l.forEach(i=>s.add(new T.Vector3().fromBufferAttribute(n,i)));s.normalize();l.forEach(i=>n.setXYZ(i,s.x,s.y,s.z))}return g};
const lathe=(pr)=>{const L=pr.length-1;return seam(grid(192,L,(u,v)=>{const k=Math.round(v*L),a=u*Math.PI*2;return[pr[k][0]*Math.sin(a),pr[k][1],pr[k][0]*Math.cos(a)]}))};
const arc=(cx,cy,r,a0,a1,n=8)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
const S=new T.Scene,add=(g,m,p)=>{const x=new T.Mesh(g,m);x.frustumCulled=false;p.add(x);return x};
// the neck under the lid and what one sees when it is off: thread, rim, the filling
function aapen(add,mat,dy){const y=dy;add(lathe([[1,2.60+y],[.985,2.66+y],[.945,2.70+y],[.945,2.97+y],...arc(.915,2.985+y,.03,0,180,8),[.885,2.80+y]]),mat(17,12));
 add(grid(128,24,(u,v)=>{const a=u*Math.PI*2,q=v*.89,w=.018*Math.cos(q*11.-a)*(1-v*.6)*Math.min(1,v*4.);return[q*Math.sin(a),2.86+y+w+.03*v**6,q*Math.cos(a)]}),mat(16,13));}
function jar(F,lab,lid,base){const M=FORM[F.form||'g350'],J=new T.Group,mat=(k,i,t)=>mk(k,base+i,t,F,M,J),ad=add;{const add=(g,m,p=J)=>ad(g,m,p);
const {dy,LR,lr,Hl,y0:yl0}=M,y0=E?.80:yl0/* in the box the labels sit higher, as on the photos */,ls=LR/1.035,An=M.An||Hl*681/265,U0=M.U0||.486;
add(lathe([[0,0.02],[.8,0],...arc(.88,.12,.12,-90,0),[1,.3],[1,1],[1,Math.min(2,2.6+dy)],[1,(o.aapen?2.59:2.64)+dy]]),mat(0,1));
add(grid(160,1,(u,v)=>{const a=(u-U0)*An;return[1.006*Math.sin(a),y0+Hl*v,1.006*Math.cos(a)]}),mat(1,2,lab));
if(o.aapen)aapen(add,mat,dy);
const yb=2.62+dy,yt=3.05+dy;J.yt=yt;J.Sk=E?1:M.s||3.05/yt;J.ned=(3.05-yt*J.Sk)/2;/* a low jar stands in the middle of the picture */J.scale.setScalar(J.Sk); // every jar fills the picture's height
add(lathe([[1.0,yb],[LR,yb],[LR,yb+.03]]),mat(2,3));
add(lathe([[LR,yb+.03],[LR,yb+.2],[LR,yt-.05],...arc(LR-.05,yt-.05,.05,0,90)]),mat(2,3));
add(lathe([[LR-.05,yt],[.93*ls,yt],[.90*ls,yt-.012],[.86*ls,yt-.012],[0.001,yt-.012]]),mat(2,3));
const Lo=new T.Group;J.add(Lo);J.Lo=Lo;if(o.aapen){Lo.add(...J.children.slice(-4,-1));Lo.visible=o.aapen!=='krukke'}
const Li=new T.Group;/* lid label and front label face the same way (Lego, 31 Dec 2026) */(o.aapen?Lo:J).add(Li);const yl=yt-.006;
add(grid(128,1,(u,v)=>{const a=u*Math.PI*2,r=v*lr;return[r*Math.sin(a),yl,r*Math.cos(a),.5+.5*v*Math.sin(a),.5-.5*v*Math.cos(a)]}),mat(4,4,lid),Li);
// seal strip: over the back of the lid, down the skirt, onto the glass
const w=.182*lr,path=[[lr-.015,yl],[.9*ls,yl+.002],[LR-.05,yt+.005],...arc(LR-.05,yt-.05,.056,90,0,6),[LR+.006,yb+.02],[LR+.004,yb-.004],[1.008,yb-.05],[1.008,2.19+dy]];
const sp=[];for(let i=0;i<path.length;i++)sp.push([path[i][0],path[i][1],0]);
for(const s of [w*.93,w*.8,w*.55,w*.2])sp.push([1.008,2.19+dy-(w-0)*Math.sqrt(1-(s/w)**2)*.95,s]);
add(grid(10,sp.length-1,(u,v)=>{const q=sp[Math.round(v*(sp.length-1))],hw=(q[2]||w)*(u*2-1);const a=hw/q[0];return[-q[0]*Math.sin(a)*(1),q[1],-q[0]*Math.cos(a)]}),mat(5,5),Li);
if(E)return J; // no ribbon and bow in the box: there they are on the box
add(grid(192,1,(u,v)=>{const a=u*Math.PI*2;return[1.016*Math.sin(a),2.39+dy+.19*v,1.016*Math.cos(a)]}),mat(3,6));
// bow
const B=new T.Group;B.position.set(Math.sin(.47)*1.03,2.485+dy,Math.cos(.47)*1.03);B.rotation.set(0,.47,0);J.add(B);const B2=new T.Group;B2.rotation.set(.30,0,.05);B.add(B2);
const loop=(sg,L,id)=>add(grid(64,8,(t,v)=>{const s=Math.sin(Math.PI*t),x=sg*(L*Math.pow(s,.85)),z=.045+.085*Math.sin(2*Math.PI*t)*Math.pow(s,.25)-x*x*.45,wd=.075+.135*Math.pow(s,.8);const c=(v-.5);return[x,c*wd+.045*s+.012*Math.sin(9*t)*c,z+ .02*Math.cos(c*3.)]}),mat(7,id),B2);
loop(-1,.30,7);loop(1,.285,8);
const tail=(sg,L,id)=>add(grid(8,24,(u,v)=>{const c=u-.5,wd=.07+.055*Math.min(1,v*1.6),x=sg*(.02+.17*v*(1-.15*v)),y=-.01-L*v-(v>.95?(-.055*(1-Math.abs(c)*2)):0),z=.05+.03*Math.sin(v*4.)-.055*v;return[x+c*wd*.98,y+sg*c*wd*.35,z,v,u]}),mat(7,id),B);
tail(-1,.30,9);tail(1,.27,10);
const kn=new T.SphereGeometry(1,32,20);kn.scale(.052,.066,.05);const km=add(kn,mat(8,11),B2);km.position.z=.075;
const G=add(new T.PlaneGeometry(6,6).rotateX(-Math.PI/2),mat(6,0),S);G.position.y=-.002;G.scale.setScalar(J.Sk);if(o.aapen==='lokk'){J.children.forEach(x=>x.visible=x===Lo);G.visible=false}}return J}
return (async()=>{
const par=g=>Promise.all([load(g.etikett),load(g.lokk)]);
let J;
if(E){const[tx,gl]=await Promise.all([Promise.all(Object.entries(E.trykk).map(async([k,s])=>[k,await load(s)])),Promise.all(E.glass.map(par))]);
 J=byggEske({add,grid,mat:(k,i,t,lys)=>mk(k,i,t,F,FORM.g350,null,lys),trykk:Object.fromEntries(tx),glass:gl.map(([a,b],i)=>{const q=jar({...E.glass[i].farger,form:'g230'},a,b,i*20);q.rotation.y=E.glass[i].snu||0;return q})})}
else{const[a,b]=await par(o);J=jar(F,a,b,0)}
S.add(J);
// ---- print pass
// how it is looked at: D camera distance, asp the picture's shape, s0 the smallest dot, emax how far up one may look
const K=E?{D:53.8,asp:1.25,cy:2.55,cx:.12,e:.2,emax:.8,s0:.5,views:{front:[0,.2,1,2.55],side:[1,.26,1,2.55],back:[Math.PI,.28,1,2.55]}}
 :{D:24.2,asp:.75,cy:1.47-J.ned,cx:0,e:.31,emax:1.25,s0:.62,views:{front:[0,.31,1,1.47-J.ned],lid:[0,1.08,o.papir?.66:.95,(o.papir?2.55:1.5)-J.ned],back:[Math.PI,.30,1,1.47-J.ned]}};
const cam=new T.PerspectiveCamera(9,K.asp,8,E?90:60);let rt;
const PS=new T.Scene,PC=new T.Camera,post=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,vertexShader:`in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}`,uniforms:{A:{value:null},I:{value:null},res:{value:new T.Vector2},trykk:{value:1},papir:{value:o.papir?1:0},glans:{value:E?[1.,.9,.74]:F.glans},s0:{value:K.s0},asp:{value:K.asp}},fragmentShader:`precision highp float;uniform sampler2D A,I;uniform vec2 res;uniform float trykk,papir,s0,asp;uniform vec3 glans;out vec4 O;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy;float s=max(min(res.y,res.x/asp)/1024.,s0);vec2 q=vec2(p.x,res.y-p.y)/s; // q: units of the drawing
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
 float ow=vn(q*.045+3.);vec2 wb=vec2(vn(q*.12)-.5,vn(q*.12+50.)-.5)*.75*s*trykk;float r=(1.05+vn(q*.09)*.8+gr*.6)*s,r2=(1.7+ow*1.5+gr*.9)*s,e=0.,ou=0.;for(int k=0;k<16;k++){float an=float(k)*.392699;vec2 dd=vec2(cos(an),sin(an));vec4 m=texture(I,(p+dd*r)/res);float i1=abs(m.r-c.r);e+=step(.5,i1)+step(i1,.5)*smoothstep(.035,.07,abs(m.b-c.b))*step(6.5,c.r)*step(c.r,12.);ou+=abs(step(.5,texture(I,(p+wb+dd*r2)/res).r)-step(.5,texture(I,(p+wb)/res).r));}
 float ln=max(smoothstep(.12,.34,e/16.),smoothstep(.10,.30,ou/16.));col=mix(col,ink*(1.+gf*.5),ln*mix(.25,.96,trykk));
 col*=1.+(gf*.05+gr*.035)*trykk;float obj=max(clamp(c.r,0.,1.),ln),al=max(papir,max(obj,dt*.9));if(papir<.5&&obj<1.)col=mix(ink*(1.+gf*.3),col,obj);O=vec4(clamp(col,0.,1.)*al,al);}`});
PS.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
const V={y:0,e:K.e,ty:0,te:K.e,d:1,td:1,cy:K.cy,tcy:K.cy};let q=1,lt=0,slow=0,drag=null,rolig=matchMedia('(prefers-reduced-motion: reduce)').matches,auto=!rolig&&!!o.sving,sett=false,t0=0,dirty=3,pr=1,tpr=1;
const go=n=>{const v=K.views[n];auto=false;let y=v[0];y+=Math.round((V.ty-y)/(2*Math.PI))*2*Math.PI;[V.ty,V.te,V.td,V.tcy]=[y,v[1],v[2],v[3]];dirty=3};
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,V.ty,V.te];auto=false;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag)return;V.ty=drag[2]+(e.clientX-drag[0])*.0085;if(e.pointerType!=='touch'||o.papir)V.te=Math.min(K.emax,Math.max(.05,drag[3]+(e.clientY-drag[1])*.004));dirty=3};cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.onkeydown=e=>{const k={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(!k)return;e.preventDefault();auto=false;V.ty+=k[0];V.te=Math.min(K.emax,Math.max(.05,V.te+k[1]));dirty=3};
function size(){const d0=Math.min(E?Math.max(2,Math.min(3,1100/cv.clientWidth)):2/* three small labels need a phone's full sharpness */,devicePixelRatio||1),dpr=Math.max(Math.min(1,d0),d0*q),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(rt&&rt.width==w&&rt.height==h)return;R.setSize(w,h,false);rt&&rt.dispose();rt=new T.WebGLRenderTarget(w,h,{count:2,samples:E?0:4/* blended edges let the box's inside show as specks through the board */,type:T.HalfFloatType});rt.textures[1].minFilter=rt.textures[1].magFilter=T.LinearFilter;post.uniforms.A.value=rt.textures[0];post.uniforms.I.value=rt.textures[1];post.uniforms.res.value.set(w,h);cam.aspect=w/h;dirty=3}
const X=new T.Vector3;let mvd=0;
function draw(){J.rotation.y=V.y;const D=K.D*V.d*Math.max(1,K.asp/cam.aspect),cy=V.cy;cam.position.set(K.cx,cy+D*Math.sin(V.e),D*Math.cos(V.e));cam.lookAt(K.cx,cy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();S.updateMatrixWorld(true);X.set(0,1,0).transformDirection(cam.matrixWorldInverse);
for(const m of mats){m.uniforms.up.value.copy(X);const a=m.uniforms.axis.value;if(m.J)a.set(0,m.J.yt,0).applyMatrix4(m.J.matrixWorld);else a.set(0,J.yt,0);a.applyMatrix4(cam.matrixWorldInverse)}
post.uniforms.trykk.value=pr;R.setRenderTarget(rt);R.clear();R.render(S,cam);R.setRenderTarget(null);R.render(PS,PC)}
new ResizeObserver(()=>dirty=3).observe(cv);
new IntersectionObserver(l=>{sett=l[l.length-1].isIntersecting;if(sett){dirty=3;if(!gaar){gaar=1;lt=0;requestAnimationFrame(loopF)}}},{rootMargin:'80px'}).observe(cv);let gaar=0;
function loopF(t){if(!sett||borte){gaar=0;return}const ms=t-lt;lt=t;if(mvd&&ms<400){slow=slow*.9+(ms>30?1:0)*.1;if(slow>.75&&q>.55){q*=.8;slow=0}}size();if(auto){t0=t0||t;const f=(t-t0)/(o.sving*1000);if(f>=1){auto=false;V.ty=0}else V.ty=.5*Math.sin(f*2*Math.PI)*Math.sin(f*Math.PI)}const k=rolig?1:.11;let mv=0;for(const[a,b]of[['y','ty'],['e','te'],['d','td'],['cy','tcy']]){const f=(V[b]-V[a]);mv+=Math.abs(f);V[a]=Math.abs(f)<.0006?V[b]:V[a]+f*k}const f=tpr-pr;mv+=Math.abs(f);pr+=f*(rolig?1:.12);if(auto||mv>0||dirty>0){draw();dirty--;mvd=1}else mvd=0;requestAnimationFrame(loopF)}
let borte=false;cv.addEventListener('webglcontextlost',()=>{borte=true;o.skjult&&o.skjult()});
size();draw();
return{til:go,snu:r=>{auto=false;V.ty+=r;dirty=3},trykk:v=>{tpr=v?1:0;dirty=3},bilde:(y,e,d,cy,p=1)=>{auto=false;Object.assign(V,{y,ty:y,e,te:e,d,td:d,cy:cy-(J.ned||0),tcy:cy-(J.ned||0)});pr=tpr=p;size();draw();return cv.toDataURL('image/png')}};
})();
}
window.NanGlass3D={mount,FARGER,eske:(slug,mappe)=>oppskrift(slug,mappe,FARGER)};
