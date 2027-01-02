// The info card at the right of the menu: the hovered or focused jar or Utforsk link, large.
// Only where fyr.css shows it (computer). Same hover and focus rules as lys.js.
(function () {
  var meny = document.getElementById("nm-meny"), kort = meny && meny.querySelector(".nm-kort");
  if (!kort || window.NanKort) return;
  window.NanKort = true;
  var ramme = kort.querySelector(".nm-kort_bilde"), navn = kort.querySelector(".nm-kort_navn");
  var linje = kort.querySelector(".nm-kort_linje"), pris = kort.querySelector(".nm-kort_pris");
  var bred = matchMedia("(min-width: 1101px)"); // as in fyr.css
  var bilder = []; // one per item, made the first time it is shown: nothing is fetched before that
  var over = null, fokus = null, vist = null, frist = 0;

  function bilde(el) {
    if (el.dataset.kort) {
      var img = new Image();
      img.alt = "";
      img.onerror = function () { img.hidden = true; }; // the coloured ground stays
      img.src = el.dataset.kort;
      return img;
    }
    var ikon = el.querySelector("svg");
    if (!ikon) return null;
    // a copy of the link's own icon, with ids of its own
    var t = document.createElement("template");
    t.innerHTML = ikon.outerHTML.replace(/ id="([^"]+)"/g, ' id="$1-kort"').replace(/url\(#([^)]+)\)/g, "url(#$1-kort)");
    return t.content.firstChild;
  }
  function fyllPris() {
    var p = vist && vist.querySelector(".nm-glass_pris");
    pris.textContent = p && !p.hidden ? p.textContent : "";
    pris.hidden = !pris.textContent;
  }
  function skjul() {
    clearTimeout(frist);
    kort.hidden = true;
    vist = null;
  }
  // el: the item to show, or none (or one with nothing to say): the card goes after 150 ms
  function vis(el) {
    clearTimeout(frist);
    if (!el || !el.dataset.linje || !bred.matches || meny.hidden) { frist = setTimeout(skjul, 150); return; }
    var tittel = el.querySelector(".nm-glass_navn, .nm-utforsk_tittel");
    navn.textContent = [el.dataset.overtittel, tittel.textContent.trim()].filter(Boolean).join(" ");
    linje.textContent = el.dataset.linje;
    if (el !== vist) {
      vist = el;
      var i = punkter.indexOf(el);
      if (!(i in bilder)) bilder[i] = bilde(el);
      ramme.textContent = "";
      if (bilder[i]) ramme.appendChild(bilder[i]);
      if (el.dataset.farge) kort.style.setProperty("--a", el.dataset.farge);
      else kort.style.removeProperty("--a");
    }
    fyllPris();
    kort.hidden = false;
  }

  var punkter = [].slice.call(meny.querySelectorAll("[data-nm-punkt]"));
  punkter.forEach(function (el) {
    el.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") { over = el; vis(el); } });
    el.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") { over = null; vis(fokus); } });
    el.addEventListener("focusin", function () { fokus = el; vis(el); });
    el.addEventListener("focusout", function () { fokus = null; vis(over); });
  });
  meny.addEventListener("nm-apne", function () { over = fokus = null; skjul(); });
  meny.addEventListener("nm-lukk", skjul);
  meny.addEventListener("nm-flytt", fyllPris); // pris.js: prices arrived
  var byttet = function () { if (bred.matches && (over || fokus)) vis(over || fokus); else skjul(); };
  if (bred.addEventListener) bred.addEventListener("change", byttet); else bred.addListener(byttet);
})();
