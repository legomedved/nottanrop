// The jars' «fra … kr» line, read from the shop when the menu first opens. No shop, no token,
// an error or a slow answer: the lines stay hidden, and the next opening tries again.
(function () {
  var meny = document.getElementById("nm-meny");
  if (!meny || window.NanMenyPris) return;
  var NOKKEL = "nan-meny-pris";
  // slug -> handle and sizes: PRODUKTER in webflow/butikk/handlekurv.js (NAN_SHOP.produkter overrides, as there).
  // storrelser: sold today; gamle: retired sizes, never the «fra» price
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

  function vare(slug) {
    var egne = (window.NAN_SHOP || {}).produkter;
    return (egne || STANDARD)[slug] || { handle: slug };
  }
  function tomt() {
    var p = {};
    glass.forEach(function (a) { p[vare(a.dataset.handle).handle] = null; });
    return p;
  }
  // lowest price among the sizes sold today that are for sale; none for sale: the lowest of them
  function fra(produkt, v) {
    if (!produkt) return null;
    var storrelse = function (n) { return String(n.title || "").replace(/\s/g, "").toLowerCase(); };
    var alle = produkt.variants.nodes.filter(function (n) { return (v.gamle || []).indexOf(storrelse(n)) < 0; });
    var kjente = alle.filter(function (n) { return (v.storrelser || []).indexOf(storrelse(n)) >= 0; });
    if (kjente.length) alle = kjente;
    var salg = alle.filter(function (n) { return n.availableForSale; });
    var priser = (salg.length ? salg : alle).map(function (n) { return parseFloat(n.price.amount); }).filter(function (n) { return n > 0; });
    return priser.length ? Math.min.apply(null, priser) : null;
  }

  function spor() {
    var cfg = window.NAN_SHOP || {};
    if (!cfg.token) return Promise.reject();
    try {
      var husket = JSON.parse(sessionStorage.getItem(NOKKEL));
      if (husket) return Promise.resolve(husket);
    } catch (e) {} // private mode
    var varer = glass.map(function (a) { return vare(a.dataset.handle); });
    var query = "query menypriser { " + varer.map(function (v, i) {
      return "p" + i + ": product(handle: " + JSON.stringify(v.handle) + ") { variants(first: 50) { nodes { title availableForSale price { amount } } } }";
    }).join(" ") + " }";
    var stopp = new AbortController(), frist = setTimeout(function () { stopp.abort(); }, cfg.prisfrist || 4000);
    return fetch("https://" + (cfg.domain || "9hf0uh-u7.myshopify.com") + "/api/2025-10/graphql.json", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": cfg.token },
      body: JSON.stringify({ query: query }),
      signal: stopp.signal
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (j) {
      if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
      var p = {};
      varer.forEach(function (v, i) { p[v.handle] = fra(j.data["p" + i], v); });
      try { sessionStorage.setItem(NOKKEL, JSON.stringify(p)); } catch (e) {}
      return p;
    }).finally(function () { clearTimeout(frist); });
  }
  function en() {
    if (!lover) lover = spor().catch(function (e) { lover = null; throw e; });
    return lover;
  }

  // whole kroner without decimals, otherwise 79,50
  function kroner(n) {
    var ore = Math.round(n * 100);
    return ore % 100 ? (ore / 100).toFixed(2).replace(".", ",") : String(ore / 100);
  }
  function fyll(p) {
    glass.forEach(function (a) {
      var linje = a.querySelector(".nm-glass_pris"), pris = p[vare(a.dataset.handle).handle];
      if (!linje || typeof pris !== "number") return;
      linje.textContent = "fra " + kroner(pris) + " kr";
      linje.hidden = false;
    });
    meny.dispatchEvent(new CustomEvent("nm-flytt")); // the rows grew: lys.js aims again
  }

  meny.addEventListener("nm-apne", function () { en().then(fyll).catch(function () {}); });
  window.NanMenyPris = { hent: function () { return en().catch(tomt); } };
})();
