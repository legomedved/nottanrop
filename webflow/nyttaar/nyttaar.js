/* New Year hero, "Godt nøttår!" (31 Dec 2026 12:00 to 3 Jan 2027 00:00, Oslo time).
   Dresses the live winter hero (hjem-hero.js): night falls over the printed dusk, a drawn firework parade runs from Asker
   over Oslo to Nordstrand, and Helt Nøtta lets go of his branch and arrives with a postcard.
   Edits nothing in Webflow; outside the dates, or if anything is missing, the normal hero stays as it is.
   ?nyttaar=1 shows it any day, ?nyttaar=0 never. Everything is a function of one clock (tid), so pause, resize and tests are exact. */
(function () {
  "use strict";
  var FRA = Date.parse("2026-12-31T12:00:00+01:00"), TIL = Date.parse("2027-01-03T00:00:00+01:00");
  // ---------- the words: edit here ----------
  var ORD = {
    etikett: "Midnatt · Oslofjorden",
    tittel: ["Godt", "nøttår!"],
    under: "Ingen dyr kom til skade under dette fyrverkeriet. Det er tegnet. Ekornet gjør sine egne stunts.",
    kort: ["2027 blir helt nøtta.", "Jeg er på vakt."], hilsen: "Hilsen Helt Nøtta",
    stans: "Stans showet", start: "Start showet"
  };
  var d = document, me = d.currentScript;
  var BASE = window.NAN_NY_BASE || (me && me.src ? me.src.replace(/[^/]*$/, "") : ""), IMG = BASE + "img/";
  function aktiv(naa, sok) {
    var m = /[?&]nyttaar=([01])/.exec(sok || "");
    return m ? m[1] === "1" : naa >= FRA && naa < TIL;
  }
  if (!aktiv(Date.now(), location.search)) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, mobil = matchMedia("(max-width: 767px)");

  // ---------- the show ----------
  // [burst time s, x (of width), y (of the horizon height), radius (of the horizon height), kind, ink, second ink]
  var O = "#FF7A2A", R = "#E23C2E", A = "#BEE6DB", C = "#F5E0C6", STEG = 12;
  var SLIPP = 3.6, FLY = 5.3, SNU = 9.7, SLUTT = 13;
  var BRED = [
    [1.5, .05, .62, .17, "krys", A, C], [2.1, .43, .66, .14, "ring", O, C], [2.8, .54, .42, .25, "palme", C, O],
    [5.7, .04, .72, .18, "krys", O, C], [6.2, .19, .90, .13, "ring", A, C], [6.6, .39, .80, .16, "palme", C, R],
    [7.0, .46, .54, .25, "nott", O, C], [7.4, .56, .70, .19, "ring", A, O], [7.8, .61, .36, .24, "krys", R, C],
    [8.3, .72, .74, .17, "palme", O, C], [8.7, .74, .32, .20, "ring", C, R], [9.2, .92, .84, .17, "krys", A, C], [9.7, .95, .34, .20, "ring", R, C],
    [10.3, .48, .58, .31, "nott", O, A], [10.8, .40, .84, .17, "krys", A, C], [11.2, .62, .80, .18, "ring", R, C], [11.7, .06, .60, .17, "palme", O, C], [12.2, .47, .38, .24, "palme", C, O]];
  var SMAL = [
    [1.5, .14, .30, .12, "krys", A, C], [2.2, .40, .22, .08, "ring", O, C], [2.9, .20, .20, .12, "palme", C, O],
    [5.7, .05, .32, .12, "krys", O, C], [6.2, .22, .22, .10, "ring", A, C], [6.7, .36, .34, .10, "palme", C, R],
    [7.2, .28, .23, .15, "nott", O, C], [7.7, .50, .34, .09, "ring", A, O], [8.2, .58, .18, .12, "krys", R, C],
    [8.8, .74, .30, .11, "palme", O, C], [9.4, .90, .46, .12, "krys", A, C], [10.1, .96, .62, .11, "ring", R, C],
    [10.8, .84, .84, .15, "nott", O, A], [11.4, .62, .92, .09, "krys", A, C], [12.0, .10, .13, .09, "palme", O, C]];
  // after the show: one now and then, in the free sky
  var RO_BRED = [[.46, .46, .24, "krys", A, C], [.92, .88, .14, "ring", O, C], [.47, .56, .24, "nott", O, C], [.04, .70, .14, "palme", C, O]];
  var RO_SMAL = [[.88, .84, .12, "krys", A, C], [.10, .13, .08, "ring", O, C], [.72, .90, .11, "nott", O, C], [.94, .60, .10, "palme", C, O]];
  var RO = 6;
  function smell(tid) { // the bursts alive at a given time
    var ut = (mobil.matches ? SMAL : BRED).filter(function (b) { return tid > b[0] - 1 && tid < b[0] + 2.2; });
    var ro = mobil.matches ? RO_SMAL : RO_BRED, n = Math.floor((tid - SLUTT) / RO);
    for (var i = Math.max(1, n); i <= n + 1; i++) { var t = SLUTT + i * RO; if (tid > t - 1 && tid < t + 2.2) ut.push([t].concat(ro[i % ro.length])); }
    return ut;
  }
  var STILLE = [[0, .46, .46, .28, "nott", O, C], [0, .55, .84, .15, "ring", A, C], [0, .05, .66, .15, "krys", R, C], [0, .94, .16, .13, "palme", C, O]];
  var STILLE_SMAL = [[0, .10, .15, .08, "krys", A, C], [0, .86, .82, .14, "nott", O, C], [0, .60, .93, .08, "ring", R, C]];

  function vent() {
    var hero = d.querySelector(".home-hero_section.is-vinter");
    if (hero && hero.querySelector(".nt-land") && hero.classList.contains("nt-ferdig")) return bygg(hero);
    if (performance.now() < 30000) setTimeout(vent, 120);
  }
  function el(tag, cls, html) { var e = d.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; }
  function lastet(img) { return img.decode ? img.decode() : Promise.resolve(); }

  function bygg(hero) {
    if (hero.classList.contains("ny")) return;
    var land = hero.querySelector(".nt-land"), tre = hero.querySelector(".nt-tre"), gren = hero.querySelector(".nt-gren"), heng = hero.querySelector(".nt-helt");
    if (!tre || !gren || !heng) return;
    var bilde = el("div", "ny-land", '<picture><source media="(max-width: 767px)" type="image/avif" srcset="' + IMG + 'm-natt-1200.avif"><source media="(max-width: 767px)" srcset="' + IMG + 'm-natt-1200.webp">' +
      '<source type="image/avif" srcset="' + IMG + "d-natt-1600.avif 1600w, " + IMG + 'd-natt-2880.avif 2880w" sizes="max(100vw, 1280px)">' +
      '<img alt="" src="' + IMG + 'd-natt-1600.webp"></picture>');
    var helt = el("div", "ny-helt", '<div class="ny-kort"><div class="ny-tekst"></div><div class="ny-hilsen"></div><div class="ny-merke"><img alt="" src="' + IMG + 'merke.webp"></div><svg class="ny-stempel" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47"/><text x="50" y="38">31·12·26</text><text x="50" y="56">OSLO</text><text x="50" y="73">FJORDEN</text></svg></div>' +
      '<div class="ny-kropp"><svg class="ny-fart" viewBox="0 0 300 200" preserveAspectRatio="none"><path d="M300 22 40 27 300 28Z M300 78 0 84 300 86Z M300 128 70 133 300 134Z M300 176 20 181 300 183Z"/></svg>' +
      '<picture><source type="image/avif" srcset="' + IMG + "heltnotta-flyr-560.avif 560w, " + IMG + 'heltnotta-flyr-1024.avif 1024w" sizes="(max-width: 767px) 52vw, 30vw"><img alt="" src="' + IMG + 'heltnotta-flyr-1024.webp"></picture></div>');
    var css = el("link", ""); css.rel = "stylesheet"; css.href = BASE + "nyttaar.css";
    var tom = new Image(); tom.src = IMG + "gren-tom.webp";
    var klarCss = window.NAN_NY_CSS ? Promise.resolve() : new Promise(function (ja, nei) { css.onload = ja; css.onerror = nei; d.head.appendChild(css); });
    // nothing on the page changes until the art and the styles are here; if they never come, the normal hero stays
    Promise.all([klarCss, lastet(tom), lastet(bilde.querySelector("img")), lastet(helt.querySelector(".ny-kropp img"))]).then(function () { spill(hero, land, tre, gren, heng, bilde, helt); }, function () {});
  }

  function spill(hero, land, tre, gren, heng, bilde, helt) {
    hero.classList.add("ny");
    var himmel = el("canvas", "ny-himmel"), vann = el("canvas", "ny-vann"), sky = el("div", "ny-sky");
    var stjerne = d.createElementNS("http://www.w3.org/2000/svg", "svg"); stjerne.setAttribute("class", "ny-smell"); stjerne.setAttribute("viewBox", "-100 -100 200 200");
    function takker(n, r1, r2) { var p = []; for (var i = 0; i < n * 2; i++) { var v = i * Math.PI / n, r = (i % 2 ? r2 : r1) * (1 + .12 * Math.sin(i * 7.3)); p.push((Math.cos(v) * r).toFixed(1) + "," + (Math.sin(v) * r).toFixed(1)); } return p.join(" "); }
    stjerne.innerHTML = '<polygon fill="#E23C2E" transform="translate(4 5)" points="' + takker(15, 90, 58) + '"/><polygon fill="#FF7A2A" stroke="#1B1108" stroke-width="2.5" points="' + takker(15, 90, 58) + '"/><polygon fill="#F5E0C6" points="' + takker(13, 60, 38) + '"/>';
    [sky, himmel, vann, helt, stjerne].forEach(function (e) { e.setAttribute("aria-hidden", "true"); });
    hero.querySelector(".nt-sky").after(sky); land.before(himmel);
    land.querySelector("picture").after(bilde, vann); tre.after(helt, stjerne);
    var knapp = hero.appendChild(el("button", "ny-pause")); knapp.type = "button";

    // the words
    var tekst = helt.querySelector(".ny-tekst");
    ORD.kort.forEach(function (t) { var s = d.createElement("span"); s.textContent = t; tekst.appendChild(s); });
    helt.querySelector(".ny-hilsen").textContent = ORD.hilsen;
    function skriv() {
      var h1 = hero.querySelector(".home-hero_heading-text"), e = hero.querySelector(".hero-vinter_label"), p = hero.querySelector(".home-hero_paragraph-text");
      if (h1) { h1.textContent = ""; h1.setAttribute("aria-label", ORD.tittel.join(" ")); ORD.tittel.forEach(function (t, i) { var s = el("span", "nt-ln"); s.textContent = t; s.setAttribute("data-t", t); s.setAttribute("aria-hidden", "true"); h1.appendChild(s);
        if (!reduce && s.animate) s.animate([{ clipPath: "inset(0 0 100% 0)", transform: "translateY(.25em)" }, { clipPath: "inset(-5% -5% -12% -5%)", transform: "none" }], { delay: i * 150, duration: 560, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)" }); }); }
      if (e) e.textContent = ORD.etikett;
      if (p) p.textContent = ORD.under;
      tre.setAttribute("aria-label", "Ekornhelten Helt Nøtta flyr over Oslofjorden ved midnatt, foran fyrverkeriet, med et postkort: «" + ORD.kort.join(" ") + " " + ORD.hilsen + "»");
    }

    // ---------- measures ----------
    var M = {}, xh = himmel.getContext("2d"), xv = vann.getContext("2d");
    function maal() {
      var sm = mobil.matches, W = hero.clientWidth, dpr = Math.min(devicePixelRatio || 1, 1.75);
      var hz = land.offsetTop + land.offsetHeight * (sm ? .5438 : .3827), lw = land.offsetWidth, hs = hero.getBoundingClientRect();
      M = { sm: sm, W: W, hz: hz, lw: lw, lh: land.offsetHeight, dpr: dpr, H: Math.ceil(hz * 1.12) };
      himmel.width = W * dpr; himmel.height = M.H * dpr; himmel.style.height = M.H + "px";
      vann.width = lw / 2; vann.height = M.lh / 2;
      vann.style.setProperty("--ny-vann", 'url("' + new URL(IMG + (sm ? "m" : "d") + "-vann.webp", location.href) + '")');
      // he hangs here ...
      M.hx = tre.offsetLeft + tre.offsetWidth * .5; M.hy = tre.offsetTop + tre.offsetHeight * .5; M.hw = tre.offsetWidth;
      // ... and ends here, with the card in the free sky to his left
      M.w = sm ? Math.min(W * .5, 300) : Math.min(W * .29, hz * .82); M.h = M.w * 699 / 1024;
      M.ex = W - M.w * .5 - (sm ? 2 : W * .012); M.ey = sm ? Math.max(150, tre.offsetTop + M.h * .5 + 18) : hz * .69;
      helt.style.width = M.w + "px"; helt.style.height = M.h + "px"; helt.style.setProperty("--kw", M.w * (sm ? .86 : .62) + "px");
      M.tekst = [].map.call(hero.querySelectorAll(".hero-vinter_label, .nt-ln, .home-hero_paragraph-text"), function (e) { var r = d.createRange(); r.selectNodeContents(e); r = [].reduce.call(r.getClientRects(), function (m, q) { return [Math.min(m[0], q.left), Math.min(m[1], q.top), Math.max(m[2], q.right), Math.max(m[3], q.bottom)]; }, [1e5, 1e5, -1e5, -1e5]); return [r[0] - hs.left, r[1] - hs.top, r[2] - hs.left, r[3] - hs.top]; });
      sist = -1;
    }
    function bakTekst(x, y, r) { return M.tekst.some(function (t) { return x + r > t[0] && x - r < t[2] && y + r > t[1] && y - r < t[3]; }); }

    // ---------- printed fireworks: flat inks, a second plate a hair out of register, dots that shrink instead of fading ----------
    function prikk(c, x, y, r, f) { if (r < .35) return; c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
    function mandel(c, s, side) { // one half of an almond shell
      c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(side * s * .78, -s * .35, side * s * .72, s * .7, 0, s); c.bezierCurveTo(side * s * .2, s * .4, side * s * .2, -s * .4, 0, -s); c.closePath();
    }
    function tegnSmell(b, alder, fro) {
      var c = xh, x = b[1] * M.W, y = b[2] * M.hz, r = b[3] * M.hz, t = b[4], f1 = b[5], f2 = b[6];
      if (alder < 0) { // the rocket on its way up
        var p = 1 + alder / .9; if (p < 0) return; p = 1 - (1 - p) * (1 - p);
        var ry = M.hz * 1.03 + (y - M.hz * 1.03) * p, rx = x + Math.sin(p * 9 + fro) * 4;
        for (var k = 0; k < 6; k++) prikk(c, rx + Math.sin(k * 2 + fro) * 1.5, ry + k * M.hz * .02, 2.6 - k * .38, k ? f1 : C);
        return;
      }
      c.globalAlpha = bakTekst(x, y, r) ? .32 : 1; // never fight the headline
      var u = Math.min(alder / .55, 1), ut = r * (1 - Math.pow(1 - u, 3)), dod = Math.max(0, Math.min(1, (alder - .95) / 1.15)), fall = dod * dod * r * .3, s = 1 - dod, e = Math.max(1, r / 60), i, v;
      c.lineCap = "round";
      function plate(farge, dx, dy, tegn) { c.save(); c.translate(x + dx, y + dy); c.fillStyle = c.strokeStyle = farge; tegn(); c.restore(); }
      if (t === "krys") {
        plate(f2, 2.5, 2, function () { for (i = 0; i < 26; i++) { v = i * .24166 + fro; prikk(c, Math.cos(v) * ut, Math.sin(v) * ut + fall, 3.1 * e * s, f2); } });
        plate(f1, 0, 0, function () { for (i = 0; i < 26; i++) { v = i * .24166 + fro; var q = i % 2 ? .82 : 1; c.lineWidth = Math.max(.01, 2.5 * e * s); if (s > .06) { c.beginPath(); c.moveTo(Math.cos(v) * ut * q * (.35 + .4 * dod), Math.sin(v) * ut * q * (.35 + .4 * dod) + fall * .6); c.lineTo(Math.cos(v) * ut * q * .92, Math.sin(v) * ut * q * .92 + fall); c.stroke(); } prikk(c, Math.cos(v + .12) * ut * .28, Math.sin(v + .12) * ut * .28 + fall, 1.8 * e * s, f1); } });
      } else if (t === "ring") { // halftone chrysanthemum
        [[f2, 2.5, 2], [f1, 0, 0]].forEach(function (pl, j) { plate(pl[0], pl[1], pl[2], function () { for (var k = 1 + j; k < 7; k += j ? 1 : 2) { var n = 5 + k * 5, rr = ut * k / 6; for (i = 0; i < n; i++) { v = i * 6.2832 / n + k * .3 + fro; prikk(c, Math.cos(v) * rr, Math.sin(v) * rr + fall, (1.1 + k * .42) * e * s, pl[0]); } } }); });
      } else if (t === "palme") {
        plate(f1, 0, 0, function () { for (i = 0; i < 15; i++) { v = -3.1416 * (i + .5) / 15 + Math.sin(i * 5 + fro) * .08; var ex = Math.cos(v) * ut * 1.05, ey = Math.sin(v) * ut * .8; for (var k = 1; k < 9; k++) { var g = k / 8, px = ex * g, py = ey * g * (2 - g) * .9 + g * g * ut * (.5 + dod * .5); prikk(c, px, py, (3 - g * 1.4) * e * s, k > 6 ? f2 : f1); } } });
      } else { // the nut: the shell cracks open and the show comes out
        var gap = ut * .34 + dod * r * .25;
        plate(f2, 0, 0, function () { for (i = 0; i < 30; i++) { v = i * .20944 + fro; var q = .72 + .28 * ((i * 7 % 5) / 4); prikk(c, Math.cos(v) * ut * q, Math.sin(v) * ut * q + fall, (2 + i % 3) * e * s, i % 3 ? f2 : R); if (i % 2 && s > .06) { c.strokeStyle = f1; c.lineWidth = 2.1 * e * s; c.beginPath(); c.moveTo(Math.cos(v) * ut * .5, Math.sin(v) * ut * .5 + fall); c.lineTo(Math.cos(v) * ut * q * .88, Math.sin(v) * ut * q * .88 + fall); c.stroke(); } } });
        [-1, 1].forEach(function (side) { c.save(); c.translate(x + side * gap * .5, y + fall); c.rotate(side * (.12 + .3 * u + dod * .5)); c.scale(.25 + .75 * s, .25 + .75 * s); if (s > .04) { c.save(); c.translate(3, 2.5); mandel(c, r * .46 * u, side); c.fillStyle = R; c.fill(); c.restore(); mandel(c, r * .46 * u, side); c.fillStyle = "#C49A6C"; c.fill(); c.lineWidth = 2.2; c.strokeStyle = "#1B1108"; c.stroke(); for (i = 0; i < 7; i++) prikk(c, side * r * .27 * u, (i - 3) * r * .085 * u, 1.5 * e, "#5A3A1C"); } c.restore(); });
        plate(C, 0, fall, function () { prikk(c, 0, 0, r * .1 * u * s, C); });
      }
      c.globalAlpha = 1;
    }
    function tegnSpeil(b, alder, steg) { // glints on the fjord under the burst, like the hero's own printed streaks
      if (alder < .08) return; var s = Math.min(1, alder / .3) * (1 - Math.max(0, Math.min(1, (alder - .8) / 1.2))); if (s <= .02) return;
      var x = (b[1] * M.W + (M.lw - M.W) / 2) / 2, y0 = M.lh / 2 * (M.sm ? .60 : .53), dy = M.lh / 2 * (M.sm ? .33 : .42);
      for (var i = 0; i < 11; i++) { var g = i / 10, l = b[3] * M.hz * (.28 + .5 * Math.abs(Math.sin(i * 3.7 + b[0]))) * s, jx = Math.sin(i * 2.1 + (steg >> 1) * .8) * 5 * (1 + g * 3); xv.fillStyle = i % 3 ? b[5] : b[6]; xv.globalAlpha = .8; xv.beginPath(); xv.ellipse(x + jx, y0 + g * dy, l * (.5 + g * .6), 1 + g * 1.5, 0, 0, 6.2832); xv.fill(); }
      xv.globalAlpha = 1;
    }
    function tegn(liste, tid, steg) {
      xh.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); xh.clearRect(0, 0, M.W, M.H); xv.clearRect(0, 0, vann.width, vann.height);
      liste.forEach(function (b) { var a = tid - b[0]; tegnSpeil(b, a, steg); tegnSmell(b, a, b[0] * 3.1 + b[1] * 5); });
    }

    // ---------- Helt Nøtta ----------
    function glatt(p) { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); }
    function bez(a, b, c, e, t) { var u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e; }
    function sett(x, y, rot, s, venstre, fart, sx) {
      helt.style.visibility = "visible"; helt.classList.toggle("er-venstre", venstre);
      helt.style.transform = "translate3d(" + (x - M.w / 2).toFixed(1) + "px," + (y - M.h / 2).toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg) scale(" + (s * (sx == null ? 1 : sx)).toFixed(3) + "," + s.toFixed(3) + ")";
      helt.querySelector(".ny-fart").style.opacity = fart;
    }
    function helten(t) {
      // on the branch: he takes speed, two and a quarter swings, and lets go at the top of the last one
      var sving = t > 1.2 && t < SLIPP;
      heng.style.rotate = sving ? ((3 + 23 * glatt((t - 1.2) / 2.2)) * Math.sin((t - 1.2) / (SLIPP - 1.2) * 2.25 * 6.2832)).toFixed(2) + "deg" : "";
      heng.style.visibility = t >= SLIPP ? "hidden" : ""; hero.classList.toggle("ny-tom", t >= SLIPP);
      var e = t - SLIPP; gren.style.rotate = e > 0 && e < 3 ? (-3.2 * Math.exp(-e * 1.7) * Math.cos(e * 9)).toFixed(2) + "deg" : "";
      // the burst that hides the change of pose
      var p = (t - SLIPP + .14) / .62;
      if (p > 0 && p < 1) { var st = p < .3 ? p / .3 : 1 - Math.pow((p - .3) / .7, 2), D = M.hw * 1.25; stjerne.style.visibility = "visible"; stjerne.style.width = stjerne.style.height = D + "px"; stjerne.style.transform = "translate(" + (M.hx - M.hw * .12 - D / 2) + "px," + (M.hy - D / 2) + "px) rotate(" + (p * 22).toFixed(1) + "deg) scale(" + Math.max(0, st).toFixed(3) + ")"; }
      else stjerne.style.visibility = "hidden";
      if (t < SLIPP) { helt.style.visibility = "hidden"; return; }
      if (t < FLY - .1) { // the leap: out over the fjord, to the left
        p = (t - SLIPP) / (FLY - .1 - SLIPP); var W = M.W;
        sett(bez(M.hx - M.hw * .12, W * .62, W * .3, -M.w * .75, p), bez(M.hy, M.hz * .42, M.hz * 1.1, M.hz * 1.25, p), 10 - 38 * p, .92 - .3 * p, true, 1); return;
      }
      if (t < SNU) { // the flight: low over Asker, past Oslo, up towards Nordstrand, ahead of the parade
        p = glatt((t - FLY) / (SNU - FLY)) * .6 + (t - FLY) / (SNU - FLY) * .4;
        var x0 = -M.w * .7, X = [x0, M.W * (M.sm ? .35 : .3), M.W * (M.sm ? .92 : .6), M.ex], Y = M.sm ? [M.hz * 1.2, M.hz * 1.42, M.hz * 1.0, M.ey] : [M.hz * 1.02, M.hz * 1.12, M.hz * .62, M.ey];
        var h = .01, dx = bez(X[0], X[1], X[2], X[3], Math.min(1, p + h)) - bez(X[0], X[1], X[2], X[3], p - h), dy = bez(Y[0], Y[1], Y[2], Y[3], Math.min(1, p + h)) - bez(Y[0], Y[1], Y[2], Y[3], p - h);
        sett(bez(X[0], X[1], X[2], X[3], p), bez(Y[0], Y[1], Y[2], Y[3], p) + Math.sin(p * 9) * M.hz * .03 * (1 - p), Math.max(M.sm ? -26 : -38, Math.atan2(dy, dx) * 40) * (1 - glatt((p - .8) / .2)), .55 + .45 * p, false, p < .93 ? 1 : 0); return;
      }
      // he turns to face the page, and hovers with the card
      p = (t - SNU) / .5; var sv = reduce ? 0 : t - SNU;
      sett(M.ex, M.ey + Math.sin(sv * 1.5) * M.h * .022, Math.sin(sv * 1.1) * 1.1, 1, p >= .5, 0, p < 1 ? Math.max(.04, Math.abs(Math.cos(Math.min(1, p) * 3.1416))) : 1);
    }

    // ---------- the clock ----------
    var tid = 0, sist = -1, forrige = 0, synlig = true, stanset = false, skrevet = false, tegnet = 0;
    function vis() {
      if (!skrevet && tid >= .35) { skrevet = true; skriv(); maal(); }
      helten(tid);
      var steg = Math.floor(tid * STEG); if (steg !== sist) { sist = steg; tegnet++; tegn(smell(steg / STEG), steg / STEG, steg); }
    }
    function tikk(naa) {
      requestAnimationFrame(tikk);
      var dt = Math.min((naa - forrige) / 1000, .1); forrige = naa;
      if (stanset || !synlig || d.hidden) return;
      tid += dt; vis();
    }
    function navn() { knapp.textContent = stanset ? ORD.start : ORD.stans; }
    knapp.addEventListener("click", function () { stanset = !stanset; navn(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { synlig = e[e.length - 1].isIntersecting; }).observe(hero);
    function still() { maal(); helten(SNU + 1); tegn((M.sm ? STILLE_SMAL : STILLE), .62, 0); }
    addEventListener("resize", function () { if (reduce) still(); else { maal(); vis(); } });

    window.NanNyttaar = { tid: function (s) { if (s != null) { tid = s; vis(); } return tid; }, tegnet: function () { return tegnet; }, stans: function (v) { stanset = v; navn(); }, smell: smell, slutt: SLUTT };
    navn();
    if (reduce) { hero.classList.add("ny-straks", "ny-natt"); knapp.remove(); skriv(); still(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(still); return; }
    maal(); hero.classList.add("ny-natt");
    requestAnimationFrame(function (n) { forrige = n; tikk(n); });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", vent); else vent();
})();
