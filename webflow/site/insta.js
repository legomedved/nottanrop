/* Nøttanrop – «Nøtta på Insta» as printed snapshots (loaded from the footer embed)
 *
 * Behold renders its widget inside a closed shadow root, so no stylesheet of
 * ours can reach the pictures. We read the same public Behold feed the widget
 * reads (feeds.behold.so/<feed-id>) and print the posts ourselves: paper mat,
 * ink edge, a coloured plate, a strip of tape, a slight tilt.
 * If the feed can't be read, nothing changes and Behold's own widget stays.
 * Posts, order and links still come from Behold — manage them there as before.
 */
(function () {
  "use strict";
  if (window.NanInsta) return;
  window.NanInsta = { v: "1.0.0" };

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

  function run() {
    var widget = document.querySelector("behold-widget[feed-id]");
    if (!widget || document.querySelector(".nan-ig")) return;
    var id = widget.getAttribute("feed-id");
    fetch("https://feeds.behold.so/" + encodeURIComponent(id), { mode: "cors" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (feed) { build(widget, feed); })
      .catch(function () { /* Behold's widget stays */ });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
