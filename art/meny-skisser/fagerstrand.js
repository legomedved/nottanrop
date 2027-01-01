const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const d=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64');
const S='mandelykke cashewdrom sunntella cashewdrom-med-jordbaer cashewdrom-med-matcha pistasjel'.split(' ');
const A={bird:d('nan-ill-notteskrike-roper.webp','webp'),land:fs.readFileSync('land.svg','utf8'),mark:d('sirene.svg','svg+xml'),mini:S.map(s=>d(`mini-${s}.webp`,'webp')),stor:S.map(s=>d(`glass-${s}.webp`,'webp')),
 side:Object.fromEntries(['verden','kjokken','fjord','omoss','forh'].map(n=>[n,d(`p-${n}.webp`,'webp')])),kurv:'https://cdn.jsdelivr.net/gh/legomedved/nottanrop@8811e92480065b977c7fbbc99d0c03f0bb75d205/webflow/butikk/ikoner/nan-emb-kurv.svg'};
const css=fs.readFileSync('b4.css','utf8');
function bygg(A){const m=document.querySelector('#nm-meny'),$=s=>m.querySelector(s),tel=innerWidth<768;
 const J=[['Mandelykke','','fra 79 kr','#FF7A2A','100% mandelsmør, 0% tull.'],['Cashewdrøm','','fra 84 kr','#BEE6DB','Cashew-kokoskrem som redder dagen.'],['Sunntella','','fra 219 kr','#EA766C','Hasselnøttpålegg uten drama.'],['Jordbær','Cashewdrøm','fra 99 kr','#EB849A','Cashew-kokoskrem med jordbær som smaker juli.'],['Matcha','Cashewdrøm','fra 99 kr','#A5BE70','Cashew-kokoskrem med matcha for stille morgener.'],['Pistasjel','','fra 189 kr','#CDD29A','Pistasjkrem, grønn av glede.']];
 const P={'/notteverden':['verden','Nøtteverden','Nøtter, frø og kjerner med opprinnelse, smak, botanikk og allergener.'],'/nottekjokkenet':['kjokken','Nøttekjøkkenet','Frokost, baking, dessert og det du spiser rett fra glasset.'],'/fjordnotater':['fjord','Fjordnotater','Små tekster om steder, mennesker og nettene der nøttepålegget ble til.'],'/om-oss':['omoss','Om oss','Nøttanrop begynte med et hjemmelaget mandelsmør gitt bort som gave.'],'/forhandlere':['forh','Forhandlere','Gårdsbutikker, bakerier og delikatesser. Finn nærmeste forhandler, eller bli en selv.']};
 $('.nm-glass').innerHTML=J.map((j,i)=>`<li><a href="#" data-i="${i}"><img src="${A.mini[i]}"><span><b>${j[0]}</b><small>${j[1]?'<i>'+j[1]+'</i><u> · </u>':''}${j[2]}</small></span></a></li>`).join('');
 const r=document.createElement('div');r.className='smaa';m.querySelectorAll('.nm-meny_sma .nm-gruppe').forEach(g=>{const e=document.createElement('div');e.innerHTML='<p>'+g.querySelector('p').textContent+'</p>';g.querySelectorAll('a').forEach(a=>e.append(a));r.append(e)});
 $('.nm-meny_sma').remove();tel?$('.nm-meny_bunn').before(r):m.querySelectorAll('.nm-meny_kol')[1].append(r);
 const h=document.createElement('div');h.className='hoyre';const l=$('.nm-meny_lukk');l.replaceWith(h);h.innerHTML='<a class="kurv" href="#"><span>Kurv</span><img src="'+A.kurv+'"></a>';h.append(l);
 const add=(t,c,src)=>{const e=document.createElement(t);e.className=c;if(src)e.src=src;m.append(e);return e};
 const land=add('div','land');land.innerHTML=A.land;
 const fyr=add('div','fyr');fyr.innerHTML=`<svg viewBox="0 0 200 330"><defs><pattern id="ra" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="1.7" fill="#1B1108"/></pattern><clipPath id="taa"><path d="M64 96h72v156H64z"/></clipPath></defs>
 <g stroke="#1B1108" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-150 300c0-22 70-36 180-38h520c140 0 420 6 620 14v70H-150z" fill="#FBF7F3" stroke-width="4"/>
 <path d="M-150 300c30 14 110 20 210 20h1110v40H-150z" fill="#C49A6C" stroke-width="4"/><path d="M-150 300c30 14 110 20 210 20h1110v40H-150z" fill="url(#ra)" stroke="none" opacity=".5"/>
 <path d="M150 288h230M420 294h160M-60 296h90" stroke-width="2" fill="none" opacity=".6"/>
 <path d="M50 252h100v24H50z" fill="#F5E0C6" stroke-width="4"/>
 <path d="M64 96h72v156H64z" fill="#FBF7F3" stroke-width="4.5"/><g clip-path="url(#taa)" stroke="none"><path d="M60 150h90v42H60z" fill="#E23C2E" transform="translate(2 1.5)"/><path d="M112 90h40v170h-40z" fill="url(#ra)" opacity=".8"/></g><path d="M64 96h72v156H64z" fill="none" stroke-width="4.5"/>
 <path d="M90 252v-28c0-9 16-9 16 0v28z" fill="#5A3A1C" stroke-width="3"/>
 <path d="M54 84h92l-8 13H62z" fill="#5A3A1C" stroke-width="4"/></g></svg>`;
 const sir=add('img','sir',A.mark),fugl=add('img','fugl',A.bird),kort=add('div','kort2');
 const W=innerWidth,H=innerHeight,ny=()=>{const c=document.createElement('canvas');c.width=W*2;c.height=H*2;c.style.cssText=`width:${W}px;height:${H}px`;m.prepend(c);const x=c.getContext('2d');x.scale(2,2);return x};
 const lys=ny(),bak=ny();
 const dots=(x,p,col,f,b=[0,0,W,H])=>{x.fillStyle=col;const s=p*Math.SQRT1_2;x.beginPath();for(let j=Math.floor(b[1]/s);j*s<b[3]+p;j++)for(let i=Math.floor(b[0]/s/2)*2+(((j%2)+2)%2);i*s<b[2]+p;i+=2){const X=i*s,Y=j*s,r=f(X,Y);if(r>.06){const R=Math.min(1,r)*p*.72;x.moveTo(X+R,Y);x.arc(X,Y,R,0,7)}}x.fill()};
 const box=e=>{const q=e.getBoundingClientRect();return{x:q.left,y:q.top+m.scrollTop,w:q.width,h:q.height}};
 const s=box(sir),ox=s.x+s.w/2,oy=s.y+s.h*.56,ly=H-(tel?345:272);
 const ready=(async()=>{const x=bak;x.fillStyle='#F8FCFB';x.fillRect(0,0,W,H);const hz=tel?H-118:690;
  dots(x,8,'#D1EDE5',(X,Y)=>Math.max(0,1.05-Y/(hz*.8)));dots(x,8,'#FFE4D4',(X,Y)=>Math.max(0,1-(hz+20-Y)/(hz*.42)))})();
 const tk=-1;let sist=null;
 // v: beam angle, l: how lit the target is (0..1), g: target
 const tegn=(v,l,g,puls)=>{const x=lys;x.clearRect(0,0,W,H);const P='251,247,243',sm=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)},rs=tel?.6:1;
  // bloom at the lamp: paper-white heart, warm fringe, second plate slightly off register
  const bl=(r0,r1,a)=>{const q=x.createRadialGradient(ox,oy,r0,ox,oy,r1);q.addColorStop(0,`rgba(${P},${a})`);q.addColorStop(1,`rgba(${P},0)`);x.fillStyle=q;x.beginPath();x.arc(ox,oy,r1,0,7);x.fill()};
  bl(8*rs,(v==null?70:95)*rs,.95);
  dots(x,6,'#FFC86D',(X,Y)=>{const D=Math.hypot(X-ox,Y-oy)/rs;return D<22?0:Math.min(.85,(1.1+.3*(puls||0))*900/(D*D+700))-.08},[ox-150,oy-150,ox+150,oy+150]);
  dots(x,6,'#FFA169',(X,Y)=>{const D=Math.hypot(X-ox-2,Y-oy-1.5)/rs;return D<30?0:.5*sm(30,46,D)*sm(120,52,D)},[ox-150,oy-150,ox+150,oy+150]);
  if(v==null)return;const str=(X,Y)=>{let q=Math.atan2(Y-oy,X-ox)-v;return[Math.hypot(X-ox,Y-oy),Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))]};
  const e=g&&l>0?g:null,R=g?Math.hypot(g.x+g.w/2-ox,g.y+g.h/2-oy):1e4,bred=tel?.105:.08,L=l<1?(tel?900:1350):R,ut=l<1?1e4:R;
  // the beam: paper shows through in the middle (light is the absence of ink), warm dots gather at the edges and thin out with distance
  const cx0=Math.cos(v),sy0=Math.sin(v),kj=bred*.72,gr=x.createLinearGradient(ox,oy,ox+cx0*L,oy+sy0*L);gr.addColorStop(0,`rgba(${P},.96)`);gr.addColorStop(.75,`rgba(${P},${l<1?.45:.8})`);gr.addColorStop(1,`rgba(${P},${l<1?0:.8})`);
  x.fillStyle=gr;x.beginPath();x.moveTo(ox,oy);x.lineTo(ox+Math.cos(v-kj)*L,oy+Math.sin(v-kj)*L);x.lineTo(ox+Math.cos(v+kj)*L,oy+Math.sin(v+kj)*L);x.fill();
  const fall=D=>l<1?Math.max(0,1-D/L):1-.2*D/L,col=g&&l>=1?g.col:null,u=D=>col?sm(.55,.97,D/R):0,prof=t=>.34+.62*sm(.15,.7,t)*sm(1.3,.8,t);
  dots(x,7,'#FFC86D',(X,Y)=>{const[D,q]=str(X,Y);if(D>ut||q>bred*1.3)return 0;return prof(q/bred)*fall(D)*(1-u(D))});
  if(col)dots(x,7,col,(X,Y)=>{const[D,q]=str(X,Y);if(D>ut||q>bred*1.3)return 0;return prof(q/bred)*fall(D)*u(D)});
  dots(x,7,'#FFA169',(X,Y)=>{const[D,q]=str(X-2,Y-1.5);if(D>ut||q>bred*1.3)return 0;const t=q/bred;return .5*sm(.8,1,t)*sm(1.3,1.02,t)*fall(D)*sm(0,160,D)*(1-u(D))});
  if(e){const cx=e.x+e.w/2,cy=e.y+e.h/2,z=l<1?.75+.5*l:1,a=(e.w*.5+22)*z,b=(e.h*.5+13)*z,K=(X,Y)=>Math.hypot((X-cx)/a,(Y-cy)/b),bb=[cx-a*1.6,cy-b*1.8,cx+a*1.6,cy+b*1.8];
   if(l<1){const pg=x.createRadialGradient(cx,cy,0,cx,cy,a);pg.addColorStop(0,`rgba(${P},1)`);pg.addColorStop(.7,`rgba(${P},1)`);pg.addColorStop(1,`rgba(${P},0)`);
    x.save();x.translate(cx,cy);x.scale(1,b/a);x.translate(-cx,-cy);x.fillStyle=pg;x.beginPath();x.arc(cx,cy,a*1.02,0,7);x.fill();x.restore()}
   else{// where it lands: a glow in the product's colour, full in the middle, dissolving into dots, with a warm second plate outside
    dots(x,6,g.col,(X,Y)=>{const k=K(X,Y);return 1.25*sm(1.5,.55,k)},bb);
    dots(x,6,'#FFC86D',(X,Y)=>{const k=K(X-2,Y-1.5);return .4*sm(1.05,1.3,k)*sm(1.7,1.35,k)},bb);
    dots(x,6,`rgba(${P},.5)`,(X,Y)=>{const k=K(X,Y);return k<.9?Math.max(0,.6-k*.7):0},bb);
    if(g.jar){const j=g.jar,jx=j.x+j.w/2,jy=j.y+j.h*.93,ux=(jx-ox),uy=(jy-oy),n=Math.hypot(ux,uy),dx=ux/n,dy=uy/n*.35,len=j.w*1.5;
     // the jar stands in the light, so it throws a shadow away from the lamp
     dots(x,5,'rgba(27,17,8,.5)',(X,Y)=>{const px=X-jx,py=Y-jy,al=px*dx+py*dy,ac=(-px*dy+py*dx)/(j.w*.42),t=al/len;return t>-.1&&t<1&&Math.abs(ac)<1?.7*(1-t)*(1-ac*ac):0},[jx-len*1.3,jy-40,jx+len*.5,jy+30])}}}};
 const mal=a=>{const i=a.dataset.i,g=box(i!=null?a:a.closest('.nm-utforsk_rad')||a);if(a.closest('.nm-utforsk'))g.w=Math.min(g.w,320);g.col=i!=null?J[i][3]:'#FFA169';{const im=i!=null&&a.querySelector('img');if(im)g.jar=box(im)}g.v=Math.atan2(g.y+g.h/2-oy,g.x+g.w/2-ox);return g};
 const vis=a=>{m.querySelectorAll('.tent').forEach(e=>e.classList.remove('tent'));if(!a){kort.style.opacity=0;return}a.classList.add('tent');const i=a.dataset.i,p=P[a.getAttribute('href')];
  if(i==null&&!p){kort.style.opacity=0;return}kort.innerHTML=i!=null?`<div class="bilde" style="--k:${J[i][3]}"><img class="g" src="${A.stor[i]}"></div><div class="t"><h3>${J[i][1]?J[i][1]+' ':''}${J[i][0]}</h3><p>${J[i][4]}</p><strong>${J[i][2]}</strong></div>`:`<div class="bilde"><img class="s" src="${A.side[p[0]]}"></div><div class="t"><h3>${p[1]}</h3><p>${p[2]}</p></div>`;kort.style.opacity=1};
 window.M={tegn,mal,vis,ready,finn:q=>m.querySelector(q),kort,fugl,hvile:Math.PI+.35};return ready.then(()=>{tegn(null);return Promise.all([...m.querySelectorAll('img')].map(i=>i.decode().catch(()=>0))).then(()=>0)})}
const Q={jar1:'.nm-glass a[data-i="0"]',jar4:'.nm-glass a[data-i="3"]',matcha:'.nm-glass a[data-i="4"]',kjokken:'.nm-utforsk a[href="/nottekjokkenet"]',omoss:'.smaa a[href="/om-oss"]'};
(async()=>{const b=await chromium.launch();const film=process.argv[2]=='film';
const ny=async(w,h,t,dsf)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dsf,isMobile:t,hasTouch:t,reducedMotion:'reduce'});const p=await c.newPage();await p.goto('https://nottanrop-staging.webflow.io/faq',{waitUntil:'load',timeout:60000});await p.waitForSelector('#nm-meny',{state:'attached'});await p.evaluate(()=>document.querySelector('[aria-controls="nm-meny"]').click());await p.addStyleTag({content:css});await p.waitForTimeout(400);if(t){await p.evaluate(()=>0)}return p};
if(!film)await Promise.all([(async()=>{const p=await ny(1440,900,false,2);await p.evaluate(`(${bygg})(${JSON.stringify(A)})`);await p.screenshot({path:'U-hvile.png'});
 for(const k in Q){await p.evaluate(q=>{const a=M.finn(q),g=M.mal(a);M.vis(a);M.tegn(g.v,1,g)},Q[k]);await p.waitForTimeout(150);await p.screenshot({path:`U-${k}.png`})}})(),
 (async()=>{const p=await ny(390,844,true,2);await p.evaluate(`(${bygg})(${JSON.stringify(A)})`);await p.evaluate(q=>{const a=M.finn(q),g=M.mal(a);M.vis(a);M.tegn(g.v,1,g)},Q.jar1);await p.waitForTimeout(150);await p.screenshot({path:'U-mob.png'});console.log('phone h',await p.evaluate(()=>document.querySelector('#nm-meny').scrollHeight))})()]);
else{const p=await ny(1440,900,false,1);await p.evaluate(`(${bygg})(${JSON.stringify(A)})`);fs.mkdirSync('fr',{recursive:true});let n=0,v=null;const snap=async()=>{await p.screenshot({path:`fr/${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:88})};
 const hold=async k=>{const src=`fr/${String(n-1).padStart(4,'0')}.jpg`;for(let i=0;i<k;i++)fs.copyFileSync(src,`fr/${String(n++).padStart(4,'0')}.jpg`)};
 await snap();await hold(8);
 for(const k of ['jar1','jar4','kjokken','matcha','omoss']){const to=await p.evaluate(q=>M.mal(M.finn(q)).v,Q[k]);if(v==null)v=to<0?-Math.PI*.55:Math.PI*.55+.9;let fra=v;if(fra<0)fra+=2*Math.PI;let t2=to<0?to+2*Math.PI:to;
  await p.evaluate(()=>M.vis(null));for(let i=1;i<=9;i++){const t=i/9,e=1-Math.pow(1-t,3)*(1-t*.9);const u=fra+(t2-fra)*(t<1?e*1.04:1);await p.evaluate(([u,i])=>{M.tegn(u,0,null,i%2)},[u,i]);await snap()}
  for(const l of[.5,1]){await p.evaluate(([q,l])=>{const a=M.finn(q),g=M.mal(a);M.vis(a);M.tegn(g.v,l,g)},[Q[k],l]);await snap()}await hold(24);v=t2}
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','20','-i','fr/%04d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart','meny-fagerstrand-film.mp4'])}
await b.close()})()
