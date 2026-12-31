/* Nøttanrop: the jar in «Ut av glasset» on /produkter, redrawn in the print stack of the jars on the cards. 1.0.0
   (Lego, 31 Dec 2026: «Redraw the vector jar».) pv3.js owns the scene, the scroll and the lid's movement; this swaps only
   what is drawn inside its two groups, .ut-kroppen and .ut-lokk, and touches neither the groups nor the mouth.
   Brush line that swells on the shadow side, flat spot colours, a colour plate out of register, 45° halftone that grows
   towards the lower right (light from the upper left), a printed shadow instead of a soft one.
   Staging only. Live: window.NAN_UT_GLASS = true before this script. */
(function () {
  'use strict';
  var w = window, d = document;
  if (w.NAN_UT_GLASS === false || (w.NAN_UT_GLASS !== true && !/\.webflow\.io$/.test(location.hostname))) return;
  if (location.pathname.replace(/\/$/, '') !== '/produkter') return;
  var INK = '#1B1108', KREM = '#FBF7F3', GR = '#B8BE6E', GRM = '#939858', KOB = '#C9763F', KOBM = '#8A4522', KOBL = '#EDB483';

  // halftone: dots on a 45° screen whose radius follows f(x, y) in 0..1
  function raster(x0, y0, x1, y1, p, f) {
    var s = '', rad = 0;
    for (var y = y0; y <= y1; y += p / 2, rad++) for (var x = x0 + (rad % 2) * p / 2; x <= x1; x += p) {
      var r = Math.max(0, Math.min(1, f(x, y))) * p * 0.56;
      if (r > 0.7) s += 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + 'a' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 1 0 ' + (2 * r).toFixed(1) + ' 0a' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 1 0 ' + (-2 * r).toFixed(1) + ' 0';
    }
    return s;
  }
  // a brush contour: the outer shape minus a slightly smaller, shifted and hand-shaken inner one (even-odd)
  function strek(ytre, indre) { return '<path fill="' + INK + '" fill-rule="evenodd" d="' + ytre + indre + '"/>'; }

  // Y: outer edge, I: inner edge
  var KY = 'M280 540C279 524 291 513 308 512L693 511C711 513 723 524 723 541L725 855C724 889 701 911 669 911L333 910C300 910 278 888 278 856Z';
  var KI = 'M287 541C287 528 296 520 310 519L690 519C704 520 713 529 713 542L713 852C713 880 694 899 666 899L336 902C306 903 286 884 285 855Z';
  var LY = 'M293 421C292 402 306 389 326 389L675 388C695 388 709 401 709 420L711 512L292 513Z';
  var LI = 'M300 422C300 406 310 396 327 396L673 396C689 396 699 406 699 422L699 503L300 505Z';
  function kropp() {
    var skygge = raster(300, 880, 800, 940, 9, function (x, y) { var a = (x - 540) / 236, b = (y - 910) / 22; return 1.05 - (a * a + b * b); });
    return '<path fill="' + INK + '" d="' + skygge + '"/>' +
      '<path fill="' + KREM + '" d="' + KY + '"/>' +
      '<g clip-path="url(#ut-kropp)">' +
        '<path fill="' + GR + '" d="M276 566C330 548 372 574 440 562S560 546 612 562 690 568 740 554V920H276Z" transform="translate(5 3)"/>' + // the plate, out of register
        '<path fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" d="M292 566C334 551 372 575 438 564M470 558C520 550 560 550 604 561M640 566C664 569 684 565 704 560"/>' +
        '<path fill="' + GRM + '" d="' + raster(276, 556, 740, 920, 10, function (x, y) { return (x - 560) / 190 + (y - 760) / 420; }) + '"/>' +
        '<path fill="' + INK + '" d="' + raster(276, 556, 740, 920, 10, function (x, y) { return (x - 655) / 150 + (y - 830) / 330; }) + '"/>' +
        '<path fill="' + KREM + '" d="M304 592C301 582 322 576 324 590C327 660 321 760 325 846C324 860 309 858 307 846C302 770 308 680 304 592ZM309 876C311 869 325 871 324 879C322 887 308 885 309 876Z"/>' +
      '</g><clipPath id="ut-hals"><path clip-rule="evenodd" d="M0 0H1000V1000H0ZM324 480H676V530H324Z"/></clipPath><g clip-path="url(#ut-hals)">' + strek(KY, KI) + '</g>' + // no line across the open mouth
      '<path fill="' + INK + '" opacity=".9" d="M343 640L672 636L673 822C673 828 670 832 664 832L350 834Z"/>' + // label shadow, solid
      '<path fill="' + KREM + '" d="M334 642C334 632 340 627 350 627L650 625C660 625 665 631 665 641L666 808C666 819 660 824 650 824L351 826C340 826 334 820 334 810Z"/>' +
      '<path fill="' + GR + '" d="M340 634H663V652C655 652 656 664 648 664S642 654 633 654 626 682 616 682 609 655 598 655 590 668 581 668 574 654 562 654H440C430 654 431 672 421 672S412 654 402 654 396 690 385 690 377 655 366 655 356 662 340 660Z"/>' + // the drip the labels wear
      strek('M334 642C334 632 340 627 350 627L650 625C660 625 665 631 665 641L666 808C666 819 660 824 650 824L351 826C340 826 334 820 334 810Z', 'M339 643C339 636 344 632 351 632L649 631C656 631 660 635 660 642L660 807C660 814 656 818 649 818L352 821C344 821 339 816 339 809Z') +
      '<text x="502" y="760" text-anchor="middle" style="font:800 68px var(--display);fill:' + GRM + ';letter-spacing:-1.5px">Pistasjel</text>' +
      '<text x="499" y="757" text-anchor="middle" style="font:800 68px var(--display);fill:' + INK + ';letter-spacing:-1.5px">Pistasjel</text>' +
      '<text x="500" y="798" text-anchor="middle" style="font:500 18px var(--mono);fill:#5A3A1C;letter-spacing:5px">NØTTANROP</text>';
  }
  function lokk() {
    var r = '', i, x;
    for (i = 0; i < 27; i++) { // knurling: short brush strokes, closer and heavier towards the edges, as on a round lid
      x = 500 + 196 * Math.sin((i - 13) / 13 * 1.36); var b = 1.1 + 2.2 * Math.max(0, (x - 430) / 270), h = 452 + (i * 7 % 5);
      r += 'M' + (x - b).toFixed(1) + ' ' + h + 'Q' + (x + b * 1.6).toFixed(1) + ' ' + (h + 24) + ' ' + x.toFixed(1) + ' ' + (h + 46) + 'Q' + (x - b * 1.4).toFixed(1) + ' ' + (h + 22) + ' ' + (x - b).toFixed(1) + ' ' + h + 'Z';
    }
    return '<path fill="' + KOB + '" d="' + LY + '" transform="translate(3 2)"/>' +
      '<path fill="' + KOBL + '" d="M312 424C312 410 320 404 334 404L470 403C420 410 352 406 336 420C326 430 330 470 328 494L313 496Z"/>' +
      '<path fill="' + KOBM + '" d="' + raster(300, 398, 702, 504, 8, function (x, y) { return x > 682 && y < 412 ? 0 : (x - 520) / 190; }) + '"/>' +
      '<path fill="' + INK + '" d="' + raster(300, 398, 702, 504, 8, function (x, y) { return x > 682 && y < 412 ? 0 : (x - 640) / 120 + (y - 470) / 400; }) + r + '"/>' +
      '<path fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" d="M318 440C400 444 600 443 690 439"/>' +
      strek(LY, LI) +
      '<path fill="' + KOB + '" d="M290 507H712C722 508 722 527 711 528L291 529C281 528 280 508 290 507Z"/><path fill="' + KOBL + '" d="M298 511H470V516H298Z"/>' +
      '<path fill="' + INK + '" d="' + raster(560, 510, 716, 527, 7, function (x) { return (x - 580) / 160; }) + '"/>' +
      strek('M290 503L712 502C727 504 727 531 711 533L291 533C276 531 276 504 290 503Z', 'M292 510L710 509C718 511 718 524 709 526L292 527C284 526 284 511 292 510Z');
  }
  function tegn(k) {
    var l = k.ownerDocument.querySelector('.ut-glass .ut-lokk'); if (!l || k.getAttribute('data-trykk')) return;
    k.setAttribute('data-trykk', '1'); k.innerHTML = kropp(); l.innerHTML = lokk();
  }
  function start() {
    var k = d.querySelector('.ut-glass .ut-kroppen'); if (k) return tegn(k);
    var mo = new MutationObserver(function () { var e = d.querySelector('.ut-glass .ut-kroppen'); if (e) { mo.disconnect(); tegn(e); } });
    mo.observe(d.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 20000);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
