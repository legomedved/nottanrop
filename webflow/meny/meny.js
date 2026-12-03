/* Nøttanrop · fullscreen menu: open from the site's menu button, close on ✕, Esc or a link. */
(function () {
  var meny = document.getElementById("nm-meny");
  if (!meny || meny.dataset.nmKlar) return;
  meny.dataset.nmKlar = "1";
  var sist = null;
  function apne() {
    sist = document.activeElement;
    meny.hidden = false;
    meny.classList.add("is-apen");
    document.documentElement.style.overflow = "hidden";
    var forste = meny.querySelector("[data-nm-lukk]");
    if (forste) forste.focus({ preventScroll: true });
  }
  function lukk() {
    meny.hidden = true;
    meny.classList.remove("is-apen");
    document.documentElement.style.overflow = "";
    if (sist && sist.focus) sist.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest(".nav-main_menu-button, [data-nm-apne]")) { e.preventDefault(); e.stopPropagation(); apne(); }
    else if (e.target.closest("[data-nm-lukk]")) lukk();
    else if (!meny.hidden && e.target.closest("#nm-meny a")) lukk();
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !meny.hidden) lukk();
    if (e.key === "Tab" && !meny.hidden) { // keep focus inside the open menu
      var f = meny.querySelectorAll("a, button");
      var a = f[0], b = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    }
  });
  window.NanMeny = { apne: apne, lukk: lukk };
})();
