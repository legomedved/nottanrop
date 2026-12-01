/*
 * Nøttanrop Om oss: ekornfamilien 1.1.0
 *
 * Puts the squirrel versions of Lego, Barbora and Jakob on top of their cards
 * ("Tre på etiketten") and gives them a little life with GSAP:
 *   all three: they step up as the cards scroll in, then breathe and sway gently
 *   Lego:      the orange nutcracker gives a "knekk" now and then
 *   Barbora:   notes drift up while she hums; the camera flashes once in a while
 *   Jakob:     a happy bounce on the ball
 * Tap or hover a character and it reacts at once.
 *
 * Motion stops when the cards are off screen, and does not run at all
 * for visitors who have asked their device to reduce motion.
 */
(function () {
  'use strict';

  var BASE = 'https://cdn.jsdelivr.net/gh/legomedved/nottanrop@652565bbd3e7b0ca262787a0e81abb42f25b3d74/webflow/om-oss/ekorn/';

  var FIGURER = {
    'oo-is-orange': { id: 'lego', fil: 'nan-ekorn-lego.webp', alt: 'Lego som ekorn, med Mandelykke i hånden og en oransje nøtteknekker', skala: 1, effekt: 'knekk', fx: { x: 13, y: 68 } },
    'oo-is-red': { id: 'barbora', fil: 'nan-ekorn-barbora.webp', alt: 'Barbora som ekorn, med kamera og noter som svever', skala: 0.97, effekt: 'noter', fx: { x: 43, y: 29 }, noter: { x: 12, y: 9 } },
    'oo-is-aqua': { id: 'jakob', fil: 'nan-ekorn-jakob.webp', alt: 'Jakob som ekorn, med én fot på fotballen', skala: 0.74, effekt: 'sprett' }
  };

  var css =
    '.oo-labels{--ekorn-h:clamp(150px,17vw,250px)}' +
    '.oo-labels{padding-top:calc(var(--ekorn-h) * .8)}' +
    '.oo-labels>.oo-label{position:relative}' +
    '.nan-ekorn{position:absolute;right:4%;bottom:calc(100% - var(--ekorn-h) * .1);height:calc(var(--ekorn-h) * var(--s,1));' +
    'aspect-ratio:var(--ar,.6);margin:0;z-index:3;pointer-events:none}' +
    '.nan-ekorn__kropp{position:absolute;inset:0;transform-origin:50% 100%;will-change:transform}' +
    '.nan-ekorn img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:auto;cursor:pointer;' +
    '-webkit-user-drag:none;user-select:none}' +
    '.nan-ekorn__fx{position:absolute;pointer-events:none;width:0;height:0}' +
    '.nan-ekorn__note{position:absolute;left:0;top:0;font:400 22px/1 "DM Sans",sans-serif;color:#5A3A1C;opacity:0}' +
    '.nan-ekorn__blits{position:absolute;left:-30px;top:-30px;width:60px;height:60px;border-radius:50%;' +
    'background:radial-gradient(circle,#fff 0,rgba(255,255,255,.85) 25%,rgba(255,244,214,0) 70%);opacity:0}' +
    '.nan-ekorn__knekk{position:absolute;left:-22px;top:-22px;width:44px;height:44px;opacity:0;overflow:visible}' +
    '@media (max-width:767px){.oo-labels{--ekorn-h:clamp(140px,42vw,190px);row-gap:calc(var(--ekorn-h) * .95)!important}}';

  function start() {
    var wrap = document.querySelector('.oo-labels');
    if (!wrap || wrap.querySelector('.nan-ekorn')) return;

    var st = document.createElement('style');
    st.id = 'nan-ekorn-css';
    st.textContent = css;
    document.head.appendChild(st);

    var figurer = [];
    Array.prototype.forEach.call(wrap.querySelectorAll('.oo-label'), function (kort) {
      var def = null;
      Object.keys(FIGURER).forEach(function (k) { if (kort.classList.contains(k)) def = FIGURER[k]; });
      if (!def) return;

      var fig = document.createElement('figure');
      fig.className = 'nan-ekorn nan-ekorn--' + def.id;
      fig.style.setProperty('--s', def.skala);
      var kropp = document.createElement('div');
      kropp.className = 'nan-ekorn__kropp';
      var img = document.createElement('img');
      img.src = BASE + def.fil;
      img.alt = def.alt;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('load', function () {
        if (img.naturalWidth) fig.style.setProperty('--ar', (img.naturalWidth / img.naturalHeight).toFixed(3));
      });
      kropp.appendChild(img);
      fig.appendChild(kropp);
      kort.appendChild(fig);
      figurer.push({ def: def, fig: fig, kropp: kropp, img: img });
    });

    var g = window.gsap;
    var stille = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!g || stille || !figurer.length) return;

    function punkt(f, p) {
      var d = document.createElement('div');
      d.className = 'nan-ekorn__fx';
      d.style.left = p.x + '%';
      d.style.top = p.y + '%';
      f.kropp.appendChild(d);
      return d;
    }

    var effekter = {
      knekk: function (f) {
        var p = f.fxEl || (f.fxEl = punkt(f, f.def.fx));
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '-22 -22 44 44');
        svg.setAttribute('class', 'nan-ekorn__knekk');
        svg.innerHTML = '<g stroke="#FF7A2A" stroke-width="3" stroke-linecap="round">' +
          '<line x1="0" y1="-9" x2="0" y2="-19"/><line x1="8" y1="-6" x2="16" y2="-13"/><line x1="-8" y1="-6" x2="-16" y2="-13"/></g>';
        p.appendChild(svg);
        g.timeline({ onComplete: function () { svg.remove(); } })
          .to(f.kropp, { rotation: -1.6, duration: 0.08, ease: 'power2.out' })
          .to(f.kropp, { rotation: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' })
          .fromTo(svg, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(3)' }, 0.04)
          .to(svg, { opacity: 0, scale: 1.25, duration: 0.35 }, '+=0.15');
      },
      noter: function (f) {
        var p = f.noteEl || (f.noteEl = punkt(f, f.def.noter));
        var tegn = ['♪', '♫', '♩'];
        for (var i = 0; i < 2; i++) {
          (function (i) {
            var n = document.createElement('span');
            n.className = 'nan-ekorn__note';
            n.textContent = tegn[(Math.random() * 3) | 0];
            p.appendChild(n);
            g.timeline({ delay: i * 0.45, onComplete: function () { n.remove(); } })
              .set(n, { x: 0, y: 0, rotation: -10 + Math.random() * 20 })
              .to(n, { opacity: 1, duration: 0.3 })
              .to(n, { y: -46 - Math.random() * 20, x: -14 + Math.random() * 18, rotation: '+=' + (Math.random() * 24 - 12), duration: 2.2, ease: 'sine.out' }, 0)
              .to(n, { opacity: 0, duration: 0.6 }, 1.6);
          })(i);
        }
      },
      blits: function (f) {
        var p = f.fxEl || (f.fxEl = punkt(f, f.def.fx));
        var b = document.createElement('div');
        b.className = 'nan-ekorn__blits';
        p.appendChild(b);
        g.timeline({ onComplete: function () { b.remove(); } })
          .fromTo(b, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.2, duration: 0.07 })
          .to(b, { opacity: 0, scale: 1.8, duration: 0.45, ease: 'power1.out' });
      },
      sprett: function (f) {
        g.timeline()
          .to(f.kropp, { scaleY: 0.965, scaleX: 1.02, duration: 0.12, ease: 'power2.out' })
          .to(f.kropp, { scaleY: 1.03, scaleX: 0.985, y: -6, duration: 0.18, ease: 'power2.out' })
          .to(f.kropp, { scaleY: 1, scaleX: 1, y: 0, duration: 0.5, ease: 'bounce.out' });
      }
    };

    var timelines = [];
    var hendelser = [];

    figurer.forEach(function (f, i) {
      g.set(f.kropp, { opacity: 0, y: 30 });

      var idle = g.timeline({ repeat: -1, yoyo: true, paused: true })
        .to(f.kropp, { scaleY: 1.012, scaleX: 0.996, rotation: i % 2 ? -0.8 : 0.8, duration: 2.1 + i * 0.35, ease: 'sine.inOut' });
      timelines.push(idle);

      function reager() {
        effekter[f.def.effekt](f);
        if (f.def.id === 'barbora') g.delayedCall(0.5, function () { effekter.blits(f); });
      }
      f.img.addEventListener('pointerenter', reager);
      f.img.addEventListener('click', reager);

      var pause = { knekk: 6.5, noter: 4.2, sprett: 5.4 }[f.def.effekt];
      hendelser.push({ f: f, pause: pause, neste: 2 + i * 1.3 });
    });

    var synlig = false;
    var klokke = 0;
    var fyrt = false;

    function tikk(tid, dt) {
      if (!synlig) return;
      klokke += dt / 1000;
      hendelser.forEach(function (h) {
        if (!h.f.synlig) return;
        if (klokke >= h.neste) {
          effekter[h.f.def.effekt](h.f);
          if (h.f.def.id === 'barbora' && Math.random() < 0.35) g.delayedCall(1.2, function () { effekter.blits(h.f); });
          h.neste = klokke + h.pause + Math.random() * 2.5;
        }
      });
    }
    g.ticker.add(tikk);

    // Each character appears and moves when its own card is on screen. On phones
    // the cards stack into one tall column, so watching the whole column did not work.
    function vis(f, i) {
      if (f.inne) return;
      f.inne = true;
      g.to(f.kropp, { opacity: 1, y: 0, duration: 0.8, delay: 0.1 + (window.innerWidth > 767 ? i * 0.18 : 0), ease: 'back.out(1.6)' });
    }

    if (!('IntersectionObserver' in window)) {
      figurer.forEach(function (f, i) { f.synlig = true; vis(f, i); timelines[i].play(); });
      synlig = true;
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = figurer.findIndex(function (f) { return f.fig.parentElement === e.target; });
        if (i < 0) return;
        var f = figurer[i];
        f.synlig = e.isIntersecting;
        if (f.synlig) { vis(f, i); timelines[i].play(); } else timelines[i].pause();
      });
      synlig = figurer.some(function (f) { return f.synlig; });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    figurer.forEach(function (f) { io.observe(f.fig.parentElement); });

    // Safety net: anything still hidden 4 s after its card was first seen is shown.
    setInterval(function () {
      figurer.forEach(function (f, i) {
        var r = f.fig.parentElement.getBoundingClientRect();
        if (!f.inne && r.top < window.innerHeight && r.bottom > 0) vis(f, i);
      });
    }, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
