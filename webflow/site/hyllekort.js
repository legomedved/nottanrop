/* Nøttanrop · hyllekort v0.5.5 — the product cards as 1965 riso shelf cards with a herbarium pinned to each plate.
   Every product is an ecosystem: the plate carries one specimen from the life around the nut — its creature where the
   product universe has sourced one, otherwise the plant — with a typed herbarium label. The plate is one flat ink,
   nothing else; the recipe is drawn with the house ingredient illustrations instead of the shared tags, and the shared
   claims (vegansk, håndlaget …) are printed once under the list, as a label panel. Wide cards (≥560px) lay out landscape.
   v0.4: the plate's ink drips down onto the paper — an SVG drip drawn per product from a seed (thick almond butter,
   long glossy chocolate, berry drops …) — and the old «Se glasset» link becomes a spoon button: «Ta en skje» / «Pakk opp».
   v0.5: the drips gather only toward the right edge, away from the title, as soft lopsided single shapes; milder.
   v0.5.3: DM Mono only at the weights the site loads (300–500): the stamp and the percent pill drop from 600 to 500.
   v0.5.5: Pistasjel's second sugar reads «mørkt rørsukker» (Lego: no jaggery, two cane sugars); the picture file keeps its name.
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
    // the almond itself; the honeybee lives on the Mandelykke product page (produktunivers), not on the card
    'mandelykke':[S+'mandel-512.webp','Prunus dulcis','mandel'],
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
    'pistasjel':[['pistasj','ristede pistasjnøtter','85 %'],['kakaosmor','kakaosmør'],['rorsukker','rørsukker'],['jaggery','mørkt rørsukker'],['olivenolje','olivenolje'],['salt','havsalt']],
    'gledespakke':{glass:[['mandel','Mandelykke'],['hasselnott','Sunntella'],['cashew','Cashewdrøm']],linje:'Mandelykke, Sunntella og Cashewdrøm.'},
    'gledespakke-cashew':{glass:[['cashew','Cashewdrøm'],['jordbaer','Jordbær'],['matcha','Matcha']],linje:'Cashewdrøm, Cashewdrøm Jordbær og Cashewdrøm Matcha.'}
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
  var SKJE='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="p" d="M33.5 9.5c5 0 7 4 4 9s-9 7-11 5 1-14 7-14z"/><path d="M32 8c5 0 7 4 4 9s-9 7-11 5 1-14 7-14zM25 22L8 39"/></svg>';

  // ── the drip: the plate's own ink running down onto the paper, only toward the right edge (the title keeps its calm),
  // drawn once per product from a seed. Each drop is one soft, lopsided shape; the lip sags a little where ink gathers.
  // [drops, neck half-width min/max, run length min/max, chance of a loose droplet]
  var DR={ mandelykke:[3,6,10,5,16,0], sunntella:[4,4.5,7.5,8,24,.15], cashewdrom:[4,5.5,9,6,18,.1],
           'cashewdrom-med-jordbaer':[4,4.5,8,8,22,.3], 'cashewdrom-med-matcha':[4,4,6.5,6,20,.1], pistasjel:[3,7,11,4,14,0],
           gledespakke:[4,5,9,6,20,.15], 'gledespakke-cashew':[4,5,8.5,6,20,.2] };
  var TW=1400, TH=60;
  function seed(str){ var h=1779033703; for(var i=0;i<str.length;i++){ h=Math.imul(h^str.charCodeAt(i),3432918353); h=h<<13|h>>>19; }
    return function(){ h=Math.imul(h^h>>>16,2246822507); h=Math.imul(h^h>>>13,3266489909); h^=h>>>16; return (h>>>0)/4294967296; }; }
  function f1(n){ return Math.round(n*10)/10; }
  function drypp(slug){
    var q=DR[slug]||DR.cashewdrom, r=seed('nan-'+slug), rr=function(a,b){ return a+(b-a)*r(); }, B=9, P=[], i, j;
    // where the drops fall, counted from the right edge: an uneven little cluster, never evenly spaced
    var xs=[], d=rr(20,34);
    for(i=0;i<q[0];i++){ xs.push(TW-d); d+=rr(24,52); }
    // the lip: a slow, noisy line that sags toward each drop
    var pts=[], step=20;
    for(i=0;i<=TW/step;i++){ var x=i*step, y=B+rr(-.9,.9);
      for(j=0;j<xs.length;j++){ var dx=(x-xs[j])/rr(16,24); y+=2.6*Math.exp(-dx*dx); }
      pts.push([x,y]); }
    var lip='M0 0H'+TW+'V'+f1(pts[pts.length-1][1]);
    for(i=pts.length-1;i>0;i--){ var p0=pts[Math.min(i+1,pts.length-1)], p1=pts[i], p2=pts[i-1], p3=pts[Math.max(i-2,0)];
      lip+='C'+f1(p1[0]+(p2[0]-p0[0])/6)+' '+f1(p1[1]+(p2[1]-p0[1])/6)+' '+f1(p2[0]-(p3[0]-p1[0])/6)+' '+f1(p2[1]-(p3[1]-p1[1])/6)+' '+f1(p2[0])+' '+f1(p2[1]); }
    P.push(lip+'Z');
    function lipY(x){ var k=Math.max(0,Math.min(pts.length-2,Math.floor(x/step))), t=(x-k*step)/step; return pts[k][1]*(1-t)+pts[k+1][1]*t; }
    // one drop: shoulders that melt into the lip, a lopsided neck, a soft teardrop end that drifts a little
    function drop(x,hw,L,loose){
      var y0=lipY(x), sL=hw*rr(1,2.2), sR=hw*rr(1,2.2), nk=hw*rr(.72,.9), bw=hw*rr(.95,1.2), drift=rr(-1.6,1.6),
          y=y0+L, bx=x+drift, k=bw*rr(1.15,1.35), wl=rr(-1.2,1.2), wr=rr(-1.2,1.2);
      P.push('M'+f1(x-hw-sL)+' '+f1(y0-3)+
        'Q'+f1(x-hw)+' '+f1(y0-.5)+' '+f1(x-hw+wl*.3)+' '+f1(y0+sL*.7)+
        'C'+f1(x-nk+wl)+' '+f1(y0+L*.55)+' '+f1(bx-bw)+' '+f1(y-bw*1.4)+' '+f1(bx-bw)+' '+f1(y-bw*.15)+
        'C'+f1(bx-bw)+' '+f1(y+k)+' '+f1(bx+bw)+' '+f1(y+k)+' '+f1(bx+bw)+' '+f1(y-bw*.15)+
        'C'+f1(bx+bw)+' '+f1(y-bw*1.4)+' '+f1(x+nk+wr)+' '+f1(y0+L*.55)+' '+f1(x+hw+wr*.3)+' '+f1(y0+sR*.7)+
        'Q'+f1(x+hw)+' '+f1(y0-.5)+' '+f1(x+hw+sR)+' '+f1(y0-3)+'Z');
      if(loose){ var rx=bw*rr(.45,.6), ry=rx*rr(1.1,1.3), cy=y+k*.75+rr(3,5)+ry;
        if(cy+ry<TH-1) P.push('M'+f1(bx-rx)+' '+f1(cy)+'a'+f1(rx)+' '+f1(ry)+' 0 1 0 '+f1(2*rx)+' 0a'+f1(rx)+' '+f1(ry)+' 0 1 0 '+f1(-2*rx)+' 0Z'); }
    }
    var longest=Math.floor(r()*xs.length);
    xs.forEach(function(x,i){
      var hw=rr(q[1],q[2]), L=i===longest?q[4]*rr(.85,1):rr(q[3],q[4]*.75);
      drop(x,hw,Math.min(L,TH-14-hw*2.4),r()<q[5]);
      if(r()<.4){ var xn=x-rr(13,20); drop(xn,rr(2.5,4),rr(1,3.5),false); } // a bead that barely let go
    });
    return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+TW+' '+(TH+12)+'" width="'+TW+'" height="'+(TH+12)+'"><path d="'+P.join('"/><path d="')+'"/></svg>')+'")';
  }

  var MONO='Dmmono,"DM Mono",monospace', SANS='"DM Sans","Dmsans Variablefont Opsz Wght",sans-serif', SERIF='Recoleta,Georgia,serif';
  var css=
  '.produkt-kort.hk{--hk-l:#ffa169;--hk-b:#ff7a2a;--hk-d:#cc6121;--hk-dd:#663010;container:hk/inline-size}'+
  // ── the plate: one flat ink and the grain, nothing else (the nut wallpaper, the glow and the gradient go)
  '.produkt-kort.hk .produkt-kort_bilde{background:url('+GRAIN+') 0 0/320px,var(--hk-b)!important;background-blend-mode:soft-light!important;'+
    'isolation:isolate;box-shadow:none!important;height:15rem!important;padding:1.4rem 9% 1.2rem 1.5rem!important;justify-content:flex-end!important}'+
  // the old drip (drips.js ::after) and the nut wallpaper step aside: the card draws its own drip below the plate
  '.produkt-kort.hk .produkt-kort_bilde::before,.produkt-kort.hk .produkt-kort_bilde::after{content:none!important}'+
  '.produkt-kort.hk>.hk-drypp{position:relative;z-index:2;flex:none;display:block;height:'+(TH+6)+'px;margin:-1px 0 -'+(TH+5)+'px;pointer-events:none;transform-origin:50% 0;'+
    'background:url('+GRAIN+') 0 0/320px,var(--hk-b);background-blend-mode:soft-light;-webkit-mask:var(--hk-m) right 0 top 0/'+TW+'px '+(TH+12)+'px no-repeat;mask:var(--hk-m) right 0 top 0/'+TW+'px '+(TH+12)+'px no-repeat}'+
  '.produkt-kort.hk .produkt-kort_innhold{padding-top:3rem!important}'+
  // no airbrush anywhere: one hard printed offset
  '.produkt-kort.hk{box-shadow:5px 6px 0 var(--hk-dd)!important}'+
  '.produkt-kort.hk:hover,.produkt-kort.hk:focus-visible{box-shadow:8px 10px 0 var(--hk-dd)!important}'+
  '.produkt-kort.hk .produkt-kort_img{position:relative;max-height:100%!important;filter:drop-shadow(3px 4px 0 var(--hk-dd))!important;will-change:transform}'+
  // when GSAP drives the jar, the old CSS hover tilt and its transition step aside
  '.produkt-kort.hk-g .produkt-kort_img{transition:none!important}.produkt-kort.hk-g:hover .produkt-kort_img{transform:none}'+
  // ── the herbarium specimen and its typed label
  '.produkt-kort.hk .produkt-kort_bilde>.hk-herb{position:absolute!important;z-index:2!important;left:6%;bottom:1.7rem;width:30%;max-width:132px;margin:0;pointer-events:none}'+
  '.hk-herb img{display:block;width:100%;height:auto;rotate:-9deg;filter:drop-shadow(2px 3px 0 color-mix(in srgb,var(--hk-dd) 55%,transparent))}'+
  '.hk-herb figcaption{position:absolute;left:12%;bottom:-.7rem;padding:.28rem .45rem .26rem;background:#fbf7f3;color:#3d2a17;rotate:-3deg;white-space:nowrap;'+
    'box-shadow:2px 2px 0 var(--hk-dd);font:500 8.5px/1.25 '+MONO+';letter-spacing:.04em}'+
  '.hk-herb figcaption i{display:block;font:italic 500 10.5px/1.15 Georgia,serif;letter-spacing:0}'+
  // catalogue number, stamped in the second ink
  '.produkt-kort.hk .produkt-kort_bilde>.hk-nr{position:absolute!important;z-index:3!important;top:12px;left:12px;width:40px;height:40px;border-radius:50%;display:grid;place-content:center;text-align:center;'+
    'border:1.5px solid var(--hk-dd);color:var(--hk-dd);rotate:-8deg;font:500 7.5px/1 '+MONO+';letter-spacing:.12em;text-transform:uppercase}'+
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
    'font:500 9px/1 '+MONO+';letter-spacing:.02em;white-space:nowrap;rotate:-7deg;box-shadow:1.5px 1.5px 0 var(--hk-dd)}'+
  '.hk-linje{margin:.5rem 0 0;font:400 13px/1.45 '+SANS+';color:rgba(90,58,28,.85)}'+
  '.hk-linje:first-letter{text-transform:uppercase}'+
  // ── the till: a big printed price and a button that asks for a spoonful
  '.produkt-kort.hk .produkt-kort_bunn{gap:.8rem;flex-wrap:wrap}'+
  '.produkt-kort.hk .produkt-kort_pris{display:flex;align-items:baseline;gap:.3rem;color:#3d2a17;font:500 11px/1 '+MONO+';letter-spacing:.08em;text-transform:uppercase}'+
  '.produkt-kort.hk .produkt-kort_pris>span:nth-child(2){font:700 1.9rem/.9 '+SERIF+';letter-spacing:0;text-transform:none}'+
  '.produkt-kort.hk .produkt-kort_cta.hk-cta{display:inline-flex;align-items:center;gap:.5rem;padding:.6rem 1rem .6rem .75rem;border-radius:999px;background:var(--hk-dd);color:#fbf7f3!important;'+
    'font:600 15px/1 '+SANS+';letter-spacing:.01em;box-shadow:3px 3px 0 var(--hk-b);transition:box-shadow .25s,translate .25s}'+
  '.hk-cta svg{width:22px;height:22px;flex:none;fill:none;stroke:#fbf7f3;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;overflow:visible;transform-origin:30% 75%}'+
  '.hk-cta svg .p{fill:var(--hk-l);stroke:none}'+
  '.hk-cta i{font-style:normal;display:inline-block}'+
  '.produkt-kort.hk:hover .hk-cta,.produkt-kort.hk:focus-visible .hk-cta{translate:-1px -1px;box-shadow:5px 5px 0 var(--hk-b)}'+
  '.produkt-kort.hk:focus-visible{outline:3px solid var(--hk-dd);outline-offset:4px}'+
  '@media (prefers-reduced-motion:no-preference){.produkt-kort.hk:not(.hk-g):hover .hk-cta i{translate:3px 0}}'+
  // ── wide cards: landscape. Jar to the right, specimen larger on the left, text left and recipe right
  '@container hk (min-width:560px){'+
    '.produkt-kort.hk .produkt-kort_bilde{padding-right:17%!important}'+
    '.produkt-kort.hk .produkt-kort_bilde>.hk-herb{left:10%;width:22%;max-width:160px}'+
    '.hk-herb figcaption{font-size:9.5px}.hk-herb figcaption i{font-size:12px}'+
    '.produkt-kort.hk .produkt-kort_innhold{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);column-gap:2.2rem;align-content:start;'+
      'grid-template-areas:"navn opp" "tekst opp" "bunn opp";grid-template-rows:auto auto 1fr}'+
    '.produkt-kort.hk .produkt-kort_navn{grid-area:navn}.produkt-kort.hk .produkt-kort_tekst{grid-area:tekst}'+
    '.produkt-kort.hk .hk-opp{grid-area:opp;margin-top:.35rem}.produkt-kort.hk .produkt-kort_bunn{grid-area:bunn;align-self:end;margin-top:1.2rem!important}'+
    '.hk-ingr li{flex-basis:52px}'+
  '}'+
  // ── a long shelf (four cards or more) gets two wide columns from desktop up
  '@media (min-width:992px){.produkter-liste.hk-hylle{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:2.6rem 2.4rem!important}}'+
  // ── the shared claims, printed once: the back of the label, as its own panel under the shelf
  '.hk-alle{box-sizing:border-box;width:100%;display:grid;grid-template-columns:auto repeat(5,minmax(0,1fr));align-items:center;margin:3.4rem 0 .4rem;padding:1.7rem 1.4rem;'+
    'background:url('+GRAIN+') 0 0/320px,#f5e0c6;background-blend-mode:soft-light;border-radius:20px;box-shadow:5px 6px 0 #5a3a1c;color:#3d2a17}'+
  '.hk-alle_lede{margin:0;padding:0 1.8rem 0 .6rem;font:700 2.1rem/1 '+SERIF+';color:#3d2a17;white-space:nowrap}'+
  '.hk-alle_lede small{display:block;margin-top:.45rem;font:500 11px/1.2 '+MONO+';letter-spacing:.1em;text-transform:uppercase;color:#5a3a1c}'+
  '.hk-alle>span[role]{display:flex;flex-direction:column;align-items:center;gap:.65rem;padding:.3rem .5rem;text-align:center;border-left:1.5px dashed rgba(90,58,28,.35);'+
    'font:500 12px/1.25 '+MONO+';letter-spacing:.08em;text-transform:uppercase}'+
  '.hk-alle svg{width:58px;height:58px;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;overflow:visible}'+
  '.hk-alle svg .p{fill:#ff7a2a;stroke:none}'+
  '@media (max-width:991px){.hk-alle{grid-template-columns:repeat(5,minmax(0,1fr));row-gap:1.4rem}.hk-alle_lede{grid-column:1/-1;text-align:center;padding:0}'+
    '.hk-alle>span[role]:nth-child(2){border-left:0}}'+
  '@media (max-width:600px){.hk-alle{grid-template-columns:repeat(2,minmax(0,1fr));padding:1.5rem 1rem;row-gap:1.3rem}.hk-alle>span[role]{border-left:0}'+
    '.hk-alle>span[role]:last-child{grid-column:1/-1}.hk-alle svg{width:50px;height:50px}.hk-alle_lede{font-size:1.8rem}}';

  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function liste(a){ return a.length<2?a[0]:a.slice(0,-1).join(', ')+' og '+a[a.length-1]; }
  function nb(s){ return String(s).replace(/ %/g,' %'); }

  function card(k){
    if(k.classList.contains('hk')) return;
    var s=(k.getAttribute('data-verden')||'').toLowerCase(), r=R[s], w=world(s), bilde=k.querySelector('.produkt-kort_bilde'), inn=k.querySelector('.produkt-kort_innhold');
    if(!r||!w||!bilde||!inn) return;
    var c=P[w]; k.classList.add('hk');
    k.style.setProperty('--hk-l',c[0]); k.style.setProperty('--hk-b',c[1]); k.style.setProperty('--hk-d',c[2]); k.style.setProperty('--hk-dd',c[3]);
    var dd=D.createElement('span'); dd.className='hk-drypp'; dd.setAttribute('aria-hidden','true');
    dd.style.setProperty('--hk-m',drypp(s));
    dd.style.backgroundPosition='0 -'+(bilde.offsetHeight%320||240)+'px,0 0'; // the grain runs on from the plate
    bilde.insertAdjacentElement('afterend',dd);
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
      '<p class="hk-linje">'+esc(nb(r.linje||liste(navn)+'.'))+'</p></div>';
    var m=inn.querySelector('.produkt-kort_merker');
    if(m) m.insertAdjacentHTML('afterend',html); else (inn.querySelector('.produkt-kort_bunn')||inn.lastChild).insertAdjacentHTML('beforebegin',html);
    var cta=inn.querySelector('.produkt-kort_cta');
    if(cta){ cta.classList.add('hk-cta'); cta.innerHTML=SKJE+'<span>'+(glass?'Pakk opp':'Ta en skje')+'</span><i aria-hidden="true">→</i>'; }
  }

  function alle(list){
    if(!list||list.nextElementSibling&&list.nextElementSibling.classList.contains('hk-alle')) return;
    list.insertAdjacentHTML('afterend','<div class="hk-alle" role="list" aria-label="Alle glassene"><p class="hk-alle_lede" aria-hidden="true">Alle glass er<small>uansett smak</small></p>'+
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
          nr=k.querySelector('.hk-nr'), ic=k.querySelectorAll('.hk-ingr li'), pst=k.querySelectorAll('.hk-pst'), tl=null,
          dr=k.querySelector('.hk-drypp'), sk=k.querySelector('.hk-cta svg'), pil=k.querySelector('.hk-cta i');
      if(ST){
        // the press pass: the jar drops in, the specimen is laid on the sheet, its label is pressed down, the stamp thumps
        tl=g.timeline({paused:true});
        var F=function(t,v,pos){ if(t&&(t.length===undefined||t.length)) tl.from(t,v,pos); };
        F(dr,{scaleY:.15,duration:1.3,ease:'elastic.out(1,.5)'},0);
        F(img,{y:26,rotation:-6,scale:.94,opacity:0,duration:.8,ease:'back.out(1.7)'},0);
        F(herb,{y:14,x:-10,rotation:-16,opacity:0,duration:.7,ease:'power3.out'},.12);
        F(lap,{scale:1.35,opacity:0,duration:.35,ease:'back.out(2.6)'},.6);
        F(nr,{scale:1.8,rotation:-40,opacity:0,duration:.45,ease:'back.out(3)'},.6);
        F(ic,{y:12,scale:.5,opacity:0,duration:.45,stagger:.06,ease:'back.out(2.4)'},.65);
        F(pst,{scale:0,rotation:-40,duration:.35,ease:'back.out(3)'},1);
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
        if(ic.length) g.to(ic,{y:-6,duration:.16,yoyo:true,repeat:1,stagger:.05,ease:'power1.out',overwrite:'auto'});
        if(dr&&(!tl||tl.progress()===1)) g.to(dr,{scaleY:1.1,duration:.7,ease:'power2.out',overwrite:'auto'}); // the ink runs a little further
        if(sk) g.to(sk,{rotation:-28,duration:.35,ease:'back.out(3)',overwrite:'auto'});                   // a scoop
        if(pil) g.to(pil,{x:4,duration:.3,ease:'power2.out',overwrite:'auto'});
        if(nr) g.to(nr,{rotation:-20,duration:.45,ease:'back.out(3)',overwrite:'auto'});
      });
      k.addEventListener('pointerleave',function(){
        if(q) q.forEach(function(t){ t(0); });
        if(nr) g.to(nr,{rotation:0,duration:.6,ease:'elastic.out(1,.45)',overwrite:'auto'});
        if(dr&&(!tl||tl.progress()===1)) g.to(dr,{scaleY:1,duration:1.1,ease:'elastic.out(1,.4)',overwrite:'auto'});
        if(sk) g.to(sk,{rotation:0,duration:.6,ease:'elastic.out(1,.45)',overwrite:'auto'});
        if(pil) g.to(pil,{x:0,duration:.4,ease:'power2.out',overwrite:'auto'});
      });
    });
  }

  function motionAlle(){
    var g=window.gsap, ST=window.ScrollTrigger; if(!g||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [].forEach.call(D.querySelectorAll('.hk-alle:not(.hk-g)'),function(el){
      el.classList.add('hk-g'); var ic=el.querySelectorAll('svg');
      if(ST){ g.set(ic,{scale:.3,rotation:-25,opacity:0});
        ST.create({trigger:el,start:'top 88%',once:true,onEnter:function(){ g.to(ic,{scale:1,rotation:0,opacity:1,duration:.6,stagger:.09,ease:'back.out(2.6)'}); }}); }
      [].forEach.call(el.querySelectorAll('span[role]'),function(it){ var s=it.querySelector('svg');
        it.addEventListener('pointerenter',function(){ g.fromTo(s,{y:0},{y:-8,duration:.18,yoyo:true,repeat:1,ease:'power1.out',overwrite:'auto'}); }); });
    });
  }

  var ren=/^\/produ[ck]t\//.test(location.pathname); // product pages carry their own claims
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
    function go(){ motion(done); motionAlle(); }
    if(window.gsap) go(); else addEventListener('load',go);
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
