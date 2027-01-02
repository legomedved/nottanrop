const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const d=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64');
const S='mandelykke cashewdrom sunntella cashewdrom-med-jordbaer cashewdrom-med-matcha pistasjel'.split(' ');
const A={bird:d('nan-ill-notteskrike-roper.webp','webp'),land:d('d-land-1600.avif','avif'),mark:d('mark.png','png'),mini:S.map(s=>d(`mini-${s}.webp`,'webp')),stor:S.map(s=>d(`glass-${s}.webp`,'webp')),
 side:Object.fromEntries(['verden','kjokken','fjord','omoss','forh'].map(n=>[n,d(`p-${n}.webp`,'webp')])),kurv:'https://cdn.jsdelivr.net/gh/legomedved/nottanrop@8811e92480065b977c7fbbc99d0c03f0bb75d205/webflow/butikk/ikoner/nan-emb-kurv.svg'};
const css=fs.readFileSync('b3.css','utf8');
function bygg(A){const m=document.querySelector('#nm-meny'),$=s=>m.querySelector(s),tel=innerWidth<768;
 const J=[['Mandelykke','','fra 79 kr','#FF7A2A','100% mandelsmør, 0% tull.'],['Cashewdrøm','','fra 84 kr','#BEE6DB','Cashew-kokoskrem som redder dagen.'],['Sunntella','','fra 219 kr','#EA766C','Hasselnøttpålegg uten drama.'],['Jordbær','Cashewdrøm','fra 99 kr','#EB849A','Cashew-kokoskrem med jordbær som smaker juli.'],['Matcha','Cashewdrøm','fra 99 kr','#A5BE70','Cashew-kokoskrem med matcha for stille morgener.'],['Pistasjel','','fra 189 kr','#CDD29A','Pistasjkrem, grønn av glede.']];
 const P={'/notteverden':['verden','Nøtteverden','Nøtter, frø og kjerner med opprinnelse, smak, botanikk og allergener.'],'/nottekjokkenet':['kjokken','Nøttekjøkkenet','Frokost, baking, dessert og det du spiser rett fra glasset.'],'/fjordnotater':['fjord','Fjordnotater','Små tekster om steder, mennesker og nettene der nøttepålegget ble til.'],'/om-oss':['omoss','Om oss','Nøttanrop begynte med et hjemmelaget mandelsmør gitt bort som gave.'],'/forhandlere':['forh','Forhandlere','Gårdsbutikker, bakerier og delikatesser. Finn nærmeste forhandler, eller bli en selv.']};
 $('.nm-glass').innerHTML=J.map((j,i)=>`<li><a href="#" data-i="${i}"><img src="${A.mini[i]}"><span><b>${j[0]}</b><small>${j[1]?'<i>'+j[1]+'</i><u> · </u>':''}${j[2]}</small></span></a></li>`).join('');
 const r=document.createElement('div');r.className='smaa';m.querySelectorAll('.nm-meny_sma .nm-gruppe').forEach(g=>{const e=document.createElement('div');e.innerHTML='<p>'+g.querySelector('p').textContent+'</p>';g.querySelectorAll('a').forEach(a=>e.append(a));r.append(e)});
 $('.nm-meny_sma').remove();tel?$('.nm-meny_bunn').before(r):m.querySelectorAll('.nm-meny_kol')[1].append(r);
 const h=document.createElement('div');h.className='hoyre';const l=$('.nm-meny_lukk');l.replaceWith(h);h.innerHTML='<a class="kurv" href="#"><span>Kurv</span><img src="'+A.kurv+'"></a>';h.append(l);
 const add=(t,c,src)=>{const e=document.createElement(t);e.className=c;if(src)e.src=src;m.append(e);return e};
 const land=add('div','land');land.style.backgroundImage='url('+A.land+')';
 const fyr=add('div','fyr');fyr.innerHTML=`<svg viewBox="0 0 200 330"><defs><pattern id="ra" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="1.7" fill="#1B1108"/></pattern><clipPath id="taa"><path d="M72 60 L128 60 L142 276 L58 276Z"/></clipPath></defs>
 <g stroke="#1B1108" stroke-linejoin="round" stroke-linecap="round"><path d="M4 318C12 292 34 288 48 272c18-12 34-4 54-8 22-4 38 2 50 16 16 6 36 18 44 38z" fill="#C49A6C" stroke-width="4"/><path d="M112 270c22 2 40 12 48 26 14 4 26 12 30 20H120z" fill="url(#ra)" stroke="none" opacity=".75"/><path d="M30 300l22-14M70 306l18-20M140 300l-12-16" stroke-width="2.4" fill="none"/>
 <path d="M72 60 L128 60 L142 276 L58 276Z" fill="#FBF7F3" stroke-width="4.5"/><g clip-path="url(#taa)" stroke="none"><path d="M40 104h120v44H40zM40 196h120v44H40z" fill="#E23C2E" transform="translate(2 1.5)"/><path d="M108 50h50v240h-40z" fill="url(#ra)" opacity=".8"/></g><path d="M72 60 L128 60 L142 276 L58 276Z" fill="none" stroke-width="4.5"/>
 <path d="M92 276v-26c0-10 16-10 16 0v26z" fill="#5A3A1C" stroke-width="3"/><path d="M95 168h11v16H95zM95 84h10v14H95z" fill="#FFC86D" stroke-width="3"/>
 <path d="M54 60h92l-8 11H62z" fill="#5A3A1C" stroke-width="4"/><path d="M52 42h96M56 42v17M72 42v17M88 42v17M112 42v17M128 42v17M144 42v17" fill="none" stroke-width="3.2"/></g>
 <g stroke="#1B1108" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M0 322h60M84 326h70M170 321h30"/></g></svg>`;
 const sir=add('img','sir',A.mark),fugl=add('img','fugl',A.bird),kort=add('div','kort2');
 const W=innerWidth,H=innerHeight,ny=()=>{const c=document.createElement('canvas');c.width=W*2;c.height=H*2;c.style.cssText=`width:${W}px;height:${H}px`;m.prepend(c);const x=c.getContext('2d');x.scale(2,2);return x};
 const lys=ny(),bak=ny();
 const dots=(x,p,col,f,b=[0,0,W,H])=>{x.fillStyle=col;const s=p*Math.SQRT1_2;x.beginPath();for(let j=Math.floor(b[1]/s);j*s<b[3]+p;j++)for(let i=Math.floor(b[0]/s/2)*2+(((j%2)+2)%2);i*s<b[2]+p;i+=2){const X=i*s,Y=j*s,r=f(X,Y);if(r>.06){const R=Math.min(1,r)*p*.72;x.moveTo(X+R,Y);x.arc(X,Y,R,0,7)}}x.fill()};
 const box=e=>{const q=e.getBoundingClientRect();return{x:q.left,y:q.top+m.scrollTop,w:q.width,h:q.height}};
 const s=box(sir),ox=s.x+s.w/2,oy=s.y+s.h*.42,ly=H-(tel?345:272);
 const ready=(async()=>{const x=bak;x.fillStyle='#F8FCFB';x.fillRect(0,0,W,H);const hz=tel?H-150:620;
  dots(x,8,'#D1EDE5',(X,Y)=>Math.max(0,1.05-Y/(hz*.8)));dots(x,8,'#FFE4D4',(X,Y)=>Math.max(0,1-(hz+20-Y)/(hz*.42)))})();
 const tk=-1;let sist=null;
 // v: beam angle, l: how lit the target is (0..1), g: target
 const tegn=(v,l,g,puls)=>{const x=lys;x.clearRect(0,0,W,H);dots(x,6,'#FFA169',(X,Y)=>.95+.25*(puls||0)-Math.hypot(X-ox,Y-oy)/(tel?60:105),[ox-130,oy-130,ox+130,oy+130]);
  if(v==null)return;const str=(X,Y)=>{let q=Math.atan2(Y-oy,X-ox)-v;return[Math.hypot(X-ox,Y-oy),Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))]};
  const e=g&&l>0?g:null,R=g?Math.hypot(g.x+g.w/2-ox,g.y+g.h/2-oy):1e4,bred=tel?.1:.075,ut=l<1?1e4:R;
  dots(x,7,'#FFC86D',(X,Y)=>{const[D,q]=str(X,Y);return q<bred&&D<ut?.8-.3*D/(tel?700:1200):0});dots(x,7,'#FFA169',(X,Y)=>{const[D,q]=str(X,Y);return q<bred*.5&&D<ut?.62-.5*D/(tel?500:1000):0});
  if(e){const cx=e.x+e.w/2,cy=e.y+e.h/2,a=(e.w*.5+20)*(.6+.4*l),b=(e.h*.5+11)*(.6+.4*l);x.globalAlpha=l;x.fillStyle=g.col;x.beginPath();x.ellipse(cx,cy,a,b,-.02,0,7);x.fill();dots(x,6,'rgba(251,247,243,.45)',(X,Y)=>{const k=Math.hypot((X-cx)/a,(Y-cy)/b);return k<.93?Math.max(0,.55-k*.6):0},[cx-a,cy-b,cx+a,cy+b]);x.globalAlpha=1}};
 const mal=a=>{const i=a.dataset.i,g=box(i!=null?a:a.closest('.nm-utforsk_rad')||a);if(a.closest('.nm-utforsk'))g.w=Math.min(g.w,320);g.col=i!=null?J[i][3]:'#FFA169';g.v=Math.atan2(g.y+g.h/2-oy,g.x+g.w/2-ox);return g};
 const vis=a=>{m.querySelectorAll('.tent').forEach(e=>e.classList.remove('tent'));if(!a){kort.style.opacity=0;return}a.classList.add('tent');const i=a.dataset.i,p=P[a.getAttribute('href')];
  if(i==null&&!p){kort.style.opacity=0;return}kort.innerHTML=i!=null?`<div class="bilde" style="--k:${J[i][3]}"><img class="g" src="${A.stor[i]}"></div><div class="t"><h3>${J[i][1]?J[i][1]+' ':''}${J[i][0]}</h3><p>${J[i][4]}</p><strong>${J[i][2]}</strong></div>`:`<div class="bilde"><img class="s" src="${A.side[p[0]]}"></div><div class="t"><h3>${p[1]}</h3><p>${p[2]}</p></div>`;kort.style.opacity=1};
 window.M={tegn,mal,vis,ready,finn:q=>m.querySelector(q),kort,fugl,hvile:Math.PI+.35};return ready.then(()=>{tegn(null);return Promise.all([...m.querySelectorAll('img')].map(i=>i.decode().catch(()=>0))).then(()=>0)})}
const Q={jar1:'.nm-glass a[data-i="0"]',jar4:'.nm-glass a[data-i="3"]',matcha:'.nm-glass a[data-i="4"]',kjokken:'.nm-utforsk a[href="/nottekjokkenet"]',omoss:'.smaa a[href="/om-oss"]'};
(async()=>{const b=await chromium.launch();const film=process.argv[2]=='film';
const ny=async(w,h,t,dsf)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dsf,isMobile:t,hasTouch:t,reducedMotion:'reduce'});const p=await c.newPage();await p.goto('https://nottanrop-staging.webflow.io/faq',{waitUntil:'load',timeout:60000});await p.waitForSelector('#nm-meny',{state:'attached'});await p.evaluate(()=>document.querySelector('[aria-controls="nm-meny"]').click());await p.addStyleTag({content:css});await p.waitForTimeout(400);if(t){await p.evaluate(()=>0)}return p};
if(!film)await Promise.all([(async()=>{const p=await ny(1440,900,false,2);await p.evaluate(`(${bygg})(${JSON.stringify(A)})`);await p.screenshot({path:'D-hvile.png'});
 for(const k in Q){await p.evaluate(q=>{const a=M.finn(q),g=M.mal(a);M.vis(a);M.tegn(g.v,1,g)},Q[k]);await p.waitForTimeout(150);await p.screenshot({path:`D-${k}.png`})}})(),
 (async()=>{const p=await ny(390,844,true,2);await p.evaluate(`(${bygg})(${JSON.stringify(A)})`);await p.evaluate(q=>{const a=M.finn(q),g=M.mal(a);M.vis(a);M.tegn(g.v,1,g)},Q.jar1);await p.waitForTimeout(150);await p.screenshot({path:'D-mob.png'});console.log('phone h',await p.evaluate(()=>document.querySelector('#nm-meny').scrollHeight))})()]);
else{const p=await ny(1440,900,false,1);await p.evaluate(`(${bygg})(${JSON.stringify(A)})`);fs.mkdirSync('fr',{recursive:true});let n=0,v=null;const snap=async()=>{await p.screenshot({path:`fr/${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:88})};
 const hold=async k=>{const src=`fr/${String(n-1).padStart(4,'0')}.jpg`;for(let i=0;i<k;i++)fs.copyFileSync(src,`fr/${String(n++).padStart(4,'0')}.jpg`)};
 await snap();await hold(8);
 for(const k of ['jar1','jar4','kjokken','matcha','omoss']){const to=await p.evaluate(q=>M.mal(M.finn(q)).v,Q[k]);if(v==null)v=to<0?-Math.PI*.55:Math.PI*.55+.9;let fra=v;if(fra<0)fra+=2*Math.PI;let t2=to<0?to+2*Math.PI:to;
  await p.evaluate(()=>M.vis(null));for(let i=1;i<=9;i++){const t=i/9,e=1-Math.pow(1-t,3)*(1-t*.9);const u=fra+(t2-fra)*(t<1?e*1.04:1);await p.evaluate(([u,i])=>{M.tegn(u,0,null,i%2)},[u,i]);await snap()}
  for(const l of[.5,1]){await p.evaluate(([q,l])=>{const a=M.finn(q),g=M.mal(a);M.vis(a);M.tegn(g.v,l,g)},[Q[k],l]);await snap()}await hold(24);v=t2}
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','20','-i','fr/%04d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart','meny-fyret-film.mp4'])}
await b.close()})()
