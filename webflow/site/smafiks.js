/* Nøttanrop – småfiks (site-wide footer script)
 *
 * 1. Om oss, «Det vi ikke gjør»: the red strike now crosses the whole word.
 *    The old dash animation (pathLength + stroke-dashoffset) left the middle
 *    of the line undrawn. We draw the full path and reveal it with a
 *    clip-path wipe instead, on the same .oo-is-waiting trigger.
 * 2. Nøttekjøkkenet hero: cream headline gets a hard brown offset and a soft
 *    halo so it reads over the busy illustration (same idea as product h1).
 * 3. Same-page anchor links (#glassene, #dognet …): one tap is enough in
 *    Safari. We handle the jump ourselves in the capture phase so Webflow's
 *    scroll animation and CSS scroll-behavior can't fight each other.
 */
(function () {
  "use strict";
  if (window.NanSmafiks) return;
  window.NanSmafiks = { v: "1.0.0" };

  var css =
    /* 1 – strike */
    ".oo-word path{stroke-dasharray:none!important;stroke-dashoffset:0!important}" +
    ".oo-word svg{clip-path:inset(-50% 0 -50% 0);transition:clip-path .7s cubic-bezier(.6,.1,.3,1)}" +
    ".oo-js .oo-word.oo-is-waiting svg{clip-path:inset(-50% 100% -50% 0)}" +
    "@media (prefers-reduced-motion:reduce){.oo-word svg{transition:none}}" +
    /* 2 – kjøkken hero */
    ".verden-kjokken h1.why-donutland-hero{text-shadow:.035em .035em 0 #1b1108,0 0 .25em rgba(27,17,8,.55),0 0 .7em rgba(27,17,8,.35)}" +
    /* 3 – no double-tap-zoom ambiguity on anchor buttons */
    "a[href^='#']{touch-action:manipulation}[data-nan-anker]:focus{outline:none}";

  var st = document.createElement("style");
  st.id = "nan-smafiks";
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* 3 – anchors */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function target(a) {
    var href = a.getAttribute("href") || "";
    var hash;
    if (href.charAt(0) === "#") hash = href;
    else {
      try {
        var u = new URL(href, location.href);
        if (u.origin !== location.origin || u.pathname !== location.pathname || !u.hash) return null;
        hash = u.hash;
      } catch (e) { return null; }
    }
    if (hash.length < 2) return null;
    var id = decodeURIComponent(hash.slice(1));
    return document.getElementById(id);
  }

  function go(a, ev) {
    var t = target(a);
    if (!t) return;
    /* leave Webflow tabs, sliders, lightboxes etc. alone */
    if (a.closest(".w-tab-link,.w-slider,.w-lightbox,[data-w-tab],[role='tab']")) return;
    /* menus close themselves on click: let their handlers run */
    if (a.closest("nav,.w-nav,.w-dropdown,[class*='menu'],[class*='meny']")) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    var m = parseFloat(getComputedStyle(t).scrollMarginTop) || 0;
    var y = Math.max(0, t.getBoundingClientRect().top + window.pageYOffset - m);
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    try { history.pushState(null, "", "#" + t.id); } catch (e) {}
    /* move focus for keyboard and screen-reader users without a second jump */
    if (!t.hasAttribute("tabindex")) { t.setAttribute("tabindex", "-1"); t.setAttribute("data-nan-anker", ""); }
    try { t.focus({ preventScroll: true }); } catch (e) {}
  }

  window.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest && ev.target.closest("a[href*='#']");
    if (a && !a.target) go(a, ev);
  }, true);
})();
