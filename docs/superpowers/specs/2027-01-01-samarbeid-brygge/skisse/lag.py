# makes a throwaway copy of the jar engine that can hold a whole boat load (sketch only)
s=open('src/glass3d.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:60]; s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r("import { byggEske, oppskrift } from './eske3d.js';","import { byggEske, oppskrift } from './eske3d.js';\nimport { byggLast } from './last3d.js';")
r("J.Sk=E?1:M.s||3.05/yt;","J.Sk=EE?1:o.last?({g230:.79,g100:.7475}[F.form]||1):E?1:M.s||3.05/yt;")
r("const G=add(new T.PlaneGeometry(6,6)","if(o.last)return J;\nconst G=add(new T.PlaneGeometry(6,6)")
r("else{const[a,b]=await par(o);","else if(o.last){const tx={},bx={};await Promise.all((o.last.esker||[]).map(async s=>{const r=oppskrift(s,o.last.mappe,FARGER);const[t,gl]=await Promise.all([Promise.all(Object.entries(r.trykk).map(async([k,u])=>[k,await load(u)])),Promise.all(r.glass.map(par))]);bx[s]={r,tx:Object.fromEntries(t),gl}}));await Promise.all(o.last.glass.map(async k=>{tx[k]=await par({etikett:o.last.mappe+k+'-etikett.webp',lokk:o.last.mappe+k+'-lokk.webp'})}));J=byggLast({T,add,grid,lathe,arc,jar:(k,base)=>jar(FARGER[k],...tx[k],base),mat:(k,i,Fx,lys)=>mk(k,i,null,{...F,...Fx},FORM.g350,null,lys),eske:(slug,id)=>{EE=true;const g=byggEske({add,grid,mat:(k,i,t,lys)=>mk(k,i+id,t,F,FORM.g350,null,lys),trykk:bx[slug].tx,glass:bx[slug].gl.map(([a,b],i)=>{const q=jar({...bx[slug].r.glass[i].farger,form:'g230'},a,b,id+i*20);q.rotation.y=bx[slug].r.glass[i].snu;return q})});EE=false;return g}},o.last);J.yt=3}\nelse{const[a,b]=await par(o);")
r("const K=E?","const K=o.last?{D:o.last.D,asp:o.last.asp,cy:0,cx:0,e:o.last.e,emax:2,s0:1,views:{}}:E?")
r("8,E?90:60)","8,o.last?400:E?90:60)")
r("samples:E?0:4","samples:0")
r("float s=max(min(res.y,res.x/asp)/1024.,s0);","float s=skala;"); r("uniform float trykk,papir,s0,asp;","uniform float trykk,papir,s0,asp,skala;"); r("asp:{value:K.asp}}","asp:{value:K.asp},skala:{value:o.last?o.last.skala:1}}")
new=r'''
 else if(kind>=20){ // the cargo, same light as the gift box. lys, mork: its two colours; tone: gloss
  float L=clamp(dot(n,normalize(vec3(-.42,.52,.74))),0.,1.);float P=clamp((.70-L)*1.5,0.,.95);li=0.;
  if(kind==20){ // crate wood, uv.x in units along the grain, uv.y across the board
   float gr=n3(vec3(vU.x*1.1,vU.y*7.,id*3.7)),g2=n3(vec3(vU.x*3.,vU.y*26.,id*1.3)),kn=length((vec2(vU.x-fract(id*.37)*5.,vU.y-.5))*vec2(1.,2.2));
   a=mix(lys,mork,clamp(gr*.9+g2*.35-.25,0.,1.));sh=P*.55+.95*smoothstep(.055,.0,abs(gr-.52))*step(.35,g2)*.55;sh+=.35*smoothstep(.14,.0,min(vU.y,1.-vU.y));if(fin<.9)sh+=1.2*smoothstep(.16,.10,kn);li=.5*smoothstep(.62,.95,L)*smoothstep(.5,.75,g2)+.45*smoothstep(.10,.03,1.-vU.y)*step(.5,L);}
  else if(kind==21){ // plain colour: enamel, leaf, fruit, rope
   float f=n3(vP*6.);a=mix(lys,mork,clamp(f*1.1-.3,0.,1.)*.7);sh=P*.86+(f-.5)*.12*step(.1,P);li=tone*(1.1*smoothstep(.93,.985,dot(n,normalize(vec3(-.46,.52,.72))))+.35*smoothstep(.80,.93,L));}
  else if(kind==22){ // bread: golden crust, flour, slanting cuts
   float f=n3(vP*2.2),f2=n3(vP*9.),f3=n3(vP*30.);float up1=smoothstep(.1,.9,nn.y);a=mix(mork,lys,clamp(f*.7+f2*.35-.05+.25*up1,0.,1.));
   float q=(vP.x+vP.z*.75+.10*(f2-.5))/smule.x;float c=abs(fract(q+.5)-.5)*smule.x;float in_=step(abs(q),smule.y+.5)*smoothstep(.45,.62,nn.y);
   float wd=.20*(.55+.45*smoothstep(.45,.95,nn.y));float cut=smoothstep(wd,wd-.05,c)*in_;a=mix(a,korn,cut);a=mix(a,vec3(1.,.95,.84),smoothstep(.58,.72,f2*.6+f3*.5)*up1*(1.-cut)*.75);
   sh=P*.8+.28*(1.-f2)*(1.-up1)+1.5*smoothstep(.045,.01,abs(c-wd+.01))*in_*step(0.,fract(q+.5)-.5);li=.45*smoothstep(.86,.97,L)*(1.-cut)*step(.4,f3);}
  else if(kind==23){ // striped canvas, rolled
   float st=step(.5,fract(vU.x*smule.x+vU.y*smule.y));a=mix(lys,mork,st);float f=n3(vec3(vU.x*18.,vU.y*9.,2.));sh=P*.9+.5*smoothstep(.62,.8,f)*.5+1.3*smoothstep(.02,.006,abs(fract(vU.y*3.+.05*f)-.5))*.5;li=.3*smoothstep(.85,.97,L);}
  else if(kind==24){ // slate with chalk: a nut and three strokes, no lettering
   vec2 k=vU-vec2(.5,.66);float f=n3(vec3(vU*30.,1.));a=mix(lys,mork,n3(vec3(vU*5.,3.)));vec2 m=k*vec2(.74,1.);/* almond: round below, pointed above */float wdt=.135*sqrt(max(0.,1.-pow(clamp(abs(m.y+.03)/.19,0.,1.),2.)))*(1.-smoothstep(-.05,.19,m.y)*.55);float ch=smoothstep(.016,.006,abs(abs(m.x)-wdt))*step(abs(m.y+.02),.185);ch=max(ch,smoothstep(.010,.004,abs(m.x-.045+.5*m.y*m.y))*step(abs(m.y+.02),.10));ch=max(ch,smoothstep(.010,.004,abs(m.x+.045-.5*m.y*m.y))*step(abs(m.y+.02),.10));
   for(int i=0;i<3;i++){float y=.36-.10*float(i);ch=max(ch,smoothstep(.018,.007,abs(vU.y-y-.006*sin(vU.x*30.)))*step(.2,vU.x)*step(vU.x,.8-.14*float(i)));}
   a=mix(a,vec3(.98,.93,.82),ch*step(.3,f));sh=.12+P*.35;li=0.;}
  else if(kind==25){ // cinnamon bun from above: the swirl, pearl sugar
   float rr=length(vP.xz),az=atan(vP.z,vP.x),f2=n3(vP*8.);float sw=fract(rr*2.1/smule.x-az/6.28318+.06*(f2-.5));a=mix(lys,mork,clamp(f2*.8+.35*smoothstep(.3,.9,rr/smule.x)-.2,0.,1.));float li2=smoothstep(.16,.06,abs(sw-.5))*step(.15,nn.y);a=mix(a,smule.yyy*vec3(.42,.2,.1)/max(smule.y,.01),li2*.85);
   sh=P*.8+.9*li2*.7+.35*smoothstep(.5,.0,nn.y);float su=smoothstep(.80,.84,n3(vP*13.+5.))*step(.45,nn.y);a=mix(a,vec3(1.,.97,.9),su);sh*=1.-su;li=.6*smoothstep(.9,.98,L)*(1.-li2);}
  else if(kind==26){ // the dark inside of a crate or box
   a=lys;sh=.9;}
 }
 else if(kind>=9){'''
r("\n else if(kind>=9){",new)
# object-space normal for the cargo kinds
r("out vec3 vN,vP,vV;out vec2 vU;void main(){vN=normalMatrix*normal;","out vec3 vN,vP,vV,vO;out vec2 vU;void main(){vN=normalMatrix*normal;vO=normal;")
r("in vec3 vN,vP,vV;in vec2 vU;","in vec3 vN,vP,vV,vO;in vec2 vU;"); r("void main(){vec3 n=normalize(vN);","void main(){vec3 nn=normalize(vO);vec3 n=normalize(vN);")
r('inne:{value:E&&J?1:0}','inne:{value:EE&&J?1:0}');r('y0=E?.80:yl0','y0=EE?.80:yl0');r('if(E)return J;','if(EE)return J;');r('const mats=[];','const mats=[];let EE=!!E;')
open('src/motor.js','w').write(s)
e=open('src/eske3d.js').read()
e=e.replace("byggEske({add,grid,mat,trykk,glass})","byggEske({add,grid,mat,trykk,glass,bar})").replace("const pap=(t,i)=>mat(11,i,trykk[t]);","const pap=(t,i)=>mat(11,i,trykk[t]);if(!bar){").replace("u01,pap('segl',134))}","u01,pap('segl',134))}}").replace("add(new T.PlaneGeometry(14,10)","if(0)add(new T.PlaneGeometry(14,10)")
open('src/eske3d.js','w').write(e)
