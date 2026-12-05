/* Nøttanrop · hyllekort v0.1 — the product cards as 1965 shelf cards, riso-printed.
   Each card gets a flat ink plate with a halftone screen and a sunburst, a catalogue number stamp,
   and its recipe drawn as the house ingredient illustrations instead of the shared tags.
   The shared claims (vegansk, håndlaget …) are printed once under the list, as icons.
   GSAP (shipped by Webflow) runs the press pass on scroll and the plate slip on hover.
   Works on any .produkt-kort[data-verden]; an unknown product keeps its tags untouched. */
(function(){
  var D=document, A='https://cdn.jsdelivr.net/gh/legomedved/nottanrop@05a80c65b73de15b54b43f4c0cf518782d10b9b2/assets/nan-ill-',
      GRAIN='https://cdn.prod.website-files.com/693eb2bc3e42b68a1bb20701/6af9a593636a0bf37f89436b_nan-grain.png';

  // the world ramps from the brand palette: light, base, dark, darker
  var P={ mandelykke:['#ffa169','#ff7a2a','#cc6121','#663010'], sunntella:['#ea766c','#e23c2e','#b43024','#5a1812'],
          cashewdrom:['#d1ede5','#bee6db','#98b8af','#4c5c57'], jordbaer:['#eb849a','#e2506e','#b54058','#5a202c'],
          matcha:['#a5be70','#7fa233','#668229','#334114'],     pistasj:['#cdd29a','#b8be6e','#939858','#4a4c2c'],
          mango:['#ffc86d','#ffb02e','#cc8d25','#664612'],       solbaer:['#a26d95','#7a2e68','#622553','#31122a'] };
  function world(s){ s=s||''; return /jordb/.test(s)?'jordbaer':/matcha/.test(s)?'matcha':/pistas/.test(s)?'pistasj':/solb/.test(s)?'solbaer':
    /gledes|mango/.test(s)?'mango':/mandel/.test(s)?'mandelykke':/sunntella/.test(s)?'sunntella':/cashew/.test(s)?'cashewdrom':null; }

  // the recipe, from the product pages (ingredient, name as on the label, share if stated)
  var R={
    'mandelykke':[['mandel','ristede mandler'],['salt','havsalt']],
    'sunntella':[['hasselnott','hasselnøtter','88 %'],['rorsukker','rørsukker'],['kakao','kakao'],['salt','havsalt']],
    'cashewdrom':[['cashew','cashewnøtter'],['kokos','kokos'],['rorsukker','rørsukker'],['salt','havsalt']],
    'cashewdrom-med-jordbaer':[['cashew','cashewnøtter'],['kokos','kokos'],['jordbaer','frysetørkede jordbær','10 %'],['rorsukker','rørsukker'],['salt','havsalt']],
    'cashewdrom-med-matcha':[['cashew','cashewnøtter'],['kokos','kokos'],['rorsukker','rørsukker'],['matcha','matcha','2 %'],['salt','havsalt']],
    'pistasjel':[['pistasj','ristede pistasjnøtter','85 %'],['kakaosmor','kakaosmør'],['rorsukker','rørsukker'],['jaggery','jaggery'],['olivenolje','olivenolje'],['salt','havsalt']],
    'gledespakke':{glass:[['mandel','Mandelykke'],['hasselnott','Sunntella'],['cashew','Cashewdrøm']],linje:'Mandelykke, Sunntella og Cashewdrøm.'},
    'gledespakke-cashew':{glass:[['cashew','Cashewdrøm'],['jordbaer','med jordbær'],['matcha','med matcha']],linje:'Cashewdrøm: original, med jordbær og med matcha.'}
  };

  // tier-1 icons: brown ink line, one flat plate offset 1.5px (art direction §7)
  var I={
    vegansk:'<path class="p" d="M25.5 27.5c-8 0-13-5-13-13 8 0 13 5 13 13zM25.5 23.5c0-8 5-13 13-13 0 8-5 13-13 13z"/><path d="M24 40V22M24 26c-8 0-13-5-13-13 8 0 13 5 13 13zM24 22c0-8 5-13 13-13 0 8-5 13-13 13zM14 40h20"/>',
    handlaget:'<path class="p" d="M19.5 10.5c4 4 4 9.5 1 12.5s-8.5 3-12.5-1-3-8.5 0-11.5 7.5-4 11.5 0z"/><path d="M18 9c4 4 4 9.5 1 12.5s-8.5 3-12.5-1-3-8.5 0-11.5S14 5 18 9zM19 21.5L39 41.5M28 8l3-3M33 13l4-1M30 3.5l.5-1.5"/>',
    stein:'<path class="p" d="M11.5 19.5a14 5 0 0 0 28 0v6a14 5 0 0 1-28 0zM11.5 31.5a14 5 0 0 0 28 0v5a14 5 0 0 1-28 0z"/><ellipse cx="24" cy="18" rx="14" ry="5"/><path d="M10 18v6a14 5 0 0 0 28 0v-6M10 30v5a14 5 0 0 0 28 0v-5M24 18V9"/>',
    palme:'<path class="p" d="M25.5 9.5s-11 14-11 21a11 11 0 0 0 22 0c0-7-11-21-11-21z"/><path d="M24 8s-11 14-11 21a11 11 0 0 0 22 0C35 22 24 8 24 8zM9 39L39 9"/>',
    fjord:'<path class="p" d="M25.5 7.5a7 7 0 0 1 7 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 7-7z"/><path d="M24 6a7 7 0 0 1 7 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 7-7z"/><circle cx="24" cy="13" r="2.2"/><path d="M5 33c3.2-3 6.3-3 9.5 0s6.3 3 9.5 0 6.3-3 9.5 0 6.3 3 9.5 0M9 40c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 5-2.2 7.5 0"/>'
  };
  var ALLE=[['vegansk','Vegansk'],['handlaget','Håndlaget'],['stein','Kvernet på stein'],['palme','Uten palmeolje'],['fjord','Laget ved Oslofjorden']];
  function svg(k){ return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+I[k]+'</svg>'; }

  var css=
  '.produkt-kort.hk{--hk-l:#ffa169;--hk-b:#ff7a2a;--hk-d:#cc6121;--hk-dd:#663010}'+
  // the plate: one flat ink + grain, no airbrush
  '.produkt-kort.hk .produkt-kort_bilde{background:url('+GRAIN+') 0 0/320px,var(--hk-b)!important;isolation:isolate}'+
  // no airbrush anywhere: the soft inner glow and the soft drop shadow become one hard printed offset
  '.produkt-kort.hk .produkt-kort_bilde{box-shadow:none!important}.produkt-kort.hk{box-shadow:5px 6px 0 var(--hk-dd)!important}'+
  // where the drip hangs below the plate (drips.js, flipped), it takes the same flat ink; where it is a cream cut inside, it stays cream
  '.produkt-kort.hk-heng .produkt-kort_bilde::after{background:url('+GRAIN+') 0 0/320px,var(--hk-b)!important}'+
  '.produkt-kort.hk .produkt-kort_bilde>.hk-druk{position:absolute!important;inset:0;overflow:hidden;pointer-events:none;z-index:0!important}'+
  '.hk-sol,.hk-raster{position:absolute;pointer-events:none}'+
  '.hk-sol{left:50%;top:44%;width:170%;aspect-ratio:1;translate:-50% -50%;opacity:.5;'+
    'background:repeating-conic-gradient(from 2deg,var(--hk-l) 0 4.5deg,transparent 4.5deg 15deg);'+
    '-webkit-mask:radial-gradient(closest-side,#000 18%,transparent 72%);mask:radial-gradient(closest-side,#000 18%,transparent 72%)}'+
  // halftone: round dots on a 45° screen, shadow side only (light from the upper left)
  '.hk-raster{inset:-6px;overflow:hidden;mix-blend-mode:multiply;'+
    '-webkit-mask:radial-gradient(75% 62% at 88% 64%,#000 22%,rgba(0,0,0,.5) 55%,transparent 88%);mask:radial-gradient(75% 62% at 88% 64%,#000 22%,rgba(0,0,0,.5) 55%,transparent 88%)}'+
  '.hk-raster i{position:absolute;inset:-50%;rotate:45deg;background:radial-gradient(circle,var(--hk-d) 0 1.55px,transparent 2.05px) 0 0/6px 6px}'+
  '.produkt-kort.hk .produkt-kort_img{position:relative;filter:drop-shadow(4px 5px 0 var(--hk-dd))!important;will-change:transform}'+
  // when GSAP drives the jar, the old CSS hover tilt and its transition step aside; the lift stays, its shadow prints hard
  '.produkt-kort.hk-g .produkt-kort_img{transition:none!important}.produkt-kort.hk-g:hover .produkt-kort_img{transform:none}'+
  '.produkt-kort.hk:hover,.produkt-kort.hk:focus-visible{box-shadow:8px 10px 0 var(--hk-dd)!important}'+
  // catalogue number, stamped in the second ink
  '.produkt-kort.hk .produkt-kort_bilde>.hk-nr{position:absolute!important;z-index:3!important;top:14px;left:14px;width:50px;height:50px;border-radius:50%;display:grid;place-content:center;text-align:center;'+
    'border:1.5px solid var(--hk-dd);box-shadow:inset 0 0 0 3px var(--hk-b),inset 0 0 0 4.2px var(--hk-dd);color:var(--hk-dd);rotate:-8deg;'+
    'font:600 9px/1 Dmmono,"DM Mono",monospace;letter-spacing:.12em;text-transform:uppercase}'+
  '.hk-nr b{display:block;font:700 19px/1 Recoleta,Georgia,serif;letter-spacing:0;margin-top:2px}'+
  // the recipe instead of the tags
  '.produkt-kort.hk .produkt-kort_merker{display:none!important}'+
  '.produkt-kort.hk .produkt-kort_navn{text-shadow:2px 2px 0 var(--hk-l)}'+
  '.hk-opp{margin:.95rem 0 .2rem}'+
  '.hk-opp_topp{display:flex;align-items:baseline;gap:.5rem;font:500 11px/1 Dmmono,"DM Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#5a3a1c}'+
  '.hk-opp_topp b{font:700 26px/.8 Recoleta,Georgia,serif;letter-spacing:0;color:var(--hk-d)}'+
  '.hk-opp_topp:after{content:"";flex:1;border-bottom:1.5px dashed rgba(90,58,28,.35);translate:0 -3px}'+
  '.hk-ingr{list-style:none;margin:.7rem 0 0;padding:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:2px;max-width:calc(var(--n) * 62px);align-items:end}'+
  '.hk-ingr li{position:relative;margin:0;padding:0}'+
  '.hk-ingr img{display:block;width:100%;height:auto;max-width:60px}'+
  '.hk-pst{position:absolute;top:-6px;right:-3px;padding:2px 4px 1px;border-radius:999px;background:var(--hk-b);color:var(--hk-dd);'+
    'font:600 9.5px/1 Dmmono,"DM Mono",monospace;letter-spacing:.02em;white-space:nowrap;rotate:-7deg;box-shadow:1.5px 1.5px 0 var(--hk-dd)}'+
  '.hk-linje{margin:.55rem 0 0;font:400 13.5px/1.45 "DM Sans","Dmsans Variablefont Opsz Wght",sans-serif;color:rgba(90,58,28,.85)}'+
  '.hk-linje:first-letter{text-transform:uppercase}'+
  // the shared claims, printed once
  '.hk-alle{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.9rem 2rem;margin:2.6rem auto 0;padding:0 1rem;color:#5a3a1c;--hk-p:#ffa169}'+
  '.hk-alle_lede{font:700 1.35rem/1 Recoleta,Georgia,serif;color:#5a3a1c}'+
  '.hk-alle>span[role]{display:inline-flex;align-items:center;gap:.5rem;font:500 11.5px/1.2 Dmmono,"DM Mono",monospace;letter-spacing:.09em;text-transform:uppercase}'+
  '.hk-alle svg{width:34px;height:34px;flex:none;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;overflow:visible}'+
  '.hk-alle svg .p{fill:var(--hk-p);stroke:none}'+
  '@media (max-width:767px){.hk-alle{display:grid;grid-template-columns:repeat(2,max-content);justify-content:center;gap:.8rem 1.4rem;margin-top:2rem}'+
    '.hk-alle_lede{grid-column:1/-1;text-align:center}.hk-alle>span[role]:last-child{grid-column:1/-1;justify-self:center}.hk-alle svg{width:30px;height:30px}.hk-alle>span[role]{letter-spacing:.04em}}';

  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function liste(a){ return a.length<2?a[0]:a.slice(0,-1).join(', ')+' og '+a[a.length-1]; }

  function card(k){
    if(k.classList.contains('hk')) return;
    var s=(k.getAttribute('data-verden')||'').toLowerCase(), r=R[s], w=world(s), bilde=k.querySelector('.produkt-kort_bilde'), inn=k.querySelector('.produkt-kort_innhold');
    if(!r||!w||!bilde||!inn) return;
    var c=P[w]; k.classList.add('hk');
    k.style.setProperty('--hk-l',c[0]); k.style.setProperty('--hk-b',c[1]); k.style.setProperty('--hk-d',c[2]); k.style.setProperty('--hk-dd',c[3]);
    if(/-1/.test(getComputedStyle(bilde,'::after').transform)) k.classList.add('hk-heng');
    var nr=k.getAttribute('data-sort')||'';
    bilde.insertAdjacentHTML('afterbegin','<span class="hk-druk" aria-hidden="true"><span class="hk-sol"></span><span class="hk-raster"><i></i></span></span>'+
      (nr?'<span class="hk-nr" aria-hidden="true">Nr.<b>'+esc(nr)+'</b></span>':''));
    var glass=!!r.glass, items=glass?r.glass:r, n=items.length,
        navn=items.map(function(x){return x[1]+(x[2]?' ('+x[2]+')':'');});
    var h='<div class="hk-opp"><div class="hk-opp_topp"><span><b>'+n+'</b> '+(glass?'glass':'ingredienser')+'</span></div>'+
      '<ul class="hk-ingr" style="--n:'+n+'" aria-hidden="true">'+items.map(function(x){
        return '<li><img src="'+A+x[0]+'-160.webp" alt="" width="160" height="109" loading="lazy" decoding="async">'+(x[2]?'<span class="hk-pst">'+esc(x[2])+'</span>':'')+'</li>';
      }).join('')+'</ul>'+
      '<p class="hk-linje">'+esc(r.linje||(glass?liste(navn):navn.join(', '))+'.')+'</p></div>';
    var m=inn.querySelector('.produkt-kort_merker');
    if(m) m.insertAdjacentHTML('afterend',h); else (inn.querySelector('.produkt-kort_bunn')||inn.lastChild).insertAdjacentHTML('beforebegin',h);
  }

  function alle(list){
    if(!list||list.nextElementSibling&&list.nextElementSibling.classList.contains('hk-alle')) return;
    list.insertAdjacentHTML('afterend','<div class="hk-alle" role="list" aria-label="Alle glassene"><span class="hk-alle_lede" aria-hidden="true">Alle glass er</span>'+
      ALLE.map(function(a){ return '<span role="listitem">'+svg(a[0])+a[1]+'</span>'; }).join('')+'</div>');
  }

  // ── motion ────────────────────────────────────────────────────────────────
  function motion(cards){
    var g=window.gsap; if(!g||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ST=window.ScrollTrigger; if(ST) g.registerPlugin(ST);
    var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    cards.forEach(function(k){
      if(k.__hk) return; k.__hk=1;
      k.classList.add('hk-g');
      var img=k.querySelector('.produkt-kort_img'), r=k.querySelector('.hk-raster'), sol=k.querySelector('.hk-sol'),
          nr=k.querySelector('.hk-nr'), ic=k.querySelectorAll('.hk-ingr li'), pst=k.querySelectorAll('.hk-pst');
      // the sun turns slowly, only while the card is on screen
      var spin=g.to(sol,{rotation:360,duration:140,repeat:-1,ease:'none',paused:!!ST}), tl=null;
      if(ST){
        // the press pass: the colour plate lands out of register, then the ink lands on top and everything registers
        tl=g.timeline({paused:true})
          .from(r,{x:-16,y:12,opacity:0,duration:.75,ease:'power3.out'})
          .from(img,{y:34,rotation:-7,scale:.92,opacity:0,duration:.85,ease:'back.out(1.7)'},'<.08')
          .from(nr,{scale:1.8,rotation:-40,opacity:0,duration:.5,ease:'back.out(3)'},'<.25')
          .from(ic,{y:14,scale:.4,opacity:0,duration:.5,stagger:.07,ease:'back.out(2.4)'},'<.05')
          .from(pst,{scale:0,rotation:-40,duration:.4,ease:'back.out(3)'},'>-.15');
        ST.create({trigger:k,start:'top 90%',once:true,onEnter:function(){tl.play();}});
        ST.create({trigger:k,start:'top bottom',end:'bottom top',onToggle:function(s){ s.isActive?spin.play():spin.pause(); }});
      }
      if(!fine) return;
      // hover: the jar leans toward the pointer, the dot plate slips the other way (the press is never quite in register)
      // the followers are made only after the press pass, or they would cancel its tweens on the same jar
      var o={duration:.6,ease:'power3'}, q=null;
      function f(){ if(!q&&(!tl||tl.progress()===1)) q=[g.quickTo(img,'x',o),g.quickTo(img,'y',o),g.quickTo(img,'rotation',o),g.quickTo(r,'x',o),g.quickTo(r,'y',o)]; return q; }
      k.addEventListener('pointermove',function(e){
        if(!f()) return;
        var b=k.getBoundingClientRect(), px=(e.clientX-b.left)/b.width-.5, py=(e.clientY-b.top)/b.height-.5;
        q[0](px*16); q[1](py*10-4); q[2](px*7); q[3](-px*10); q[4](-py*8);
      });
      k.addEventListener('pointerenter',function(){
        g.to(sol,{rotation:'+=35',duration:1.4,ease:'power2.out',overwrite:false});
        g.to(ic,{y:-7,duration:.16,yoyo:true,repeat:1,stagger:.05,ease:'power1.out',overwrite:'auto'});
        if(nr) g.to(nr,{rotation:-22,scale:1.06,duration:.45,ease:'back.out(3)',overwrite:'auto'});
      });
      k.addEventListener('pointerleave',function(){
        if(q){ q[0](0); q[1](0); q[2](0); q[3](0); q[4](0); }
        if(nr) g.to(nr,{rotation:0,scale:1,duration:.6,ease:'elastic.out(1,.45)',overwrite:'auto'});
      });
    });
  }

  function run(){
    if(!D.getElementById('hk-css')){ var st=D.createElement('style'); st.id='hk-css'; st.textContent=css; D.head.appendChild(st); }
    var ks=[].slice.call(D.querySelectorAll('.produkt-kort[data-verden]')), lists=[];
    ks.forEach(function(k){ card(k); var l=k.closest('.w-dyn-list'); if(k.classList.contains('hk')&&l&&lists.indexOf(l)<0) lists.push(l); });
    lists.forEach(alle);
    var done=ks.filter(function(k){return k.classList.contains('hk');});
    if(window.gsap) motion(done); else addEventListener('load',function(){ motion(done); });
  }
  if(D.readyState==='loading') D.addEventListener('DOMContentLoaded',run); else run();
})();
