/* Om oss cover, round 2 (Dec 2026): the fjord strip redrawn in the homepage hero's ink (crisp lines, lit windows,
   the ferry with its wake), and the melanger disc as a real two-ink riso print instead of a live SVG filter.
   Swaps the two images Webflow already has; everything else on the page is untouched. Art: tools/om-oss-cover.py */
(function(){
  var d=document, me=d.currentScript||[].slice.call(d.scripts).filter(function(s){return /om-oss-cover\/oc\.js/.test(s.src)})[0];
  var IMG=(me&&me.src?me.src.replace(/[^/]*$/,''):'')+'img/';
  var css=d.createElement('style');
  css.textContent=
    /* the strip keeps its own proportions, plus a band of water for the drip to bite into */
    '.oo-shore.oc-ny{height:calc(min(100vw,2400px) * 489 / 2400 + clamp(48px,6vw,110px))!important}'+
    '.oo-shore.oc-ny img{object-fit:cover!important;object-position:50% 0!important}'+
    /* behind the cut-out sky: the bottom of the page's dusk (--s3), so the strip sits in the same sky as the headline */
    '.oo-shore.oc-ny{background:linear-gradient(180deg,var(--s3,#FFA169) 0,var(--s3,#FFA169) calc(100% - clamp(48px,6vw,110px) - 2px),#6F9A93 calc(100% - clamp(48px,6vw,110px) - 2px))}'+
    /* phones: a taller crop, centred on the ferry */
    '@media (max-width:767px){.oo-shore.oc-ny{height:calc(190px + clamp(48px,6vw,110px))!important}.oo-shore.oc-ny img{object-position:36% 0!important}}'+
    '.oo-shore.oc-ny:after{display:none!important}'+
    '.oo-moon__disc img.oc-ny{filter:none!important;transform:scale(1.02)!important}'+
    '.oo-moon__disc:has(img.oc-ny):after{opacity:0!important}';
  d.head.appendChild(css);
  function pic(img,base,sizes){ var p=img.closest('picture'); if(p){ [].forEach.call(p.querySelectorAll('source'),function(s){s.remove()}); }
    img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src=base.webp; img.setAttribute('srcset',base.set); if(sizes) img.sizes=sizes;
    var s=d.createElement('source'); s.type='image/avif'; s.srcset=base.avif; if(sizes) s.sizes=sizes;
    if(!p){ p=d.createElement('picture'); img.parentNode.insertBefore(p,img); p.appendChild(img); } p.insertBefore(s,img); img.classList.add('oc-ny'); }
  var shore=d.querySelector('.oo-shore img');
  if(shore){ pic(shore,{webp:IMG+'oo-fjord-2400.webp',set:IMG+'oo-fjord-1200.webp 1200w, '+IMG+'oo-fjord-2400.webp 2400w',avif:IMG+'oo-fjord-1200.avif 1200w, '+IMG+'oo-fjord-2400.avif 2400w'},'100vw');
    shore.alt='Oslofjorden i skumringen: Nesoddferja med kjølvann, holmer med røde hus og lys i vinduene.';
    d.querySelector('.oo-shore').classList.add('oc-ny'); }
  var disc=d.querySelector('.oo-moon__disc img');
  if(disc) pic(disc,{webp:IMG+'oo-melanger-760.webp',set:IMG+'oo-melanger-760.webp 760w',avif:IMG+'oo-melanger-760.avif 760w'},'(max-width: 900px) 62vw, 430px');
})();
