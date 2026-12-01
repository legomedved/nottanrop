/*
 * Nøttanrop handel 1.0.0: buy buttons that send the customer to Shopify checkout.
 *
 * On /produkt/<slug> pages for products on sale, it replaces "Si ifra når vi åpner"
 * with size choices and a "Kjøp" button. The button opens a Shopify cart permalink
 * (https://<store>/cart/<variant>:<qty>), which goes straight to checkout.
 * Products not listed in SALG (the teasers) are left untouched.
 *
 * Off until AKTIV is true. Preview on staging with ?handel in the URL.
 * Variant IDs and prices come from the Shopify store (checked 1 Dec 2026).
 */
(function () {
  'use strict';

  var AKTIV = false;
  var BUTIKK = 'https://9hf0uh-u7.myshopify.com';

  var SALG = {
    mandelykke: [
      { vekt: '230 g', id: '48815643033845', pris: 119 },
      { vekt: '350 g', id: '48815643066613', pris: 179 },
      { vekt: '700 g', id: '67895761010933', pris: 329 }
    ],
    sunntella: [
      { vekt: '230 g', id: '48815643099381', pris: 149 },
      { vekt: '350 g', id: '48815643132149', pris: 219 },
      { vekt: '700 g', id: '67895754588405', pris: 409 }
    ],
    cashewdrom: [
      { vekt: '230 g', id: '48815643164917', pris: 139 },
      { vekt: '350 g', id: '48815643197685', pris: 209 }
    ]
  };

  var preview = /[?&]handel/.test(location.search);
  if (!AKTIV && !preview) return;

  var m = location.pathname.match(/^\/produkt\/([^\/?#]+)/);
  if (!m || !SALG[m[1]]) return;
  var varianter = SALG[m[1]];

  var css =
    '.nan-handel{display:flex;flex-direction:column;gap:.9rem;align-items:flex-start}' +
    '.nan-handel_vekter{display:flex;flex-wrap:wrap;gap:.5rem;border:0;margin:0;padding:0}' +
    '.nan-handel_vekter legend{font:500 .8125rem/1.3 "DM Mono",monospace;letter-spacing:.04em;margin-bottom:.4rem;padding:0}' +
    '.nan-handel_vekt{position:relative}' +
    '.nan-handel_vekt input{position:absolute;opacity:0;width:1px;height:1px}' +
    '.nan-handel_vekt span{display:inline-flex;align-items:center;padding:.55rem 1rem;border:2px solid #5A3A1C;border-radius:999px;' +
    'background:#FBF7F3;color:#5A3A1C;font:500 1rem/1.2 "DM Sans",sans-serif;cursor:pointer;min-height:44px;box-sizing:border-box}' +
    '.nan-handel_vekt input:checked+span{background:#5A3A1C;color:#FBF7F3}' +
    '.nan-handel_vekt span b{font-weight:500;color:inherit}' +
    '.nan-handel_vekt input:focus-visible+span{outline:3px solid #5A3A1C;outline-offset:2px}' +
    '.nan-handel_kjop{display:inline-flex;align-items:center;gap:.5rem}';

  function bygg() {
    var actions = document.querySelector('.section-produkt-hero_actions');
    if (!actions || actions.querySelector('.nan-handel')) return;

    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var wait = actions.querySelector('a[href="#Footer-Contact-Form"]');
    var knappKlasse = wait ? wait.className : 'section-produkt-hero_button';

    var box = document.createElement('div');
    box.className = 'nan-handel';

    var fs = document.createElement('fieldset');
    fs.className = 'nan-handel_vekter';
    var lg = document.createElement('legend');
    lg.textContent = 'Velg størrelse';
    fs.appendChild(lg);

    var kjop = document.createElement('a');
    kjop.className = knappKlasse + ' nan-handel_kjop';
    kjop.rel = 'nofollow';

    function velg(v) {
      kjop.href = BUTIKK + '/cart/' + v.id + ':1';
      kjop.textContent = 'Kjøp ' + v.vekt + ' – ' + v.pris + ' kr';
      kjop.setAttribute('aria-label', 'Kjøp ' + v.vekt + ' for ' + v.pris + ' kroner. Går videre til kassen.');
    }

    varianter.forEach(function (v, i) {
      var lab = document.createElement('label');
      lab.className = 'nan-handel_vekt';
      var inp = document.createElement('input');
      inp.type = 'radio';
      inp.name = 'nan-vekt';
      inp.value = v.id;
      if (i === 0) inp.checked = true;
      inp.addEventListener('change', function () { velg(v); });
      var sp = document.createElement('span');
      var b = document.createElement('b');
      b.textContent = v.vekt + ' · ' + v.pris + ' kr';
      sp.appendChild(b);
      lab.appendChild(inp);
      lab.appendChild(sp);
      fs.appendChild(lab);
    });

    velg(varianter[0]);
    box.appendChild(fs);
    box.appendChild(kjop);

    if (wait) wait.replaceWith(box);
    else actions.insertBefore(box, actions.firstChild);

    var note = document.querySelector('.section-produkt-hero_note');
    if (note && /åpner/i.test(note.textContent)) note.style.display = 'none';

    var pris = document.querySelector('.section-produkt-hero_price-value');
    if (pris) pris.textContent = String(varianter[0].pris);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bygg);
  else bygg();
})();
