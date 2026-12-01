/* Hjem-hero «trykkeriet» (Webflow). Builds the layers into .home-hero_section.is-vinter and runs the press once per
   session. Needs hjem-hero.css and the head snippet (html.nt-js, html.nt-trykt on repeat visits / Save-Data).
   Prototype and notes: prototype/hero.html. Art: tools/hero-trykk.py, tools/hero-etikett.py. */
(function(){
  var d=document, root=d.documentElement;
  var hero=d.querySelector('.home-hero_section.is-vinter'); if(!hero||hero.querySelector('.nt-land')) return;
  var me=d.currentScript||[].slice.call(d.scripts).filter(function(s){return /hjem-hero\.js/.test(s.src)})[0];
  var IMG=(me&&me.src?me.src.replace(/[^/]*$/,''):'')+'img/';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen=root.classList.contains('nt-trykt');
  root.classList.add('nt-klar');

  // ---------- layers ----------
  function el(tag,cls,html){ var e=d.createElement(tag); if(cls) e.className=cls; if(html) e.innerHTML=html; return e; }
  var first=hero.firstChild;
  function add(e){ hero.insertBefore(e,first); return e; }
  add(el('div','nt-layer nt-sky')).setAttribute('aria-hidden','true');
  add(el('div','nt-layer nt-stars')).setAttribute('aria-hidden','true');
  var land=add(el('div','nt-layer nt-land',
    '<picture>'+
      '<source media="(max-width: 767px)" type="image/avif" srcset="'+IMG+'m-land-1200.avif">'+
      '<source media="(max-width: 767px)" srcset="'+IMG+'m-land-1200.webp">'+
      '<source type="image/avif" srcset="'+IMG+'d-land-1600.avif 1600w, '+IMG+'d-land-2880.avif 2880w" sizes="max(100vw, 1280px)">'+
      '<img src="'+IMG+'d-land-1600.webp" srcset="'+IMG+'d-land-1600.webp 1600w, '+IMG+'d-land-2880.webp 2880w" sizes="max(100vw, 1280px)" fetchpriority="high" decoding="async"'+
      ' alt="Oslofjorden i vinterskumring sett fra Nesodden mot Oslo: holmene med hytter, Hovedøya, Akershus festning, Rådhuset og Operaen, og Holmenkollbakken på åsen.">'+
    '</picture>'+
    ['papir','aqua','gronn','varm','ink'].map(function(p){return '<div class="nt-plate" data-p="'+p+'"></div>'}).join('')+
    [0,1,2].map(function(g){return '<div class="nt-lys" data-g="'+g+'"></div>'}).join('')+
    '<div class="nt-ferje"><picture><source type="image/avif" srcset="'+IMG+'ferje-300.avif"><img src="'+IMG+'ferje-300.webp" alt="" width="300" height="190"></picture></div>'));
  var tre=add(el('div','nt-layer nt-tre','<div class="nt-del nt-gren"></div><div class="nt-del nt-helt"><div class="nt-fart"></div></div>'));
  tre.setAttribute('role','img'); tre.setAttribute('aria-label','Ekornhelten Helt Nøtta henger i en grein over Oslofjorden i skumringen, med et glass Mandelykke.');
  var sno=add(el('canvas','nt-sno')); sno.setAttribute('aria-hidden','true');
  hero.appendChild(el('div','nt-grain')).setAttribute('aria-hidden','true');
  var skip=hero.appendChild(el('button','nt-skip','Hopp over')); skip.type='button';
  var gren=tre.querySelector('.nt-gren'), helt=tre.querySelector('.nt-helt'), fart=tre.querySelector('.nt-fart'), ferje=land.querySelector('.nt-ferje');
  var landImg=land.querySelector('picture img');

  // Webflow's type: the h1 split into lines (each printed twice, orange plate under cream ink), the old badge gone
  var h1=hero.querySelector('.home-hero_heading-text'), eyebrow=hero.querySelector('.hero-vinter_label'),
      leadW=hero.querySelector('.home-hero_paragraph-wrapper'), btnW=hero.querySelector('.button-wrapper'), btn=hero.querySelector('.inverse_button');
  if(btn) btn.removeAttribute('data-fra');
  var lines=[];
  if(h1&&!h1.querySelector('.nt-ln')){
    var txt=h1.textContent.trim(), w=txt.split(' '), cut=Math.max(1,Math.ceil(w.length/2)-(w.length>3?0:0));
    // «Helt Nøtta / redder jula.»: break before the verb when the headline has one, else in the middle
    var i=w.indexOf('redder'); if(i>0) cut=i;
    [w.slice(0,cut).join(' '),w.slice(cut).join(' ')].filter(Boolean).forEach(function(t){
      var s=el('span','nt-ln'); s.textContent=t; s.setAttribute('data-t',t); lines.push(s); });
    h1.setAttribute('aria-label',txt); h1.textContent=''; lines.forEach(function(s){ s.setAttribute('aria-hidden','true'); h1.appendChild(s); });
  }

  // ---------- the press run ----------
  var anims=[], done=false;
  function A(e,kf,o){ if(!e) return null; var a=e.animate(kf,Object.assign({fill:'both',easing:'cubic-bezier(.2,.8,.2,1)'},o)); anims.push(a); return a; }
  function finish(){
    if(done) return; done=true;
    anims.forEach(function(a){ try{a.finish()}catch(e){} });
    hero.classList.remove('nt-trykker'); hero.classList.add('nt-ferdig');
    after();
  }
  function press(){
    if(landImg.currentSrc) land.style.setProperty('--src','url("'+landImg.currentSrc+'")');   // the plates reuse the very file loaded
    hero.classList.add('nt-trykker');
    A(landImg,[{opacity:0},{opacity:1}],{delay:1700,duration:10});
    A(tre,[{opacity:0},{opacity:1}],{delay:1650,duration:60});
    A(helt,[{transform:'translateY(-62%) rotate(-10deg)'},{transform:'translateY(3%) rotate(2deg)',offset:.62},{transform:'translateY(-1%) rotate(-1deg)',offset:.82},{transform:'none'}],{delay:1650,duration:760,easing:'cubic-bezier(.3,.6,.3,1)'});
    A(fart,[{opacity:0,transform:'scaleY(.3)'},{opacity:.6,transform:'scaleY(1)',offset:.3},{opacity:0,transform:'scaleY(1.2) translateY(30%)'}],{delay:1650,duration:620,easing:'ease-out'});
    A(tre,[{rotate:'0deg'},{rotate:'0deg',offset:.55},{rotate:'1.6deg',offset:.7},{rotate:'-.6deg',offset:.85},{rotate:'0deg'}],{delay:1650,duration:1100,easing:'ease-out'});
    A(eyebrow,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{delay:1900,duration:420});
    lines.forEach(function(l,i){ A(l,[{clipPath:'inset(0 0 100% 0)',transform:'translateY(.25em)'},{clipPath:'inset(0 0 0 0)',transform:'none'}],{delay:2000+i*150,duration:520}); });
    A(leadW,[{opacity:0},{opacity:1}],{delay:2300,duration:500,easing:'ease'});
    var last=A(btnW,[{opacity:0,transform:'scale(1.25) rotate(-4deg)'},{opacity:1,transform:'scale(.96) rotate(1deg)',offset:.7},{opacity:1,transform:'none'}],{delay:2450,duration:380,easing:'cubic-bezier(.3,1.4,.5,1)'});
    if(last) last.finished.then(finish).catch(function(){}); else setTimeout(finish,2900);
    ['pointerdown','keydown','wheel','touchstart'].forEach(function(t){ addEventListener(t,finish,{once:true,passive:true}); });
    skip.addEventListener('click',finish);
  }

  // ---------- after the print: quiet life ----------
  function after(){
    if(reduce) return;
    hero.querySelectorAll('.nt-lys').forEach(function(e,i){ e.animate([{opacity:0},{opacity:.85}],{delay:600+i*1400,duration:900,fill:'forwards',easing:'steps(4,end)'}); });
    (function sail(){
      var cs=getComputedStyle(ferje), to='translate('+(cs.getPropertyValue('--fdx').trim()||'-540%')+','+(cs.getPropertyValue('--fdy').trim()||'-380%')+')';
      var a=ferje.animate([{opacity:0,transform:'translate(0,0)'},{opacity:1,offset:.05},{opacity:1,offset:.93},{opacity:0,transform:to}],{duration:70000,easing:'linear'});
      a.finished.then(function(){ setTimeout(sail,4000); }).catch(function(){});
    })();
    snow();
  }

  var mx=0, vis=true, t0=performance.now();
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(hero);
  addEventListener('pointermove',function(e){ if(e.pointerType==='mouse') mx=e.clientX/innerWidth-.5; },{passive:true});
  (function loop(now){
    requestAnimationFrame(loop);
    if(reduce||!vis) return;
    var s=(now-t0)/1000, y=Math.min(scrollY,900);
    hero.style.setProperty('--sway',(Math.sin(s*.7)*.8+Math.sin(s*1.9+1.3)*.2).toFixed(3)+'deg');
    hero.style.setProperty('--ly',(y*.16).toFixed(1)+'px');
    hero.style.setProperty('--lx',(mx*-7).toFixed(1)+'px');
    hero.style.setProperty('--sy',(y*-.05).toFixed(1)+'px');
  })(t0);

  function snow(){
    var x=sno.getContext('2d'), dpr=Math.min(devicePixelRatio||1,2), F=[], W, H;
    function size(){ W=sno.clientWidth; H=sno.clientHeight; sno.width=W*dpr; sno.height=H*dpr; x.setTransform(dpr,0,0,dpr,0,0); }
    size(); addEventListener('resize',size);
    var n=Math.round(Math.min(46,W/30));
    for(var i=0;i<n;i++) F.push({x:Math.random()*W,y:Math.random()*H,s:1.4+Math.random()*2.2,v:8+Math.random()*16,p:Math.random()*6});
    var last=performance.now();
    (function tick(now){
      requestAnimationFrame(tick); var dt=Math.min((now-last)/1000,.05); last=now;
      if(!vis) return; x.clearRect(0,0,W,H);
      F.forEach(function(f){ f.y+=f.v*dt; f.x+=Math.sin(now/1600+f.p)*6*dt; if(f.y>H*.9){f.y=-4;f.x=Math.random()*W;}
        x.globalAlpha=Math.max(0,Math.min(1,(H*.9-f.y)/80))*.85;
        x.fillStyle='rgba(255,161,105,.55)'; x.fillRect(f.x+1,f.y+1,f.s,f.s);
        x.fillStyle='#FBF7F3'; x.fillRect(f.x,f.y,f.s,f.s); });
    })(last);
  }

  if(seen||reduce){ hero.classList.add('nt-ferdig'); after(); return; }
  // the press waits for its land (paper meanwhile); on a very slow line it gives up after 2.5 s and shows the print
  var started=false;
  function go(){ if(started) return; started=true; press(); }
  (landImg.decode?landImg.decode():Promise.reject()).then(go,function(){ if(landImg.complete&&landImg.naturalWidth) go(); else landImg.addEventListener('load',go,{once:true}); });
  setTimeout(function(){ if(!started){ started=true; finish(); } },2500);
})();
