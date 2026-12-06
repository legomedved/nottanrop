/* Produkt-hero: what's on the label is thrown across the room and lands around the jar.
   For the Webflow product template (/produkt/<slug>), section .section-produkt-hero.
   Needs GSAP + MotionPathPlugin (loaded site-wide in Webflow). No blur: motion is shown the way the
   art direction asks for it, with ink speed lines and a double-printed colour plate that snaps into register
   when the piece lands. prefers-reduced-motion: pieces are simply placed, nothing moves.

   Config: PRODUCTS below. Each piece is an illustration id from carousel/art/notter/nan-ill-<id>-512.webp.
   rest = where it lands, relative to the jar: x/y in jar-widths/heights from the jar's centre. */
(function () {
  "use strict";
  var scriptSrc = document.currentScript && document.currentScript.src;
  var BASE = (window.NAN_PH_BASE || (scriptSrc ? scriptSrc.replace(/webflow\/produkt-hero\/[^/]*$/, "") : "")) + "carousel/art/notter/";

  // tint = the colour plate that arrives slightly out of register (product accent)
  var PRODUCTS = [
    { match: /kastanj/, tint: "#9a4a2c", beat: true, pieces: [
      { id: "kastanje", from: "left", rest: { x: -0.78, y: 0.22, s: 0.5, r: -18 } },
      { id: "kastanje", from: "right", rest: { x: 0.74, y: -0.30, s: 0.42, r: 24 } },
      { id: "kastanje", from: "left", rest: { x: 0.66, y: 0.38, s: 0.34, r: 8 } },
    ] },
    { match: /hjernetrim|valn/, tint: "#2f4b6e", pieces: [
      { id: "valnott", from: "right", rest: { x: 0.76, y: -0.32, s: 0.56, r: 12 } },
      { id: "valnott", from: "left", rest: { x: -0.74, y: 0.30, s: 0.44, r: -20 } },
      { id: "valnott", from: "right", rest: { x: 0.62, y: 0.42, s: 0.3, r: 30 } },
    ] },
    { match: /matcha/, tint: "#7fa233", pieces: [
      { id: "matcha", from: "right", rest: { x: 0.74, y: -0.3, s: 0.5, r: 10 } },
      { id: "cashew", from: "left", rest: { x: -0.74, y: 0.28, s: 0.42, r: -16 } },
      { id: "kokos", from: "left", rest: { x: 0.68, y: 0.4, s: 0.36, r: 6 } },
    ] },
    { match: /jordbaer/, tint: "#e2506e", pieces: [
      { id: "jordbaer", from: "right", rest: { x: 0.74, y: -0.3, s: 0.48, r: 14 } },
      { id: "jordbaer", from: "left", rest: { x: -0.76, y: 0.24, s: 0.4, r: -12 } },
      { id: "cashew", from: "left", rest: { x: 0.66, y: 0.4, s: 0.32, r: 20 } },
    ] },
    { match: /pistas/, tint: "#b8be6e", pieces: [
      { id: "pistasj", from: "right", rest: { x: 0.74, y: -0.3, s: 0.5, r: 16 } },
      { id: "pistasj", from: "left", rest: { x: -0.76, y: 0.26, s: 0.42, r: -10 } },
      { id: "olivenolje", from: "left", rest: { x: 0.66, y: 0.42, s: 0.34, r: 4 } },
    ] },
    { match: /sunntella/, tint: "#e23c2e", pieces: [
      { id: "hasselnott", from: "right", rest: { x: 0.74, y: -0.3, s: 0.5, r: 12 } },
      { id: "kakao", from: "left", rest: { x: -0.76, y: 0.24, s: 0.46, r: -22 } },
      { id: "hasselnott", from: "left", rest: { x: 0.66, y: 0.42, s: 0.32, r: 26 } },
    ] },
    { match: /mandelykke/, tint: "#ff7a2a", pieces: [
      { id: "mandel", from: "right", rest: { x: 0.74, y: -0.3, s: 0.46, r: 28 } },
      { id: "mandel", from: "left", rest: { x: -0.76, y: 0.26, s: 0.42, r: -24 } },
      { id: "mandel", from: "left", rest: { x: 0.66, y: 0.42, s: 0.32, r: 8 } },
    ] },
    { match: /cashew/, tint: "#98b8af", pieces: [
      { id: "cashew", from: "right", rest: { x: 0.74, y: -0.3, s: 0.48, r: 10 } },
      { id: "kokos", from: "left", rest: { x: -0.76, y: 0.26, s: 0.46, r: -14 } },
      { id: "cashew", from: "left", rest: { x: 0.66, y: 0.42, s: 0.32, r: 30 } },
    ] },
    { match: /mango|mangaro/, tint: "#ffb02e", beat: false, pieces: [
      { id: "mango", from: "right", rest: { x: 0.74, y: -0.3, s: 0.52, r: 12 } },
      { id: "cayenne", from: "left", rest: { x: -0.74, y: -0.36, s: 0.4, r: -24 } },
      { id: "ananas", from: "left", rest: { x: -0.76, y: 0.26, s: 0.44, r: -10 } },
      { id: "hvite-mandler", from: "right", rest: { x: 0.68, y: 0.42, s: 0.34, r: 6 } },
    ] },
    { match: /solb/, tint: "#7a2e68", pieces: [
      { id: "solbaer", from: "right", rest: { x: 0.74, y: -0.3, s: 0.5, r: 10 } },
      { id: "hvite-mandler", from: "left", rest: { x: -0.76, y: 0.24, s: 0.42, r: -14 } },
      { id: "solbaer", from: "left", rest: { x: 0.66, y: 0.42, s: 0.32, r: 22 } },
      { id: "kakaosmor", from: "right", rest: { x: -0.66, y: -0.36, s: 0.32, r: -8 } },
    ] },
  ];

  var CSS =
    ".nan-ph{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}" +
    ".section-produkt-hero{position:relative}" +
    ".section-produkt-hero_container{position:relative;z-index:2}" +
    ".section-produkt-hero_media{position:relative}" +
    ".nan-ph__p{position:absolute;left:0;top:0;width:var(--s);height:var(--s);will-change:transform}" +
    ".nan-ph__p img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}" +
    /* the colour plate: same drawing, flattened to the product ink, multiplied under the key */
    ".nan-ph__plate{filter:var(--plate);mix-blend-mode:multiply;opacity:.55}" +
    ".nan-ph__lines{position:absolute;inset:0;width:100%;height:100%;overflow:visible}" +
    ".nan-ph__lines path{fill:none;stroke:#1b1108;stroke-width:2.4;stroke-linecap:round}" +
    ".nan-ph__beat{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;overflow:visible}" +
    ".nan-ph__beat path{fill:none;stroke-linecap:round;stroke-width:5}";

  function plateFilter(hex) {
    // turn the drawing into a flat silhouette of the accent: brightness(0) then a sepia/hue push is crude;
    // drop-shadow trick keeps it to one ink without extra assets
    return "brightness(0) saturate(100%) drop-shadow(0 0 0 " + hex + ") drop-shadow(0 0 0 " + hex + ")";
  }

  function mk(tag, cls, parent) { var n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }

  function init(hero, cfg) {
    if (hero.__nanPh) return; hero.__nanPh = true;
    var media = hero.querySelector(".section-produkt-hero_media") || hero;
    if (!document.getElementById("nan-ph-css")) { var st = mk("style"); st.id = "nan-ph-css"; st.textContent = CSS; document.head.appendChild(st); }
    var stage = mk("div", "nan-ph", null); stage.setAttribute("aria-hidden", "true");
    hero.insertBefore(stage, hero.firstChild);
    var svgNS = "http://www.w3.org/2000/svg";
    var lines = document.createElementNS(svgNS, "svg"); lines.setAttribute("class", "nan-ph__lines"); stage.appendChild(lines);

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gsap = window.gsap;

    // stacked (phones, small tablets): the jar sits under the buy box instead of beside it, so the pieces
    // must stay in the jar's band. Read from the media block, which is placed before the photo loads.
    function isStacked() {
      var h = hero.getBoundingClientRect(), m = media.getBoundingClientRect();
      return media !== hero && m.top - h.top > h.height * 0.35;
    }

    function geom() {
      var h = hero.getBoundingClientRect(), m = media.getBoundingClientRect();
      var img = media.querySelector("img"); if (img) { var r = img.getBoundingClientRect(); if (r.width > 20) m = r; }
      var mt = m.top - h.top;
      return { W: h.width, H: h.height, cx: m.left - h.left + m.width / 2, cy: mt + m.height / 2, mw: m.width, mh: m.height, mt: mt, stacked: isStacked() };
    }

    var pieces = cfg.pieces.map(function (p, i) {
      var el = mk("div", "nan-ph__p", stage);
      var plate = mk("img", "nan-ph__plate", el); plate.src = (window.NAN_PH_ART && window.NAN_PH_ART[p.id]) || BASE + "nan-ill-" + p.id + "-512.webp"; plate.alt = ""; plate.style.setProperty("--plate", plateFilter(cfg.tint));
      var key = mk("img", "", el); key.src = plate.src; key.alt = ""; key.decoding = "async";
      return { cfg: p, el: el, plate: plate, i: i };
    });

    function restOf(p, g) {
      var size = Math.max(70, Math.min(g.mw * p.cfg.rest.s * 1.4, 260));
      var x = g.cx + p.cfg.rest.x * g.mw - size / 2, y = g.cy + p.cfg.rest.y * g.mh - size / 2;
      // keep every piece inside the hero, with a little air
      // stacked: never above the jar's top edge, so sizes, buttons and the preorder note stay clear
      var top = g.stacked ? g.mt : 8;
      x = Math.max(8, Math.min(g.W - size - 8, x)); y = Math.max(top, Math.min(g.H - size - 8, y));
      return { size: size, x: x, y: y };
    }

    function place() {
      var g = geom();
      pieces.forEach(function (p) {
        var r = restOf(p, g); p.el.style.setProperty("--s", r.size + "px");
        if (!p.landed && !reduce) return;
        if (gsap) gsap.set(p.el, { x: r.x, y: r.y, rotation: p.cfg.rest.r, scale: 1 });
        else p.el.style.transform = "translate(" + r.x + "px," + r.y + "px) rotate(" + p.cfg.rest.r + "deg)";
      });
    }

    if (reduce || !gsap || !window.MotionPathPlugin) { pieces.forEach(function (p) { p.landed = true; p.plate.style.transform = "translate(2px,1.5px)"; }); place(); window.addEventListener("resize", place); return; }
    gsap.registerPlugin(window.MotionPathPlugin);

    function speedLines(path, delay, dur) {
      // three short ink strokes that trail the piece along the same curve
      for (var k = 0; k < 3; k++) {
        var ln = document.createElementNS(svgNS, "path");
        ln.setAttribute("d", path); lines.appendChild(ln);
        var L = ln.getTotalLength(), seg = Math.min(90, L * 0.08);
        ln.style.strokeDasharray = seg + " " + L; ln.style.strokeDashoffset = seg;
        ln.style.transform = "translate(" + (k - 1) * 7 + "px," + (k - 1) * 9 + "px)";
        gsap.fromTo(ln, { strokeDashoffset: seg, opacity: 0.9 - k * 0.25 },
          { strokeDashoffset: -L * 0.92, duration: dur, delay: delay + k * 0.04, ease: "power2.inOut", onComplete: function () { this.targets()[0].remove(); } });
      }
    }

    function beat(g) {
      // castanets: three clacks (ta-ta-taa), sound arcs ring out from the jar
      var b = document.createElementNS(svgNS, "svg"); b.setAttribute("class", "nan-ph__beat");
      b.style.left = g.cx + g.mw * 0.42 + "px"; b.style.top = g.cy - g.mh * 0.38 + "px"; stage.appendChild(b);
      var tl = gsap.timeline({ repeat: 2, repeatDelay: 2.4 });
      [0, 0.28, 0.62].forEach(function (t, k) {
        for (var j = 0; j < 3; j++) {
          var a = document.createElementNS(svgNS, "path"); var R = 26 + j * 22;
          a.setAttribute("d", "M" + (R * 0.5) + " " + (-R * 0.87) + " A" + R + " " + R + " 0 0 1 " + (R * 0.5) + " " + (R * 0.87));
          a.setAttribute("stroke", j === 1 ? cfg.tint : "#1b1108"); b.appendChild(a);
          tl.fromTo(a, { opacity: 0, scale: 0.6, transformOrigin: "0 0" }, { opacity: 1, scale: k === 2 ? 1.25 : 1, duration: 0.12, ease: "power2.out" }, t + j * 0.05)
            .to(a, { opacity: 0, duration: 0.35 }, t + 0.18 + j * 0.05);
        }
      });
    }

    function throwAll() {
      var g = geom();
      var tl = gsap.timeline({ delay: 0.25 });
      pieces.forEach(function (p, i) {
        var r = restOf(p, g); p.el.style.setProperty("--s", r.size + "px");
        var fromLeft = p.cfg.from === "left";
        var sx = fromLeft ? -r.size * 1.6 : g.W + r.size * 0.6;
        var sy = g.H * (0.15 + 0.6 * ((i * 0.37) % 1));
        // a thrown arc: up over the room, then down onto the table next to the jar
        var c1x = fromLeft ? g.W * 0.18 : g.W * 0.82, c1y = -g.H * 0.15;
        var c2x = r.x + (fromLeft ? -g.W * 0.06 : g.W * 0.06), c2y = r.y - g.H * 0.35;
        var d = "M" + (sx + r.size / 2) + " " + (sy + r.size / 2) + " C" + c1x + " " + c1y + " " + (c2x + r.size / 2) + " " + (c2y + r.size / 2) + " " + (r.x + r.size / 2) + " " + (r.y + r.size / 2);
        var dur = 1.25 + i * 0.12, at = i * 0.32;
        gsap.set(p.el, { x: sx, y: sy, rotation: fromLeft ? -200 : 200, scale: 1.9 });
        gsap.set(p.plate, { x: fromLeft ? -16 : 16, y: 12 });
        speedLines(d, 0.25 + at, dur * 0.9);
        tl.to(p.el, { motionPath: { path: d, offsetX: -r.size / 2, offsetY: -r.size / 2 }, rotation: p.cfg.rest.r, scale: 1, duration: dur, ease: "power2.inOut" }, at)
          // the print registers itself on landing (plate ends 2 px off, like every printed asset)
          .to(p.plate, { x: 2, y: 1.5, duration: 0.45, ease: "back.out(3)" }, at + dur - 0.12)
          .fromTo(p.el, { scaleY: 1 }, { scaleY: 0.9, scaleX: 1.06, duration: 0.09, yoyo: true, repeat: 1, ease: "power1.out", onComplete: function () { p.landed = true; } }, at + dur - 0.02);
      });
      tl.add(function () {
        // stacked: if the page moved while they flew, settle them where the jar is now
        if (isStacked()) { pieces.forEach(function (p) { p.landed = true; }); place(); }
        if (cfg.beat) beat(geom());
        // breathing: tiny float so the scene stays alive without pulling focus
        pieces.forEach(function (p, i) { gsap.to(p.el, { y: "+=" + (5 + i * 2), duration: 2.4 + i * 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" }); });
        // scroll drift lifts the drawings up the hero; stacked, that is straight into the buy box
        if (window.ScrollTrigger && !geom().stacked) pieces.forEach(function (p, i) {
          gsap.to(p.el.firstChild.nextSibling, { yPercent: -18 - i * 8, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        });
      });
    }

    var started = false;
    function go() { if (started) return; started = true; throwAll(); }
    // stacked: measure the jar only once its photo has its real size. Before that the hero is shorter and
    // the pieces land on top of the sizes, the buy button and the preorder note. (Desktop keeps its timing.)
    var jar = media.querySelector("img");
    var imgs = Array.prototype.slice.call(stage.querySelectorAll("img"));
    var stacked = isStacked();
    if (stacked && jar && !(jar.complete && jar.naturalWidth)) { if (jar.loading === "lazy") jar.loading = "eager"; imgs.push(jar); }
    var left = imgs.length;
    // stacked: the layout can still move after landing (fonts, late images): put landed pieces back by the jar
    if (stacked && window.ResizeObserver) {
      var lastH = 0, ro;
      new ResizeObserver(function () {
        var H = hero.getBoundingClientRect().height; if (Math.abs(H - lastH) < 2) return; lastH = H;
        if (!pieces.every(function (p) { return p.landed; })) return;
        clearTimeout(ro); ro = setTimeout(function () { gsap.killTweensOf(pieces.map(function (p) { return p.el; })); place(); }, 150);
      }).observe(hero);
    }
    Array.prototype.forEach.call(imgs, function (im) { if (im.complete) { if (--left === 0) go(); } else { im.onload = im.onerror = function () { if (--left === 0) go(); }; } });
    setTimeout(go, 2500);
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { gsap.killTweensOf(pieces.map(function (p) { return p.el; })); pieces.forEach(function (p) { p.landed = true; }); place(); }, 150); });
  }

  function boot() {
    var hero = document.querySelector(".section-produkt-hero"); if (!hero) return;
    var slug = (hero.getAttribute("data-nan-ph") || location.pathname.split("/").filter(Boolean).pop() || "").toLowerCase();
    var only = window.NAN_PH_ONLY; // optional allow-list while testing
    if (only && only.indexOf(slug) < 0) return;
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].match.test(slug)) return init(hero, PRODUCTS[i]);
  }
  window.NanProduktHero = { boot: boot, products: PRODUCTS };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
