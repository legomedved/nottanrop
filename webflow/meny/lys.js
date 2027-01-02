// The lantern's light: a pale beam from .nm-lampe to the hovered or focused item, ending in a
// halftone pool in the item's colour. Drawn on .nm-lys, behind the land and the text, and only
// when something changes. Coordinates are read from the page at every draw.
// The sky behind it is a CSS background (.nm-scene::before): one strip, drawn when the height changes.
(function () {
  var meny = document.getElementById("nm-meny"), geo = window.NanLysGeo;
  var lerret = meny && meny.querySelector(".nm-lys"), lampe = meny && meny.querySelector(".nm-lampe");
  if (!lerret || !lampe || !geo || window.NanLys) return;
  var fyr = meny.querySelector(".nm-fyr img"); // no beam out of thin air: wait for the picture
  var x = lerret.getContext("2d"), sm = geo.mykt;
  var punkter = [].slice.call(meny.querySelectorAll("[data-nm-punkt]"));
  var PAPIR = "251,247,243", VARM = "#FFC86D", FERSKEN = "#FFA169", TID = 320;
  var smal = matchMedia("(max-width: 600px)"), utenPeker = matchMedia("(hover: none)"), rolig = matchMedia("(prefers-reduced-motion: reduce)");
  var W = 0, H = 0;
  var mal = null;      // index of the item the beam is on or on its way to; null = at rest
  var vinkel = geo.HVILE, ferd = null, bilde = 0;
  var over = null, fokus = null, trykket = 0; // trykket: where the beam rests on a touch screen

  function plass(el) {
    var r = el.getBoundingClientRect(), c = lerret.getBoundingClientRect();
    return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height };
  }
  function lampen() { var p = plass(lampe); return { x: p.x, y: p.y }; }
  function finn(i) {
    if (i == null) return null;
    var el = punkter[i], b = plass(el), img = el.querySelector(".nm-glass_bilde");
    if (el.classList.contains("nm-utforsk_rad")) b.w = Math.min(b.w, 320); // the row is wider than its text
    var m = geo.maal(lampen(), b);
    m.farge = el.dataset.farge || VARM;
    if (img && img.offsetWidth) m.glass = plass(img);
    return m;
  }

  // halftone: a 45° grid of dots, radius from f(x, y) in 0..1, inside box b
  function prikker(p, farge, f, b) {
    var s = p * Math.SQRT1_2, x0 = Math.max(0, b[0]), y0 = Math.max(0, b[1]), x1 = Math.min(W, b[2]) + p, y1 = Math.min(H, b[3]) + p;
    x.fillStyle = farge;
    x.beginPath();
    for (var j = Math.floor(y0 / s); j * s < y1; j++) {
      for (var i = Math.floor(x0 / s / 2) * 2 + j % 2; i * s < x1; i += 2) {
        var X = i * s, Y = j * s, r = f(X, Y);
        if (r > .06) { r = Math.min(1, r) * p * .72; x.moveTo(X + r, Y); x.arc(X, Y, r, 0, 7); }
      }
    }
    x.fill();
  }

  // v: angle of the beam. l: how lit the target g is, 0..1; below 1 the beam sweeps past it
  function tegn(v, l, g) {
    var o = lampen(), ox = o.x, oy = o.y, tel = smal.matches, rs = tel ? .6 : 1;
    x.clearRect(0, 0, W, H);
    if (fyr && fyr.complete && fyr.naturalWidth) strale(v, l, g, ox, oy, tel, rs);
    if (g && l) pol(l, g, ox, oy);
  }

  function strale(v, l, g, ox, oy, tel, rs) {
    // bloom at the lamp: paper-white heart, warm fringe, second plate slightly off register
    var q = x.createRadialGradient(ox, oy, 8 * rs, ox, oy, 95 * rs), rundt = [ox - 150, oy - 150, ox + 150, oy + 150];
    q.addColorStop(0, "rgba(" + PAPIR + ",.95)"); q.addColorStop(1, "rgba(" + PAPIR + ",0)");
    x.fillStyle = q; x.beginPath(); x.arc(ox, oy, 95 * rs, 0, 7); x.fill();
    prikker(6, VARM, function (X, Y) { var D = Math.hypot(X - ox, Y - oy) / rs; return D < 22 ? 0 : Math.min(.85, 990 / (D * D + 700)) - .08; }, rundt);
    prikker(6, FERSKEN, function (X, Y) { var D = Math.hypot(X - ox - 2, Y - oy - 1.5) / rs; return D < 30 ? 0 : .5 * sm(30, 46, D) * sm(120, 52, D); }, rundt);

    // the beam: paper shows through in the middle (light is the absence of ink), warm dots gather
    // along it and thin out with distance, and the item's colour takes over near the end
    var framme = l === 1, R = g ? g.lengde : 0, bred = tel ? .06 : .046, L = framme ? R : tel ? 900 : 1350;
    var cv = Math.cos(v), sv = Math.sin(v), kj = bred * .72, kant = Math.tan(bred * 1.3) + .004;
    var gr = x.createLinearGradient(ox, oy, ox + cv * L, oy + sv * L);
    gr.addColorStop(0, "rgba(" + PAPIR + ",.8)");
    gr.addColorStop(.75, "rgba(" + PAPIR + "," + (framme ? .5 : .3) + ")");
    gr.addColorStop(1, "rgba(" + PAPIR + "," + (framme ? .5 : 0) + ")");
    x.fillStyle = gr; x.beginPath(); x.moveTo(ox, oy);
    x.lineTo(ox + Math.cos(v - kj) * L, oy + Math.sin(v - kj) * L);
    x.lineTo(ox + Math.cos(v + kj) * L, oy + Math.sin(v + kj) * L);
    x.fill();
    var spiss = L * kant + 8, ex = ox + cv * L, ey = oy + sv * L;
    var felt = [Math.min(ox, ex - spiss), Math.min(oy, ey - spiss), Math.max(ox, ex + spiss), Math.max(oy, ey + spiss)];
    // f(distance, offset from the centre line as a share of the beam's width)
    var plate = function (farge, dx, dy, f) {
      prikker(5, farge, function (X, Y) {
        var a = X - dx - ox, b = Y - dy - oy, langs = a * cv + b * sv, tvers = Math.abs(b * cv - a * sv);
        if (langs <= 0 || tvers > langs * kant) return 0; // cheap test first: most dots are outside
        var D = Math.hypot(a, b), t = Math.atan2(tvers, langs) / bred;
        return D > L || t > 1.3 ? 0 : f(D, t);
      }, felt);
    };
    var fall = function (D) { return framme ? 1 - .2 * D / L : 1 - D / L; };
    var farget = function (D) { return framme ? geo.blanding(D / R) : 0; };
    var prof = function (t) { return .5 * sm(1.3, .15, t); };
    plate(VARM, 0, 0, function (D, t) { return prof(t) * fall(D) * (1 - farget(D)); });
    if (framme) plate(g.farge, 0, 0, function (D, t) { return prof(t) * fall(D) * farget(D); });
    plate(FERSKEN, 2, 1.5, function (D, t) { return .28 * sm(.8, 1, t) * sm(1.3, 1.02, t) * fall(D) * sm(0, 160, D) * (1 - farget(D)); });
  }

  // where it lands
  function pol(l, g, ox, oy) {
    var framme = l === 1, z = framme ? 1 : .75 + .5 * l, cx = g.cx, cy = g.cy, rx = g.rx * z, ry = g.ry * z;
    if (!framme) { // a white flash on the paper first
      var pg = x.createRadialGradient(0, 0, 0, 0, 0, rx);
      pg.addColorStop(0, "rgba(" + PAPIR + ",1)"); pg.addColorStop(.7, "rgba(" + PAPIR + ",1)"); pg.addColorStop(1, "rgba(" + PAPIR + ",0)");
      x.save(); x.translate(cx, cy); x.scale(1, ry / rx);
      x.fillStyle = pg; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore();
      return;
    }
    // a glow in the item's colour, full in the middle, dissolving into dots, with a warm second plate outside
    var K = function (X, Y) { return Math.hypot((X - cx) / rx, (Y - cy) / ry); }, bb = [cx - rx * 1.75, cy - ry * 1.8, cx + rx * 1.75, cy + ry * 1.8];
    prikker(6, g.farge, function (X, Y) { return 1.25 * sm(1.5, .55, K(X, Y)); }, bb);
    prikker(6, VARM, function (X, Y) { var k = K(X - 2, Y - 1.5); return .4 * sm(1.05, 1.3, k) * sm(1.7, 1.35, k); }, bb);
    prikker(6, "rgba(" + PAPIR + ",.5)", function (X, Y) { var k = K(X, Y); return k < .9 ? Math.max(0, .6 - k * .7) : 0; }, bb);
    if (!g.glass) return;
    // the jar stands in the light, so it throws a shadow away from the lamp
    var j = g.glass, jx = j.x + j.w / 2, jy = j.y + j.h * .93, n = Math.hypot(jx - ox, jy - oy) || 1, dx = (jx - ox) / n, dy = (jy - oy) / n * .35, len = j.w * 1.5;
    prikker(5, "rgba(27,17,8,.5)", function (X, Y) {
      var px = X - jx, py = Y - jy, ac = (-px * dy + py * dx) / (j.w * .42), t = (px * dx + py * dy) / len;
      return t > -.1 && t < 1 && Math.abs(ac) < 1 ? .7 * (1 - t) * (1 - ac * ac) : 0;
    }, [jx - len * 1.3, jy - 40, jx + len * 1.3, jy + 40]);
  }

  // the sky: aqua dots from the top, thinning out to paper, then peach ones that grow towards the
  // horizon (--vann in fyr.css). A row's dots are all alike, so a narrow strip repeated sideways will do
  var himmelNa = "";
  function himmel(d) {
    var scene = lerret.parentNode, stil = getComputedStyle(scene), hz = H - parseFloat(stil.getPropertyValue("--vann")), nokkel = [H, d, hz].join();
    if (!H || nokkel === himmelNa) return;
    himmelNa = nokkel;
    var p = 8, s = p * Math.SQRT1_2, B = 79, c = document.createElement("canvas"), k = c.getContext("2d"); // 79 px = 7 periods, to a quarter of a percent
    c.width = Math.round(B * d); c.height = Math.round(H * d);
    k.scale(c.width / (14 * s), c.height / H);
    [["--himmel-topp", function (Y) { return 1.05 - Y / (hz * .8); }],
     ["--himmel-bunn", function (Y) { return 1 - (hz + 20 - Y) / (hz * .42); }]].forEach(function (lag) {
      k.fillStyle = stil.getPropertyValue(lag[0]);
      k.beginPath();
      for (var j = 0; j * s < H + p; j++) {
        var r = Math.min(1, lag[1](j * s)) * p * .72;
        if (r <= .06 * p * .72) continue;
        for (var i = -(j % 2); i <= 15; i += 2) { k.moveTo(i * s + r, j * s); k.arc(i * s, j * s, r, 0, 7); } // from -1 to 15: dots reach in over the edges
      }
      k.fill();
    });
    var img = new Image(), hoyde = H;
    img.src = c.toDataURL();
    img.decode().then(function () { // the old sky stays until the new one is ready: no flicker
      if (nokkel !== himmelNa) return;
      scene.style.setProperty("--himmel", "url(" + img.src + ")");
      scene.style.setProperty("--himmel-mal", B + "px " + hoyde + "px");
    }, function () { himmelNa = ""; });
  }

  function rigg() { // the canvas follows the menu's visible box
    var d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(lerret.clientWidth * d), h = Math.round(lerret.clientHeight * d);
    W = lerret.clientWidth; H = lerret.clientHeight;
    if (lerret.width !== w || lerret.height !== h) { lerret.width = w; lerret.height = h; }
    x.setTransform(d, 0, 0, d, 0, 0);
    himmel(d);
  }
  function stans() { cancelAnimationFrame(bilde); bilde = 0; ferd = null; }
  function bestill() { if (!bilde && !meny.hidden) bilde = requestAnimationFrame(steg); }
  function steg(na) {
    bilde = 0;
    if (meny.hidden) return;
    rigg();
    var g = finn(mal), til = g ? g.vinkel : geo.HVILE;
    if (ferd) {
      if (ferd.start == null) ferd.start = na;
      var t = (na - ferd.start) / TID;
      if (t < 1) {
        vinkel = ferd.fra + (geo.kortesteVei(ferd.fra, til) - ferd.fra) * (1 - Math.pow(1 - t, 3));
        tegn(vinkel, t > .8 && g ? .5 : 0, g); // almost there: the target starts to light up
        bestill();
        return;
      }
      ferd = null;
    }
    vinkel = til;
    tegn(vinkel, g ? 1 : 0, g);
    meny.dataset.nmLys = mal == null ? "hvile" : mal;
  }
  function pek(i, straks) {
    if (meny.hidden) return;
    if (i == null || !punkter[i]) i = null;
    if (i === mal && !straks) return;
    if (mal != null) punkter[mal].classList.remove("er-tent");
    if (i != null) punkter[i].classList.add("er-tent");
    mal = i;
    stans();
    delete meny.dataset.nmLys; // set again on arrival
    if (straks || rolig.matches) steg(0);
    else { ferd = { fra: vinkel, start: null }; bestill(); }
  }
  // a narrow or touch screen has no hover: the beam stays on the item last pressed, first jar to begin with
  function hvil(straks) { pek(smal.matches || utenPeker.matches ? trykket : null, straks); }
  function slipp() { var i = over != null ? over : fokus; if (i != null) pek(i); else hvil(); }

  punkter.forEach(function (el, i) {
    el.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") { over = i; pek(i); } });
    el.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") { over = null; slipp(); } });
    el.addEventListener("pointerdown", function () { trykket = i; pek(i); });
    el.addEventListener("focusin", function () { fokus = i; pek(i); });
    el.addEventListener("focusout", function () { fokus = null; slipp(); });
  });
  meny.addEventListener("nm-apne", function () { over = fokus = null; trykket = 0; hvil(true); });
  meny.addEventListener("nm-lukk", function () {
    stans();
    if (mal != null) punkter[mal].classList.remove("er-tent");
    mal = null; vinkel = geo.HVILE;
    delete meny.dataset.nmLys;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, lerret.width, lerret.height);
  });
  // anything that moves the lamp or the items
  meny.addEventListener("scroll", bestill, { passive: true });
  if (fyr) fyr.addEventListener("load", bestill);
  meny.addEventListener("animationend", bestill); // the columns slide in
  meny.addEventListener("nm-flytt", bestill); // pris.js: the jar rows grew
  window.addEventListener("resize", bestill);
  if (window.ResizeObserver) { // prices and fonts that arrive late
    var vakt = new ResizeObserver(bestill);
    [meny].concat([].slice.call(meny.querySelectorAll(".nm-meny_grid, .nm-glass"))).forEach(function (el) { vakt.observe(el); });
  }

  // origo: the lamp in the window's coordinates. pek(index | null): turn the beam from a script
  window.NanLys = { origo: function () { var r = lampe.getBoundingClientRect(); return { x: r.left, y: r.top }; }, pek: function (i) { pek(i); } };
})();
