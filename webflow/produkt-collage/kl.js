/* Produkter-hero «klipp og lim» (Webflow). Builds the collage into .products-hero_section and pastes it up.
   Needs kl.css (loaded by the head snippet, which also sets html.kl-js). Prototype: prototype/produkt-collage.html. */
(function(){
  var d=document, sec=d.querySelector('.products-hero_section'); if(!sec||sec.querySelector('.kl-grid')) return;
  var me=d.currentScript||[].slice.call(d.scripts).filter(function(s){return /produkt-collage\/kl\.js/.test(s.src)})[0];
  var IMG=(me&&me.src?me.src.replace(/[^/]*$/,''):'')+'img/';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pic(n,w,h,alt){ return '<picture><source type="image/avif" srcset="'+IMG+n+'.avif"><img src="'+IMG+n+'.webp" alt="'+(alt||'')+'" width="'+w+'" height="'+h+'" decoding="async"></picture>'; }
  function glass(n,slug,navn,h,z){ return '<a class="kl-bit kl-glass kl-'+n+'" data-z="'+z+'" href="/produkt/'+slug+'">'+pic('glass-'+slug,560,h,navn)+'</a>'; }
  var STEMPEL='<div class="kl-stempel" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="kl-sirkel" d="M60 60 m-42 0 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0"/></defs>'+
    '<circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="3.2"/><circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" stroke-width="1.6"/>'+
    '<text font-family="Dmmono, Space Mono, monospace" font-weight="700" font-size="11.4" letter-spacing="2.2" fill="currentColor"><textPath href="#kl-sirkel">HÅNDLAGET · VED OSLOFJORDEN ·</textPath></text>'+
    '<text x="60" y="57" text-anchor="middle" font-family="Recoleta, Georgia, serif" font-weight="800" font-size="15" fill="currentColor">EKTE</text>'+
    '<text x="60" y="72" text-anchor="middle" font-family="Recoleta, Georgia, serif" font-weight="800" font-size="15" fill="currentColor">NØTTER</text></svg></div>';

  var grid=d.createElement('div'); grid.className='kl-grid';
  grid.innerHTML='<div class="kl-tittel" data-tear="3"><div class="kl-mast" aria-hidden="true"><span>Nøttanrop</span><span>Vinterbro · vinter 2026</span></div>'+STEMPEL+'</div>'+
  '<div class="kl-brett">'+
    '<p class="kl-sr">Collage: Kiosken på Nesset, hele nøtter, melangeren med granittsteiner som maler nøttesmør, og Lego på nattskift.</p>'+
    '<div class="kl-avis" data-tear="9" aria-hidden="true"><h2>Ett døgn i melangeren</h2>'+
      '<p>Det er melangeren. En trommel av stål med granittbunn snurrer rundt, mens to granittsteiner holdes på plass og ruller mot bunnen. Time etter time. Friksjonen varmer massen, oljen i nøttene slipper løs.</p>'+
      '<p>Den første oppskriften tok to–tre timer i maskinen. Så ga vi steinene mer tid. Nå går et parti opptil et døgn. Det ble ikke raskere. Det ble bedre.</p>'+
      '<p>Den tar seks kilo. Vi fyller 5,9.</p></div>'+
    '<figure class="kl-bit kl-kiosk" aria-hidden="true" data-z="1">'+pic('klipp-kiosken',628,556)+'<span class="kl-tape" style="--tx:34%;--ty:-1.2cqw;--tr:3deg"></span>'+
      '<span class="kl-lapp" style="--lx:14%;--ly:92%;--lr:-2deg;--lw:29cqw">Kiosken på Nesset. Is siden <em>60-tallet</em>, nå nøtter.</span></figure>'+
    '<figure class="kl-bit kl-notter" aria-hidden="true" data-z="2">'+pic('klipp-notter',404,446)+'<span class="kl-tape" style="--tx:-8%;--ty:6%;--tr:-38deg;width:40%"></span>'+
      '<span class="kl-lapp" style="--lx:-4%;--ly:94%;--lr:-3deg;--lw:22cqw"><b>1</b>Hele nøtter, stekt i ovnen</span></figure>'+
    '<figure class="kl-bit kl-lego" aria-hidden="true" data-z="2">'+pic('klipp-lego',344,422)+'<span class="kl-tape" style="--tx:60%;--ty:-1cqw;--tr:14deg;width:44%"></span>'+
      '<span class="kl-lapp" style="--lx:-6%;--ly:90%;--lr:3deg;--lw:16cqw">Nattskift</span></figure>'+
    '<figure class="kl-bit kl-melanger" aria-hidden="true" data-z="3">'+pic('klipp-melanger',612,612)+
      '<span class="kl-lapp" style="--lx:12%;--ly:93%;--lr:2deg;--lw:24cqw"><b>2</b>Granitt mot granitt. Opptil <em>et døgn</em>.</span></figure>'+
    '<div class="kl-glassene">'+glass('g1','sunntella','Sunntella',796,4)+glass('g2','mandelykke','Mandelykke',799,5)+glass('g3','cashewdrom','Cashewdrøm',795,4)+
      '<p class="kl-lapp kl-glass-lapp"><b aria-hidden="true">3</b>Tre glass. Uten palmeolje.</p></div>'+
    '<svg class="kl-rute" viewBox="0 0 100 74" preserveAspectRatio="none" aria-hidden="true">'+
      '<path pathLength="1" d="M5 43 C 5 36, 10 33, 15 35"/><path pathLength="1" d="M12.6 33.4 L15.2 35.1 L12.3 36.3"/>'+
      '<path pathLength="1" d="M36 28 C 42 22, 49 24, 48.5 33"/><path pathLength="1" d="M46.6 31.1 L48.5 33.3 L50.3 31"/></svg>'+
  '</div>';

  // Webflow's own heading, line and button move into the clipping (still editable in the Designer)
  var tittel=grid.querySelector('.kl-tittel'), cw=sec.querySelector('.products-hero_content-wrapper');
  if(cw){ tittel.appendChild(cw); var h1=cw.querySelector('.products-hero_heading-text'); if(h1) h1.setAttribute('data-t',h1.textContent.trim()); }
  var drip=sec.querySelector('.products-hero_drip-wrapper');
  sec.insertBefore(grid,drip||null);
  var grain=d.createElement('div'); grain.className='kl-grain'; grain.setAttribute('aria-hidden','true'); sec.appendChild(grain);
  sec.classList.add('kl-on');

  function tear(seed){ var s=seed*9301+49297, r=function(){ s=(s*16807)%2147483647; return s/2147483647; }, p=[], i, n=26;
    for(i=0;i<=n;i++) p.push((i/n*100).toFixed(1)+'% '+(r()*1.6).toFixed(2)+'%');
    for(i=0;i<=n;i++) p.push((100-r()*1.2).toFixed(2)+'% '+(i/n*100).toFixed(1)+'%');
    for(i=n;i>=0;i--) p.push((i/n*100).toFixed(1)+'% '+(100-r()*1.8).toFixed(2)+'%');
    for(i=n;i>=0;i--) p.push((r()*1.2).toFixed(2)+'% '+(i/n*100).toFixed(1)+'%');
    return 'polygon('+p.join(',')+')'; }
  [].forEach.call(grid.querySelectorAll('[data-tear]'),function(e){ e.style.setProperty('--tear',tear(+e.dataset.tear)); });

  var brett=grid.querySelector('.kl-brett');
  function lay(e,delay,from){ if(!e) return; var r=getComputedStyle(e).rotate; r=(r&&r!=='none')?parseFloat(r):0;
    e.animate([{opacity:0,transform:'translate3d('+(from[0]||0)+'px,'+(from[1]||-26)+'px,0) scale(1.07)',rotate:(r+(from[2]||5))+'deg'},
      {opacity:1,offset:.45},{opacity:1,transform:'translate3d(0,0,0) scale(1)',rotate:r+'deg'}],{delay:delay,duration:560,easing:'cubic-bezier(.25,.9,.3,1.15)',fill:'backwards'}); }
  function run(){
    [[tittel,0,[-20,-10,-3]],[brett.querySelector('.kl-avis'),180,[0,-20,4]],[brett.querySelector('.kl-kiosk'),380,[30,-30,6]],
     [brett.querySelector('.kl-notter'),560,[-30,-20,-6]],[brett.querySelector('.kl-lego'),700,[30,-10,6]],[brett.querySelector('.kl-melanger'),860,[0,-40,-8]],
     [brett.querySelector('.kl-g1'),1180,[0,-60,-10]],[brett.querySelector('.kl-g3'),1280,[0,-60,10]],[brett.querySelector('.kl-g2'),1400,[0,-80,4]],[brett.querySelector('.kl-glass-lapp'),1620,[0,-14,-3]]
    ].forEach(function(x){ lay(x[0],x[1],x[2]); });
    [].forEach.call(brett.querySelectorAll('.kl-tape'),function(e,i){ e.animate([{opacity:0,transform:'scaleX(.4)'},{opacity:1,transform:'none'}],{delay:700+i*120,duration:260,easing:'ease-out',fill:'backwards'}); });
    [].forEach.call(brett.querySelectorAll('.kl-rute path'),function(p,i){ p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{delay:1650+i*180,duration:420,easing:'ease-in-out',fill:'backwards'}); });
    var st=tittel.querySelector('.kl-stempel');
    st.animate([{opacity:0,transform:'scale(1.6)'},{opacity:.95,transform:'scale(.94)',offset:.6},{opacity:.9,transform:'none'}],{delay:2150,duration:300,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'backwards'});
    sec.classList.add('kl-limt');
  }
  if(reduce) sec.classList.add('kl-limt');
  else {
    // the paste-up starts once the pieces are in (or after 2.5 s on a slow line, whatever has arrived)
    var imgs=[].slice.call(brett.querySelectorAll('img')), started=false;
    function go(){ if(!started){ started=true; run(); } }
    Promise.all(imgs.map(function(i){ return i.decode?i.decode().catch(function(){}):Promise.resolve(); })).then(go);
    setTimeout(go,2500);
  }
  if(!reduce&&matchMedia('(hover:hover)').matches){
    var bits=[].slice.call(brett.querySelectorAll('.kl-bit')), raf=0, mx=0, my=0;
    sec.addEventListener('pointermove',function(e){ var r=sec.getBoundingClientRect(); mx=(e.clientX-r.left)/r.width-.5; my=(e.clientY-r.top)/r.height-.5;
      if(!raf) raf=requestAnimationFrame(function(){ raf=0; bits.forEach(function(b){ var z=+b.dataset.z||1; b.style.setProperty('--px',(mx*z*-3).toFixed(1)+'px'); b.style.setProperty('--py',(my*z*-2.4).toFixed(1)+'px'); }); }); });
  }
})();

/* ===== Anmeldelser → reader letters ===== */
(function(){
  var d=document, sec=d.querySelector('.reviews_section'); if(!sec||sec.classList.contains('kl-anm')) return;
  var me=[].slice.call(d.scripts).filter(function(s){return /produkt-collage\/kl\.js/.test(s.src)})[0];
  var IMG=(me&&me.src?me.src.replace(/[^/]*$/,''):'')+'img/';
  function pic(n,w,h,alt){ return '<picture><source type="image/avif" srcset="'+IMG+n+'.avif"><img src="'+IMG+n+'.webp" alt="'+alt+'" width="'+w+'" height="'+h+'" loading="lazy" decoding="async"></picture>'; }
  var wrap=sec.querySelector('.reviews-section_image-wrapper');
  if(wrap){
    wrap.insertAdjacentHTML('beforeend',
      '<div class="kl-anm-bod">'+pic('anm-bod',592,719,'Lego bak boden på julemarkedet, under lyspærer, med glassene på bordet.')+'<span class="kl-anm-tape" aria-hidden="true"></span></div>'+
      '<div class="kl-anm-smak">'+pic('anm-smak',484,302,'Smaksprøvebrettet med Mandelykke, Sunntella og Cashewdrøm, og en gaveeske med tre glass.')+'<span class="kl-anm-tape" aria-hidden="true"></span></div>');
  }
  var h=sec.querySelector('.home-intro_heading-wrapper');
  if(h) h.insertAdjacentHTML('afterbegin','<span class="kl-anm-mast" aria-hidden="true">Nøttanrop · Leserbrev</span>');
  function tear(seed){ var s=seed*9301+49297, r=function(){ s=(s*16807)%2147483647; return s/2147483647; }, p=[], i, n=22;
    for(i=0;i<=n;i++) p.push((i/n*100).toFixed(1)+'% '+(r()*2.2).toFixed(2)+'%');
    for(i=0;i<=n;i++) p.push((100-r()*1).toFixed(2)+'% '+(i/n*100).toFixed(1)+'%');
    for(i=n;i>=0;i--) p.push((i/n*100).toFixed(1)+'% '+(100-r()*2.4).toFixed(2)+'%');
    for(i=n;i>=0;i--) p.push((r()*1).toFixed(2)+'% '+(i/n*100).toFixed(1)+'%');
    return 'polygon('+p.join(',')+')'; }
  [].forEach.call(sec.querySelectorAll('.review-rectangle-box-wrapper'),function(c,i){ c.style.setProperty('--tear',tear(31+i*7)); });
  sec.classList.add('kl-anm');
})();
