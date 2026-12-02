const fs=require('fs'),path=require('path'); const {chromium}=require('playwright');
const D=__dirname, G=JSON.parse(fs.readFileSync(path.join(D,'geo-1080x1350.json')));
const F=f=>'file:///home/user/nottanrop/fonts-local/'+f, A=f=>'file:///home/user/nottanrop/assets/'+f;
const km=(a,b)=>{const r=Math.PI/180,d=Math.acos(Math.sin(a.lat*r)*Math.sin(b.lat*r)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.cos((a.lon-b.lon)*r));return d*6371;};
const HOME={lat:59.7296,lon:10.7335}, OSLO={lat:59.911,lon:10.753};
const shops=G.shops.map(s=>({...s,km:km(HOME,s)})).sort((a,b)=>a.km-b.km);
const near=G.shops.map(s=>({...s,k:km(OSLO,s)})).sort((a,b)=>a.k-b.k)[0];
const spoons=Math.round(near.k*1000/0.15/1000)*1000;
const fonts=`@font-face{font-family:R;src:url(${F('Recoleta-SemiBold.otf')})}@font-face{font-family:S;src:url(${F('DMSans-Variable.ttf')})}@font-face{font-family:M;src:url(${F('DMMono-Medium.ttf')})}`;
const grain=`<filter id=n><feTurbulence type=fractalNoise baseFrequency=.9 numOctaves=2 stitchTiles=stitch /><feColorMatrix type=saturate values=0 /></filter>`;
const isOslo=s=>s.lat>59.3&&s.lat<60.3&&s.lon>10.1&&s.lon<11.4;
const far=shops.find(s=>s.navn==='Hole Gardsutsalg');
// quadratic flight curve home -> Hole
const [hx,hy]=G.home,[fx,fy]=far.xy, cx=(hx+fx)/2-40, cy=Math.min(hy,fy)-150;
const bez=t=>[(1-t)**2*hx+2*(1-t)*t*cx+t*t*fx,(1-t)**2*hy+2*(1-t)*t*cy+t*t*fy];
const [bx,by]=bez(.55);
const L=G.lupe, LX=640, LY=760, LR=180; // lupe circle placement
const [ox,oy]=[(L.home[0]-180)*0.98, (L.home[1]-180)*0.98];

// ---------- A: Skoleatlas ----------
const A_html=`<!doctype html><meta charset=utf-8><style>${fonts}body{margin:0}
.c{position:relative;width:1080px;height:1350px;overflow:hidden;background:#fbf7f3;font-family:S;color:#5a3a1c}
.m{font:500 13px/1.35 M;letter-spacing:.08em;text-transform:uppercase}
.cart{position:absolute;left:54px;top:54px;background:#fbf7f3;border:2px solid #1b1108;outline:1.5px solid #1b1108;outline-offset:4px;padding:18px 22px;transform:rotate(-1.2deg);max-width:360px}
.cart b{display:block;font:600 52px/0.95 R;color:#1b1108;margin-bottom:10px}
.card{position:absolute;right:54px;bottom:54px;width:400px;background:#fbf7f3;border:2.5px solid #1b1108;border-radius:22px;box-shadow:10px 10px 0 #ff7a2a;padding:22px 24px}
.card h3{font:600 34px/1 R;margin:10px 0 6px;color:#5a3a1c}.tag{display:inline-block;background:#5a3a1c;color:#fbf7f3;padding:7px 11px;border-radius:999px}
.stamp{position:absolute;right:20px;top:-18px;transform:rotate(7deg);border:3px solid #e23c2e;outline:1px solid #e23c2e;outline-offset:2px;color:#e23c2e;padding:6px 9px;border-radius:6px;background:#fbf7f3e0}
.btn{display:inline-block;margin-top:14px;background:#1b1108;color:#fbf7f3;padding:11px 15px;border-radius:999px;box-shadow:4px 4px 0 #ff7a2a}
.tip{position:absolute;left:700px;top:420px;width:300px;border:2px dashed #5a3a1c;border-radius:16px;padding:14px 16px;background:#fbf7f3cc;transform:rotate(2deg)}
.tip b{font:600 22px/1.1 R;display:block;margin-bottom:6px}
</style><div class=c><svg width=1080 height=1350 style="position:absolute;inset:0">
<defs>${grain}<pattern id=dots width=7 height=7 patternUnits=userSpaceOnUse patternTransform=rotate(45)><circle cx=3.5 cy=3.5 r=1.5 fill=#1b1108 /></pattern>
<linearGradient id=sea x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color=#e2f3ed /><stop offset=.6 stop-color=#bee6db /><stop offset=1 stop-color=#98b8af /></linearGradient>
<linearGradient id=ht x1=0 y1=0 x2=1 y2=1><stop offset=.45 stop-color=#000 /><stop offset=1 stop-color=#fff /></linearGradient><mask id=htm><rect width=1080 height=1350 fill=url(#ht) /></mask>
<clipPath id=lc><circle cx=${LX} cy=${LY} r=${LR} /></clipPath></defs>
<rect width=1080 height=1350 fill=url(#sea) />
<path d="${G.grat}" fill=none stroke=#1b1108 stroke-opacity=.12 />
<path d="${G.nb}" fill=#f5e0c6 stroke=#1b1108 stroke-width=.8 stroke-opacity=.5 />
<path d="${G.norway}" fill=#b8be6e transform="translate(3 2)" />
<path d="${G.norway}" fill=none stroke=#1b1108 stroke-width=1.3 stroke-linejoin=round />
<rect width=1080 height=1350 fill=url(#dots) mask=url(#htm) opacity=.35 />
<path d="M${hx},${hy} Q${cx},${cy} ${fx},${fy}" fill=none stroke=#fbf7f3 stroke-width=6 opacity=.8 /><path d="M${hx},${hy} Q${cx},${cy} ${fx},${fy}" fill=none stroke=#cc6121 stroke-width=2.6 stroke-dasharray="8 6" />
${shops.map(s=>`<g transform="translate(${s.xy})"><circle r=7.5 fill=#fbf7f3 stroke=#ff7a2a stroke-width=4 /><circle r=10 fill=none stroke=#1b1108 stroke-width=1.4 /></g>`).join('')}
${shops.filter(s=>!isOslo(s)).map(s=>`<text x=${s.xy[0]+14} y=${s.xy[1]+({'Kragerø':-6,'Søndeled':12,'Stange':12,'Brumunddal':-4})[s.sted.split(',')[0]]||s.xy[1]+4} font-family=M font-size=12 letter-spacing=1 fill=#1b1108 style="text-transform:uppercase;paint-order:stroke;stroke:#fbf7f3;stroke-width:3px">${s.sted.split(',')[0]}</text>`).join('')}
<g transform="translate(${G.home})"><path d="M-8 1 A8 8 0 0 1 8 1 Z" fill=#e23c2e stroke=#1b1108 stroke-width=1.6 /><rect x=-10 y=1 width=20 height=4.5 rx=1 fill=#5a3a1c stroke=#1b1108 /></g>
<image href="${A('nan-ill-heltnotta-flyr-tom-360.webp')}" x=${bx-75} y=${by-55} width=150 />
<!-- Oslofjord lupe -->
<line x1=${G.home[0]} y1=${G.home[1]} x2=${LX-LR*0.75} y2=${LY+LR*0.62} stroke=#1b1108 stroke-width=1.4 stroke-dasharray="2 5" />
<circle cx=${G.home[0]} cy=${G.home[1]} r=26 fill=none stroke=#1b1108 stroke-width=1.6 />
<circle cx=${LX+8} cy=${LY+8} r=${LR} fill=#ff7a2a />
<g clip-path=url(#lc)><rect x=${LX-LR} y=${LY-LR} width=${LR*2} height=${LR*2} fill=#bee6db />
<g transform="translate(${LX-180} ${LY-180})"><path d="${L.d}" fill=#b8be6e transform="translate(2 1.5)" /><path d="${L.d}" fill=none stroke=#1b1108 stroke-width=1.2 />
${L.shops.filter(isOslo).map(s=>`<g transform="translate(${s.xy})"><circle r=7 fill=#fbf7f3 stroke=#ff7a2a stroke-width=4 /><circle r=9.5 fill=none stroke=#1b1108 stroke-width=1.3 /><text x=${({'Fager Bakst':-13,'Øverland Andelslandbruk':-13})[s.navn]||13} y=${({'Hokholt Gård':-6,'Haneborg Gård':12,'Fager Bakst':4})[s.navn]||4} text-anchor=${['Fager Bakst','Øverland Andelslandbruk'].includes(s.navn)?'end':'start'} font-family=M font-size=10.5 letter-spacing=.8 fill=#1b1108 style="text-transform:uppercase;paint-order:stroke;stroke:#fbf7f3;stroke-width:3px">${s.navn.replace('Gårdsbutikken på ','').replace(' Andelslandbruk','')}</text></g>`).join('')}
<g transform="translate(${L.home})"><path d="M-9 1 A9 9 0 0 1 9 1 Z" fill=#e23c2e stroke=#1b1108 stroke-width=1.6 /><rect x=-11 y=1 width=22 height=5 rx=1 fill=#5a3a1c stroke=#1b1108 /><text x=16 y=-8 font-family=M font-size=10 letter-spacing=.8 fill=#e23c2e style="paint-order:stroke;stroke:#fbf7f3;stroke-width:3px">KJØKKENET · VINTERBRO</text></g></g></g>
<circle cx=${LX} cy=${LY} r=${LR} fill=none stroke=#1b1108 stroke-width=2.5 />
<text x=${LX} y=${LY-LR-14} text-anchor=middle font-family=M font-size=13 letter-spacing=1.5 fill=#1b1108>OSLOFJORDEN · 9 GLASS PÅ ÉN FJORD</text>
<rect width=1080 height=1350 filter=url(#n) opacity=.09 style="mix-blend-mode:multiply" />
</svg>
<div class=cart><b>Hvor er<br>nærmeste glass?</b><span class=m>Forhandlerkart · ${shops.length} stasjoner<br>Målestokk 1 : nøtt</span></div>
<div class=tip><b>Ingen glass nord for Brumunddal ennå.</b><span class=m>Kjenner du en butikk? Tips oss →</span></div>
<div class=card><span class="tag m">Nærmeste utrykning · fra Oslo S</span><span class="stamp m">Fast stasjon</span><h3>${near.navn.replace('Gårdsbutikken på ','')}</h3><p style="margin:0">${near.sted} · ≈ ${Math.round(near.k)} km i luftlinje<br><span class=m style="color:#cc6121">≈ ${spoons.toLocaleString('nb-NO')} skjeer lagt etter hverandre</span></p><span class="btn m">Vis vei →</span></div>
</div>`;

// ---------- B: Utrykningssentralen ----------
const rings=[100,250,400].map(r=>({r,px:r*(G.scale/6371)}));
const B_html=`<!doctype html><meta charset=utf-8><style>${fonts}body{margin:0}
.c{position:relative;width:1080px;height:1350px;overflow:hidden;background:radial-gradient(ellipse at 35% 75%,#3a2410,#24170b 55%,#1b1108);font-family:S;color:#fbf7f3}
.m{font:500 13px/1.45 M;letter-spacing:.09em;text-transform:uppercase}
h1{position:absolute;left:58px;top:58px;margin:0;font:600 84px/.92 R;color:#fbf7f3}
.sub{position:absolute;left:62px;top:250px;color:#ffa169}
.log{position:absolute;right:46px;top:470px;width:420px;border:1.5px solid #ffa16988;border-radius:14px;padding:16px 18px;background:#1b1108d0}
.log .row{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dashed #fbf7f333;padding:5px 0;font:500 12px/1.3 M;letter-spacing:.06em;text-transform:uppercase}
.log .row span:last-child{color:#ffa169}.log h4{margin:0 0 8px;font:500 12px M;letter-spacing:.12em;color:#ff7a2a}
.trial{color:#e23c2e!important}
.north{position:absolute;left:640px;top:300px;color:#ff7a2a;transform:rotate(-4deg);border:1.5px solid #ff7a2a;padding:8px 12px;border-radius:8px}
.cta{position:absolute;right:46px;bottom:330px;display:flex;gap:12px}.cta span{background:#ff7a2a;color:#1b1108;padding:13px 17px;border-radius:999px}.cta span+span{background:transparent;color:#fbf7f3;box-shadow:inset 0 0 0 1.5px #fbf7f3}
</style><div class=c><svg width=1080 height=1350 style="position:absolute;inset:0">
<defs>${grain}<radialGradient id=sw cx=0 cy=0 r=1 gradientUnits=userSpaceOnUse gradientTransform="translate(${G.home}) scale(520)"><stop offset=0 stop-color=#ff7a2a stop-opacity=.55 /><stop offset=1 stop-color=#ff7a2a stop-opacity=0 /></radialGradient>
<radialGradient id=glow><stop offset=0 stop-color=#e23c2e stop-opacity=.8 /><stop offset=1 stop-color=#e23c2e stop-opacity=0 /></radialGradient></defs>
<path d="${G.nb}" fill=none stroke=#fbf7f3 stroke-opacity=.12 stroke-width=.8 />
<path d="${G.norway}" fill=#5a3a1c fill-opacity=.55 />
<path d="${G.norway}" fill=none stroke=#ff7a2a stroke-opacity=.35 stroke-width=5 />
<path d="${G.norway}" fill=none stroke=#fbf7f3 stroke-width=1.1 />
${rings.map(({r,px})=>`<circle cx=${G.home[0]} cy=${G.home[1]} r=${px} fill=none stroke=#fbf7f3 stroke-opacity=.35 stroke-dasharray="3 6" /><text x=${G.home[0]+px*0.71+6} y=${G.home[1]-px*0.71} font-family=M font-size=11 fill=#fbf7f3 fill-opacity=.6>${r} KM</text>`).join('')}
<path d="M${G.home[0]},${G.home[1]} L${G.home[0]+520*Math.cos(-1.35)},${G.home[1]+520*Math.sin(-1.35)} A520 520 0 0 1 ${G.home[0]+520*Math.cos(-0.85)},${G.home[1]+520*Math.sin(-0.85)} Z" fill=url(#sw) />
${shops.map(s=>`<circle cx=${s.xy[0]} cy=${s.xy[1]} r=16 fill=url(#glow) /><circle cx=${s.xy[0]} cy=${s.xy[1]} r=4.5 fill=#ffa169 stroke=#1b1108 />`).join('')}
<g transform="translate(${G.home})"><circle r=34 fill=url(#glow) /><path d="M-9 1 A9 9 0 0 1 9 1 Z" fill=#e23c2e stroke=#fbf7f3 stroke-width=1.4 /><rect x=-11 y=1 width=22 height=5 rx=1 fill=#fbf7f3 /></g>
<rect width=1080 height=1350 filter=url(#n) opacity=.13 style="mix-blend-mode:screen" />
</svg>
<h1>${shops.length} stasjoner<br>i drift.</h1><p class="m sub">Utrykningssentralen · Vinterbro<br>Ved nøtt-nød – kjør til nærmeste.</p>
<p class="m north">Nord-Norge: ingen dekning ennå<br>Tips oss om en butikk →</p>
<div class=log><h4>Logg · avstand fra kjøkkenet</h4>${shops.map(s=>`<div class=row><span>${s.navn.replace('Gårdsbutikken på ','')}</span><span class="${s.navn==='Hokholt Gård'?'trial':''}">${s.navn==='Hokholt Gård'?'Prøvedrift':'≈ '+Math.round(s.km)+' km'}</span></div>`).join('')}</div>
<div class="cta m"><span>Finn nærmeste →</span><span>Skriv postnummer</span></div>
</div>`;
(async()=>{const b=await chromium.launch();for(const [n,h] of [['A-skoleatlas',A_html],['B-utrykningssentralen',B_html]]){fs.writeFileSync(path.join(D,n+'.html'),h);const p=await b.newPage({viewport:{width:1080,height:1350}});await p.goto('file://'+path.join(D,n+'.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:path.join(D,'nan-skisse-butikkart-'+n+'.png')});await p.close();}await b.close();console.log('done', near.navn, Math.round(near.k),'km');})();
