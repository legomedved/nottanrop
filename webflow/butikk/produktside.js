/* Nøttanrop produktside: brødsmuler øverst og «Passer godt med» nederst.
   Kortene hentes fra /produkter (samme markup, samme CSS, samme verdensfarger), så et nytt
   bilde eller en ny tekst i CMS dukker opp her også. Hvilke glass som passer sammen står i PAR. */
(function () {
  'use strict';
  var m = location.pathname.match(/^\/(produkt|product)\/([^\/?#]+)/);
  if (!m) return;
  var SLUG = m[2];

  // Hva som passer til hva: kurven (handlekurv.js) eier lista, NanKurv.PAR / NanKurvLogikk.PAR.
  // Denne kopien brukes bare hvis kurv-skriptet ikke er lastet.
  var EGNE_PAR = {
    'mandelykke':              ['sunntella', 'cashewdrom', 'gledespakke'],
    'sunntella':               ['mandelykke', 'cashewdrom-med-jordbaer', 'gledespakke'],
    'cashewdrom':              ['cashewdrom-med-jordbaer', 'cashewdrom-med-matcha', 'gledespakke-cashew'],
    'cashewdrom-med-jordbaer': ['cashewdrom-med-matcha', 'cashewdrom', 'gledespakke-cashew'],
    'cashewdrom-med-matcha':   ['cashewdrom-med-jordbaer', 'pistasjel', 'gledespakke-cashew'],
    'pistasjel':               ['cashewdrom-med-matcha', 'mandelykke', 'sunntella'],
    'gledespakke':             ['gledespakke-cashew', 'pistasjel', 'cashewdrom-med-jordbaer'],
    'gledespakke-cashew':      ['gledespakke', 'pistasjel', 'mandelykke']
  };
  function par() { return (window.NanKurv && window.NanKurv.PAR) || (window.NanKurvLogikk && window.NanKurvLogikk.PAR) || EGNE_PAR; }
  // data-verden på kortet → Webflow-klassen som bærer fargene.
  var VERDEN = {
    'mandelykke': 'mandelykke', 'sunntella': 'sunntella', 'cashewdrom': 'cashewdrom',
    'cashewdrom-med-jordbaer': 'jordbaer', 'cashewdrom-med-matcha': 'matcha', 'pistasjel': 'pistasj'
  };
  var PAKKE = /^gledespakke/.test(SLUG);

  var CSS =
    '.nan-smuler{display:flex;flex-wrap:wrap;align-items:center;gap:.15rem .5rem;margin:0 0 1.1rem;padding:0;list-style:none;' +
      'font-family:Dmmono,"DM Mono",monospace;font-size:.78rem;letter-spacing:.04em;text-transform:uppercase}' +
    '.nan-smuler li{display:flex;align-items:center;gap:.5rem;opacity:.85}' +
    '.nan-smuler li+li::before{content:"";width:.42rem;height:.42rem;border-right:1.5px solid currentColor;border-top:1.5px solid currentColor;' +
      'transform:rotate(45deg);opacity:.6;margin-right:.15rem}' +
    '.nan-smuler a{color:inherit;-webkit-text-fill-color:currentColor;text-decoration:none;border-bottom:1.5px solid transparent;transition:border-color .2s}' +
    '.nan-smuler a:hover,.nan-smuler a:focus-visible{border-bottom-color:currentColor}' +
    '.nan-smuler [aria-current]{opacity:1;font-weight:500}' +
    '@media (max-width:479px){.nan-smuler li:first-child{display:none}.nan-smuler li:nth-child(2)::before{display:none}}' +
    '.nan-relatert{padding:5rem 0 6rem;position:relative}' +
    '.nan-relatert_topp{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem 2rem;flex-wrap:wrap;margin-bottom:2.5rem}' +
    '.nan-relatert_eyebrow{font-family:Dmmono,"DM Mono",monospace;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;margin:0 0 .6rem;opacity:.8}' +
    '.nan-relatert .section-produkt_heading{margin:0}' +
    '.nan-relatert_alle{font-family:Dmmono,"DM Mono",monospace;font-size:.9rem;color:inherit;text-decoration:none;border-bottom:1.5px solid currentColor;padding-bottom:2px;white-space:nowrap}' +
    '.nan-relatert_alle:hover{opacity:.75}' +
    '.nan-relatert_rad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2rem;list-style:none;margin:0;padding:0}' +
    '.nan-relatert_rad>li{display:flex}.nan-relatert_rad .produkt-kort{width:100%}' +
    '@media (max-width:991px){.nan-relatert_rad{gap:1.25rem}}' +
    '@media (max-width:767px){.nan-relatert{padding:3.5rem 0 4rem}' +
      '.nan-relatert>.section-produkt_container{padding-left:1.25rem;padding-right:1.25rem}' +
      '.nan-relatert_topp{margin-bottom:1.5rem}' +
      '.nan-relatert_rad{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:1rem;margin:0 -1.25rem;padding:.5rem 1.25rem 1.5rem;scrollbar-width:none}' +
      '.nan-relatert_rad::-webkit-scrollbar{display:none}' +
      '.nan-relatert_rad>li{flex:0 0 78%;scroll-snap-align:start}}';

  function css(text, id) {
    if (document.getElementById(id)) return;
    var s = document.createElement('style'); s.id = id; s.textContent = text;
    document.head.appendChild(s);
  }

  /* ---------- Brødsmuler ---------- */
  function smuler() {
    var h1 = document.querySelector('.section-produkt-hero h1, h1');
    if (!h1 || document.querySelector('.nan-smuler')) return;
    var navn = (h1.textContent || '').trim();
    var nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Brødsmuler');
    nav.innerHTML = '<ol class="nan-smuler"><li><a href="/">Forsiden</a></li><li><a href="/produkter">Produkter</a></li>' +
      '<li><span aria-current="page"></span></li></ol>';
    nav.querySelector('[aria-current]').textContent = navn;
    var eyebrow = document.querySelector('.section-produkt-hero_eyebrow');
    var ved = eyebrow || h1;
    ved.parentNode.insertBefore(nav, ved);
    // Samme blekk som linja under (lansering.js farger heltens tekst etter lasting, så vi ser igjen litt senere).
    function blekk() { nav.style.color = getComputedStyle(ved).color; }
    blekk(); setTimeout(blekk, 900); setTimeout(blekk, 2500);

    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Forsiden', item: location.origin + '/' },
        { '@type': 'ListItem', position: 2, name: 'Produkter', item: location.origin + '/produkter' },
        { '@type': 'ListItem', position: 3, name: navn, item: location.origin + location.pathname }
      ]
    });
    document.head.appendChild(ld);
  }

  /* ---------- Passer godt med ---------- */
  // Tar med reglene fra /produkter som gjelder kortene, og ingenting annet.
  function kortCss(doc) {
    var ut = [];
    var RE = /produkt-kort|produkt-merke/;
    function plukk(regler, inni) {
      for (var i = 0; i < regler.length; i++) {
        var r = regler[i];
        if (r.cssRules && r.media) { // @media
          var under = []; plukk(r.cssRules, under);
          if (under.length) ut.push('@media ' + r.media.mediaText + '{' + under.join('') + '}');
        } else if (r.selectorText && RE.test(r.selectorText)) {
          (inni || ut).push(r.cssText);
        } else if (r.type === 7 && /nan|kort/i.test(r.name || '')) { // @keyframes
          (inni || ut).push(r.cssText);
        }
      }
    }
    var stiler = doc.querySelectorAll('style');
    for (var i = 0; i < stiler.length; i++) {
      if (!RE.test(stiler[i].textContent)) continue;
      try {
        var ark = new CSSStyleSheet();
        ark.replaceSync(stiler[i].textContent.replace(/@import[^;]+;/g, ''));
        plukk(ark.cssRules);
      } catch (e) {}
    }
    return ut.join('\n');
  }

  // Gavepakkene har ingen egen verden; på /produkter står de i «mango» (siden). Samme farger her,
  // ellers arver de produktsidens verden.
  var MANGO = { topp: '#ffeed3', midt: '#ffc86d', bunn: '#ffb02e', tekst: '#4c350e' };
  function nøytral(a) {
    for (var k in MANGO) a.style.setProperty('--_verdener---verden-' + k, MANGO[k]);
  }

  function bygg(doc) {
    var valg = par()[SLUG];
    if (!valg) return;
    var kort = [];
    valg.forEach(function (s) {
      var a = doc.querySelector('.produkt-kort[data-verden="' + s + '"]');
      if (!a) return;
      a = document.importNode(a, true);
      a.setAttribute('href', '/produkt/' + s);
      if (VERDEN[s]) a.classList.add('verden-' + VERDEN[s]);
      else nøytral(a);
      var cta = a.querySelector('.produkt-kort_cta');
      if (cta && /^gledespakke/.test(s)) cta.textContent = 'Se pakken →';
      kort.push(a);
    });
    if (!kort.length) return;

    css(kortCss(doc), 'nan-kort-css');

    var sek = document.createElement('section');
    sek.className = 'nan-relatert';
    sek.setAttribute('aria-labelledby', 'nan-relatert-tittel');
    sek.innerHTML =
      '<div class="section-produkt_container"><div class="nan-relatert_topp"><div>' +
      '<p class="nan-relatert_eyebrow">' + (PAKKE ? 'Mer fra steinkverna' : 'På samme brødskive') + '</p>' +
      '<h2 id="nan-relatert-tittel" class="section-produkt_heading">' + (PAKKE ? 'Du vil kanskje også like' : 'Passer godt med') + '</h2>' +
      '</div><a class="nan-relatert_alle" href="/produkter#glassene">Se alle glassene →</a></div>' +
      '<ul class="nan-relatert_rad" role="list"></ul></div>';
    var rad = sek.querySelector('ul');
    kort.forEach(function (a) {
      var li = document.createElement('li'); li.appendChild(a); rad.appendChild(li);
    });

    var siste = document.querySelectorAll('.page_wrapper > section[class*="section-produkt"]');
    var etter = siste[siste.length - 1];
    if (etter) etter.parentNode.insertBefore(sek, etter.nextSibling);
    else {
      var fot = document.querySelector('.footer_section, footer');
      if (!fot) return;
      fot.parentNode.insertBefore(sek, fot);
    }
  }

  function hent() {
    fetch('/produkter', { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { bygg(new DOMParser().parseFromString(t, 'text/html')); })
      .catch(function () {});
  }

  function start() {
    css(CSS, 'nan-produktside-css');
    smuler();
    if (!par()[SLUG]) return;
    // Hent kortene først når leseren nærmer seg bunnen av siden.
    var vakt = document.querySelector('.section-produkt-fakta') ||
      document.querySelectorAll('.page_wrapper > section')[2];
    if (!vakt || !('IntersectionObserver' in window)) { hent(); return; }
    var io = new IntersectionObserver(function (e) {
      if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); hent(); }
    }, { rootMargin: '1200px 0px' });
    io.observe(vakt);
    // a jump straight to the bottom (End, a long fling) passes the guard without touching it
    var bunn = document.querySelector('.page_wrapper > section:last-of-type');
    if (bunn && bunn !== vakt) io.observe(bunn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
