(function () {
  var meny = document.getElementById("nm-meny");
  if (!meny || meny.dataset.nmKlar) return;
  meny.dataset.nmKlar = "1";
  // a jar picture that fails gives way to the coloured lid (meny.css)
  meny.addEventListener("error", function (e) {
    if (e.target.matches(".nm-glass_bilde")) e.target.removeAttribute("src");
  }, true);
  var sist = null;
  var APNE = ".nav-main_menu-button, [data-nm-apne]";
  function knapper(v) {
    document.querySelectorAll(APNE).forEach(function (k) { k.setAttribute("aria-expanded", v); });
  }
  var tast = false; // opened from the keyboard: focus the close button; from a pointer: focus the dialog itself (no ring)
  function apne() {
    sist = document.activeElement;
    meny.hidden = false;
    meny.classList.add("is-apen");
    document.documentElement.style.overflow = "hidden";
    knapper("true");
    var forste = tast ? meny.querySelector("[data-nm-lukk]") : meny;
    if (forste) forste.focus({ preventScroll: true });
    tast = false;
    meny.dispatchEvent(new CustomEvent("nm-apne")); // lys.js listens
  }
  function lukk() {
    meny.hidden = true;
    meny.classList.remove("is-apen");
    document.documentElement.style.overflow = "";
    knapper("false");
    if (sist && sist.focus) sist.focus({ preventScroll: true });
    meny.dispatchEvent(new CustomEvent("nm-lukk"));
  }
  // Capture phase: runs before the template's own toggle and Webflow interactions on the hamburger.
  document.addEventListener("click", function (e) {
    if (e.target.closest(APNE)) { e.preventDefault(); e.stopPropagation(); apne(); }
    else if (e.target.closest("[data-nm-lukk]")) lukk();
    else if (!meny.hidden && e.target.closest("#nm-meny a")) lukk();
  }, true);
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(APNE)) {
      e.preventDefault(); e.stopPropagation(); tast = true; apne(); return;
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
