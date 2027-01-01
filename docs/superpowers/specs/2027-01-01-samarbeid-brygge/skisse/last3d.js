/* The cargo for the pier sketch. 1 unit = 40 mm (the 350 g jar's radius), everything to the same scale. */
export function byggLast(K,cfg){const {T,add,grid,lathe,arc,jar,mat,eske}=K;const BX=new T.Group;let nid=700;const id=()=>nid++;
let fr=7;const rnd=()=>{fr=(fr*16807)%2147483647;return fr/2147483647};
const TRE={lys:[.93,.70,.44],mork:[.80,.55,.31]},TRE2={lys:[.86,.60,.35],mork:[.70,.45,.25]},INNE=[.20,.125,.075];
const V=(...a)=>new T.Vector3(...a);
const quad=(a,b,c,d,uv,m,p)=>add(grid(1,1,(u,v)=>{const q=[0,1,2].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v);return[...q,uv[0]*u+uv[2],v]}),m,p);
// a board: centre, size along x/y/z; grain follows its longest side
const plank=(p,cx,cy,cz,sx,sy,sz,F=TRE)=>{const a=id(),b=id(),c=id(),o=rnd()*40,X=sx/2,Y=sy/2,Z=sz/2,g=new T.Group;g.position.set(cx,cy,cz);p.add(g);const m=i=>mat(20,i,{...F,fin:rnd()<.3?.8:1});const fl=(A,B,C,D,L,i)=>quad(A,B,C,D,[L,0,o],m(i),g);
 if(sx>=sz){fl([-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z],sx,a);fl([X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z],sx,a);fl([-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z],sx,b);fl([X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z],sz,c);fl([-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z],sz,c)}
 else{fl([X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z],sz,a);fl([-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z],sz,a);fl([-X,Y,Z],[-X,Y,-Z],[X,Y,-Z],[X,Y,Z],sz,b);fl([-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z],sx,c);fl([X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z],sx,c)}return g};
const kasse=(w,d,h,n,p)=>{const g=new T.Group;p.add(g);const t=.16,bh=h/n-.10;
 quad([-w/2,.12,d/2-.2],[w/2,.12,d/2-.2],[w/2,.12,-d/2+.2],[-w/2,.12,-d/2+.2],[w,0,0],mat(26,id(),{},INNE),g);
 for(const[a,b]of[[[-w/2+t,.0,-d/2+t*1.1],[w/2-t,0,-d/2+t*1.1]],[[-w/2+t,0,d/2-t*1.1],[-w/2+t,0,-d/2+t]],[[w/2-t,0,-d/2+t],[w/2-t,0,d/2-t*1.1]],[[-w/2+t,0,d/2-t*1.15],[w/2-t,0,d/2-t*1.15]]])quad(a,b,[b[0],h-.15,b[2]],[a[0],h-.15,a[2]],[1,0,0],mat(26,id(),{},INNE),g);
 for(let i=0;i<n;i++){const y=.05+bh/2+i*(h/n);plank(g,0,y,-d/2+t/2,w,bh,t,TRE2);plank(g,-w/2+t/2,y,0,t,bh,d-2*t,TRE2);plank(g,w/2-t/2,y,0,t,bh,d-2*t,TRE2);plank(g,0,y,d/2-t/2,w,bh,t)}
 for(const sx of[-1,1]){for(let i=0;i<n;i++)for(const k of[-.2,.2]){const s=add(new T.SphereGeometry(.07,10,8),mat(26,id(),{},[.16,.09,.05]),g);s.position.set(sx*(w/2-.34),.05+bh/2+i*(h/n)+k*bh*1.1,d/2)}}
 return g};
let jb=20;const glass=(k,x,y,z,ry,p)=>{const j=jar(k,jb);jb+=20;const q=new T.Group;q.position.set(x,y,z);q.rotation.y=ry;q.add(j);p.add(q);return j};
// crate of jars: rows from the back; front faces turn towards the reader
const glasskasse=(rader,h,p,snu,st=2.14)=>{const n=rader[0].length,w=n*st+.55,d=rader.length*st+.5,g=kasse(w,d,h,h>1.2?2:1,p);rader.forEach((r,i)=>r.forEach((k,j)=>{if(k)glass(k,(j-(n-1)/2)*st,.16,(i-(rader.length-1)/2)*st,snu+(rnd()-.5)*.14,g)}));g.w=w;g.d=d;return g};
const farge=(c,m,tone=.6,F={})=>({lys:c,mork:m,tone,...F});
const kule=(c,p)=>{const m=add(new T.SphereGeometry(1,32,22),c,p);return m};
// loaf: a soft long dome, flat below
const brod=(L,B,H,p,n=4)=>{const F={lys:[.90,.62,.30],mork:[.66,.37,.15],korn:[.99,.86,.62],smule:[L*1.72/n,(n-1)/2,0]};const q=(a,k)=>Math.sign(a)*Math.pow(Math.abs(a),k);
 return add(grid(72,40,(u,v)=>{const a=(u-.5)*Math.PI,b=v*Math.PI*2,r=Math.pow(Math.cos(a),.62),y=Math.sin(b),bu=1+.03*Math.sin(u*40+v*9);return[L*q(Math.sin(a),.86),H*(.42+(y<0?.42:.95)*q(y,.9)*r),B*q(Math.cos(b),.92)*r*bu]}),mat(22,id(),F),p)};
const bolle=(R,p)=>add(grid(48,20,(u,v)=>{const a=-u*Math.PI*2,t=v*Math.PI*.5,r=R*(.92*Math.cos(t)**.55)*(1+.03*Math.sin(a*3+1)),az=a;const sp=.06*Math.sin((r/R*2.1-az/6.283)*6.283);return[r*Math.cos(a),R*.62*Math.sin(t)**.8+sp*Math.sin(t),r*Math.sin(a)]}),mat(25,id(),{lys:[.95,.70,.38],mork:[.74,.44,.19],smule:[R,1,0],tone:1}),p);
const ror=(pt,r,m,p,n=48)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pt.map(q=>V(...q))),n,r,12),m,p);
const kjele=(p,c=[.86,.21,.14],m=[.70,.13,.09])=>{const g=new T.Group;p.add(g);const F=farge(c,m,1);add(lathe([[0,.02],[1.42,0],[1.50,.10],[1.46,.3],[1.02,3.1],[1.06,3.2],[1.0,3.28]]),mat(21,id(),F),g);const l=add(lathe([[1.1,3.26],[1.08,3.36],[.8,3.62],[.35,3.78],[0.001,3.8]]),mat(21,id(),F),g);
 const k=kule(mat(21,id(),farge([.24,.14,.09],[.16,.09,.05],1)),g);k.scale.setScalar(.24);k.position.y=3.98;
 ror([[-1.15,1.7,0],[-1.75,2.0,0],[-2.1,2.75,0],[-2.45,3.1,0]],.23,mat(21,id(),F),g);ror([[1.0,2.95,0],[1.75,3.15,0],[2.15,2.3,0],[1.85,1.2,0],[1.3,.85,0]],.15,mat(21,id(),farge([.24,.14,.09],[.16,.09,.05],1)),g);return g};
const kopp=(p,c)=>{const g=new T.Group;p.add(g);const F=farge(c,c.map(x=>x*.86),1);add(lathe([[0,.02],[.66,0],[.78,.14],[.84,1.5],[.78,1.52],[.74,1.3]]),mat(21,id(),F),g);const k=add(new T.CircleGeometry(.77,40).rotateX(-Math.PI/2),mat(26,id(),{},[.26,.13,.07]),g);k.position.y=1.28;ror([[.8,1.25,0],[1.3,1.2,0],[1.3,.5,0],[.8,.35,0]],.1,mat(21,id(),F),g);return g};
const eple=(R,c,m,p)=>{const g=new T.Group;p.add(g);add(lathe([[.001,.18],[.35,.05],[.72,.2],[.98,.72],[1,1.1],[.86,1.5],[.5,1.72],[.2,1.66],[.001,1.5]].map(q=>[q[0]*R,q[1]*R])),mat(21,id(),farge(c,m,1)),g);ror([[0,1.5*R,0],[.06*R,1.85*R,0],[.22*R,2.1*R,0]],.06*R,mat(21,id(),farge([.30,.18,.09],[.2,.12,.06],0)),g);return g};
// carrot lying with its greens towards -x
const gulrot=(L,R,p)=>{const g=new T.Group;p.add(g);const n=16,pr=[[.001,0]];for(let i=0;i<=n;i++){const t=i/n;pr.push([R*Math.pow(1-t,.62)*(1+.05*Math.sin(i*2.1))*(t<.05?.8:1),t*L])}const m=add(lathe(pr),mat(21,id(),farge([.99,.52,.17],[.90,.38,.09],.8)),g);m.rotation.z=-Math.PI/2;
 const G=[[.56,.66,.24],[.40,.50,.15]];for(let i=0;i<6;i++){const a=(i-2.5)*.19,b=(rnd()-.2)*.5,l=1.9+rnd()*1.2,c=id();add(grid(4,26,(u,v)=>{const w=(.05+.34*Math.sin(Math.min(1,Math.max(0,(v-.25)/.75))*Math.PI)**.7*(1+.35*Math.sin(v*46)))*(u-.5)*2*.6,x=-l*v*Math.cos(a),z=-l*v*Math.sin(a)*1.1;return[x+w*Math.sin(a),.12+b*v*1.5+.5*v-.9*v*v+.10*Math.cos((u-.5)*3),z+w*Math.cos(a),u,v]}),mat(21,c,farge(...G,.2)),g)}return g};
const stoffrull=(L,R,p)=>{const g=new T.Group;p.add(g);const F={lys:[.87,.23,.155],mork:[.985,.91,.77],smule:[6.5,0,0]};
 add(grid(120,48,(u,v)=>{const a=v*Math.PI*2,r=R*(1+.035*Math.sin(a*3+u*9)+.03*Math.sin(u*60));return[(u-.5)*L,r*Math.sin(a),r*Math.cos(a)]}),mat(23,id(),F),g);
 for(const s of[-1,1]){const e=add(new T.CircleGeometry(R*.99,40).rotateY(s*Math.PI/2),mat(21,id(),farge([.94,.84,.68],[.80,.64,.46],0)),g);e.position.x=s*L/2;for(const q of[.72,.42]){const t=add(new T.TorusGeometry(R*q,.035,6,40).rotateY(Math.PI/2),mat(26,id(),{},[.3,.17,.1]),g);t.position.x=s*(L/2+.02)}}
 for(const[dy,dz,o]of[[.25,-.25,.0],[-.3,.3,.7]]){const t=add(new T.CylinderGeometry(.24,.24,L+2.6,20).rotateZ(Math.PI/2),mat(21,id(),farge([.90,.69,.43],[.76,.52,.29],.4)),g);t.position.set(o,dy,dz)}
 for(const x of[-.3,.02,.34]){const t=add(new T.TorusGeometry(R*1.05,.14,10,48).rotateY(Math.PI/2),mat(21,id(),farge([.86,.67,.43],[.64,.44,.25],.2)),g);t.position.x=x*L}return g};
const tavle=(w,h,p)=>{const g=new T.Group;p.add(g);const a=new T.Group;a.rotation.x=-.2;g.add(a);const t=.34;quad([-w/2+t,t+.5,0],[w/2-t,t+.5,0],[w/2-t,h-t,0],[-w/2+t,h-t,0],[1,0,0],mat(24,id(),{lys:[.215,.275,.245],mork:[.16,.205,.185]}),a);
 plank(a,0,h-t/2,.03,w,t,.2);plank(a,0,.5+t/2,.03,w-2*t,t,.2);for(const s of[-1,1]){const q=plank(a,0,0,0,h,t,.2);q.rotation.z=Math.PI/2;q.position.set(s*(w/2-t/2),h/2,.04)}
 const b=new T.Group;b.rotation.x=.25;b.position.z=-2.75;g.add(b);for(const s of[-1,1]){const q=plank(b,0,0,0,h*.97,t,.2,TRE2);q.rotation.z=Math.PI/2;q.position.set(s*(w/2-t*1.6),h/2,-.1)}return g};
const P=(g,x,z,ry=0,y=0)=>{g.position.set(x,y,z);g.rotation.y=ry;return g};
const M='mandelykke',S='sunntella',C='cashewdrom',J='cashewdrom-med-jordbaer',H='cashewdrom-med-matcha',Q='pistasjel';
const sc={
 vaar(){const s=.34;P(glasskasse([[H,C,J],[H,C,J]],1.05,BX,s),1.3,-5.2,0,1.55);P(kasse(7,4.8,1.45,1,BX),1.3,-5.2);P(glasskasse([[M,M,M],[M,M,M]],1.05,BX,s),-3.95,0);P(glasskasse([[S,S,S],[S,S,S]],1.05,BX,s),3.95,.1)},
 hylla(){const a=kasse(8.4,6.2,1.9,2,BX);P(a,-6.7,0);[[-2.5,-.1,.1],[.05,-.15,-.05],[2.6,-.05,.08]].forEach(([x,z,r],i)=>{const b=brod(2.75,1.3,1.55,a,4);b.position.set(x,1.25,z);b.rotation.y=Math.PI/2-.1+r*.6});
  const k=kasse(7.6,5.4,1.2,1,BX);P(k,1.75,.25);[[-2.35,-1.2],[0,-1.3],[2.3,-1.2],[-2.3,1.15],[.05,1.05],[2.35,1.15]].forEach(([x,z],i)=>{const b=bolle(1.22,k);b.position.set(x,.75,z);b.rotation.y=i*1.3});
  P(kjele(BX),8.4,-.9,.35)},
 stand(){const r=stoffrull(17.5,1.15,BX);P(r,-.9,-3.9,0,1.9);P(tavle(4.4,6.0,BX),-7.6,-.6,.22);
  const g=kasse(8.2,5.2,1.7,2,BX);P(g,-.1,.2);for(let i=0;i<7;i++){const c=gulrot(4.3,.62,g);c.position.set(-1.5+(i%2)*.35,1.15+(i>3?.85:0),-1.85+(i>3?(i-4)*1.25+.6:i*1.22));c.rotation.y=(rnd()-.5)*.22;c.rotation.z=.06}
  const e=kasse(6.4,5.0,1.7,2,BX);P(e,8.2,.2);const R=[[.85,.22,.14],[.66,.11,.08]],G=[[.93,.72,.28],[.80,.52,.16]],N=[[.62,.69,.28],[.45,.53,.17]];[[-2,-1.3,R],[0,-1.35,G],[2,-1.3,R],[-2,.6,N],[0,.65,R],[2,.6,R],[-1.1,-.4,R,1],[1,-.35,N,1]].forEach(([x,z,c,o])=>{const a=eple(1.02,...c,e);a.position.set(x,o?1.95:.75,z);a.rotation.z=(rnd()-.5)*.4})},
 gaver(){[[-6.9,.15,-.04,-.35],[.02,-.05,.03,.1],[6.9,.1,-.03,1.0]].forEach(([x,z,r,y],i)=>{const g=new T.Group;BX.add(g);const b=eske('gledespakke',1000+i*200);b.scale.setScalar(.9);g.add(b);P(g,x,z,r,y)})}
};
sc[cfg.scene]();const G=new T.Group;BX.rotation.y=-cfg.psi;BX.position.set(cfg.x||0,cfg.y||0,0);G.add(BX);return G}
