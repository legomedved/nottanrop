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
  var KURV = ".nav-cart_button"; // the site's own basket button
  // On a phone the scene is fixed in front of what scrolls: a tap on it must not press what it hides.
  // A click from the keyboard has detail 0 and always goes through.
  function dekket(e) {
    if (meny.hidden || !e.detail || !meny.contains(e.target) || !matchMedia("(max-width: 600px)").matches) return false;
    var land = meny.querySelector(".nm-land"), fyr = meny.querySelector(".nm-fyr");
    var inni = function (r, topp) { return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= topp && e.clientY <= r.bottom; };
    if (fyr && inni(fyr.getBoundingClientRect(), fyr.getBoundingClientRect().top)) return true;
    if (!land) return false;
    var r = land.getBoundingClientRect(); // skyline as in fyr.css: --vann + .182 of the land's height
    return inni(r, r.bottom - parseFloat(getComputedStyle(meny).getPropertyValue("--vann")) - .182 * r.height);
  }
  var tast = false; // opened from the keyboard: focus the close button; from a pointer: focus the dialog itself (no ring)
  function apne() {
    sist = document.activeElement;
    var kurv = meny.querySelector("[data-nm-kurv]");
    if (kurv) kurv.hidden = !document.querySelector(KURV); // never a dead button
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
    if (dekket(e)) { e.preventDefault(); e.stopPropagation(); }
    else if (e.target.closest("[data-nm-kurv]")) {
      e.preventDefault(); e.stopPropagation();
      lukk();
      var kurv = document.querySelector(KURV);
      if (kurv) kurv.click();
    }
    else if (e.target.closest(APNE)) { e.preventDefault(); e.stopPropagation(); apne(); }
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
      // opened by pointer, the dialog itself has focus: backwards from there goes to the last, too
      if (e.shiftKey && (document.activeElement === a || document.activeElement === meny)) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    }
  }, true);
  window.NanMeny = { apne: apne, lukk: lukk };
})();
