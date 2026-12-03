/* Nøttanrop foto.js: lysere risograf på fotografier.
   De gamle filtrene (riso-*, nh-riso-*) gjør bildet om til ren duotone: all farge ut, lysstyrken
   lagt på mørkt blekk, og en forskjøvet farveplate multiplisert oppå. Mørke bilder ble nesten svarte.
   Dette skriptet bygger hvert slikt filter om, og henter blekkfargene fra filteret selv:
     1. fotoets egne farger beholdes, litt friskere (metning 1.1)
     2. skyggene løftes varmt som på et falmet trykk (svart blir brunt, aldri dypere enn ~8 %), hvitt blir krem
     3. 15 % av duotonen blandes inn, og en svak forskjøvet plate (12 %) gir 1965-kanten
     4. papirtonen (#FBF7F3) multipliseres over, så hvitt blir kremhvitt
   Styrken kan justeres uten ny utgivelse: window.NAN_FOTO = { tone: .15, plate: .12, loft: .08, metning: 1.1 }. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var o = window.NAN_FOTO || {};
  var TONE = o.tone != null ? o.tone : 0.15;   // andel duotone
  var PLATE = o.plate != null ? o.plate : 0.12; // styrke på den forskjøvne platen
  var LOFT = o.loft != null ? o.loft : 0.08;    // svartpunkt
  var METNING = o.metning != null ? o.metning : 1.1; // litt friskere farger enn originalen

  function el(name, attrs, kids) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function funcs(r, g, b) {
    return [el('feFuncR', { type: 'table', tableValues: r }), el('feFuncG', { type: 'table', tableValues: g }), el('feFuncB', { type: 'table', tableValues: b })];
  }
  function first(fe, ch) {
    var f = fe && fe.querySelector('feFunc' + ch);
    return f ? parseFloat((f.getAttribute('tableValues') || '0').trim().split(/\s+/)[0]) : 0;
  }
  function ramp(from, to, steps) { // fra blekk til papir, med løftet midttone
    var curve = [0, 0.42, 0.7, 0.88, 1];
    return curve.map(function (t) { return (from + (to - from) * t).toFixed(3); }).join(' ');
  }

  function lys(f) {
    if (f.getAttribute('data-nan-lys')) return;
    var ct = f.querySelectorAll('feComponentTransfer');
    if (ct.length < 2) return;
    var ink = ['R', 'G', 'B'].map(function (c) { return first(ct[0], c); });
    var pl = ['R', 'G', 'B'].map(function (c) { return first(ct[1], c); });
    var paper = [251 / 255, 247 / 255, 243 / 255];
    // Varm, falmet kurve: svart løftes mot brunt (R mer enn B), hvitt blir kremhvitt.
    var l = LOFT, kurve = function (svart, hvit, mid) {
      return [0, .2, .4, .6, .8, 1].map(function (x) {
        var y = Math.pow(x, mid); return (svart + (hvit - svart) * y).toFixed(3);
      }).join(' ');
    };
    var liftR = kurve(l + .02, 1, .76), liftG = kurve(l, .985, .78), liftB = kurve(Math.max(0, l - .025), .94, .83);
    var plateTab = function (i) { return [pl[i], pl[i], pl[i] + (1 - pl[i]) * .25, pl[i] + (1 - pl[i]) * .6, pl[i] + (1 - pl[i]) * .9, 1].map(function (v) { return v.toFixed(3); }).join(' '); };
    while (f.firstChild) f.removeChild(f.firstChild);
    [
      el('feComponentTransfer', { 'in': 'SourceGraphic', result: 'lys' }, funcs(liftR, liftG, liftB)),
      el('feColorMatrix', { 'in': 'lys', type: 'saturate', values: String(METNING), result: 'farge' }),
      el('feColorMatrix', { 'in': 'lys', type: 'matrix', values: '.3 .55 .15 0 0  .3 .55 .15 0 0  .3 .55 .15 0 0  0 0 0 1 0', result: 'L' }),
      el('feComponentTransfer', { 'in': 'L', result: 'duo' }, funcs(ramp(ink[0], paper[0]), ramp(ink[1], paper[1]), ramp(ink[2], paper[2]))),
      el('feComposite', { 'in': 'farge', in2: 'duo', operator: 'arithmetic', k1: 0, k2: (1 - TONE).toFixed(3), k3: TONE.toFixed(3), k4: 0, result: 'blandet' }),
      el('feComponentTransfer', { 'in': 'L', result: 'p0' }, funcs(plateTab(0), plateTab(1), plateTab(2))),
      el('feOffset', { 'in': 'p0', dx: 2.5, dy: 1.5, result: 'p' }),
      el('feComposite', { 'in': 'blandet', in2: 'p', operator: 'arithmetic', k1: PLATE.toFixed(3), k2: (1 - PLATE).toFixed(3), k3: 0, k4: 0, result: 'trykk' }),
      el('feFlood', { 'flood-color': '#FBF7F3', result: 'papir' }),
      el('feBlend', { 'in': 'trykk', in2: 'papir', mode: 'multiply', result: 'ut' }),
      el('feComposite', { 'in': 'ut', in2: 'SourceGraphic', operator: 'in' })
    ].forEach(function (c) { f.appendChild(c); });
    f.setAttribute('data-nan-lys', '1');
  }

  function alle() { document.querySelectorAll('filter[id*="riso"]').forEach(lys); }
  alle();
  document.addEventListener('DOMContentLoaded', alle);
  window.addEventListener('load', alle);
  // om-oss.js og andre skript setter inn filtrene sine selv; fang dem når de kommer.
  if ('MutationObserver' in window) {
    var mo = new MutationObserver(alle);
    mo.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('load', function () { setTimeout(function () { mo.disconnect(); }, 4000); });
  }
  // Halvtone-rasteret over Om oss-bildene var for tungt; behold et snev.
  var s = document.createElement('style');
  s.textContent = '.oo-ph.oo-is-riso button:after{opacity:.06!important}';
  document.head.appendChild(s);
  window.NanFoto = { lys: lys, alle: alle };
})();
