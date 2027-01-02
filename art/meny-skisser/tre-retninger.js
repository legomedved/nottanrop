const {chromium}=require('playwright'),fs=require('fs');
const d=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64');
const A={bird:d('nan-ill-notteskrike-roper.webp','webp'),land:d('d-natt-1600.avif','avif'),mark:d('mark.png','png'),
 g:['mandelykke','cashewdrom','sunntella'].map(x=>d(`mini-${x}.webp`,'webp'))};
const KURV='https://cdn.jsdelivr.net/gh/legomedved/nottanrop@8811e92480065b977c7fbbc99d0c03f0bb75d205/webflow/butikk/ikoner/nan-emb-kurv.svg';
const felles=`
#nm-meny{isolation:isolate;animation:none!important}#nm-meny *{animation:none!important}
#nm-meny>*{position:relative;z-index:1}#nm-meny>canvas{position:absolute;left:0;top:0;z-index:0;pointer-events:none}
.hoyre{display:flex;align-items:center;gap:2rem}.kurv{display:flex;align-items:center;gap:.7rem;font:700 .8rem/1 var(--nm-mono);letter-spacing:.14em;text-transform:uppercase}.kurv img{width:3.1rem;height:3.1rem}
.smaa{display:flex;flex-wrap:wrap;gap:.6rem 3.4rem;align-items:baseline;padding:0 0 1.5rem}.smaa p{font:700 .72rem/1 var(--nm-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--nm-red-d)}
.smaa div{display:flex;flex-wrap:wrap;gap:.6rem 1.3rem;align-items:baseline}.smaa a{font:600 1.1rem/1.2 var(--nm-display)}
.fugl{position:absolute!important;z-index:1!important;pointer-events:none}
@media(min-width:768px){.nm-meny_grid{grid-template-columns:31rem 20rem 1fr!important;gap:0!important;align-content:center!important;padding:1.4rem 0!important}
 .nm-meny_kol+.nm-meny_kol{padding-left:2.6rem!important}.nm-glass{margin-bottom:1.5rem!important}.nm-utforsk_rad{padding-right:0!important}}
@media(max-width:767px){.hoyre{gap:.9rem}.kurv span{display:none}.kurv img{width:2.7rem;height:2.7rem}.smaa{flex-direction:column;gap:1.5rem;border-top:2px dashed rgba(90,58,28,.35);padding:1.6rem 0}.smaa div{gap:.8rem 1.3rem}.smaa p{width:100%}}`;
const css={A:`
.nm-lokk{background:none!important;width:3.1rem!important;height:4.8rem;aspect-ratio:auto!important;border-radius:0!important;margin:0!important}.nm-lokk::after{display:none}.nm-lokk img{width:100%;height:100%;object-fit:contain;display:block}
.nm-glass a{align-items:center!important;padding:.45rem 0!important}.nm-glass li+li{border-top-color:rgba(27,17,8,.3)!important}
.fugl{width:29rem;right:-1.5rem;bottom:10.6rem}
.paa .nm-glass_navn::before{opacity:1!important;transform:translate(.045em,.035em)!important;color:#5fb39d!important}.paa .nm-lokk{transform:rotate(-7deg) scale(1.12)}
@media(max-width:767px){.fugl{width:10.6rem;right:-1.3rem;top:7.2rem;bottom:auto}.nm-glass_navn{font-size:1.95rem!important}.nm-meny_kol:first-child .nm-etikett{margin-bottom:5.4rem!important}}`,
B:`#nm-meny{background:#250e1f!important;--nm-paper:#FBF7F3}
#nm-meny,.nm-meny_lukk,#nm-meny .kurv{color:#FBF7F3!important}.nm-meny_logo{background:#FBF7F3!important}.nm-mast{color:#F5E0C6!important;border-color:#F5E0C6!important}
.nm-etikett,.smaa p{color:#FFA169!important}.nm-glass_linje,.nm-utforsk_tekst{color:#F5E0C6!important}
.nm-glass li+li{border-color:rgba(245,224,198,.28)!important}.nm-meny_kol+.nm-meny_kol{border-color:rgba(245,224,198,.3)!important}.smaa{border-color:rgba(245,224,198,.3)!important}
.nm-nod{color:#1B1108}.nm-lokk{box-shadow:0 0 0 2px #250e1f}.nm-lokk::after{border-color:#FBF7F3!important}
.nm-meny_juss{color:#F5E0C6!important;background:#250e1f;width:max-content;max-width:100%;padding:.45rem .7rem!important}
@media(min-width:768px){.nm-meny_grid{grid-template-columns:31rem 33rem 1fr!important;padding:1.1rem 0!important;align-content:start!important}.nm-meny .nm-utforsk{gap:0!important}.nm-meny .nm-utforsk_rad>svg{width:4rem!important;height:4rem!important}.nm-meny_kol .smaa{padding:1.1rem 0 0;gap:.9rem}.smaa a{font-size:1.05rem}.smaa div{gap:.45rem 1.1rem}.smaa p{width:100%}.nm-etikett{margin-bottom:.8rem!important}.nm-glass a{padding:.5rem 0!important}}
.fugl{width:8.4rem;right:7rem;bottom:13.6rem}
.paa .nm-glass_navn{color:#1B1108}.paa .nm-glass_linje{color:#1B1108!important}.paa .nm-lokk::after{border-color:#1B1108!important}
@media(max-width:767px){.fugl{width:4.4rem;right:1.6rem;top:8.2rem;bottom:auto}.nm-meny_bunn{margin-top:9rem}.nm-meny_kol:first-child .nm-etikett{margin-bottom:2.6rem!important}}`,
C:`.fugl{width:31rem;right:-1.2rem;bottom:5.5rem}.nm-meny_topp .hoyre{background:#FBF7F3;border:2px solid #1B1108;border-radius:99px;padding:.3rem .5rem .3rem 1rem;box-shadow:4px 5px 0 #1B1108}.nm-mast{width:55%}
@media(min-width:768px){.nm-meny_grid{grid-template-columns:28rem 1fr!important;width:54rem}.nm-glass_navn{font-size:3.5rem!important}.smaa{width:52rem;gap:.8rem 2rem}.nm-meny_bunn .nm-nod{width:56rem}.nm-nod_lenker{gap:.5rem 1rem!important}}
@media(max-width:767px){.fugl{width:13.6rem;right:-.6rem;top:5.6rem;bottom:auto}.nm-mast{width:100%;margin-top:16.4rem!important}.nm-meny_topp .hoyre{border:0;box-shadow:none;background:none;padding:0}}`};
function tegn(v,A){ // runs in the page
 const m=document.querySelector('#nm-meny'),tel=innerWidth<768,W=innerWidth,H=Math.max(m.scrollHeight,innerHeight);
 const c=document.createElement('canvas');c.width=W*2;c.height=H*2;c.style.cssText=`width:${W}px;height:${H}px`;m.prepend(c);const x=c.getContext('2d');x.scale(2,2);
 const box=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top+m.scrollTop,w:r.width,h:r.height}};
 const dots=(p,col,f)=>{x.fillStyle=col;const s=p*Math.SQRT1_2;for(let j=0;j*s<H+p;j++)for(let i=(j%2);i*s<W+p;i+=2){const X=i*s,Y=j*s,r=f(X,Y);if(r>.06){x.beginPath();x.arc(X,Y,Math.min(1,r)*p*.72,0,7);x.fill()}}};
 const f=box(m.querySelector('.fugl')),paa=m.querySelector('.paa');
 if(v=='A'){const ox=f.x+f.w*.11,oy=f.y+f.h*.16,N=34,lim=tel?330:W;
  const inn=(X,Y)=>{const a=Math.atan2(Y-oy,X-ox);return Math.floor((a+Math.PI)/(2*Math.PI)*N+.5)%2==0};
  const col=tel?'#FFE4D4':'#D1EDE5';x.fillStyle=col;
  for(let i=0;i<N;i+=2){const a0=(i-.5)/N*2*Math.PI-Math.PI,a1=(i+.5)/N*2*Math.PI-Math.PI,R=tel?190:420;x.beginPath();x.moveTo(ox,oy);x.arc(ox,oy,R,a0,a1);x.fill()}
  dots(7,col,(X,Y)=>{const d=Math.hypot(X-ox,Y-oy),R=tel?190:420;return inn(X,Y)&&d>=R-8?1-(d-R)/(tel?210:760):0});
  dots(6,tel?'#FFA169':'#98B8AF',(X,Y)=>{const d=Math.hypot(X-ox,Y-oy);return inn(X,Y)&&d>(tel?14:26)?.5-d/(tel?190:360):0});
  x.strokeStyle='#1B1108';x.lineCap='round';x.lineWidth=tel?3:5;for(const a of[-.55,0,.55]){const k=f.w*.05,l=f.w*(a?.13:.16),t=Math.PI+.12-a;x.beginPath();x.moveTo(ox-20*(tel?.4:1)+Math.cos(t)*k-f.w*.06,oy+Math.sin(t)*k*2);x.lineTo(ox-20*(tel?.4:1)+Math.cos(t)*(k+l)-f.w*.06,oy+Math.sin(t)*(k*2+l));x.stroke()}}
 if(v=='B'){const im=A.im,lw=tel?760:W,lh=lw*900/1600,ly=H-(tel?345:272);
  dots(7,'#31122a',(X,Y)=>1);dots(8,'#622553',(X,Y)=>{const t=(Y-ly)/(tel?330:430);return Math.max(0,Math.min(1,.8+t))});
  x.drawImage(im,(W-lw)/2,ly-lh*.385,lw,lh);
  const ox=f.x+f.w/2,oy=f.y+f.h*.42;const g=box((paa||m.querySelector('.nm-glass li')));
  const ty=g.y+g.h/2,a=Math.atan2(ty-oy,g.x+g.w*.5-ox);
  const str=(X,Y)=>{const d=Math.hypot(X-ox,Y-oy);let q=Math.atan2(Y-oy,X-ox)-a;q=Math.atan2(Math.sin(q),Math.cos(q));return[d,Math.abs(q)]};
  const endx=g.x+(tel?g.w*.72:g.w);
  const tk=tel?W:1085;dots(7,'#663010',(X,Y)=>{const[d,q]=str(X,Y);return q<.09&&X>(tel?-9:endx-4)&&X<tk+40?(tel?.8-d/420:.8):0});dots(7,'#CC6121',(X,Y)=>{const[d,q]=str(X,Y);return q<.09&&X>tk?Math.min(.8,(X-tk)/90):0});
  dots(7,'#FFA169',(X,Y)=>{const[d,q]=str(X,Y);return q<.045&&X>tk?Math.min(.7,(X-tk)/110):0});
  dots(6,'#E23C2E',(X,Y)=>{const[d]=str(X,Y);return .95-d/(tel?75:190)});
  for(let i=0;i<(tel?40:70);i++){x.fillStyle='#F5E0C6';const X=(i*397)%W,Y=(i*211)%(ly-40);x.globalAlpha=.55;x.beginPath();x.arc(X,Y,i%5?.8:1.5,0,7);x.fill();x.globalAlpha=1}
  if(paa){x.fillStyle='#FF7A2A';x.beginPath();x.ellipse(g.x+g.w*.47,ty,g.w*.56,g.h*.53,-.02,0,7);x.fill();dots(6,'#FFA169',(X,Y)=>{const e=Math.hypot((X-g.x-g.w*.47)/(g.w*.56),(Y-ty)/(g.h*.53));return e<.93?Math.max(0,.62-e*.6):0})}}
 if(v=='C'){const top=tel?74:0,bot=tel?300:H,L=tel?0:W*.638;x.save();x.beginPath();
  if(tel){x.moveTo(0,top);for(let X=0;X<=W;X+=4)x.lineTo(X,top+5*Math.sin(X/38));for(let X=W;X>=0;X-=4)x.lineTo(X,bot+6*Math.sin(X/46))}
  else{x.moveTo(W,0);for(let Y=0;Y<=H;Y+=4)x.lineTo(L+26*Math.sin(Y/95)+14*Math.sin(Y/41+1),Y);x.lineTo(W,H)}
  x.closePath();x.clip();const hx=f.x+f.w*.2,hy=f.y+f.h*.15,R=f.w*.62,S=tel?.5:1;
  const bol=(y0,i)=>X=>{let Y=y0+S*(17*Math.sin(X/(95*S)+i*.55)+9*Math.sin(X/(43*S)-i*.8));const dx=X-hx,dy=y0-hy,w=Math.exp(-(dx*dx)/(R*R*.5))*Math.exp(-(dy*dy)/(R*R*.55));return Y+(dy<0?-1:1)*w*R*.3};
  const C=['#E23C2E','#FF7A2A','#FFA169','#FF7A2A','#F5E0C6','#FFA169','#E23C2E','#FF7A2A','#F5E0C6','#FFA169','#FF7A2A','#E23C2E','#FFA169','#F5E0C6'];
  const hor=top+(bot-top)*.7,n=C.length,st=(hor-top)/n;
  x.fillStyle=C[0];x.fillRect(L-60,top-20,W+120,bot-top+40);
  const fyll=(fn,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(L-60,bot+40);for(let X=L-60;X<=W+4;X+=4)x.lineTo(X,fn(X));x.lineTo(W+4,bot+40);x.fill()};
  const strek=(fn,w)=>{x.strokeStyle='#1B1108';x.lineWidth=w;x.beginPath();for(let X=L-60;X<=W+4;X+=4)x.lineTo(X,fn(X));x.stroke()};
  for(let i=1;i<n;i++){const fn=bol(top+i*st,i);fyll(fn,C[i]);strek(X=>fn(X)-2,i%3?1.4*S+.3:2.8*S)}
  const V=['#98B8AF','#4c5c57','#98B8AF','#394541','#4c5c57'];V.forEach((col,i)=>{const fn=bol(hor+i*(bot-hor)/5,i+20);fyll(fn,col);strek(X=>fn(X)-1.5,i?1.6*S:3.4*S)});
  dots(6,'rgba(27,17,8,.5)',(X,Y)=>X>L-60&&Y>top-20&&Y<bot+20?(X-L)/(W-L)*.3+(Y-top)/(bot-top)*.22-.12:0);
  x.restore();x.strokeStyle='#1B1108';x.lineWidth=tel?3:5;x.beginPath();if(tel){for(let X=0;X<=W;X+=4)x.lineTo(X,bot+6*Math.sin(X/46))}else for(let Y=0;Y<=H;Y+=4)x.lineTo(L+26*Math.sin(Y/95)+14*Math.sin(Y/41+1),Y);x.stroke()}
}
function bygg(v,A){const m=document.querySelector('#nm-meny');const sm=m.querySelector('.nm-meny_sma');
 const r=document.createElement('div');r.className='smaa';sm.querySelectorAll('.nm-gruppe').forEach(g=>{const e=document.createElement('div');e.innerHTML='<p>'+g.querySelector('p').textContent+'</p>';g.querySelectorAll('a').forEach(a=>e.append(a));r.append(e)});
 sm.remove();m.querySelector('.nm-meny_bunn').before(r);
 const h=document.createElement('div');h.className='hoyre';const l=m.querySelector('.nm-meny_lukk');l.replaceWith(h);h.innerHTML='<a class="kurv" href="#"><span>Kurv</span><img src="'+A.kurv+'"></a>';h.append(l);
 const f=new Image();f.className='fugl';f.src=v=='B'?A.mark:A.bird;m.append(f);
 if(v=='A')m.querySelectorAll('.nm-lokk').forEach((e,i)=>e.innerHTML='<img src="'+A.g[i]+'">');
 if(innerWidth>=768&&v!='C')m.querySelectorAll('.nm-glass li')[v=='A'?1:0].classList.add('paa');
 if(v=='B'&&innerWidth>=768)m.querySelectorAll('.nm-meny_kol')[1].append(r);return f.decode()}
(async()=>{const b=await chromium.launch();const vil=(process.argv[2]||'ABC').split('');A.kurv=KURV;
await Promise.all([['d',1440,900],['m',390,844]].map(async([n,w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:n=='m',hasTouch:n=='m',reducedMotion:'reduce'});
 const p=await c.newPage();
 for(const v of vil){await p.setViewportSize({width:w,height:h});await p.goto('https://nottanrop-staging.webflow.io/faq',{waitUntil:'load',timeout:60000});await p.waitForSelector('#nm-meny',{state:'attached'});
 await p.evaluate(()=>document.querySelector('[aria-controls="nm-meny"]').click());await p.addStyleTag({content:felles+css[v]});await p.waitForTimeout(500);
 await p.evaluate(`(${bygg})('${v}',${JSON.stringify({...A,land:0})})`);await p.waitForTimeout(700);
 const H=await p.evaluate(()=>document.querySelector('#nm-meny').scrollHeight);console.log(v,n,H);
 if(n=='m'){await p.setViewportSize({width:w,height:H});await p.waitForTimeout(300)}
 await p.evaluate(`(async()=>{const im=new Image();im.src=${JSON.stringify(A.land)};await im.decode();(${tegn})('${v}',{im})})()`);await p.waitForTimeout(300);
 await p.screenshot({path:`${v}-${n}.png`})}}));await b.close()})()
