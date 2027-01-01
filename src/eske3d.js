import * as T from 'three';
/* The gift box for three 230 g jars in 3D, drawn by src/glass3d.js (same light, dots and ink as the jars; art/glass-3d/README.md).
   1 unit = the 230 g jar's radius, 31.6 mm. Measured by eye from Lego's photos of the real box (1 Jan 2027), not with a ruler.
   Kinds: 9 board, 10 its inside, 11 paper, 12 ribbon, 13 shadow, 14 cut edge, 15 gold bow. ids: jars 0-59, board 100-124, paper 130-134, ribbon 140-142, bow 150 and up. */
const W=7.28,H=4.18,D=2.53;
// the three jars, left to right: label file, which jar (lid and filling), how far it has turned in its window
const ESKER={
 gledespakke:[['230-sunntella','sunntella',-.05],['230-mandelykke','mandelykke',-.02],['230-cashewdrom','cashewdrom',.06]],
 'gledespakke-cashew':[['cashewdrom-med-matcha','cashewdrom-med-matcha',-.04],['230-original','cashewdrom',.05],['cashewdrom-med-jordbaer','cashewdrom-med-jordbaer',.08]],
};
export const oppskrift=(slug,A,FARGER)=>({trykk:Object.fromEntries(['foran','venstre','hoyre','bak','segl'].map(t=>[t,A+slug+'-'+t+'.webp'])),glass:ESKER[slug].map(([e,g,snu])=>({etikett:A+e+'-etikett.webp',lokk:A+g+'-lokk.webp',farger:FARGER[g],snu}))});
export function byggEske({add,grid,mat,trykk,glass}) {
const BX=new T.Group;BX.yt=H;
glass.forEach((J,i)=>{J.position.set((i-1)*2.37,.05,-.02);BX.add(J)});
// front with its three windows, real card thickness
const ex=(sh,t,id)=>{const g=new T.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:20});return new T.Mesh(g,[mat(9,id),mat(14,id+10)])};
const sh=new T.Shape([[-W/2+.004,0],[W/2-.004,0],[W/2-.004,H-.004],[-W/2+.004,H-.004]].map(p=>new T.Vector2(...p)));
const C=[-2.37,0,2.37],w=.825;for(const c of C){const p=new T.Path;p.moveTo(c-w,.55);p.lineTo(c-w,2.86);p.bezierCurveTo(c-w*.72,3.60,c+w*.72,3.60,c+w,2.86);p.lineTo(c+w,.55);p.closePath();sh.holes.push(p)}
const f=ex(sh,.07,100);f.position.z=D/2-.07;BX.add(f);
const pl=(a,b,c,d,uv,m,n=1)=>add(grid(n,n,(u,v)=>{const q=[0,1,2].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v);return[...q,...uv(q,u,v)]}),m,BX); // a b foot, d c top
const X=W/2+.004,Z=D/2,ux=q=>[q[0],q[1]],uz=q=>[q[2],q[1]],u01=(q,u,v)=>[u,v];
pl([X,0,-Z],[-X,0,-Z],[-X,H,-Z],[X,H,-Z],ux,mat(9,101));pl([-X,0,-Z],[-X,0,Z],[-X,H,Z],[-X,H,-Z],uz,mat(9,102));pl([X,0,Z],[X,0,-Z],[X,H,-Z],[X,H,Z],uz,mat(9,103));
const Hr=H+.10;pl([-X,H,Z],[X,H,Z],[X,Hr,0],[-X,Hr,0],ux,mat(9,104));pl([X,H,-Z],[-X,H,-Z],[-X,Hr,0],[X,Hr,0],ux,mat(9,105));
{const e=.12,g=.12;pl([-X+e,e,-Z+e],[X-e,e,-Z+e],[X-e,H-e,-Z+e],[-X+e,H-e,-Z+e],ux,mat(10,120));pl([-X+e,.06,Z-.12],[X-e,.06,Z-.12],[X-e,.06,-Z],[-X+e,.06,-Z],ux,mat(10,121));for(const s of[-1,1])pl([s*(X-g),g,-Z+g],[s*(X-g),g,Z-g],[s*(X-g),H-g,Z-g],[s*(X-g),H-g,-Z+g],uz,mat(10,122));
for(const c of C)for(const s of[-1,1])pl([c+s*w,.55,Z-.085],[c+s*w,.55,Z-.50],[c+s*w,2.86,Z-.50],[c+s*w,2.86,Z-.085],uz,mat(10,124))}
// handle
{const a=2.5,b=2.58,h=1.52,r=.36,s=new T.Shape;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(b,h-r);s.quadraticCurveTo(b,h,b-r,h);s.lineTo(-b+r,h);s.quadraticCurveTo(-b,h,-b,h-r);s.closePath();const p=new T.Path,x=1.03,y0=.27,y1=.88,q=.22;p.moveTo(-x+q,y0);p.lineTo(x-q,y0);p.quadraticCurveTo(x,y0,x,y0+q);p.lineTo(x,y1-q);p.quadraticCurveTo(x,y1,x-q,y1);p.lineTo(-x+q,y1);p.quadraticCurveTo(-x,y1,-x,y1-q);p.lineTo(-x,y0+q);p.quadraticCurveTo(-x,y0,-x+q,y0);s.holes.push(p);const m=ex(s,.13,106);m.position.set(0,Hr-.02,-.065);BX.add(m)}
// the two end flaps, leaning in on the handle, with their slots
for(const s of[-1,1]){const z=D/2,L=1.50,t=.62,r=.16,q=new T.Shape;q.moveTo(-z,0);q.lineTo(z,0);q.lineTo(t+.06,L-r);q.quadraticCurveTo(t,L,t-r,L);q.lineTo(-t+r,L);q.quadraticCurveTo(-t,L,-t-.06,L-r);q.closePath();const p=new T.Path,a=.15;p.moveTo(-a,.16);p.lineTo(a,.16);p.lineTo(a,1.05);p.absarc(0,1.05,a,0,Math.PI,false);p.lineTo(-a,.16);q.holes.push(p);const m=ex(q,.06,s<0?107:108);const an=.83;const g=new T.Group;m.rotation.y=s*Math.PI/2;g.add(m);g.position.set(s*X,H,0);g.rotation.z=s*an;m.position.x=s*-.06;BX.add(g)}
// paper: band round front and ends, back label, round sticker
const k=.014,b0=H-.745,b1=H-.015;const pap=(t,i)=>mat(11,i,trykk[t]);
pl([-X-k,b0,Z+k],[X+k,b0,Z+k],[X+k,b1,Z+k],[-X-k,b1,Z+k],u01,pap('foran',130));pl([-X-k,b0,-Z],[-X-k,b0,Z+k],[-X-k,b1,Z+k],[-X-k,b1,-Z],u01,pap('venstre',131));pl([X+k,b0,Z+k],[X+k,b0,-Z],[X+k,b1,-Z],[X+k,b1,Z+k],u01,pap('hoyre',132));
{const a=2.05,c=1.72,h=1.025,d=.012;pl([a,c-h-d*3,-Z-k],[-a,c-h+d*3,-Z-k],[-a,c+h+d*3,-Z-k],[a,c+h-d*3,-Z-k],u01,pap('bak',133));const r=.72;pl([-X-k,1.78-r,-r],[-X-k,1.78-r,r],[-X-k,1.78+r,r],[-X-k,1.78+r,-r],u01,pap('segl',134))}
// orange satin ribbon: one strip on each side of the handle, out through the slots; a loose curl over the handle
const OR=[1.,.435,.13],GU=[.95,.765,.27];
const strip=(pt,wd,id,farge,n=90)=>{const c=new T.CatmullRomCurve3(pt.map(p=>new T.Vector3(...p)),false,'centripetal');return add(grid(n,4,(u,v)=>{const p=c.getPoint(u),q=wd(u,c.getTangent(u)).multiplyScalar(v-.5);return[p.x+q.x,p.y+q.y,p.z+q.z,u,v]}),mat(12,id,null,farge),BX)};
strip([[-3.42,H+.14,.20],[-2.6,H+.20,.40],[-1,H+.20,.42],[.8,H+.19,.42],[2.6,H+.20,.40],[3.42,H+.14,.20]],u=>new T.Vector3(0,.235,-.13),140,OR);
strip([[-3.42,H+.14,-.20],[-2.4,H+.21,-.40],[0,H+.2,-.42],[2.4,H+.2,-.40],[3.42,H+.14,-.20]],u=>new T.Vector3(0,.235,.13),141,OR);
strip([[.1,H+.24,-.50],[1.1,H+.27,-.56],[2.05,H+.62,-.64],[2.62,H+1.35,-.42],[2.60,H+1.74,.02],[2.52,H+1.30,.46],[2.05,H+.62,.80],[1.25,H+.22,.98],[.45,H+.26,.98],[-.1,H+.58,.92],[-.34,H+.92,.86]],(u,t)=>{const K=[[0,0,.23,-.13],[.16,0,.25,-.1],[.34,-1,.12,0],[.56,-1,.1,.05],[.80,-.1,1,.55],[1,0,1,.45]];let i=0;while(i<4&&u>K[i+1][0])i++;const f=(u-K[i][0])/(K[i+1][0]-K[i][0]),g=f*f*(3-2*f),v=new T.Vector3(...[1,2,3].map(j=>K[i][j]*(1-g)+K[i+1][j]*g));return v.addScaledVector(t,-v.dot(t)).normalize().multiplyScalar(.27)},142,OR,140);
// gold bow, behind the handle
{const G=new T.Group;G.position.set(.12,H+.20,-.66);BX.add(G);let id=150;const pet=(az,el,L)=>{const d=new T.Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),u=new T.Vector3(-Math.sin(az),0,Math.cos(az)),m=new T.Vector3().crossVectors(u,d);G.add(new T.Mesh(grid(26,2,(t,v)=>{const s=Math.sin(Math.PI*t),p=d.clone().multiplyScalar(L*Math.pow(s,.8)).addScaledVector(m,.085*Math.sin(2*Math.PI*t)).addScaledVector(u,(v-.5)*(.05+.15*Math.pow(Math.sin(Math.PI*t),.5)*(1-.55*Math.pow(s,6))));return[p.x,p.y,p.z,t,v]}),mat(15,id++,null,GU)))};
[[9,.10,.66],[8,.55,.60],[5,1.02,.50],[1,1.57,.34]].forEach(([n,e,L],r)=>{for(let i=0;i<n;i++)pet(i/n*6.283+r*.45,e,L)});G.traverse(x=>x.frustumCulled=false)}
add(new T.PlaneGeometry(14,10).rotateX(-Math.PI/2),mat(13,0),BX).position.y=-.002;
return BX;
}
