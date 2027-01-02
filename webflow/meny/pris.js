// The jars' «fra … kr» line, read from the shop when the menu first opens: the same number as on the
// product page. Shop closed, no token, an error or a slow answer: the lines stay hidden.
(function () {
  var meny = document.getElementById("nm-meny");
  if (!meny || window.NanMenyPris) return;
  var NOKKEL = "nan-meny-pris";
  // slug -> handle and sizes: PRODUKTER in webflow/butikk/handlekurv.js (NAN_SHOP.produkter overrides, as there).
  // storrelser: the sizes sold today; gamle: retired sizes, shown only while in stock
  var STANDARD = {
    "mandelykke": { handle: "mandelykke", storrelser: ["120g", "250g", "400g", "700g"], gamle: ["85g", "100g", "230g", "350g"] },
    "cashewdrom": { handle: "cashewdrom", storrelser: ["120g", "250g", "400g"], gamle: ["85g", "100g", "230g", "350g"] },
    "sunntella": { handle: "sunntella", storrelser: ["120g", "250g", "400g", "700g"], gamle: ["85g", "100g", "230g", "350g"] },
    "cashewdrom-med-jordbaer": { handle: "cashewdrom-med-jordbaer", storrelser: ["120g", "250g"], gamle: ["85g", "100g", "230g"] },
    "cashewdrom-med-matcha": { handle: "cashewdrom-med-matcha", storrelser: ["120g", "250g"], gamle: ["85g", "100g", "230g"] },
    "pistasjel": { handle: "pistasjkrem", storrelser: ["120g", "250g"], gamle: ["100g"] }
  };
  var glass = [].slice.call(meny.querySelectorAll(".nm-glass a[data-handle]"));
  var lover = null; // the one request, or its answer
  var tid = 0;      // when that answer left the shop; 0 while it is on its way
  var FRIST = 10 * 60 * 1000; // remembered prices are good for ten minutes

  function vare(slug) {
    var egne = (window.NAN_SHOP || {}).produkter;
    return (egne || STANDARD)[slug] || { handle: slug };
  }
  function tomt() {
    var p = {};
    glass.forEach(function (a) { p[vare(a.dataset.handle).handle] = null; });
    return p;
  }
  // mirrors mount() and visStorrelser() in webflow/butikk/handlekurv.js: change them together
  function fra(produkt, v) {
    if (!produkt) return null;
    var finn = function (liste) {
      return (liste || []).map(function (s) {
        return produkt.variants.nodes.filter(function (n) { return n.title.replace(/\s/g, "").toLowerCase() === s; })[0];
      }).filter(Boolean);
    };
    var merket = function (n) { return !!(n && n.metafield && n.metafield.value === "true"); };
    var forhand = function (n) {
      if (!n.availableForSale) return false;
      if (n.currentlyNotInStock || merket(n)) return true;
      return !!(n.components && n.components.nodes.some(function (c) { var cv = c.productVariant; return cv && (cv.currentlyNotInStock || merket(cv)); }));
    };
    var nye = finn(v.storrelser), alle = nye.concat(finn(v.gamle));
    var valg = alle.filter(function (n) { return n.availableForSale && !forhand(n); }); // in stock, old labels too
    if (!valg.length) valg = nye.filter(forhand); // else the preorder sizes
    return valg.length ? Math.round(Math.min.apply(null, valg.map(function (n) { return parseFloat(n.price.amount); }))) : null;
  }
  // handlekurv.js runs only when the shop is open, or previewed with ?butikk
  function apen() {
    if (window.NAN_SHOP.apen) return true;
    if (/[?&]butikk=av/.test(location.search)) return false;
    if (/[?&]butikk/.test(location.search)) return true;
    try { return sessionStorage.getItem("nan-butikk-forhandsvisning") === "1"; } catch (e) { return false; }
  }

  function spor() {
    var cfg = window.NAN_SHOP || {};
    if (!cfg.token || !apen()) return Promise.reject();
    try {
      var husket = JSON.parse(sessionStorage.getItem(NOKKEL));
      if (husket && husket.p && Date.now() - husket.t < FRIST) { tid = husket.t; return Promise.resolve(husket.p); }
    } catch (e) {} // private mode
    var varer = glass.map(function (a) { return vare(a.dataset.handle); });
    // the fields handlekurv.js product() asks for; like it, ask again with fewer if the token may not read them all
    var felt = "id title availableForSale currentlyNotInStock price { amount }";
    var mer = ' quantityAvailable metafield(namespace: "custom", key: "forhandsbestilling") { value } components(first: 5) { nodes { productVariant { currentlyNotInStock metafield(namespace: "custom", key: "forhandsbestilling") { value } } } }';
    var stopp = new AbortController(), frist = setTimeout(function () { stopp.abort(); }, cfg.prisfrist || 4000);
    var hentet = function (felter) {
      var query = "query menypriser { " + varer.map(function (v, i) {
        return "p" + i + ": product(handle: " + JSON.stringify(v.handle) + ") { variants(first: 20) { nodes { " + felter + " } } }";
      }).join(" ") + " }";
      return fetch("https://" + (cfg.domain || "9hf0uh-u7.myshopify.com") + "/api/2025-10/graphql.json", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": cfg.token },
        body: JSON.stringify({ query: query }),
        signal: stopp.signal
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      });
    };
    return hentet(felt + mer).then(function (j) {
      return j.errors && j.errors.length ? hentet(felt) : j;
    }).then(function (j) {
      if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
      var p = {};
      varer.forEach(function (v, i) { p[v.handle] = fra(j.data["p" + i], v); });
      tid = Date.now();
      try { sessionStorage.setItem(NOKKEL, JSON.stringify({ t: tid, p: p })); } catch (e) {}
      return p;
    }).finally(function () { clearTimeout(frist); });
  }
  function en() {
    if (tid && Date.now() - tid >= FRIST) { lover = null; tid = 0; fyll(tomt()); } // too old to stay on screen
    if (!lover) lover = spor().catch(function (e) { lover = null; throw e; });
    return lover;
  }

  function fyll(p) {
    glass.forEach(function (a) {
      var linje = a.querySelector(".nm-glass_pris"), pris = p[vare(a.dataset.handle).handle];
      if (!linje) return;
      if (!Number.isFinite(pris)) { linje.hidden = true; linje.textContent = ""; return; }
      linje.textContent = "fra " + pris.toLocaleString("nb-NO") + " kr"; // as tall() there
      linje.hidden = false;
    });
    meny.dispatchEvent(new CustomEvent("nm-flytt")); // the rows grew: lys.js aims again
  }

  meny.addEventListener("nm-apne", function () { en().then(fyll).catch(function () {}); });
  window.NanMenyPris = { hent: function () { return en().catch(tomt); } };
})();
