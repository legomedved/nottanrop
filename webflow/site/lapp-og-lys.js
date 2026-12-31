/* Nøttanrop: the returning price tag and the jar's light. 1.0.0
   (Lego, 31 Dec 2026: «Build tag and lights». Design: docs/superpowers/specs/2026-12-31-lapp-og-lys-design.md)

   Tag   /produkt/<slug>: when the hero's buy button has scrolled out above, a paper tag waits at the bottom with the jar,
         the chosen size and its price. It has no shop logic: it presses the hero's own button (handlekurv.js), so size,
         number, stock and preorders are always the hero's. It leaves when the hero returns, and before «Passer godt med».
   Light the clock's grainy glow (src/notteklokka-glod.js), standing still, in two places only:
         behind the label on the six jar pages, and on the front page behind the jar whose hour it is.
         One light per screen, only on bare paper, the jar's own accent, from the lower left.

   Staging only. Before the live domains may show it: window.NAN_LAPP_LYS = true ahead of this script.
   window.NAN_LAPP_LYS = false turns it off everywhere. */
(function () {
  'use strict';
  var w = window, d = document;
  if (w.NAN_LAPP_LYS === false) return;
  if (w.NAN_LAPP_LYS !== true && !/\.webflow\.io$/.test(location.hostname)) return;
  if (w.NanLappLys) return;

  // accent and place on the 24-hour dial: the same numbers as src/timer.js. k: the tag button, [paint, ink], 4.5:1 or better
  var GLASS = {
    'sunntella':               { aksent: '#E23C2E', time: 8.5,  k: ['#b43024', '#fffcfb'] },
    'cashewdrom-med-matcha':   { aksent: '#7FA233', time: 5.5,  k: ['#334114', '#fbfcf9'] },
    'cashewdrom-med-jordbaer': { aksent: '#E2506E', time: 12.5, k: ['#5a202c', '#fefafb'] },
    'pistasjel':               { aksent: '#B8BE6E', time: 16.5, k: ['#373921', '#fdfdfb'] },
    'mandelykke':              { aksent: '#FF7A2A', time: 19.5, k: ['#ff7a2a', '#1b1108'] },
    'cashewdrom':              { aksent: '#98B8AF', time: 1.5,  k: ['#bee6db', '#1b1108'] }
  };
  var m = location.pathname.match(/^\/produkt\/([^\/?#]+)/), SLUG = m && m[1];

  function el(tag, cls, tekst) { var e = d.createElement(tag); if (cls) e.className = cls; if (tekst) e.textContent = tekst; return e; }
  function css() {
    var s = el('style'); s.id = 'nan-lapp-lys-css';
    s.textContent =
      '.nan-lys{position:absolute;display:block;max-width:none;pointer-events:none;z-index:-1}' +
      '.nan-lapp{position:fixed;z-index:900;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;width:min(27rem,calc(100vw - 32px));' +
        'display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.5rem .55rem .5rem 1rem;background:#fbf7f3;color:#1b1108;' +
        'border:2px solid #1b1108;border-radius:12px;box-shadow:4px 4px 0 var(--lapp,#ff7a2a);transform:translate(-50%,0) rotate(-.4deg);' +
        'transition:transform .32s cubic-bezier(.2,.8,.3,1),opacity .2s ease,visibility 0s}' +
      '.nan-lapp:not(.is-inne){visibility:hidden;opacity:0;transform:translate(-50%,130%);transition:transform .22s ease-in,opacity .2s ease,visibility 0s .22s}' +
      '.nan-lapp_tekst{min-width:0;display:flex;flex-direction:column;gap:.3rem}' +
      '.nan-lapp_navn{font:700 17px/1.1 Recoleta,Fraunces,Georgia,serif}' +
      '.nan-lapp_pris{font:400 14px/1.2 Dmmono,"DM Mono",ui-monospace,monospace}' +
      '.nan-lapp_knapp{all:unset;box-sizing:border-box;flex:none;cursor:pointer;min-height:48px;display:inline-flex;align-items:center;justify-content:center;' +
        'padding:.5rem 1.05rem;border-radius:999px;background:var(--lapp-k);color:var(--lapp-b);font:500 14px/1.15 Dmmono,"DM Mono",ui-monospace,monospace;text-align:center}' +
      '.nan-lapp_knapp:focus-visible{outline:3px solid #1b1108;outline-offset:3px}' +
      '.nan-lapp_knapp[aria-disabled="true"]{cursor:default;opacity:.8}' +
      '@media (min-width:992px){.nan-lapp{left:auto;right:58px;width:24rem;transform:rotate(-.4deg)}.nan-lapp:not(.is-inne){transform:translate(0,130%)}}' + // clear of the reading column, under the cart button
      'html.nan-har-lapp{scroll-padding-bottom:96px}' + // a focused link never ends up under the tag (WCAG 2.4.11)
      '@media (prefers-reduced-motion:reduce){.nan-lapp,.nan-lapp:not(.is-inne){transition:none}}' +
      '@media print{.nan-lapp,.nan-lys{display:none}}';
    d.head.appendChild(s);
  }
  // run f when finn() has something; the shop and the cards arrive after load
  function vent(finn, f) {
    var x = finn(); if (x) return f(x);
    var mo = new MutationObserver(function () { var y = finn(); if (y) { mo.disconnect(); clearTimeout(t); f(y); } });
    mo.observe(d.body, { childList: true, subtree: true });
    var t = setTimeout(function () { mo.disconnect(); }, 20000);
  }

  /* ---------- the tag ---------- */
  function lapp(boks) {
    var kjop = boks.querySelector('.nan-kjop_add'), g = GLASS[SLUG], h1 = d.querySelector('.section-produkt-hero h1') || d.querySelector('h1');
    if (!kjop || !g || !h1 || !boks.querySelector('.nan-kjop_size input')) return; // sold out: nothing to offer
    var tag = el('div', 'nan-lapp'), tekst = el('div', 'nan-lapp_tekst'), pris = el('span', 'nan-lapp_pris'), knapp = el('button', 'nan-lapp_knapp');
    var navn = h1.textContent.replace(/\s+/g, ' ').trim();
    tag.setAttribute('role', 'region'); tag.setAttribute('aria-label', 'Kjøp ' + navn);
    tag.style.setProperty('--lapp', g.aksent); tag.style.setProperty('--lapp-k', g.k[0]); tag.style.setProperty('--lapp-b', g.k[1]);
    knapp.type = 'button';
    tekst.appendChild(el('span', 'nan-lapp_navn', navn)); tekst.appendChild(pris);
    tag.appendChild(tekst); tag.appendChild(knapp); d.body.appendChild(tag);

    var venter = false, kvitt = 0;
    function les() {
      var valgt = boks.querySelector('.nan-kjop_size input:checked'), s = valgt && valgt.parentNode.querySelector('span'), liten = s && s.querySelector('small');
      var ant = boks.querySelector('.nan-antall output'), n = ant ? parseInt(ant.textContent, 10) || 1 : 1;
      if (s && s.firstChild && liten) pris.textContent = (n > 1 ? n + ' × ' : '') + s.firstChild.textContent.trim() + ' · ' + liten.textContent.trim();
      if (!venter && !kvitt) knapp.textContent = kjop.textContent;
    }
    function svar(t) { venter = false; knapp.removeAttribute('aria-disabled'); knapp.textContent = t; clearTimeout(kvitt); kvitt = setTimeout(function () { kvitt = 0; les(); }, 2600); }
    knapp.addEventListener('click', function () {
      if (venter || kjop.disabled) return;
      clearTimeout(kvitt); kvitt = 0; venter = true; knapp.setAttribute('aria-disabled', 'true'); knapp.textContent = 'Et øyeblikk';
      kjop.click(); // the hero's status line (aria-live) tells screen readers how it went
    });
    d.addEventListener('nankurv:add', function () { if (venter) svar('I kurven!'); });
    // the hero's button is enabled again when the shop has answered; if no nankurv:add came first, it failed
    new MutationObserver(function () { if (venter && !kjop.disabled) svar('Prøv igjen'); les(); }).observe(kjop, { attributes: true, attributeFilter: ['disabled'], childList: true, characterData: true, subtree: true });
    boks.addEventListener('change', les);
    boks.addEventListener('click', function () { setTimeout(les, 0); });
    les();

    var planlagt = 0;
    function plass() {
      planlagt = 0;
      var slutt = d.querySelector('.nan-relatert') || d.querySelector('.nan-venter') || d.querySelector('.footer_section');
      var inne = kjop.getBoundingClientRect().bottom < 0 && !(slutt && slutt.getBoundingClientRect().top < w.innerHeight);
      if (inne === tag.classList.contains('is-inne')) return;
      if (!inne && tag.contains(d.activeElement)) kjop.focus({ preventScroll: true });
      tag.classList.toggle('is-inne', inne); d.documentElement.classList.toggle('nan-har-lapp', inne);
    }
    function be() { if (!planlagt) planlagt = requestAnimationFrame(plass); }
    w.addEventListener('scroll', be, { passive: true }); w.addEventListener('resize', be);
    if (w.ResizeObserver) new ResizeObserver(be).observe(d.body); // «Passer godt med» arrives late and moves the page without a scroll
    plass();
  }

  /* ---------- the light ---------- */
  var STRAALE = [[0, 1], [16, 0.88], [38, 0.35], [62, 0], [298, 0], [322, 0.35], [344, 0.88], [360, 1]]; // the clock's beam
  var flis = null;
  function korn() {
    if (flis) return flis;
    flis = el('canvas'); flis.width = flis.height = 256;
    var x = flis.getContext('2d'), b = x.createImageData(256, 256), s = 7;
    for (var i = 3; i < b.data.length; i += 4) { s = (s * 16807) % 2147483647; b.data[i] = 255 * Math.min(1, 0.5 + 0.75 * (s / 2147483647)); }
    x.putImageData(b, 0, 0); return flis;
  }
  // a still light behind `mal`, inside `rom` (its own stacking room, so the light lies under everything in it, over the paper)
  function lys(mal, rom, aksent) {
    var c = el('canvas', 'nan-lys'), x = c.getContext('2d'), sist = '';
    if (!x || !x.createConicGradient) return { bort: function () {} }; // Safari before 16.1: no light, nothing broken
    c.setAttribute('aria-hidden', 'true'); rom.style.isolation = 'isolate'; rom.appendChild(c);
    function tegn() {
      var W0 = mal.offsetWidth, H0 = mal.offsetHeight; if (!W0 || !H0) return;
      var ut = Math.round(Math.max(44, Math.min(110, w.innerWidth * 0.076))), W = W0 + 2 * ut, H = H0 + 2 * ut;
      c.style.left = mal.offsetLeft - ut + 'px'; c.style.top = mal.offsetTop - ut + 'px';
      if (W + 'x' + H === sist) return; sist = W + 'x' + H;
      c.width = W; c.height = H; c.style.width = W + 'px'; c.style.height = H + 'px';
      var inn = ut * 0.62, bort = 2 * W, r = 16 + ut * 0.3, a = inn - bort, b = inn, q = W - 2 * inn, h = H - 2 * inn;
      x.save(); x.shadowColor = '#000'; x.shadowBlur = ut * 0.5; x.shadowOffsetX = bort; // Safari has no ctx.filter
      x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + q, b, a + q, b + h, r); x.arcTo(a + q, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + q, b, r); x.fill(); x.restore();
      x.globalCompositeOperation = 'destination-in'; x.fillStyle = x.createPattern(korn(), 'repeat'); x.fillRect(0, 0, W, H);
      // aim at the lower left corner region whatever the box's shape
      var g = x.createConicGradient(Math.atan2(H * 0.34, -W / 2), W / 2, H / 2);
      STRAALE.forEach(function (p) { g.addColorStop(p[0] / 360, 'rgba(0,0,0,' + p[1] + ')'); });
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = aksent; x.fillRect(0, 0, W, H);
    }
    tegn();
    var ro = w.ResizeObserver ? new ResizeObserver(tegn) : null; if (ro) { ro.observe(mal); ro.observe(rom); }
    return { bort: function () { if (ro) ro.disconnect(); c.remove(); } };
  }

  // whose hour is it at the fjord: the nearest place on the dial, as the clock reads it (src/dagklokka.js, lysVed)
  function glassNaa(naa) {
    var del = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(naa), t = 0;
    del.forEach(function (p) { if (p.type === 'hour') t += +p.value; if (p.type === 'minute') t += p.value / 60; });
    var best = '', bd = 99;
    Object.keys(GLASS).forEach(function (s) {
      var a = Math.abs(t - GLASS[s].time) % 24, dd = Math.min(a, 24 - a), bak = (t - GLASS[s].time + 24) % 24 <= 12;
      if (dd < bd - 1e-9 || (Math.abs(dd - bd) < 1e-9 && bak)) { best = s; bd = dd; }
    });
    return best;
  }
  function hylle(rad) {
    var tent = null, hvem = '';
    function sjekk() {
      var s = glassNaa(w.NAN_LYS_TID ? new Date(w.NAN_LYS_TID) : new Date());
      if (s === hvem) return; hvem = s;
      if (tent) { tent.bort(); tent = null; }
      var kort = rad.querySelector('a.kort[href$="/produkt/' + s + '"]');
      if (kort) tent = lys(kort, rad, GLASS[s].aksent); // the other jars' hours: the shelf rests
    }
    sjekk(); setInterval(sjekk, 60000);
  }

  function start() {
    css();
    if (SLUG && GLASS[SLUG]) {
      vent(function () { var a = d.querySelector('.section-produkt-hero_actions .nan-kjop_add'); return a && a.closest('.nan-kjop'); }, lapp);
      vent(function () { return d.querySelector('.section-produkt-etikett_image'); }, function (e) { lys(e, e.parentNode, GLASS[SLUG].aksent); });
    } else if (location.pathname === '/') {
      vent(function () { var k = d.querySelector('.product_feed-section .pv3-kort a.kort'); return k && k.parentNode; }, hylle);
    }
  }
  w.NanLappLys = { versjon: '1.0.0', glassNaa: glassNaa };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
