/* Nøttanrop · handlekurv.js
 * Webflow is the shop window; Shopify is the till.
 *
 * - Product pages (/produkt/<slug>): the hero's action row (.section-produkt-hero_actions) gets
 *   size chips with live Shopify prices, a quantity stepper and "Legg i kurven".
 * - Every page: a round floating basket (top right, mirroring the menu button; shown once something is in the cart
 *   and the menu basket has scrolled away) and a drawer.
 * - "Til kassen" sends the buyer to Shopify's own checkout (cart.checkoutUrl).
 *
 * Prices, stock and the cart itself live in Shopify (Storefront API). Nothing about price is
 * trusted from the page. The cart id is kept in localStorage, so the cart survives a reload.
 *
 * Config: window.NAN_SHOP = { domain, token, apen } set before this script (registered script
 * "nanshopcfg" in the Webflow head). apen: false keeps the shop closed; ?butikk previews it. The Storefront token is a *public* token, made to sit in a web page.
 *
 * Debug: ?kurv in the URL logs every Storefront call.
 */
(function () {
  'use strict';
  if (window.NanKurv) return;
  function gram(t) { return String(t).replace(/(\d)\s*g$/i, '$1 g'); }

  var CFG = window.NAN_SHOP || {};
  var DOMAIN = CFG.domain || '9hf0uh-u7.myshopify.com';
  var TOKEN = CFG.token || '';
  var API = 'https://' + DOMAIN + '/api/2025-10/graphql.json';
  var KEY = 'nan-kurv-id';
  var DEBUG = /[?&]kurv/.test(location.search);
  var d = document;
  var IKON = 'https://cdn.jsdelivr.net/gh/legomedved/nottanrop@8811e92480065b977c7fbbc99d0c03f0bb75d205/webflow/butikk/ikoner/nan-emb-kurv.svg'; // riso basket emblem, same print language as the menu emblems (tools/kurv-ikon.py)
  /* Webflow slug -> Shopify handle, and the sizes that are for sale on the site.
     The buy box shows only what is in stock now, new and old labels in one row, light to heavy (visStorrelser).
     Nothing in stock: the sizes Shopify sells as a preorder, with «Forhåndsbestill». A size missing from Shopify
     is simply not shown.
     gamle: the last jars with the old label (85/100/230/350 g; 120 g replaced 100 g on 28.12.2026). Shown ONLY while in stock (never as a preorder), so
     they disappear by themselves when sold out. Draft them in Shopify afterwards to tidy up. */
  var PRODUKTER = CFG.produkter || {
    'mandelykke':              { handle: 'mandelykke',              storrelser: ['120g', '250g', '400g', '700g'], gamle: ['85g', '100g', '230g', '350g'] },
    'sunntella':               { handle: 'sunntella',               storrelser: ['120g', '250g', '400g', '700g'], gamle: ['85g', '100g', '230g', '350g'] },
    'cashewdrom':              { handle: 'cashewdrom',              storrelser: ['120g', '250g', '400g'], gamle: ['85g', '100g', '230g', '350g'] },
    'cashewdrom-med-jordbaer': { handle: 'cashewdrom-med-jordbaer', storrelser: ['120g', '250g'], gamle: ['85g', '100g', '230g'] },
    'cashewdrom-med-matcha':   { handle: 'cashewdrom-med-matcha',   storrelser: ['120g', '250g'], gamle: ['85g', '100g', '230g'] },
    'pistasjel':               { handle: 'pistasjkrem',             storrelser: ['120g', '250g'], gamle: ['100g'] },
    'gledespakke':             { handle: 'gledespakke',             storrelser: ['3×250g', '3×400g'] },
    'gledespakke-cashew':      { handle: 'gledespakke-cashew',      storrelser: ['3×250g'] }
  };

  /* ---------- Decisions (pure; tested by tools/kurv-logikk-test.js) ---------- */
  // What goes with what (Webflow slugs), three per product, in order. Product pages read this too (NanKurv.PAR).
  var PAR = slaSammen({
    'mandelykke':              ['sunntella', 'cashewdrom', 'gledespakke'],
    'sunntella':               ['mandelykke', 'cashewdrom-med-jordbaer', 'gledespakke'],
    'cashewdrom':              ['cashewdrom-med-jordbaer', 'cashewdrom-med-matcha', 'gledespakke-cashew'],
    'cashewdrom-med-jordbaer': ['cashewdrom-med-matcha', 'cashewdrom', 'gledespakke-cashew'],
    'cashewdrom-med-matcha':   ['cashewdrom-med-jordbaer', 'pistasjel', 'gledespakke-cashew'],
    'pistasjel':               ['cashewdrom-med-matcha', 'mandelykke', 'sunntella'],
    'gledespakke':             ['gledespakke-cashew', 'pistasjel', 'cashewdrom-med-jordbaer'],
    'gledespakke-cashew':      ['gledespakke', 'pistasjel', 'mandelykke']
  }, CFG.par);
  function slaSammen(std, egen) {
    var ut = {}, k;
    for (k in std) ut[k] = std[k];
    if (egen && typeof egen === 'object' && !Array.isArray(egen))
      for (k in egen) if (Array.isArray(egen[k]) && egen[k].every(function (x) { return typeof x === 'string'; })) ut[k] = egen[k];
    return ut;
  }
  // Free Standard shipping in Norway from this subtotal. Shopify must match: an automatic free-shipping discount
  // (≥ 1 000 kr) ends 25 Dec 00:00; the 1 200 kr rate stays. Override with NAN_SHOP.fraktfri (number or schedule).
  // merke: words after the amount in the top bar while that entry runs («Fri frakt over 1 000 kr til jul»)
  // From 1 Jan 2027 (Lego 28.12.2026): 99 kr flat per order, no free-shipping threshold (belop 0) until it returns before Easter.
  var FRAKTFRI = [{ til: '2026-12-25T00:00:00+01:00', belop: 1000, merke: 'til jul' }, { til: '2027-01-01T00:00:00+01:00', belop: 1200 }, { belop: 0 }];
  var FRAKTPRIS = [{ til: '2027-01-01T00:00:00+01:00', kr: 75 }, { kr: 99 }];
  function fraktKr(now, fast) {
    if (typeof fast === 'number' && isFinite(fast) && fast >= 0) return fast;
    for (var i = 0; i < FRAKTPRIS.length; i++) if (!FRAKTPRIS[i].til || now < new Date(FRAKTPRIS[i].til)) return FRAKTPRIS[i].kr;
    return FRAKTPRIS[FRAKTPRIS.length - 1].kr;
  }
  function aktivPost(now, plan) {
    if (!gyldigPlan(plan)) plan = FRAKTFRI;
    if (typeof plan === 'number') return { belop: plan };
    for (var i = 0; i < plan.length; i++) if (!plan[i].til || now < new Date(plan[i].til)) return plan[i];
    return plan[plan.length - 1];
  }
  function fraktfriBelop(now, plan) { return aktivPost(now, plan).belop; }
  function tall(n) { return Math.round(n).toLocaleString('nb-NO'); }
  function toppTekst(now, plan, frakt) {
    var p = aktivPost(now, plan);
    if (!(p.belop > 0)) return 'Frakt ' + tall(frakt != null ? frakt : fraktKr(now)) + ' kr per ordre';
    return 'Fri frakt over ' + tall(p.belop) + ' kr' + (typeof p.merke === 'string' && p.merke ? ' ' + p.merke : '');
  }
  // the line under «Legg i kurven»
  function kjopTekst(subtotal, terskel, frakt) {
    if (!(terskel > 0)) return 'Frakt ' + tall(frakt) + ' kr per ordre (Norge).';
    if (!(subtotal > 0)) return 'Fri frakt over ' + tall(terskel) + ' kr (Norge), ellers ' + tall(frakt) + ' kr.';
    var gap = terskel - subtotal;
    return gap > 0 ? 'Du er ' + tall(gap) + ' kr unna fri frakt.' : 'Du har fri frakt.';
  }
  function gyldigPlan(p) {
    if (typeof p === 'number') return isFinite(p) && p >= 0;
    if (!Array.isArray(p) || !p.length) return false;
    return p.every(function (e) {
      return e && typeof e.belop === 'number' && isFinite(e.belop) && e.belop >= 0 && (e.til == null || !isNaN(new Date(e.til).getTime()));
    });
  }
  function slugFraHandle(handle, produkter) {
    produkter = produkter || PRODUKTER;
    for (var s in produkter) if (produkter[s].handle === handle) return s;
    return null;
  }
  // Up to two paired products not in the cart. Smallest available size; if one size alone reaches the threshold,
  // the cheapest such size, marked tilFriFrakt.
  function velgForslag(o) {
    var i, j, liste = [], ut = [];
    for (i = 0; i < o.cartSlugs.length; i++) {
      var par = o.par[o.cartSlugs[i]] || [];
      for (j = 0; j < par.length; j++)
        if (o.cartSlugs.indexOf(par[j]) < 0 && liste.indexOf(par[j]) < 0) liste.push(par[j]);
    }
    var gap = o.terskel - o.subtotal;
    for (i = 0; i < liste.length && ut.length < 2; i++) {
      var kand = o.kandidater[liste[i]];
      if (!kand) continue;
      var vs = kand.varianter.filter(function (x) { return x.tilgjengelig; })
        .sort(function (a, b) { return a.pris - b.pris; });
      if (!vs.length) continue;
      var valgt = vs[0], fri = false;
      if (gap > 0) for (j = 0; j < vs.length; j++) if (vs[j].pris >= gap) { valgt = vs[j]; fri = true; break; }
      ut.push({ slug: liste[i], handle: kand.handle, tittel: kand.tittel, bilde: kand.bilde, variant: valgt, tilFriFrakt: fri });
    }
    return ut;
  }
  // grams in a size title: «85 g», «700g», «3 × 250 g», «1 kg»
  function vekt(t) {
    var m = String(t).replace(/\s/g, '').toLowerCase().match(/^(?:(\d+)[x×])?(\d+(?:[.,]\d+)?)(kg|g)$/);
    if (!m) return Infinity;
    return (m[1] ? +m[1] : 1) * parseFloat(m[2].replace(',', '.')) * (m[3] === 'kg' ? 1000 : 1);
  }
  // varianter: [{ tittel, tilgjengelig (in stock now), forhand (can be preordered) }]
  function visStorrelser(varianter) {
    var etter = function (a, b) { return vekt(a.tittel) - vekt(b.tittel); };
    var lager = varianter.filter(function (v) { return v.tilgjengelig; }).sort(etter);
    if (lager.length) return { modus: 'lager', varianter: lager };
    var pre = varianter.filter(function (v) { return v.forhand; }).sort(etter);
    return pre.length ? { modus: 'forhand', varianter: pre } : { modus: 'tom', varianter: [] };
  }
  window.NanKurvLogikk = { PAR: PAR, visStorrelser: visStorrelser, fraktfriBelop: fraktfriBelop, toppTekst: toppTekst, kjopTekst: kjopTekst, fraktKr: fraktKr, slugFraHandle: slugFraHandle, velgForslag: velgForslag };

  // no token yet = shop not connected: change nothing on the page
  if (!TOKEN) { if (DEBUG) console.warn('[kurv] window.NAN_SHOP.token mangler'); return; }
  // the shop opens with window.NAN_SHOP.apen = true. Before that, ?butikk on any URL previews it for this tab
  // (?butikk=av turns the preview off again).
  var PREVIEW = 'nan-butikk-forhandsvisning';
  try {
    if (/[?&]butikk=av/.test(location.search)) sessionStorage.removeItem(PREVIEW);
    else if (/[?&]butikk/.test(location.search)) sessionStorage.setItem(PREVIEW, '1');
  } catch (e) {}
  var preview = false; try { preview = sessionStorage.getItem(PREVIEW) === '1'; } catch (e) {}
  if (!CFG.apen && !preview) return;

  /* ---------- Storefront API ---------- */
  var LINES = 'id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } } ' +
    'lines(first: 50) { nodes { id quantity cost { totalAmount { amount currencyCode } } ' +
    'merchandise { ... on ProductVariant { id title product { title handle } image { url(transform: { maxWidth: 160 }) altText } } } } }';

  function gql(query, variables) {
    if (!TOKEN) return Promise.reject(new Error('Mangler Storefront-token (window.NAN_SHOP.token)'));
    return fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': TOKEN },
      body: JSON.stringify({ query: query, variables: variables || {} })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (DEBUG) console.log('[kurv]', query.slice(0, 40), variables, j);
      if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
      return j.data;
    });
  }
  var warn = null; // Shopify reports "out of stock" as a warning on an otherwise successful cart
  function userErr(res) {
    var e = res && res.userErrors && res.userErrors[0];
    if (e) throw new Error(e.message);
    warn = res && res.warnings && res.warnings[0] || null;
    return res.cart;
  }

  var cart = null, uid = 0;
  function getId() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setId(id) { try { id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY); } catch (e) {} }

  function load() {
    var id = getId();
    if (!id) return Promise.resolve(null);
    return gql('query($id: ID!) { cart(id: $id) { ' + LINES + ' } }', { id: id }).then(function (data) {
      // a cart that was checked out (or expired) comes back null: start fresh next time
      if (!data.cart) setId(null);
      return data.cart;
    });
  }
  function add(variantId, qty) {
    var id = getId(), lines = [{ merchandiseId: variantId, quantity: qty }];
    var p = id
      ? gql('mutation($id: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $id, lines: $lines) { cart { ' + LINES + ' } userErrors { message } warnings { code message } } }', { id: id, lines: lines })
          .then(function (data) { return userErr(data.cartLinesAdd); })
      : Promise.resolve(null);
    return p.then(function (c) {
      if (c) return c;
      return gql('mutation($lines: [CartLineInput!]!) { cartCreate(input: { lines: $lines }) { cart { ' + LINES + ' } userErrors { message } warnings { code message } } }', { lines: lines })
        .then(function (data) { var nc = userErr(data.cartCreate); setId(nc.id); return nc; });
    }).then(function (c) {
      if (warn) { var w = warn; warn = null; render(c); var err = new Error(w.message); err.lager = true; throw err; }
      return c;
    });
  }
  function update(lineId, qty) {
    var id = getId();
    if (qty < 1) {
      return gql('mutation($id: ID!, $ids: [ID!]!) { cartLinesRemove(cartId: $id, lineIds: $ids) { cart { ' + LINES + ' } userErrors { message } } }', { id: id, ids: [lineId] })
        .then(function (data) { return userErr(data.cartLinesRemove); });
    }
    return gql('mutation($id: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $id, lines: $lines) { cart { ' + LINES + ' } userErrors { message } } }', { id: id, lines: [{ id: lineId, quantity: qty }] })
      .then(function (data) { return userErr(data.cartLinesUpdate); });
  }
  function product(handle) {
    return gql('query($h: String!) { product(handle: $h) { title variants(first: 20) { nodes { id title availableForSale currentlyNotInStock quantityAvailable price { amount currencyCode } metafield(namespace: "custom", key: "forhandsbestilling") { value } components(first: 5) { nodes { productVariant { currentlyNotInStock metafield(namespace: "custom", key: "forhandsbestilling") { value } } } } } } } }', { h: handle })
      .then(function (data) { return data.product; })
      .catch(function () {
        // quantityAvailable needs an extra scope; retry without it
        return gql('query($h: String!) { product(handle: $h) { title variants(first: 20) { nodes { id title availableForSale currentlyNotInStock price { amount currencyCode } } } } }', { h: handle })
          .then(function (data) { return data.product; });
      });
  }

  /* ---------- helpers ---------- */
  function kr(m) {
    var n = Math.round(parseFloat(m.amount));
    return n.toLocaleString('nb-NO') + ' kr';
  }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- styles: 1965 print, cream paper, brown key ink, orange plate ---------- */
  var CSS = [
    /* the cart's own names: --k-ink and --k-paper belong to the card system (kort.css), and this sheet loads after it */
    ':root{--kurv-ink:#4c240c;--kurv-paper:#fffcfb;--kurv-cream:#fbf3e8;--kurv-orange:#ff7a2a;--kurv-red:#e23c2e}',
    '.nan-kjop{display:flex;flex-direction:column;gap:1rem;align-items:flex-start}',
    '.nan-kjop_label{font:700 .78rem/1 Dmmono,"DM Mono",monospace;letter-spacing:.08em;text-transform:uppercase;opacity:.85;margin:0}',
    '.nan-kjop_sizes{display:flex;flex-wrap:wrap;gap:.6rem;border:0;padding:0;margin:0}',
    '.nan-kjop_size{position:relative;cursor:pointer}',
    '.nan-kjop_size input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}',
    '.nan-kjop_size span{display:flex;flex-direction:column;align-items:center;gap:.15rem;min-width:5.5rem;min-height:44px;padding:.6rem .9rem;border:2.5px solid currentColor;border-radius:999px;font:700 1rem/1 Dmmono,"DM Mono",monospace;background:rgba(255,252,251,.18);transition:background-color .2s,color .2s,transform .25s cubic-bezier(.34,1.56,.64,1)}',
    '.nan-kjop_size small{font-size:.78rem;font-weight:400;opacity:.9}',
    /* lansering.js recolours small hero text inline after load; text-fill-color keeps the chosen chip readable */
    '.nan-kjop_size input:checked+span,.nan-kjop_size input:checked+span small{-webkit-text-fill-color:#fffcfb}',
    '.nan-kjop_size input:checked+span{background:var(--kurv-ink);color:var(--kurv-paper);border-color:var(--kurv-ink);box-shadow:3px 3px 0 var(--kurv-orange);transform:rotate(-1.5deg)}',
    '.nan-kjop_size input:focus-visible+span{outline:3px solid var(--kurv-ink);outline-offset:3px}',
    '.nan-kjop_size input:disabled+span{opacity:.45;text-decoration:line-through;cursor:not-allowed}',
    '.nan-kjop_row{display:flex;flex-wrap:wrap;gap:.8rem;align-items:center}',
    '.nan-antall{display:inline-flex;align-items:center;border:2.5px solid currentColor;border-radius:999px;min-height:48px}',
    '.nan-antall button{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;font:700 1.2rem/1 Dmmono,"DM Mono",monospace;border-radius:50%}',
    '.nan-antall button:focus-visible{outline:3px solid currentColor;outline-offset:-3px}',
    '.nan-antall output{min-width:2ch;text-align:center;font:700 1rem/1 Dmmono,"DM Mono",monospace}',
    '.nan-kjop_add{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:.6rem;min-height:52px;padding:.85rem 1.6rem;border-radius:999px;background:var(--kurv-ink);color:var(--kurv-paper);font:700 1.05rem/1 Dmmono,"DM Mono",monospace;box-shadow:4px 4px 0 var(--kurv-orange);transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .25s}',
    '.nan-kjop_add:hover{transform:translate(-1px,-2px) rotate(-.6deg);box-shadow:6px 6px 0 var(--kurv-orange)}',
    '.nan-kjop_add:focus-visible{outline:3px solid var(--kurv-ink);outline-offset:4px}',
    '.nan-kjop_add[disabled]{opacity:.55;cursor:wait}',
    '.nan-kjop_size.is-forhand span small{font-weight:700}',
    '.nan-kjop_forhand{margin:0;max-width:34rem;font:400 .9rem/1.45 Dmmono,"DM Mono",monospace;padding:.7rem .9rem;border:2px dashed currentColor;border-radius:.9rem}',
    '.nan-kjop_forhand[hidden]{display:none}',
    '.nan-topbar-frakt{margin-left:1.3em!important}',
    '.nan-kjop_frakt{margin:0;font:400 .9rem/1.35 Dmmono,"DM Mono",monospace}',
    '.nan-kjop_msg{margin:0;font:400 .9rem/1.35 Dmmono,"DM Mono",monospace;min-height:1.35em}',
    '.nan-kjop_msg a{color:inherit!important;-webkit-text-fill-color:currentColor;text-decoration:underline;text-underline-offset:3px;font-weight:700}',
    /* cart pill */
    '.nan-kurv-knapp{all:unset;box-sizing:border-box;position:fixed;right:58px;top:16px;z-index:2147483100;cursor:pointer;display:grid;place-items:center;width:52px;height:52px;border-radius:999px;background:#fffcfb;box-shadow:0 6px 18px rgba(90,58,28,.18);opacity:0;visibility:hidden;transform:translateY(-14px) scale(.85);transition:opacity .3s ease,transform .45s cubic-bezier(.34,1.56,.64,1),visibility 0s linear .45s}',
    '.nan-kurv-knapp.is-on:not(.is-nav){opacity:1;visibility:visible;transform:none;transition:opacity .3s ease,transform .45s cubic-bezier(.34,1.56,.64,1),visibility 0s}',
    '.nan-kurv-knapp.is-on:not(.is-nav):hover{transform:translateY(-2px) rotate(-6deg)}',
    '.nan-kurv-knapp:focus-visible{outline:3px solid var(--kurv-ink);outline-offset:3px}',
    '.nan-kurv-knapp img{width:36px;height:36px;object-fit:contain;margin:0}',
    '.nan-kurv-knapp b{position:absolute;top:-4px;right:-6px;min-width:1.35rem;height:1.35rem;padding:0 .3rem;border-radius:999px;display:grid;place-items:center;background:var(--kurv-orange);color:var(--kurv-ink);font:700 .75rem/1 Dmmono,"DM Mono",monospace;box-shadow:2px 2px 0 var(--kurv-ink)}',
    '@media (max-width:767px){.nan-kurv-knapp{right:16px;top:12px;width:48px;height:48px}.nan-kurv-knapp img{width:32px;height:32px}}',
    '.nan-kurv-knapp.is-bump{animation:nanKurvBump .6s cubic-bezier(.34,1.56,.64,1)}',
    '@keyframes nanKurvBump{30%{transform:scale(1.12) rotate(-4deg)}}',
    /* drawer */
    '.nan-kurv{position:fixed;inset:0;z-index:2147483200;display:none}',
    '.nan-kurv.is-open{display:block}',
    '.nan-kurv_bg{position:absolute;inset:0;background:rgba(27,17,8,.45)}',
    '.nan-kurv_panel{position:absolute;top:0;right:0;bottom:0;width:min(26rem,100%);display:flex;flex-direction:column;isolation:isolate;background:var(--kurv-cream);color:var(--kurv-ink);box-shadow:-8px 0 0 var(--kurv-orange),-20px 0 50px rgba(27,17,8,.35);animation:nanKurvInn .45s cubic-bezier(.18,.84,.24,1)}',
    '@keyframes nanKurvInn{from{transform:translateX(100%)}}',
    '.nan-kurv_head{display:flex;align-items:center;justify-content:space-between;padding:1.4rem 1.4rem 1rem;border-bottom:3px solid var(--kurv-ink)}',
    '.nan-kurv_head h2{margin:0;font:700 2rem/1 Recoleta,Georgia,serif;text-shadow:3px 2px 0 rgba(226,60,46,.35)}',
    '.nan-kurv_close{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;font:700 1.6rem/1 Dmmono,monospace}',
    '.nan-kurv_close:focus-visible{outline:3px solid var(--kurv-ink)}',
    '.nan-kurv_body{flex:1;overflow:auto}',
    '.nan-kurv_list{list-style:none;margin:0;padding:.6rem 1.4rem}',
    '.nan-kurv_forslag{margin:0 1.4rem 1rem;padding:.9rem 1rem;border:2px dashed rgba(76,36,12,.45);border-radius:14px;background:var(--kurv-paper)}.nan-kurv_forslag[hidden]{display:none}',
    '.nan-kurv_forslag h3{margin:0 0 .5rem;font:700 .8rem/1.2 Dmmono,"DM Mono",monospace;letter-spacing:.06em;text-transform:uppercase}',
    '.nan-kurv_forslag ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.6rem}',
    '.nan-kurv_forslag-rad{display:grid;grid-template-columns:2.6rem 1fr auto;gap:.7rem;align-items:center}',
    '.nan-kurv_forslag-rad img{width:2.6rem;height:2.6rem;object-fit:contain;transform:rotate(-5deg)}',
    '.nan-kurv_forslag-rad h4{margin:0;font:700 .95rem/1.15 Recoleta,Georgia,serif}',
    '.nan-kurv_forslag-rad p{margin:.1rem 0 0;font:400 .78rem/1.3 Dmmono,"DM Mono",monospace}',
    '.nan-kurv_tag{display:inline-block;margin-left:.4rem;padding:.05rem .45rem;border-radius:999px;background:var(--kurv-orange);color:var(--kurv-ink);font-weight:700}',
    '.nan-kurv_pluss{all:unset;box-sizing:border-box;cursor:pointer;width:40px;height:40px;border:2px solid var(--kurv-ink);border-radius:50%;display:grid;place-items:center;font:700 1.3rem/1 Dmmono,"DM Mono",monospace;background:var(--kurv-cream);box-shadow:2px 2px 0 var(--kurv-orange)}',
    '.nan-kurv_pluss:focus-visible{outline:3px solid var(--kurv-ink);outline-offset:3px}',
    '.nan-kurv_line{display:grid;grid-template-columns:3.6rem 1fr auto;gap:.9rem;align-items:center;padding:1rem 0;border-bottom:1.5px dashed rgba(76,36,12,.35)}',
    '.nan-kurv_line img{width:3.6rem;height:3.6rem;object-fit:contain;transform:rotate(-5deg);filter:drop-shadow(2px 3px 0 rgba(43,22,8,.2))}',
    '.nan-kurv_line h3{margin:0 0 .2rem;font:700 1.1rem/1.15 Recoleta,Georgia,serif}',
    '.nan-kurv_line p{margin:0;font:400 .85rem/1.3 Dmmono,"DM Mono",monospace}',
    '.nan-kurv_line .nan-antall{min-height:40px;margin-top:.45rem;border-width:2px}',
    '.nan-kurv_line .nan-antall button{width:38px;height:38px}',
    '.nan-kurv_sum{font:700 1rem/1 Dmmono,"DM Mono",monospace;white-space:nowrap}',
    '.nan-kurv_panel::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:var(--nan-grain,none) 0 0/220px 220px;opacity:.16;mix-blend-mode:multiply}',
    '.nan-kurv_head h2{display:flex;align-items:center;gap:.55rem}',
    '.nan-kurv_head h2 img{width:2.6rem;height:2.6rem;transform:rotate(-6deg)}',
    '.nan-kurv_tom{padding:2.4rem 0;text-align:center;font:400 1rem/1.5 Dmmono,"DM Mono",monospace}',
    '.nan-kurv_tom img{display:block;width:7.5rem;height:7.5rem;margin:0 auto 1rem;transform:rotate(-5deg)}',
    '.nan-kurv_tom a{color:inherit}',
    '.nan-kurv_foot{padding:1.2rem 1.4rem 1.6rem;border-top:3px solid var(--kurv-ink);display:flex;flex-direction:column;gap:.8rem}',
    '.nan-kurv_total{display:flex;justify-content:space-between;font:700 1.15rem/1 Dmmono,"DM Mono",monospace}',
    '.nan-kurv_note{margin:0;font:400 .8rem/1.4 Dmmono,"DM Mono",monospace;color:var(--kurv-ink)}',
    '.nan-kurv_frakt{display:flex;flex-direction:column;gap:.45rem}.nan-kurv_frakt[hidden]{display:none}',
    '.nan-kurv_frakttekst{margin:0;font:700 .9rem/1.3 Dmmono,"DM Mono",monospace;color:var(--kurv-ink)}',
    '.nan-kurv_bar{height:12px;border:2px solid var(--kurv-ink);border-radius:999px;background:var(--kurv-paper);overflow:hidden}',
    '.nan-kurv_bar>i{display:block;height:100%;width:0;background:var(--kurv-orange);transition:width .45s cubic-bezier(.18,.84,.24,1)}',
    '@media (prefers-reduced-motion:reduce){.nan-kurv_bar>i{transition:none}}',
    /* the basket in the menu: Webflow's old cart button (nav-cart_button), now opening this cart */
    'html .w-commerce-commercecartwrapper{display:block!important}',
    'html .w-commerce-commercecartcontainerwrapper{display:none!important}',
    '.nan-nav-kurv{position:relative;display:inline-flex!important;align-items:center;justify-content:center;width:3.6rem;height:3.6rem;margin-right:.75rem;border-radius:999px;background:#fff6f0;box-shadow:0 6px 18px rgba(90,58,28,.18);transition:transform .35s cubic-bezier(.34,1.56,.64,1)}',
    '.nan-nav-kurv:hover{transform:translateY(-2px) rotate(-6deg)}',
    '.nan-nav-kurv:focus-visible{outline:3px solid var(--kurv-ink);outline-offset:3px}',
    '.nan-nav-kurv .nav-cart_icon-wrapper{width:2.5rem;height:2.5rem;margin:0}',
    '.nan-nav-kurv .nav-cart_icon-wrapper img{width:100%;height:100%;object-fit:contain}',
    '.nan-nav-kurv .nav-cart_quantity-text{position:absolute;top:-.25rem;right:-.3rem;min-width:1.45rem;height:1.45rem;padding:0 .35rem;border-radius:999px;display:grid;place-items:center;background:var(--kurv-orange);color:var(--kurv-ink);font:700 .78rem/1 Dmmono,"DM Mono",monospace;box-shadow:2px 2px 0 var(--kurv-ink);margin:0}',
    '.nan-nav-kurv[data-tom] .nav-cart_quantity-text{display:none}',
    '.nan-nav-kurv.is-bump{animation:nanKurvBump .6s cubic-bezier(.34,1.56,.64,1)}',
    '@media (max-width:767px){.nan-nav-kurv{width:2.55rem;height:2.55rem;margin-right:0;box-shadow:0 4px 12px rgba(90,58,28,.18)}.nan-nav-kurv .nav-cart_icon-wrapper{width:1.8rem;height:1.8rem}.nan-nav-kurv .nav-cart_quantity-text{top:-.35rem;right:-.45rem;min-width:1.25rem;height:1.25rem;font-size:.7rem}}',
    /* narrow phones: the centred logo leaves no room for both pills, so Kontakt (also in the menu) steps aside for the basket */
    '@media (max-width:419px){html.nan-har-navkurv .nav-contact_button-wrapper>.inverse_button{display:none!important}}',
    /* the hero's action row: buy box first, "Finn en forhandler" under it */
    '.section-produkt-hero_actions:has(.nan-kjop){flex-direction:column;align-items:flex-start;gap:1.4rem}',
    '.nan-kurv_kasse{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;min-height:54px;padding:1rem;border-radius:999px;background:var(--kurv-ink);color:var(--kurv-paper);font:700 1.1rem/1 Dmmono,"DM Mono",monospace;box-shadow:4px 4px 0 var(--kurv-orange)}',
    '.nan-kurv_kasse:focus-visible{outline:3px solid var(--kurv-ink);outline-offset:4px}',
    '.nan-kurv_kasse[aria-disabled=true]{opacity:.5;pointer-events:none}',
    '.nan-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '@media (prefers-reduced-motion:reduce){.nan-kurv_panel,.nan-kurv-knapp.is-bump{animation:none}.nan-kjop_size span,.nan-kjop_add,.nan-kurv-knapp{transition:none}}',
    /* the pre-launch "Si ifra" row is not needed once the shop is open */
    'html.nan-butikk-apen .nan-soon{display:none!important}'
  ].join('');

  /* ---------- the cart drawer ---------- */
  var live, pill, drawer, list, totalEl, kasse, lastFocus, navKurv, navCount, navSynlig = false;

  function stepper(qty, label, onChange) {
    var w = el('div', 'nan-antall');
    w.setAttribute('role', 'group'); w.setAttribute('aria-label', label);
    var minus = el('button', '', '&minus;'), out = el('output', '', String(qty)), plus = el('button', '', '+');
    minus.type = plus.type = 'button';
    minus.setAttribute('aria-label', 'Én mindre'); plus.setAttribute('aria-label', 'Én til');
    minus.onclick = function () { onChange(-1, out); }; plus.onclick = function () { onChange(1, out); };
    w.appendChild(minus); w.appendChild(out); w.appendChild(plus);
    return w;
  }

  function buildShell() {
    var st = el('style'); st.id = 'nan-kurv-css'; st.textContent = CSS; d.head.appendChild(st);
    d.documentElement.classList.add('nan-butikk-apen');

    live = el('div', 'nan-sr'); live.setAttribute('aria-live', 'polite'); d.body.appendChild(live);

    pill = el('button', 'nan-kurv-knapp', '<img src="' + IKON + '" alt=""><span class="nan-sr">Kurven</span><b>0</b>');
    pill.type = 'button'; pill.setAttribute('aria-haspopup', 'dialog');
    pill.onclick = open;
    d.body.appendChild(pill);

    drawer = el('div', 'nan-kurv');
    drawer.innerHTML =
      '<div class="nan-kurv_bg" data-lukk></div>' +
      '<section class="nan-kurv_panel" role="dialog" aria-modal="true" aria-labelledby="nan-kurv-tittel">' +
        '<header class="nan-kurv_head"><h2 id="nan-kurv-tittel"><img src="' + IKON + '" alt="">Kurven</h2>' +
        '<button type="button" class="nan-kurv_close" data-lukk aria-label="Lukk kurven">&times;</button></header>' +
        '<div class="nan-kurv_body"><ul class="nan-kurv_list"></ul>' +
          '<section class="nan-kurv_forslag" hidden aria-labelledby="nan-kurv-forslag"><h3 id="nan-kurv-forslag">Passer godt med</h3><ul></ul></section></div>' +
        '<footer class="nan-kurv_foot">' +
          '<div class="nan-kurv_frakt" hidden><p class="nan-kurv_frakttekst"></p>' +
            '<div class="nan-kurv_bar" role="progressbar" aria-label="Mot fri frakt" aria-valuemin="0"><i></i></div></div>' +
          '<div class="nan-kurv_total"><span>Sum</span><span data-sum>0 kr</span></div>' +
          '<p class="nan-kurv_note"></p>' +
          '<a class="nan-kurv_kasse" href="#">Til kassen</a>' +
        '</footer>' +
      '</section>';
    d.body.appendChild(drawer);
    list = drawer.querySelector('.nan-kurv_list');
    totalEl = drawer.querySelector('[data-sum]');
    kasse = drawer.querySelector('.nan-kurv_kasse');
    drawer.addEventListener('click', function (e) { if (e.target.closest('[data-lukk]')) close(); });
    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // keep focus inside the dialog
        var f = drawer.querySelectorAll('button,a[href]:not([aria-disabled=true])');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // the basket in the menu: take over Webflow's (unused) cart button
    navKurv = d.querySelector('.w-commerce-commercecartopenlink');
    if (navKurv) {
      navKurv.removeAttribute('data-node-type'); // so Webflow's own commerce script leaves it alone
      navKurv.classList.add('nan-nav-kurv'); d.documentElement.classList.add('nan-har-navkurv'); navKurv.setAttribute('href', '#kurv');
      navCount = navKurv.querySelector('.nav-cart_quantity-text');
      if (navCount) navCount.classList.remove('w-commerce-commercecartopenlinkcount');
      d.addEventListener('click', function (e) { if (e.target.closest('.nan-nav-kurv')) { e.preventDefault(); e.stopImmediatePropagation(); open(); } }, true);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { navSynlig = es[0].isIntersecting; pill.classList.toggle('is-nav', navSynlig); }).observe(navKurv);
    }
    // any link to #kurv (e.g. a nav item in the Designer) opens the cart
    d.addEventListener('click', function (e) { var a = e.target.closest('a[href="#kurv"]'); if (a) { e.preventDefault(); open(); } });
  }

  function open() {
    lastFocus = d.activeElement;
    drawer.classList.add('is-open');
    d.documentElement.style.overflow = 'hidden';
    drawer.querySelector('.nan-kurv_close').focus();
  }
  function close() {
    drawer.classList.remove('is-open');
    d.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function render(c) {
    cart = c;
    var n = c ? c.totalQuantity : 0;
    pill.querySelector('b').textContent = n;
    pill.setAttribute('aria-label', 'Åpne kurven, ' + n + ' glass');
    pill.classList.toggle('is-on', n > 0);
    if (navKurv) {
      if (navCount) navCount.textContent = n;
      navKurv.toggleAttribute('data-tom', !n);
      navKurv.setAttribute('aria-label', n ? 'Åpne kurven, ' + n + ' glass' : 'Åpne kurven, den er tom');
    }
    list.innerHTML = '';
    fraktlinje(n ? parseFloat(c.cost.subtotalAmount.amount) : 0, !!n);
    if (!n) { forslagNr++; drawer.querySelector('.nan-kurv_forslag').hidden = true; }
    if (!n) {
      list.innerHTML = '<li class="nan-kurv_tom"><img src="' + IKON + '" alt="">Kurven er tom.<br>Ved nøtt-nød: <a href="/produkter">velg et glass</a>.</li>';
      totalEl.textContent = '0 kr';
      kasse.setAttribute('aria-disabled', 'true'); kasse.href = '#';
      return;
    }
    c.lines.nodes.forEach(function (ln) {
      var m = ln.merchandise, li = el('li', 'nan-kurv_line');
      li.innerHTML = (m.image ? '<img src="' + esc(m.image.url) + '" alt="">' : '<span></span>') +
        '<div><h3>' + esc(m.product.title) + '</h3><p>' + esc(gram(m.title)) + '</p></div>' +
        '<span class="nan-kurv_sum">' + kr(ln.cost.totalAmount) + '</span>';
      li.children[1].appendChild(stepper(ln.quantity, 'Antall ' + m.product.title + ' ' + gram(m.title), function (delta) {
        busy(true);
        update(ln.id, ln.quantity + delta).then(function (nc) {
          render(nc); say(m.product.title + ' ' + gram(m.title) + ': ' + (ln.quantity + delta) + ' i kurven.');
          var b = drawer.querySelector('.nan-kurv_close'); if (b) b.focus();
        }).catch(fail).then(function () { busy(false); });
      }));
      list.appendChild(li);
    });
    totalEl.textContent = kr(c.cost.subtotalAmount);
    kasse.removeAttribute('aria-disabled');
    kasse.href = c.checkoutUrl;
    try { visForslag(c); } catch (e) { drawer.querySelector('.nan-kurv_forslag').hidden = true; if (DEBUG) console.warn('[kurv] forslag', e); }
  }
  // free-shipping bar and the honest fee line (threshold from NanKurvLogikk.fraktfriBelop)
  function frakt() { return fraktKr(new Date(), CFG.frakt); }
  function fraktlinje(subtotal, vis) {
    var terskel = fraktfriBelop(new Date(), CFG.fraktfri);
    kjopFrakt(subtotal, terskel);
    drawer.querySelector('.nan-kurv_note').textContent = terskel > 0 ?
      'Frakt ' + tall(frakt()) + ' kr · fri over ' + tall(terskel) + ' kr (Norge). Grensen regnes etter rabattkode. Du betaler trygt hos Shopify.' :
      'Frakt ' + tall(frakt()) + ' kr per ordre (Norge). Du betaler trygt hos Shopify.';
    var box = drawer.querySelector('.nan-kurv_frakt'), bar = box.querySelector('.nan-kurv_bar');
    box.hidden = !vis || !(terskel > 0);
    if (box.hidden) return;
    var gap = terskel - subtotal;
    box.classList.toggle('is-fri', gap <= 0);
    box.querySelector('.nan-kurv_frakttekst').textContent = gap > 0 ? tall(gap) + ' kr unna fri frakt' : 'Fri frakt. Helt Nøtta bærer pakka.';
    bar.setAttribute('aria-valuemax', String(terskel));
    bar.setAttribute('aria-valuenow', String(Math.round(Math.min(subtotal, terskel))));
    bar.firstChild.style.width = Math.min(100, subtotal / terskel * 100) + '%';
  }
  // the line under «Legg i kurven» (every buy box on the page); subtotal 0 = empty cart
  function kjopFrakt(subtotal, terskel) {
    var t = kjopTekst(subtotal, terskel, frakt());
    d.querySelectorAll('.nan-kjop_frakt').forEach(function (e) { e.textContent = t; });
  }
  function kjopFraktNa() {
    var n = cart ? cart.totalQuantity : 0;
    kjopFrakt(n ? parseFloat(cart.cost.subtotalAmount.amount) : 0, fraktfriBelop(new Date(), CFG.fraktfri));
  }
  // top bar (desktop; Webflow hides it on phones): after «Se glassene», apen.js's own text untouched
  function toppbar() {
    var t = d.querySelector('.nav-topbar-text');
    if (!t || d.querySelector('.nan-topbar-frakt')) return;
    var l = t.parentNode.querySelector('.nav-topbar-link'), etter = l || t;
    var x = el('p', 'nav-topbar-text nan-topbar-frakt');
    x.textContent = toppTekst(new Date(), CFG.fraktfri, frakt());
    if (t.getAttribute('style')) x.setAttribute('style', t.getAttribute('style'));
    etter.parentNode.insertBefore(x, etter.nextSibling);
  }
  /* «Passer godt med»: up to two paired products, one Storefront query (named forslag) for all candidates,
     cached for the page view. If it fails, the section simply stays hidden. */
  var kandCache = {}, forslagNr = 0;
  var KAND_FELT = 'title featuredImage { url(transform: { maxWidth: 160 }) } variants(first: 20) { nodes { id title availableForSale currentlyNotInStock price { amount } ' +
    'metafield(namespace: "custom", key: "forhandsbestilling") { value } components(first: 5) { nodes { productVariant { currentlyNotInStock metafield(namespace: "custom", key: "forhandsbestilling") { value } } } } } }';
  function hentKandidater(slugs) {
    var mangler = slugs.filter(function (s) { return PRODUKTER[s] && !(s in kandCache); });
    var p = Promise.resolve();
    if (mangler.length) {
      var q = 'query forslag { ' + mangler.map(function (s, i) { return 'p' + i + ': product(handle: ' + JSON.stringify(PRODUKTER[s].handle) + ') { ' + KAND_FELT + ' }'; }).join(' ') + ' }';
      p = gql(q).then(function (data) {
        mangler.forEach(function (s, i) {
          var pr = data['p' + i], conf = PRODUKTER[s];
          if (!pr) { kandCache[s] = null; return; }
          var merk = function (v) { return !!(v && v.metafield && v.metafield.value === 'true'); };
          kandCache[s] = { handle: conf.handle, tittel: pr.title, bilde: pr.featuredImage ? pr.featuredImage.url : null,
            // the site's sizes; old labels only while in stock (as in the buy box)
            varianter: pr.variants.nodes.filter(function (v) {
              var t = v.title.replace(/\s/g, '').toLowerCase();
              if (conf.storrelser.indexOf(t) >= 0) return true;
              return (conf.gamle || []).indexOf(t) >= 0 && v.availableForSale && !v.currentlyNotInStock && !merk(v);
            })
              .map(function (v) {
                var pakke = v.components && v.components.nodes.some(function (c) { var cv = c.productVariant; return cv && (cv.currentlyNotInStock || merk(cv)); });
                return { id: v.id, tittel: gram(v.title), pris: parseFloat(v.price.amount), tilgjengelig: !!v.availableForSale,
                  forhand: !!v.availableForSale && (v.currentlyNotInStock || merk(v) || !!pakke) };
              }) };
        });
      });
    }
    return p.then(function () {
      var ut = {}; slugs.forEach(function (s) { if (kandCache[s]) ut[s] = kandCache[s]; }); return ut;
    });
  }
  function visForslag(c) {
    var nr = ++forslagNr, sek = drawer.querySelector('.nan-kurv_forslag');
    var cartSlugs = [];
    c.lines.nodes.forEach(function (ln) { var s = slugFraHandle(ln.merchandise.product.handle); if (s && cartSlugs.indexOf(s) < 0) cartSlugs.push(s); });
    var alle = [];
    cartSlugs.forEach(function (s) { (PAR[s] || []).forEach(function (x) { if (alle.indexOf(x) < 0 && cartSlugs.indexOf(x) < 0) alle.push(x); }); });
    if (!alle.length) { sek.hidden = true; return; }
    var subtotal = parseFloat(c.cost.subtotalAmount.amount);
    hentKandidater(alle).then(function (kand) {
      if (nr !== forslagNr) return; // a newer render took over
      var valg = velgForslag({ cartSlugs: cartSlugs, par: PAR, kandidater: kand, subtotal: subtotal, terskel: fraktfriBelop(new Date(), CFG.fraktfri) });
      var ul = sek.querySelector('ul'); ul.innerHTML = '';
      valg.forEach(function (f) {
        var li = el('li', 'nan-kurv_forslag-rad'), v = f.variant;
        li.innerHTML = (f.bilde ? '<img src="' + esc(f.bilde) + '" alt="">' : '<span></span>') +
          '<div><h4>' + esc(f.tittel) + '</h4><p>' + esc(v.tittel) + ' · ' + tall(v.pris) + ' kr' +
          (f.tilFriFrakt ? '<span class="nan-kurv_tag">→ fri frakt</span>' : '') +
          (v.forhand ? '<span class="nan-kurv_tag">forhåndsbestill</span>' : '') + '</p></div>';
        var b = el('button', 'nan-kurv_pluss', '+'); b.type = 'button';
        b.setAttribute('aria-label', 'Legg ' + f.tittel + ' ' + v.tittel + ' i kurven');
        b.onclick = function () {
          b.disabled = true; busy(true);
          add(v.id, 1).then(function (nc) {
            render(nc); bump(); say(f.tittel + ' ' + v.tittel + ' lagt i kurven.'); meld('kurv-forslag', f.handle, v.id, 1);
            var x = drawer.querySelector('.nan-kurv_close'); if (x) x.focus();
          }).catch(function (e) { fail(e); b.disabled = false; }).then(function () { busy(false); });
        };
        li.appendChild(b); ul.appendChild(li);
      });
      sek.hidden = !valg.length;
    }).catch(function (e) { if (DEBUG) console.warn('[kurv] forslag', e); if (nr === forslagNr) sek.hidden = true; });
  }
  // for the tracking layer: every add says where it came from
  function meld(kilde, handle, variant, antall) {
    try { d.dispatchEvent(new CustomEvent('nankurv:add', { detail: { kilde: kilde, handle: handle, variant: variant, antall: antall } })); } catch (e) {}
  }
  function busy(on) { drawer.querySelector('.nan-kurv_panel').setAttribute('aria-busy', on ? 'true' : 'false'); }
  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); }
  function fail(err) { console.warn('[kurv]', err); say('Noe gikk galt med kurven. Prøv igjen, eller ring oss.'); }
  function bump() { if (reduce) return; [pill, navKurv].forEach(function (b) { if (!b) return; b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }); }

  /* ---------- product page: size chips + add ---------- */
  /* Product page: the hero's action row. Anywhere else: an element with data-nan-kjop="<slug>"
     (e.g. a Gledespakke block on the front page, placed in the Designer). */
  function productPage() {
    var m = location.pathname.toLowerCase().match(/^\/produkt\/([^\/?#]+)/);
    var host = d.querySelector('.section-produkt-hero_actions');
    if (m && host && PRODUKTER[m[1]]) mount(host, m[1], true);
    // the hero's Spleis gift card line (written by nanspleis) is gone from product pages
    if (m) d.querySelectorAll('.section-produkt-hero_note').forEach(function (e) { e.style.setProperty('display', 'none', 'important'); });
    d.querySelectorAll('[data-nan-kjop]').forEach(function (h) { var k = h.getAttribute('data-nan-kjop'); if (PRODUKTER[k]) mount(h, k, false); });
  }

  function mount(host, slug, isHero) {
    var conf = PRODUKTER[slug];
    product(conf.handle).then(function (p) {
      if (!p) return; // not on the Headless channel yet: leave the page as it is
      function finn(liste) {
        return (liste || []).map(function (s) {
          return p.variants.nodes.filter(function (v) { return v.title.replace(/\s/g, '').toLowerCase() === s; })[0];
        }).filter(Boolean);
      }
      // old-label jars: only while there is stock (a sold-out old size simply disappears)
      var nye = finn(conf.storrelser), gamle = finn(conf.gamle);
      if (!nye.length && !gamle.length) return;
      // a preorder: Shopify sells it out of stock, or it's planned-batch stock (tick box below). For a gift pack,
      // Shopify counts only the jars in stock, so a pack is a preorder when any jar inside it is.
      // The tick box «Forhåndsbestilling» (variant metafield custom.forhandsbestilling) marks planned-batch stock:
      // it sells up to the planned number and is labelled as a preorder until the jars are filled.
      function merket(v) { return !!(v && v.metafield && v.metafield.value === 'true'); }
      function forhand(v) {
        if (!v.availableForSale) return false;
        if (v.currentlyNotInStock || merket(v)) return true;
        return !!(v.components && v.components.nodes.some(function (c) { var cv = c.productVariant; return cv && (cv.currentlyNotInStock || merket(cv)); }));
      }
      // only what can be bought now (old labels too, never as a preorder); nothing in stock → the preorder sizes
      function rad(v, gammel) { var pre = forhand(v); return { v: v, tittel: gram(v.title), tilgjengelig: v.availableForSale && !pre, forhand: !gammel && pre }; }
      var valg = visStorrelser(nye.map(function (v) { return rad(v, false); }).concat(gamle.map(function (v) { return rad(v, true); })));
      var variants = valg.varianter.map(function (x) { return x.v; });

      var box = el('div', 'nan-kjop');
      var name = 'nan-str-' + slug + '-' + (++uid);
      function chip(v, i) {
        return '<label class="nan-kjop_size' + (valg.modus === 'forhand' ? ' is-forhand' : '') + '"><input type="radio" name="' + name + '" value="' + i + '">' +
          '<span>' + esc(gram(v.title)) + '<small>' + kr(v.price) + '</small></span></label>';
      }
      var html = '';
      if (variants.length) {
        html += '<p class="nan-kjop_label" id="' + name + '-l">Velg størrelse</p><fieldset class="nan-kjop_sizes" aria-labelledby="' + name + '-l">';
        for (var i = 0; i < variants.length; i++) html += chip(variants[i], i);
        html += '</fieldset>';
      }
      html += '<p class="nan-kjop_forhand" hidden>Vi lager i små batcher, og denne er på vei fra steinkverna. Bestill nå, så setter vi av et glass til deg og gir beskjed om når den sendes. Lageret fylles på etter hvert som glassene blir fylt.</p>';
      box.innerHTML = html;
      var row = el('div', 'nan-kjop_row'), qty = 1;
      var addBtn = el('button', 'nan-kjop_add', 'Legg i kurven');
      addBtn.type = 'button';
      row.appendChild(stepper(1, 'Antall glass', function (delta, out) { qty = Math.max(1, Math.min(24, qty + delta)); out.textContent = qty; }));
      row.appendChild(addBtn);
      box.appendChild(row);
      box.appendChild(el('p', 'nan-kjop_frakt'));
      var msg = el('p', 'nan-kjop_msg'); msg.setAttribute('aria-live', 'polite'); box.appendChild(msg);

      var radios = box.querySelectorAll('input'), note = box.querySelector('.nan-kjop_forhand');
      function velg() {
        var sel = box.querySelector('input:checked'); if (!sel) return;
        var pre = forhand(variants[+sel.value]);
        note.hidden = !pre; addBtn.textContent = pre ? 'Forhåndsbestill' : 'Legg i kurven';
      }
      if (!variants.length) {
        addBtn.disabled = true; addBtn.textContent = 'Utsolgt akkurat nå';
      } else { radios[0].checked = true; velg(); }
      for (var r = 0; r < radios.length; r++) radios[r].addEventListener('change', velg);

      addBtn.onclick = function () {
        var sel = box.querySelector('input:checked'); if (!sel) return;
        var v = variants[+sel.value];
        addBtn.disabled = true; msg.textContent = '';
        add(v.id, qty).then(function (c) {
          render(c); bump(); meld('produktside', conf.handle, v.id, qty);
          var fr = kjopTekst(parseFloat(c.cost.subtotalAmount.amount), fraktfriBelop(new Date(), CFG.fraktfri), frakt());
          msg.innerHTML = qty + ' × ' + esc(p.title) + ' ' + esc(gram(v.title)) + (forhand(v) ? ' er forhåndsbestilt i kurven.' : ' ligger i kurven.') +
            '<span class="nan-sr"> ' + esc(fr) + '</span> <a href="#kurv">Se kurven</a>';
        }).catch(function (e) {
          fail(e);
          msg.textContent = e.lager ? e.message + ' Det som er igjen, ligger i kurven.' : 'Det gikk ikke. Prøv igjen om litt.';
        }).then(function () { addBtn.disabled = false; });
      };

      // hero: replace the pre-launch button, keep "finn en forhandler"
      if (isHero) {
        var old = host.querySelector('.section-produkt-hero_button'); if (old) old.style.display = 'none';
        // «Fra … kr»: the cheapest size the box offers, not a CMS number that may point at a sold-out size
        var fra = d.querySelector('.section-produkt-hero_price-value');
        if (fra && variants.length) fra.textContent = tall(Math.min.apply(null, variants.map(function (v) { return parseFloat(v.price.amount); })));
      }
      host.insertBefore(box, host.firstChild);
      kjopFraktNa();
    }).catch(function (e) { if (DEBUG) console.warn('[kurv] produkt', e); });
  }

  function start() {
    buildShell();
    try { toppbar(); } catch (e) { if (DEBUG) console.warn('[kurv] toppbar', e); }
    render(null);
    load().then(function (c) { if (c) render(c); }).catch(function (e) { if (DEBUG) console.warn('[kurv]', e); });
    productPage();
    // returning from Shopify checkout: the cart is spent once the order is placed
    window.addEventListener('pageshow', function (e) { if (e.persisted) load().then(render).catch(function () {}); });
  }

  window.NanKurv = { PAR: PAR, open: open, close: close, add: function (v, q) { return add(v, q || 1).then(function (c) { render(c); bump(); return c; }); } };
  d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', start) : start();
})();
