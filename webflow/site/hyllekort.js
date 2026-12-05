/* Nøttanrop · hyllekort v0.3 — the product cards as 1965 riso shelf cards with a herbarium pinned to each plate.
   Every product is an ecosystem: the plate carries one specimen from the life around the nut — its creature where the
   product universe has sourced one, otherwise the plant — with a typed herbarium label. The plate is one flat ink,
   nothing else; the recipe is drawn with the house ingredient illustrations instead of the shared tags, and the shared
   claims (vegansk, håndlaget …) are printed once under the list. Wide cards (≥560px) lay out landscape.
   GSAP (Webflow's) runs the press pass on scroll and a quiet parallax on hover; nothing moves under reduced motion.
   Works on any .produkt-kort[data-verden], including cards injected later (the «Passer godt med» row);
   a product missing from the table R keeps its old look untouched. */
(function(){
  var D=document, REPO='https://cdn.jsdelivr.net/gh/legomedved/nottanrop@',
      A=REPO+'05a80c65b73de15b54b43f4c0cf518782d10b9b2/assets/nan-ill-',
      S=REPO+'05a80c65b73de15b54b43f4c0cf518782d10b9b2/carousel/art/notter/nan-ill-',
      GRAIN='https://cdn.prod.website-files.com/693eb2bc3e42b68a1bb20701/6af9a593636a0bf37f89436b_nan-grain.png';

  // the world ramps from the brand palette: light, base, dark, darker
  var P={ mandelykke:['#ffa169','#ff7a2a','#cc6121','#663010'], sunntella:['#ea766c','#e23c2e','#b43024','#5a1812'],
          cashewdrom:['#d1ede5','#bee6db','#98b8af','#4c5c57'], jordbaer:['#eb849a','#e2506e','#b54058','#5a202c'],
          matcha:['#a5be70','#7fa233','#668229','#334114'],     pistasj:['#cdd29a','#b8be6e','#939858','#4a4c2c'],
          mango:['#ffc86d','#ffb02e','#cc8d25','#664612'],       solbaer:['#a26d95','#7a2e68','#622553','#31122a'] };
  function world(s){ s=s||''; return /jordb/.test(s)?'jordbaer':/matcha/.test(s)?'matcha':/pistas/.test(s)?'pistasj':/solb/.test(s)?'solbaer':
    /gledes|mango/.test(s)?'mango':/mandel/.test(s)?'mandelykke':/sunntella/.test(s)?'sunntella':/cashew/.test(s)?'cashewdrom':null; }

  // the herbarium: one specimen per product. [image url, Latin name, Norwegian name, width/height]
  // A creature goes here only once the product universe has sourced it; until then the plant stands in.
  var H={
    // the honeybee: sourced and cleared by produktunivers (mandelykke-tekst.md §4); Mandelykke only
    'mandelykke':[REPO+'7ac41441047b2f999a5772b1cfb029791401c9d8/assets/produktunivers/mandelykke/nan-ill-honningbie-480.webp','Apis mellifera','honningbie'],
    'sunntella':[S+'hasselnott-512.webp','Corylus avellana','hassel',349/351],
    'cashewdrom':[S+'cashew-512.webp','Anacardium occidentale','cashew'],
    'cashewdrom-med-jordbaer':[S+'jordbaer-512.webp','Fragaria × ananassa','jordbær'],
    'cashewdrom-med-matcha':[S+'matcha-512.webp','Camellia sinensis','te'],
    'pistasjel':[S+'pistasj-512.webp','Pistacia vera','pistasj']
  };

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

  var MONO='Dmmono,"DM Mono",monospace', SANS='"DM Sans","Dmsans Variablefont Opsz Wght",sans-serif', SERIF='Recoleta,Georgia,serif';
  var css=
  '.produkt-kort.hk{--hk-l:#ffa169;--hk-b:#ff7a2a;--hk-d:#cc6121;--hk-dd:#663010;container:hk/inline-size}'+
  // ── the plate: one flat ink and the grain, nothing else (the nut wallpaper, the glow and the gradient go)
  '.produkt-kort.hk .produkt-kort_bilde{background:url('+GRAIN+') 0 0/320px,var(--hk-b)!important;background-blend-mode:soft-light!important;'+
    'isolation:isolate;box-shadow:none!important;height:15rem!important;padding:1.4rem 9% 2.4rem 1.5rem!important;justify-content:flex-end!important}'+
  '.produkt-kort.hk .produkt-kort_bilde::before{content:none!important}'+
  // where the drip hangs below the plate (drips.js, flipped), it takes the same flat ink; where it is a cream cut inside, it stays cream
  '.produkt-kort.hk-heng .produkt-kort_bilde::after{background:url('+GRAIN+') 0 0/320px,var(--hk-b)!important;background-blend-mode:soft-light!important}'+
  '.produkt-kort.hk-heng .produkt-kort_bilde{padding-bottom:1.4rem!important}'+
  // no airbrush anywhere: one hard printed offset
  '.produkt-kort.hk{box-shadow:5px 6px 0 var(--hk-dd)!important}'+
  '.produkt-kort.hk:hover,.produkt-kort.hk:focus-visible{box-shadow:8px 10px 0 var(--hk-dd)!important}'+
  '.produkt-kort.hk .produkt-kort_img{position:relative;max-height:100%!important;filter:drop-shadow(3px 4px 0 var(--hk-dd))!important;will-change:transform}'+
  // when GSAP drives the jar, the old CSS hover tilt and its transition step aside
  '.produkt-kort.hk-g .produkt-kort_img{transition:none!important}.produkt-kort.hk-g:hover .produkt-kort_img{transform:none}'+
  // ── the herbarium specimen and its typed label
  '.produkt-kort.hk .produkt-kort_bilde>.hk-herb{position:absolute!important;z-index:2!important;left:6%;bottom:2.9rem;width:30%;max-width:132px;margin:0;pointer-events:none}'+
  '.produkt-kort.hk-heng .produkt-kort_bilde>.hk-herb{bottom:1.5rem}'+
  '.hk-herb img{display:block;width:100%;height:auto;rotate:-9deg;filter:drop-shadow(2px 3px 0 color-mix(in srgb,var(--hk-dd) 55%,transparent))}'+
  '.hk-herb figcaption{position:absolute;left:12%;bottom:-.7rem;padding:.28rem .45rem .26rem;background:#fbf7f3;color:#3d2a17;rotate:-3deg;white-space:nowrap;'+
    'box-shadow:2px 2px 0 var(--hk-dd);font:500 8.5px/1.25 '+MONO+';letter-spacing:.04em}'+
  '.hk-herb figcaption i{display:block;font:italic 500 10.5px/1.15 Georgia,serif;letter-spacing:0}'+
  // catalogue number, stamped in the second ink
  '.produkt-kort.hk .produkt-kort_bilde>.hk-nr{position:absolute!important;z-index:3!important;top:12px;left:12px;width:40px;height:40px;border-radius:50%;display:grid;place-content:center;text-align:center;'+
    'border:1.5px solid var(--hk-dd);color:var(--hk-dd);rotate:-8deg;font:600 7.5px/1 '+MONO+';letter-spacing:.12em;text-transform:uppercase}'+
  '.hk-nr b{display:block;font:700 15px/1 '+SERIF+';letter-spacing:0;margin-top:1px}'+
  // ── the content: two-ink headline, the recipe instead of the tags
  '.produkt-kort.hk .produkt-kort_merker{display:none!important}'+
  '.produkt-kort.hk .produkt-kort_navn{text-shadow:2px 2px 0 var(--hk-l)}'+
  '.hk-opp{margin:.9rem 0 .2rem}'+
  '.hk-opp_topp{display:flex;align-items:baseline;gap:.5rem;font:500 10.5px/1 '+MONO+';letter-spacing:.1em;text-transform:uppercase;color:#5a3a1c}'+
  '.hk-opp_topp b{font:700 22px/.8 '+SERIF+';letter-spacing:0;color:var(--hk-d)}'+
  '.hk-opp_topp:after{content:"";flex:1;border-bottom:1.5px dashed rgba(90,58,28,.3);translate:0 -3px}'+
  '.hk-ingr{list-style:none;margin:.6rem 0 0;padding:0;display:flex;gap:.35rem;align-items:flex-end}'+
  '.hk-ingr li{position:relative;margin:0;padding:0;flex:0 1 44px;min-width:0}'+
  '.hk-ingr img{display:block;width:100%;height:auto}'+
  '.hk-pst{position:absolute;top:-7px;right:-6px;padding:2px 4px 1px;border-radius:999px;background:var(--hk-b);color:var(--hk-dd);'+
    'font:600 9px/1 '+MONO+';letter-spacing:.02em;white-space:nowrap;rotate:-7deg;box-shadow:1.5px 1.5px 0 var(--hk-dd)}'+
  '.hk-linje{margin:.5rem 0 0;font:400 13px/1.45 '+SANS+';color:rgba(90,58,28,.85)}'+
  '.hk-linje:first-letter{text-transform:uppercase}'+
  // ── wide cards: landscape. Jar to the right, specimen larger on the left, text left and recipe right
  '@container hk (min-width:560px){'+
    '.produkt-kort.hk .produkt-kort_bilde{padding-right:17%!important}'+
    '.produkt-kort.hk .produkt-kort_bilde>.hk-herb{left:10%;width:22%;max-width:160px}'+
    '.hk-herb figcaption{font-size:9.5px}.hk-herb figcaption i{font-size:12px}'+
    '.produkt-kort.hk .produkt-kort_innhold{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);column-gap:2.2rem;align-content:start;'+
      'grid-template-areas:"navn opp" "tekst opp" "luft opp" "bunn bunn";grid-template-rows:auto auto 1fr auto}'+
    '.produkt-kort.hk .produkt-kort_navn{grid-area:navn}.produkt-kort.hk .produkt-kort_tekst{grid-area:tekst}'+
    '.produkt-kort.hk .hk-opp{grid-area:opp;margin-top:.35rem}.produkt-kort.hk .produkt-kort_bunn{grid-area:bunn}'+
    '.hk-ingr li{flex-basis:48px}'+
  '}'+
  // ── a long shelf (four cards or more) gets two wide columns from desktop up
  '@media (min-width:992px){.produkter-liste.hk-hylle{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:2.6rem 2.4rem!important}}'+
  // ── the shared claims, printed once
  '.hk-alle{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.9rem 2rem;margin:2.6rem auto 0;padding:0 1rem;color:#5a3a1c;--hk-p:#ffa169}'+
  '.hk-alle_lede{font:700 1.35rem/1 '+SERIF+';color:#5a3a1c}'+
  '.hk-alle>span[role]{display:inline-flex;align-items:center;gap:.5rem;font:500 11.5px/1.2 '+MONO+';letter-spacing:.09em;text-transform:uppercase}'+
  '.hk-alle svg{width:34px;height:34px;flex:none;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;overflow:visible}'+
  '.hk-alle svg .p{fill:var(--hk-p);stroke:none}'+
  '@media (max-width:767px){.hk-alle{display:grid;grid-template-columns:repeat(2,max-content);justify-content:center;gap:.8rem 1.4rem;margin-top:2rem}'+
    '.hk-alle_lede{grid-column:1/-1;text-align:center}.hk-alle>span[role]:last-child{grid-column:1/-1;justify-self:center}.hk-alle svg{width:30px;height:30px}.hk-alle>span[role]{letter-spacing:.04em}}';

  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function liste(a){ return a.length<2?a[0]:a.slice(0,-1).join(', ')+' og '+a[a.length-1]; }
  function nb(s){ return String(s).replace(/ %/g,' %'); }

  function card(k){
    if(k.classList.contains('hk')) return;
    var s=(k.getAttribute('data-verden')||'').toLowerCase(), r=R[s], w=world(s), bilde=k.querySelector('.produkt-kort_bilde'), inn=k.querySelector('.produkt-kort_innhold');
    if(!r||!w||!bilde||!inn) return;
    var c=P[w]; k.classList.add('hk');
    k.style.setProperty('--hk-l',c[0]); k.style.setProperty('--hk-b',c[1]); k.style.setProperty('--hk-d',c[2]); k.style.setProperty('--hk-dd',c[3]);
    if(/-1/.test(getComputedStyle(bilde,'::after').transform)) k.classList.add('hk-heng');
    var nr=k.getAttribute('data-sort')||'', h=H[s];
    bilde.insertAdjacentHTML('afterbegin',
      (h?'<figure class="hk-herb" aria-hidden="true"><img src="'+h[0]+'" alt="" loading="lazy" decoding="async"><figcaption><i>'+esc(h[1])+'</i>'+esc(h[2])+'</figcaption></figure>':'')+
      (nr?'<span class="hk-nr" aria-hidden="true">Nr.<b>'+esc(nr)+'</b></span>':''));
    var glass=!!r.glass, items=glass?r.glass:r, n=items.length,
        navn=items.map(function(x){return x[1]+(x[2]?' ('+x[2]+')':'');});
    var html='<div class="hk-opp"><div class="hk-opp_topp"><span><b>'+n+'</b> '+(glass?'glass':'ingredienser')+'</span></div>'+
      '<ul class="hk-ingr" aria-hidden="true">'+items.map(function(x){
        return '<li><img src="'+A+x[0]+'-160.webp" alt="" width="160" height="109" loading="lazy" decoding="async">'+(x[2]?'<span class="hk-pst">'+esc(nb(x[2]))+'</span>':'')+'</li>';
      }).join('')+'</ul>'+
      '<p class="hk-linje">'+esc(nb(r.linje||(glass?liste(navn):navn.join(', '))+'.'))+'</p></div>';
    var m=inn.querySelector('.produkt-kort_merker');
    if(m) m.insertAdjacentHTML('afterend',html); else (inn.querySelector('.produkt-kort_bunn')||inn.lastChild).insertAdjacentHTML('beforebegin',html);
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
      var img=k.querySelector('.produkt-kort_img'), herb=k.querySelector('.hk-herb img'), lap=k.querySelector('.hk-herb figcaption'),
          nr=k.querySelector('.hk-nr'), ic=k.querySelectorAll('.hk-ingr li'), pst=k.querySelectorAll('.hk-pst'), tl=null;
      if(ST){
        // the press pass: the jar drops in, the specimen is laid on the sheet, its label is pressed down, the stamp thumps
        tl=g.timeline({paused:true})
          .from(img,{y:26,rotation:-6,scale:.94,opacity:0,duration:.8,ease:'back.out(1.7)'})
          .from(herb,{y:14,x:-10,rotation:-16,opacity:0,duration:.7,ease:'power3.out'},'<.12')
          .from(lap,{scale:1.35,opacity:0,duration:.35,ease:'back.out(2.6)'},'>-.2')
          .from(nr,{scale:1.8,rotation:-40,opacity:0,duration:.45,ease:'back.out(3)'},'<')
          .from(ic,{y:12,scale:.5,opacity:0,duration:.45,stagger:.06,ease:'back.out(2.4)'},'<.05')
          .from(pst,{scale:0,rotation:-40,duration:.35,ease:'back.out(3)'},'>-.15');
        ST.create({trigger:k,start:'top 90%',once:true,onEnter:function(){tl.play();}});
      }
      if(!fine) return;
      // hover: the jar leans toward the pointer and the specimen drifts the other way, two sheets of paper
      // (the followers are made only after the press pass, or they would cancel its tweens)
      var o={duration:.6,ease:'power3'}, q=null;
      function f(){ if(!q&&(!tl||tl.progress()===1)){ q=[g.quickTo(img,'x',o),g.quickTo(img,'y',o),g.quickTo(img,'rotation',o)];
        if(herb) q.push(g.quickTo(herb,'x',o),g.quickTo(herb,'y',o)); } return q; }
      k.addEventListener('pointermove',function(e){
        if(!f()) return;
        var b=k.getBoundingClientRect(), px=(e.clientX-b.left)/b.width-.5, py=(e.clientY-b.top)/b.height-.5;
        q[0](px*12); q[1](py*8-3); q[2](px*6); if(q[3]){ q[3](-px*7); q[4](-py*5); }
      });
      k.addEventListener('pointerenter',function(){
        g.to(ic,{y:-6,duration:.16,yoyo:true,repeat:1,stagger:.05,ease:'power1.out',overwrite:'auto'});
        if(nr) g.to(nr,{rotation:-20,duration:.45,ease:'back.out(3)',overwrite:'auto'});
      });
      k.addEventListener('pointerleave',function(){
        if(q) q.forEach(function(t){ t(0); });
        if(nr) g.to(nr,{rotation:0,duration:.6,ease:'elastic.out(1,.45)',overwrite:'auto'});
      });
    });
  }

  var ren=/^\/product\//.test(location.pathname); // product pages carry their own claims
  function run(){
    if(!D.getElementById('hk-css')){ var st=D.createElement('style'); st.id='hk-css'; st.textContent=css; D.head.appendChild(st); }
    var ks=[].slice.call(D.querySelectorAll('.produkt-kort[data-verden]:not(.hk)')), lists=[];
    if(!ks.length) return;
    ks.forEach(function(k){ card(k); var l=k.closest('.w-dyn-list'); if(k.classList.contains('hk')&&l&&lists.indexOf(l)<0) lists.push(l); });
    lists.forEach(function(l){
      var items=l.querySelector('.produkter-liste'); if(items&&items.querySelectorAll('.produkt-kort').length>=4) items.classList.add('hk-hylle');
      if(!ren) alle(l);
    });
    var done=ks.filter(function(k){return k.classList.contains('hk');});
    if(window.gsap) motion(done); else addEventListener('load',function(){ motion(done); });
  }
  function start(){
    run();
    // cards that arrive later (the «Passer godt med» row is injected after load)
    var t; new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++) for(var j=0;j<ms[i].addedNodes.length;j++){ var n=ms[i].addedNodes[j];
        if(n.nodeType===1&&(n.matches('.produkt-kort[data-verden]')||n.querySelector&&n.querySelector('.produkt-kort[data-verden]:not(.hk)'))){ clearTimeout(t); t=setTimeout(run,30); return; } }
    }).observe(D.body,{childList:true,subtree:true});
  }
  if(D.readyState==='loading') D.addEventListener('DOMContentLoaded',start); else start();
})();
