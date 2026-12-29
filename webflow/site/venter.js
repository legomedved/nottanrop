/* Nøttanrop – «Mens Hasselhoff venter» (loaded from the footer embed, runs only on /produkt/*)
 *
 * A closing invitation on every product page, after «Passer godt med» and before the footer:
 * the workshop by the Oslofjord where the next batch is weighed out, its wall dissolving into
 * Nøtteverden at dusk. Text above on paper, the printed scene below, edge to edge, and one
 * printed button to /notteverden. Desktop and phone get their own art crop.
 *
 * «Passer godt med» (.nan-relatert) is built after load by the product work, so we wait
 * for it and settle right after it. If it never shows, we close the page wrapper instead.
 * The images live in the repo's history (assets/nan-ill-venter-*.webp at 6b93eaf).
 */
(function () {
  "use strict";
  if (window.NanVenter) return;
  window.NanVenter = { v: "1.0.2" };
  if (!/^\/produkt\//.test(location.pathname)) return;

  var me = document.currentScript && document.currentScript.src;
  // the pictures stay pinned to the commit they came with (the repo must stay under jsDelivr's 50 MB)
  var assets = me ? "https://cdn.jsdelivr.net/gh/legomedved/nottanrop@6b93eafbbbdca734ce3abddc7323034d64633cf6/assets/" : "/assets/";

  var ALT = "Illustrasjon: nøttemakeren står med ryggen til ved benken på verkstedet og veier opp malte pistasjer, " +
    "med steinkverna ved siden av. Til høyre løser veggen seg opp i Nøtteverden i skumringen, " +
    "der Helt Nøtta fanger en mandel og en nøtteskrike flyr forbi.";

  function build() {
    var s = document.createElement("section");
    s.className = "nan-venter";
    s.setAttribute("aria-labelledby", "nan-venter-tittel");
    s.innerHTML =
      '<div class="section-produkt_container nan-venter_tekst">' +
        '<p class="nan-venter_eyebrow">Fra verkstedet</p>' +
        '<h2 id="nan-venter-tittel" class="section-produkt_heading nan-venter_tittel">Mens Hasselhoff venter</h2>' +
        '<p class="nan-venter_lede">Neste batch veies opp på verkstedet ved Oslofjorden. Bak veggen åpner Nøtteverden seg: ' +
          'der nøttene vokser, lenge før de havner i glasset.</p>' +
        '<a class="section-enkel_button nan-venter_btn" href="/notteverden">Gå inn i Nøtteverden →</a>' +
      '</div>' +
      '<picture class="nan-venter_bilde">' +
        '<source media="(max-width: 767px)" type="image/webp" sizes="100vw" srcset="' +
          assets + 'nan-ill-venter-mobil-720.webp 720w, ' + assets + 'nan-ill-venter-mobil-1080.webp 1080w">' +
        '<source type="image/webp" sizes="100vw" srcset="' +
          assets + 'nan-ill-venter-desktop-960.webp 960w, ' + assets + 'nan-ill-venter-desktop-1600.webp 1600w, ' +
          assets + 'nan-ill-venter-desktop-2400.webp 2400w">' +
        '<img src="' + assets + 'nan-ill-venter-desktop-1600.webp" width="1600" height="893" loading="lazy" decoding="async" alt="' + ALT + '">' +
      '</picture>';
    return s;
  }

  function place(after, parent) {
    var s = document.querySelector(".nan-venter") || build();
    if (after && after.parentNode) {
      if (after.nextSibling !== s) after.parentNode.insertBefore(s, after.nextSibling);
    } else if (parent && !s.parentNode) parent.appendChild(s);
  }

  function go() {
    var wrap = document.querySelector(".page_wrapper");
    var rel = document.querySelector(".nan-relatert");
    if (rel) return place(rel);
    if (!wrap) return;
    // «Passer godt med» can arrive late (or not at all on a slow phone): close the wrapper after 8 s,
    // and if it shows up later, step in behind it.
    var mo = new MutationObserver(function () {
      var r = document.querySelector(".nan-relatert");
      if (r) { mo.disconnect(); place(r); }
    });
    mo.observe(wrap, { childList: true, subtree: true });
    setTimeout(function () { if (!document.querySelector(".nan-relatert")) place(null, wrap); }, 8000);
    setTimeout(function () { mo.disconnect(); }, 60000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
  else go();
})();
