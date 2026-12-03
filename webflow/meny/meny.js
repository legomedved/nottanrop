(function () {
  var meny = document.getElementById("nm-meny");
  if (!meny || meny.dataset.nmKlar) return;
  meny.dataset.nmKlar = "1";
  var sist = null;
  var APNE = ".nav-main_menu-button, [data-nm-apne]";
  function knapper(v) {
    document.querySelectorAll(APNE).forEach(function (k) { k.setAttribute("aria-expanded", v); });
  }
  function apne() {
    sist = document.activeElement;
    meny.hidden = false;
    meny.classList.add("is-apen");
    document.documentElement.style.overflow = "hidden";
    knapper("true");
    var forste = meny.querySelector("[data-nm-lukk]");
    if (forste) forste.focus({ preventScroll: true });
  }
  function lukk() {
    meny.hidden = true;
    meny.classList.remove("is-apen");
    document.documentElement.style.overflow = "";
    knapper("false");
    if (sist && sist.focus) sist.focus({ preventScroll: true });
  }
  // Capture phase: runs before the template's own toggle and Webflow interactions on the hamburger.
  document.addEventListener("click", function (e) {
    if (e.target.closest(APNE)) { e.preventDefault(); e.stopPropagation(); apne(); }
    else if (e.target.closest("[data-nm-lukk]")) lukk();
    else if (!meny.hidden && e.target.closest("#nm-meny a")) lukk();
  }, true);
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(APNE)) {
      e.preventDefault(); e.stopPropagation(); apne(); return;
    }
    if (meny.hidden) return;
    if (e.key === "Escape") lukk();
    if (e.key === "Tab") {
      var f = meny.querySelectorAll("a, button");
      var a = f[0], b = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    }
  }, true);
  window.NanMeny = { apne: apne, lukk: lukk };
})();
