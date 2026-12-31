import * as T from 'three';
import labelSrc from './label.webp'; import lidSrc from './lokk.webp';
const cv=document.getElementById('c'), R=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,preserveDrawingBuffer:true});
R.outputColorSpace=T.LinearSRGBColorSpace; R.autoClear=false; R.setClearColor(0,0);
const load=s=>new Promise((ok,no)=>new T.TextureLoader().load(s,t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;ok(t)},undefined,no));
const VS=`in vec3 position;in vec3 normal;in vec2 uv;uniform mat4 modelViewMatrix,projectionMatrix;uniform mat3 normalMatrix;out vec3 vN,vP,vV;out vec2 vU;void main(){vN=normalMatrix*normal;vP=position;vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vV=p.xyz;gl_Position=projectionMatrix*p;}`;
const FS=`precision highp float;in vec3 vN,vP,vV;in vec2 vU;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform int kind;uniform float id;uniform sampler2D map;uniform vec3 axis;// jar axis in view space (screen x, z)
uniform vec3 up;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float g(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float top=clamp(dot(n,up),0.,1.);float ph=atan(n.x,max(n.z,.001));float side=1.-top;
 // light stays with the room, not with the jar: shade grows to the right, two window glints on the left
 float sh=pow(clamp((sin(ph)-.12)/.88,0.,1.),1.25)*.66+clamp((-sin(ph)-.93)/.07,0.,1.)*.35;
 float li=.95*g(ph,-.94,.075)+.8*g(ph,-.70,.06)+.3*g(ph,-.50,.1);
 vec3 a=vec3(1.);
 if(kind==0){ // glass with almond butter
  float s=n3(vP*vec3(34.,34.,34.)),s2=n3(vP*90.);a=mix(vec3(.91,.57,.25),vec3(.85,.49,.18),s2);a=mix(a,vec3(.42,.24,.1),smoothstep(.80,.86,s)*.8);a=mix(a,vec3(.95,.70,.42),smoothstep(.80,.9,n3(vP*27.+9.))*.5);
  sh=sh*.95+.06;float b=vP.y;a=mix(vec3(.96,.80,.58),a,smoothstep(.045,.075,b));sh+=2.*smoothstep(.012,.0,abs(b-.085))*.8+.45*smoothstep(.17,.085,b);
  sh+=.75*smoothstep(2.33,2.385,b)*step(b,2.4)+2.*step(2.57,b); li*=smoothstep(.0,.1,abs(b-.1))*1.;}
 else if(kind==1){a=texture(map,vU).rgb*vec3(.985,.925,.83);float e=min(vU.y,1.-vU.y);a=mix(vec3(1.,.93,.82),a,smoothstep(.002,.006,e));sh*=.66;li*=.42;}
 else if(kind==2){ // black lid
  float s=n3(vP*70.);a=mix(vec3(.20,.13,.09),vec3(.27,.18,.12),s);sh=0.;
  float r=length(vP.xz);float rim=pow(clamp((sin(ph)-.25)/.75,0.,1.),1.6)*.55;
  float sheen=g(vP.y,2.985,.02)*(.75*g(ph,-.62,.32)+.25);li=side*(li*.85+rim+sheen);
  vec2 q=vP.xz;float vx=vV.x-axis.x;li+=top*(.30+.22*vx+.8*g(r,.90,.018)*(.35+.65*g(vx,-.6,.35))+.45*g(r,.985,.02)*step(.0,vx)*vx)*(.75+.5*s);}
 else if(kind==3){ // ribbon, uv.x runs along it, uv.y across
  float w=.5+.5*cos(vU.x*520.);a=vec3(1.,.47,.157)*(1.-.07*w);float e=abs(vU.y-.5)*2.;a=mix(a,vec3(.84,.33,.063),g(e,.86,.05)*.7);li=li*.95+.15*g(e,.96,.04);sh+=.05;}
 else if(kind==4){vec2 q=vU;a=texture(map,q).rgb*vec3(.99,.925,.83);float vx=vV.x-axis.x;sh=pow(clamp((vx-.1)/.75,0.,1.),1.3)*.32;li=.5*g(vx*.9-(q.y-.5)*.5,-.5,.13);}
 else if(kind==5){a=vec3(1.,.47,.157);sh=sh*side+top*.12;li*=side*.8;}
 else if(kind==6){float d=length((vP.xz-vec2(.46,-.02))*vec2(.92,1.35));sh=smoothstep(1.32,.62,d)*.5;a=vec3(.988,.922,.827);o0=vec4(a,sh);o1=vec4(0.,0.,0.,1.);return;}
 else if(kind==7){ // bow
  float w=.5+.5*cos(vU.x*90.);a=vec3(1.,.47,.157);float e=abs(vU.y-.5)*2.;sh=clamp((n.x*.55-n.y*.55+.12),0.,1.)*.62;li=.8*pow(clamp(dot(n,normalize(vec3(-.45,.35,.82))),0.,1.),22.);
  sh*=.72;if(id<8.5&&vU.x>.5){sh=.62;li=0.;a*=.93;}sh+=1.6*smoothstep(.86,.92,e);float c=smoothstep(.0,.25,vU.x)*smoothstep(1.,.75,vU.x);sh+=(1.-c)*.25;}
 else if(kind==8){a=vec3(1.,.47,.157);float f=abs(fract(vU.x*9.)-.5);sh=clamp(n.x*.6-n.y*.4,0.,1.)*.6+1.5*smoothstep(.07,.02,f)*step(.2,vU.y)*step(vU.y,.8);li=.6*pow(clamp(dot(n,normalize(vec3(-.5,.55,.67))),0.,1.),16.);}
 o0=vec4(a,sh);o1=vec4(id,li,-vV.z,1.);}`;
const mats=[];const mat=(kind,id,map)=>{const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,blending:T.NoBlending,uniforms:{kind:{value:kind},id:{value:id},map:{value:map||null},axis:{value:new T.Vector3},up:{value:new T.Vector3}}});mats.push(m);return m};
function grid(nu,nv,f){const p=[],u=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);u.push(q[3]??i/nu,q[4]??j/nv)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,d,a,d,c)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 return g}
const seam=g=>{const n=g.attributes.normal,p=g.attributes.position,m=new Map;for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join();(m.get(k)||m.set(k,[]).get(k)).push(i)}for(const l of m.values())if(l.length>1){const s=new T.Vector3;l.forEach(i=>s.add(new T.Vector3().fromBufferAttribute(n,i)));s.normalize();l.forEach(i=>n.setXYZ(i,s.x,s.y,s.z))}return g};
const lathe=(pr)=>{const L=pr.length-1;return seam(grid(192,L,(u,v)=>{const k=Math.round(v*L),a=u*Math.PI*2;return[pr[k][0]*Math.sin(a),pr[k][1],pr[k][0]*Math.cos(a)]}))};
const arc=(cx,cy,r,a0,a1,n=8)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
(async()=>{
const [lab,lid]=await Promise.all([load(labelSrc),load(lidSrc)]);
const S=new T.Scene,J=new T.Group;S.add(J);const add=(g,m,p=J)=>{const x=new T.Mesh(g,m);x.frustumCulled=false;p.add(x);return x};
const Hl=1.75,y0=.36,An=Hl*681/265,U0=.486;
add(lathe([[0,0.02],[.8,0],...arc(.88,.12,.12,-90,0),[1,.3],[1,1],[1,2],[1,2.64]]),mat(0,1));
add(grid(160,1,(u,v)=>{const a=(u-U0)*An;return[1.006*Math.sin(a),y0+Hl*v,1.006*Math.cos(a)]}),mat(1,2,lab));
const LR=1.035,yb=2.62,yt=3.05;
add(lathe([[1.0,yb],[LR,yb],[LR,yb+.03]]),mat(2,3));
add(lathe([[LR,yb+.03],[LR,yb+.2],[LR,yt-.05],...arc(LR-.05,yt-.05,.05,0,90)]),mat(2,3));
add(lathe([[LR-.05,yt],[.93,yt],[.90,yt-.012],[.86,yt-.012],[0.001,yt-.012]]),mat(2,3));
const Li=new T.Group;Li.rotation.y=-.42;J.add(Li);const lr=.715,yl=yt-.006;
add(grid(128,1,(u,v)=>{const a=u*Math.PI*2,r=v*lr;return[r*Math.sin(a),yl,r*Math.cos(a),.5+.5*v*Math.sin(a),.5-.5*v*Math.cos(a)]}),mat(4,4,lid),Li);
// seal strip: over the back of the lid, down the skirt, onto the glass
const w=.182*lr,path=[[.70,yl],[.9,yl+.002],[LR-.05,yt+.005],...arc(LR-.05,yt-.05,.056,90,0,6),[LR+.006,yb+.02],[LR+.004,yb-.004],[1.008,yb-.05],[1.008,2.19]];
const sp=[];for(let i=0;i<path.length;i++)sp.push([path[i][0],path[i][1],0]);
for(const s of [w*.93,w*.8,w*.55,w*.2])sp.push([1.008,2.19-(w-0)*Math.sqrt(1-(s/w)**2)*.95,s]);
add(grid(10,sp.length-1,(u,v)=>{const q=sp[Math.round(v*(sp.length-1))],hw=(q[2]||w)*(u*2-1);const a=hw/q[0];return[-q[0]*Math.sin(a)*(1),q[1],-q[0]*Math.cos(a)]}),mat(5,5),Li);
add(grid(192,1,(u,v)=>{const a=u*Math.PI*2;return[1.016*Math.sin(a),2.39+.19*v,1.016*Math.cos(a)]}),mat(3,6));
// bow
const B=new T.Group;B.position.set(Math.sin(.47)*1.03,2.485,Math.cos(.47)*1.03);B.rotation.set(0,.47,0);J.add(B);const B2=new T.Group;B2.rotation.set(.30,0,.05);B.add(B2);
const loop=(sg,L,id)=>add(grid(64,8,(t,v)=>{const s=Math.sin(Math.PI*t),x=sg*(L*Math.pow(s,.85)),z=.045+.085*Math.sin(2*Math.PI*t)*Math.pow(s,.25)-x*x*.45,wd=.075+.135*Math.pow(s,.8);const c=(v-.5);return[x,c*wd+.045*s+.012*Math.sin(9*t)*c,z+ .02*Math.cos(c*3.)]}),mat(7,id),B2);
loop(-1,.30,7);loop(1,.285,8);
const tail=(sg,L,id)=>add(grid(8,24,(u,v)=>{const c=u-.5,wd=.07+.055*Math.min(1,v*1.6),x=sg*(.02+.17*v*(1-.15*v)),y=-.01-L*v-(v>.95?(-.055*(1-Math.abs(c)*2)):0),z=.05+.03*Math.sin(v*4.)-.055*v;return[x+c*wd*.98,y+sg*c*wd*.35,z,v,u]}),mat(7,id),B);
tail(-1,.30,9);tail(1,.27,10);
const kn=new T.SphereGeometry(1,32,20);kn.scale(.052,.066,.05);const km=add(kn,mat(8,11),B2);km.position.z=.075;
const G=add(new T.PlaneGeometry(6,6).rotateX(-Math.PI/2),mat(6,0),S);G.position.y=-.002;
// ---- print pass
const cam=new T.PerspectiveCamera(24,.75,.5,40);let rt;
const PS=new T.Scene,PC=new T.Camera,post=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,vertexShader:`in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}`,uniforms:{A:{value:null},I:{value:null},res:{value:new T.Vector2},trykk:{value:1}},fragmentShader:`precision highp float;uniform sampler2D A,I;uniform vec2 res;uniform float trykk;out vec4 O;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy;float s=res.y/1024.;vec2 q=vec2(p.x,res.y-p.y)/s; // q: units of the drawing
 vec2 mis=vec2(-.9,.7)*s*trykk;vec4 a=texture(A,(p+mis)/res),b=texture(I,(p+mis)/res),c=texture(I,p/res);
 float gr=vn(q*1.25)-.5,gf=vn(q*2.6+40.)-.5,gl=vn(q*.35+9.)-.5;
 vec3 pap=vec3(.988,.922,.827);vec3 col=a.rgb+pap*(1.-b.a);
 float sh=texture(A,p/res).a,li=c.g;vec3 ink=vec3(.20,.105,.055);
 // plain light, for comparison
 vec3 plain=mix(mix(col,col*vec3(.45,.33,.28),clamp(sh,0.,1.)*.95),vec3(1.,.9,.74),clamp(li,0.,1.)*.75);plain=mix(plain,ink,clamp(sh-1.,0.,1.));
 // halftone
 float P=5.57;vec2 w=6.28318*(q+vec2(gr,gl)*.55)/P;float d=(cos(w.x)+cos(w.y))*.5+gr*.30;float aa=4.6*max(1.,s*.8);
 float t=clamp(sh,0.,1.);float dt=clamp((d-(1.-2.*sqrt(t)*.72))*aa,0.,1.)*step(.015,t);
 vec2 w2=6.28318*(q+.3*vec2(gf,gr))/3.3;float d2=(cos(w2.x)+cos(w2.y))*.5+gf*.5;float dl=clamp((d2+li*2.-1.05)*3.2,0.,1.)*step(.02,li);
 vec3 pr=col*(1.+gf*.16+gr*.10)+gl*.02;pr=mix(pr,mix(ink,col*.33,.35),dt*.9);pr=mix(pr,vec3(1.,.83,.60),dl*.86);pr=mix(pr,ink,clamp(sh-1.,0.,1.));
 col=mix(plain,pr,trykk);
 // ink line from what lies in front of what
 float r=(1.25+vn(q*.09)*.9+gr*.5)*s,e=0.,ou=0.;for(int k=0;k<16;k++){float an=float(k)*.392699;vec4 m=texture(I,(p+vec2(cos(an),sin(an))*r)/res);float i1=abs(m.r-c.r);e+=step(.5,i1)+step(i1,.5)*smoothstep(.035,.07,abs(m.b-c.b))*step(6.5,c.r);ou+=abs(m.a*step(.5,m.r)-c.a*step(.5,c.r));}
 float ln=smoothstep(.12,.34,max(e,ou)/16.);col=mix(col,ink*(1.+gf*.5),ln*mix(.25,.96,trykk));
 col*=1.+(gf*.05+gr*.035)*trykk;O=vec4(clamp(col,0.,1.),1.);}`});
PS.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
const V={y:0,e:.33,ty:0,te:.33,d:1,td:1,cy:1.47,tcy:1.47},qs=new URLSearchParams(location.hash.slice(1));let drag=null,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now(),dirty=3,pr=1,tpr=1;
const views={front:[0,.33,1,1.47],lid:[.42,.98,.66,2.55],back:[Math.PI-.42+0,.30,1,1.47]};
const go=n=>{const v=views[n];auto=false;let y=v[0];y+=Math.round((V.ty-y)/(2*Math.PI))*2*Math.PI;[V.ty,V.te,V.td,V.tcy]=[y,v[1],v[2],v[3]];dirty=3};
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>go(b.dataset.v));const pb=document.getElementById('p');pb.onclick=()=>{tpr=tpr?0:1;pb.setAttribute('aria-pressed',!!tpr);dirty=3};
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,V.ty,V.te];auto=false;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag)return;V.ty=drag[2]+(e.clientX-drag[0])*.0085;V.te=Math.min(1.25,Math.max(.05,drag[3]+(e.clientY-drag[1])*.004));dirty=3};cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.onkeydown=e=>{const k={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(!k)return;e.preventDefault();auto=false;V.ty+=k[0];V.te=Math.min(1.25,Math.max(.05,V.te+k[1]));dirty=3};
function size(){const dpr=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(rt&&rt.width==w&&rt.height==h)return;R.setSize(w,h,false);rt&&rt.dispose();rt=new T.WebGLRenderTarget(w,h,{count:2,samples:4,type:T.HalfFloatType});rt.textures[1].minFilter=rt.textures[1].magFilter=T.LinearFilter;post.uniforms.A.value=rt.textures[0];post.uniforms.I.value=rt.textures[1];post.uniforms.res.value.set(w,h);cam.aspect=w/h;dirty=3}
const X=new T.Vector3;
function draw(){J.rotation.y=V.y;const D=8.6*V.d*Math.max(1,.75/cam.aspect);cam.position.set(0,V.cy+D*Math.sin(V.e),D*Math.cos(V.e));cam.lookAt(0,V.cy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();X.set(0,1,0).transformDirection(cam.matrixWorldInverse);mats.forEach(m=>m.uniforms.up.value.copy(X));post.uniforms.trykk.value=pr;R.setRenderTarget(rt);R.clear();R.render(S,cam);R.setRenderTarget(null);R.render(PS,PC)}
window.shot=(y,e,d,cy,p=1)=>{auto=false;Object.assign(V,{y,ty:y,e,te:e,d,td:d,cy,tcy:cy});pr=tpr=p;size();draw()};
new ResizeObserver(()=>dirty=3).observe(cv);
function loopF(t){size();if(auto)V.ty=.42*Math.sin((t-t0)/2600);const k=.11;let mv=0;for(const[a,b]of[['y','ty'],['e','te'],['d','td'],['cy','tcy']]){const f=(V[b]-V[a]);mv+=Math.abs(f);V[a]+=f*k}const f=tpr-pr;mv+=Math.abs(f);pr+=f*.12;if(auto||mv>.0008||dirty>0){draw();dirty--}requestAnimationFrame(loopF)}
if(!window.STILL)requestAnimationFrame(loopF);document.body.dataset.ready=1;})().catch(e=>{document.body.dataset.ready='err '+e;document.getElementById('m').textContent='This browser could not start the 3D view.'});
