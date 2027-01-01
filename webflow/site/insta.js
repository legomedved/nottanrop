/* Nøttanrop – «Nøtta på Insta» as printed snapshots (loaded from the footer embed)
 *
 * Behold renders its widget inside a closed shadow root, so no stylesheet of
 * ours can reach the pictures. We read the same public Behold feed the widget
 * reads (feeds.behold.so/<feed-id>) and print the posts ourselves: paper mat,
 * ink edge, a coloured plate, a strip of tape, a slight tilt.
 * If the feed can't be read, Behold's own widget is loaded instead.
 *
 * v1.1: nothing is asked of Behold or Instagram before the visitor says yes to
 * «Personalisering» in Consent Pro, or presses «Vis bildene» here (this page view
 * only, nothing stored). No answer, a no, or a missing banner all mean: don't load.
 * Needs the home-page embed to hold only <behold-widget feed-id="…">, no script.
 * Posts, order and links still come from Behold — manage them there as before.
 */
(function () {
  "use strict";
  if (window.NanInsta) return;
  window.NanInsta = { v: "1.1.0" };

  var MAX = 4;

  function pick(post) {
    var s = post.sizes || {};
    var size = s.medium || s.large || s.small || s.full;
    return (size && size.mediaUrl) || post.thumbnailUrl || (post.mediaUrlIsVideo ? "" : post.mediaUrl) || "";
  }

  function clean(text, n) {
    var t = (text || "").replace(/#[^\s#]+/g, "").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + " …" : t;
  }

  function build(widget, feed) {
    var posts = (feed.posts || feed.media || []).filter(pick).slice(0, MAX);
    if (!posts.length) return false;
    var user = String(feed.username || "nottanrop").replace(/^@/, "");

    var grid = document.createElement("div");
    grid.className = "nan-ig";
    grid.setAttribute("role", "list");

    posts.forEach(function (p, i) {
      var video = p.isReel || /VIDEO/i.test(p.mediaType || "") || p.mediaUrlIsVideo;
      var cap = clean(p.prunedCaption || p.caption, 110);
      var a = document.createElement("a");
      a.className = "nan-ig_print";
      a.href = p.permalink || "https://www.instagram.com/" + user + "/";
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("role", "listitem");
      a.setAttribute("aria-label", "Instagram" + (video ? "-video" : "-innlegg") + (cap ? ": " + cap : "") + " (åpnes i ny fane)");

      var fig = document.createElement("span");
      fig.className = "nan-ig_photo";
      var img = document.createElement("img");
      img.src = pick(p);
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      fig.appendChild(img);
      if (video) {
        var play = document.createElement("span");
        play.className = "nan-ig_play";
        play.setAttribute("aria-hidden", "true");
        fig.appendChild(play);
      }

      var foot = document.createElement("span");
      foot.className = "nan-ig_foot";
      foot.setAttribute("aria-hidden", "true");
      foot.innerHTML = "<span>Nº " + ("0" + (i + 1)).slice(-2) + " · " + (video ? "Reel" : "Bilde") +
        "</span><span>@" + user.replace(/[<>&"]/g, "") + " →</span>";

      a.appendChild(fig);
      a.appendChild(foot);
      grid.appendChild(a);
    });

    var host = widget.closest(".w-embed") || widget;
    host.parentNode.insertBefore(grid, host);
    host.classList.add("nan-ig-erstattet");
    return true;
  }

  var CSS =
    ".nan-ig-vent{position:relative;box-sizing:border-box;max-width:560px;margin:26px auto 18px;padding:34px 28px 28px;text-align:center;color:#1b1108;" +
    "background:#FBF7F3;border:2px solid #1b1108;border-radius:10px 14px 9px 13px;box-shadow:7px 8px 0 #98B8AF;transform:rotate(-.6deg)}" +
    ".nan-ig-vent::before{content:'';position:absolute;top:-14px;left:50%;width:74px;height:24px;background:#F5E0C6;" +
    "border-left:1px dashed rgba(27,17,8,.25);border-right:1px dashed rgba(27,17,8,.25);transform:translateX(-50%) rotate(2deg)}" +
    ".nan-ig-vent p{margin:0 auto 18px;max-width:42ch;font-size:17px;line-height:1.5;color:#1b1108}" +
    ".nan-ig-vent button{font:500 16px/1.2 'Dmmono','DM Mono',ui-monospace,monospace;color:#1b1108;cursor:pointer;min-height:44px}" +
    ".nan-ig-vent_vis{padding:12px 22px;background:#FF7A2A;border:2px solid #1b1108;border-radius:22px;box-shadow:4px 5px 0 #1b1108}" +
    ".nan-ig-vent_valg{display:block;margin:14px auto 0;padding:10px;background:none;border:0;text-decoration:underline;text-underline-offset:.25em}" +
    ".nan-ig-vent button:focus-visible{outline:3px solid #1b1108;outline-offset:4px}";

  var widget, host, slip, allowed = false, turn = 0;

  function consentPro() {
    var c = window.FinsweetConsentPro;
    return c && !Array.isArray(c) && c.consents ? c : null;
  }

  function showSlip() {
    if (slip) return;
    if (!document.getElementById("nan-ig-vent-css")) {
      var st = document.createElement("style");
      st.id = "nan-ig-vent-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    slip = document.createElement("div");
    slip.className = "nan-ig-vent";
    slip.innerHTML = "<p>Her henger Instagram-bildene våre. De hentes fra Instagram via Behold, og først når du sier ja.</p>" +
      '<button type="button" class="nan-ig-vent_vis">Vis bildene</button>' +
      '<button type="button" class="nan-ig-vent_valg">Endre samtykke</button>';
    slip.querySelector(".nan-ig-vent_vis").addEventListener("click", function () { load(true); });
    slip.querySelector(".nan-ig-vent_valg").addEventListener("click", function () {
      var c = consentPro();
      if (c) c.elements.preferences.show(); else location.href = "/cookies";
    });
    host.parentNode.insertBefore(slip, host);
    host.style.display = "none";
  }

  function hideSlip() {
    if (slip) slip.remove();
    slip = null;
    host.style.display = "";
  }

  function load(focus) {
    if (allowed) return;
    allowed = true;
    var mine = ++turn;
    fetch("https://feeds.behold.so/" + encodeURIComponent(widget.getAttribute("feed-id")), { mode: "cors" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (feed) {
        if (mine !== turn) return;
        if (!build(widget, feed)) throw new Error("empty");
        hideSlip();
      })
      .catch(function () {
        if (mine !== turn) return;
        hideSlip();
        var s = document.createElement("script");
        s.type = "module";
        s.src = "https://w.behold.so/widget.js";
        document.head.appendChild(s);
      })
      .then(function () {
        if (!focus || mine !== turn) return;
        var first = document.querySelector(".nan-ig_print");
        if (first) first.focus({ preventScroll: true });
      });
  }

  function withdraw() {
    turn++;
    allowed = false;
    var grid = document.querySelector(".nan-ig");
    if (grid) grid.remove();
    host.classList.remove("nan-ig-erstattet");
    showSlip();
  }

  function run() {
    widget = document.querySelector("behold-widget[feed-id]");
    if (!widget || document.querySelector(".nan-ig")) return;
    host = widget.closest(".w-embed") || widget;
    showSlip();
    function check() {
      var c = consentPro();
      if (c && c.consents.personalization === true) load(false);
    }
    var root = document.documentElement;
    root.addEventListener("consentpro:ready", check);
    root.addEventListener("consentpro:consent-updated", function (e) {
      var ch = e.detail && e.detail.choices;
      if (!ch) return;
      if (ch.personalization === true) load(false); else withdraw();
    });
    check();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
