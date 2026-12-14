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
 * 4. Om oss: a label card whose back has no photo yet shows that person's
 *    squirrel and «Foto av … kommer». Put a real image in and this steps aside.
 */
(function () {
  "use strict";
  if (window.NanSmafiks) return;
  window.NanSmafiks = { v: "1.1.1" };

  var css =
    /* 1 – strike */
    ".oo-word path{stroke-dasharray:none!important;stroke-dashoffset:0!important}" +
    ".oo-word svg{clip-path:inset(-50% 0 -50% 0);transition:clip-path .7s cubic-bezier(.6,.1,.3,1)}" +
    ".oo-js .oo-word.oo-is-waiting svg{clip-path:inset(-50% 100% -50% 0)}" +
    "@media (prefers-reduced-motion:reduce){.oo-word svg{transition:none}}" +
    /* 2 – kjøkken hero */
    ".verden-kjokken h1.why-donutland-hero{text-shadow:.035em .035em 0 #1b1108,0 0 .25em rgba(27,17,8,.55),0 0 .7em rgba(27,17,8,.35)}" +
    /* 3 – no double-tap-zoom ambiguity on anchor buttons */
    "a[href^='#']{touch-action:manipulation}[data-nan-anker]:focus{outline:none}" +
    /* 4 – Om oss: an empty label back shows the squirrel until the real photo is in */
    ".oo-label__back .nan-ekorn-bak{display:grid;grid-template-rows:minmax(0,1fr) auto;place-items:center;gap:.8rem;margin:0;height:100%;min-height:0;box-sizing:border-box;padding:1.6rem 1.2rem 1.4rem;" +
    "background:radial-gradient(circle at 50% 42%,#fff1e9 0,#f5e0c6 62%)}" +
    ".oo-label__back .nan-ekorn-bak img{width:auto;max-width:78%;height:100%;max-height:100%;min-height:0;object-fit:contain;" +
    "transform:rotate(-4deg);filter:drop-shadow(4px 6px 0 rgba(90,58,28,.18))}" +
    ".nan-ekorn-bak p{margin:0;font:500 .72rem/1.45 'Dmmono','DM Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#5a3a1c;text-align:center}";

  var st = document.createElement("style");
  st.id = "nan-smafiks";
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* 4 – fill empty label backs (Om oss) with that card's own squirrel */
  function ekornBak() {
    document.querySelectorAll(".oo-label").forEach(function (l) {
      var bak = l.querySelector(".oo-label__back");
      if (!bak || bak.querySelector("img") || bak.textContent.trim()) return;
      var ekorn = [].slice.call(l.querySelectorAll("img")).filter(function (i) { return /ekorn/i.test(i.src); })[0];
      if (!ekorn) return;
      var navn = (l.querySelector(".oo-label__name") || {}).textContent || "";
      var fig = document.createElement("figure");
      fig.className = "nan-ekorn-bak";
      var img = document.createElement("img");
      img.src = ekorn.currentSrc || ekorn.src;
      img.alt = ekorn.alt || ("" + navn + " som ekorn");
      img.loading = "lazy";
      var p = document.createElement("p");
      p.textContent = "Foto av " + navn.trim() + " kommer. Inntil da: ekornet.";
      fig.appendChild(img);
      fig.appendChild(p);
      bak.appendChild(fig);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ekornBak);
  else ekornBak();
  window.addEventListener("load", ekornBak);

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
