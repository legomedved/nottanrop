// Nøttanrop · meny v2, site-wide enhancer (built into webflow/meny/nan-meny.js by tools/meny-bygg.js).
// Progressive enhancement over the Webflow template nav: if a hook is missing, that part is skipped
// and the template's own menu stays as it was.
//   1. Nøtteverden link in the top bar, after Nettbutikk
//   2. Ressurser dropdown: the old postcard cards are hidden, the .nm-ark sheet goes in their place
//   3. Fullscreen menu: the template overlay is hidden, #nm-meny opens from the hamburger instead
//   4. Header buttons: riso basket emblem in the cart, compact Kontakt pill
(function () {
  if (window.NanMenyV2) return;
  window.NanMenyV2 = "/*VERSJON*/";
  var CSS = /*CSS*/;
  var ARK = /*ARK*/;
  var MENY = /*MENY*/;
  var RING = /*RING*/;
  var KURV = "https://cdn.jsdelivr.net/gh/legomedved/nottanrop@8811e92480065b977c7fbbc99d0c03f0bb75d205/webflow/butikk/ikoner/nan-emb-kurv.svg";

  function lag(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }

  // The dropdown is opened and closed here rather than by Webflow's dropdown module
  // (it does not open on staging, 3 Dec 2026). Capture phase, so the two never both toggle.
  function ressurser(liste) {
    var dd = liste.closest(".w-dropdown");
    var tog = dd && dd.querySelector(".w-dropdown-toggle");
    if (!tog) return;
    tog.setAttribute("role", "button");
    tog.setAttribute("tabindex", "0");
    tog.setAttribute("aria-haspopup", "true");
    tog.setAttribute("aria-controls", liste.id);
    tog.setAttribute("aria-expanded", "false");
    function vis(pa) {
      [liste, tog, dd].forEach(function (el) { el.classList.toggle("w--open", pa); });
      dd.style.zIndex = pa ? "901" : "";
      liste.style.display = pa ? "flex" : "";
      tog.setAttribute("aria-expanded", pa ? "true" : "false");
    }
    var apen = function () { return tog.getAttribute("aria-expanded") === "true"; };
    document.addEventListener("click", function (e) {
      if (tog.contains(e.target)) { e.preventDefault(); e.stopPropagation(); vis(!apen()); }
      else if (apen() && (!liste.contains(e.target) || e.target.closest("a"))) vis(false);
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.target === tog && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
        e.preventDefault(); e.stopPropagation(); vis(e.key === "ArrowDown" ? true : !apen());
        if (apen() && e.key === "ArrowDown") { var f = liste.querySelector(".nm-ark a"); if (f) f.focus(); }
      } else if (e.key === "Escape" && apen()) { e.stopPropagation(); vis(false); tog.focus(); }
    }, true);
    window.addEventListener("scroll", function () { if (apen()) vis(false); }, { passive: true });
    document.addEventListener("focusin", function (e) {
      if (apen() && !dd.contains(e.target)) vis(false);
    });
  }

  function start() {
    var stil = document.createElement("style");
    stil.id = "nm-meny-stil";
    stil.textContent = CSS;
    document.head.appendChild(stil);

    var her = location.pathname.replace(/\/$/, "");

    // 1. Nøtteverden in the top bar
    var rad = document.querySelector(".nav-main_links-wrapper");
    if (rad && !rad.querySelector(':scope > a[href="/notteverden"]')) {
      var a = document.createElement("a");
      a.href = "/notteverden";
      a.className = "nav-main_link";
      a.textContent = "Nøtteverden";
      if (her.indexOf("/notteverden") === 0) { a.classList.add("w--current"); a.setAttribute("aria-current", "page"); }
      var butikk = rad.querySelector('a.nav-main_link[href="/produkter"]');
      if (butikk) butikk.insertAdjacentElement("afterend", a); else rad.insertBefore(a, rad.firstChild);
    }

    // 2. Ressurser dropdown
    var liste = document.querySelector(".nav-main_link-dropdown .nav-dropdown_list");
    if (liste && !liste.querySelector(".nm-ark")) {
      liste.classList.add("nm-v2");
      liste.id = liste.id || "nm-ressurser";
      liste.appendChild(lag(ARK));
      ressurser(liste);
    }

    // 4. Header buttons: the riso basket emblem in the cart (the cart script, handlekurv.js, keeps
    //    its own behaviour and count), and a compact Kontakt pill with the riso phone glyph.
    var kurv = document.querySelector(".nav-cart_button");
    if (kurv && !kurv.classList.contains("nm-kurv")) {
      kurv.classList.add("nm-kurv");
      if (!kurv.getAttribute("aria-label")) kurv.setAttribute("aria-label", "Handlekurven");
      var bilde = kurv.querySelector(".nav-cart_icon-wrapper img");
      if (bilde) { bilde.removeAttribute("srcset"); bilde.removeAttribute("sizes"); bilde.src = KURV; bilde.alt = ""; }
    }
    var kontakt = document.querySelector(".nav-contact_button-wrapper .inverse_button");
    if (kontakt && !kontakt.classList.contains("nm-kontakt")) {
      kontakt.classList.add("nm-kontakt");
      kontakt.insertAdjacentHTML("afterbegin", RING);
    }

    // 3. Fullscreen menu
    if (!document.getElementById("nm-meny")) document.body.appendChild(lag(MENY));
    var knapp = document.querySelector(".nav-main_menu-button");
    // The template's hamburger is a div: give it what a button needs (the old toggle script used to do this).
    if (knapp) {
      if (knapp.tagName !== "BUTTON") { knapp.setAttribute("role", "button"); knapp.setAttribute("tabindex", "0"); }
      if (!knapp.getAttribute("aria-label")) knapp.setAttribute("aria-label", "Meny");
      knapp.setAttribute("aria-controls", "nm-meny");
      knapp.setAttribute("aria-expanded", "false");
    }
    /*JS*/
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
