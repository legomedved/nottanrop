/* Nøttanrop – Fjordnotat «Kommer neste» (loaded from the footer embed, runs only where .fn-next exists)
 *
 * The CMS field «kommer-neste» is plain text, so the box could not be clicked.
 * The text before « — » names the next note. We look that name up among the
 * notes on /fjordnotater:
 *   - the note exists  → the whole box becomes a link to it, label «Neste notat»,
 *                        cue «Les notatet →».
 *   - not written yet  → the box stays «Kommer neste», and the cue
 *                        «Få beskjed i Nøttposten →» jumps to the newsletter
 *                        form in the footer and puts the cursor in the e-mail field.
 * One link per box (the cue), stretched over the card, so screen readers hear
 * one clear link and the text stays selectable.
 */
(function () {
  "use strict";
  if (window.NanFjordnotat) return;
  window.NanFjordnotat = { v: "1.0.0" };

  function norm(s) {
    return (s || "")
      .toLowerCase()
      .replace(/ø/g, "o").replace(/æ/g, "ae").replace(/å/g, "a")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, " ").trim();
  }

  function cue(box, href, text, onClick) {
    var a = document.createElement("a");
    a.className = "fn-next-cue";
    a.href = href;
    a.textContent = text;
    if (onClick) a.addEventListener("click", onClick);
    box.appendChild(a);
    box.classList.add("is-lenke");
    return a;
  }

  function toNewsletter(e) {
    var form = document.getElementById("Footer-Contact-Form") ||
      document.querySelector(".footer-newsletter_form");
    if (!form) return;
    e.preventDefault();
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    var input = document.getElementById("Footer-Email") || form.querySelector("input[type=email]");
    if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, reduce ? 0 : 600);
  }

  function run() {
    var box = document.querySelector(".fn-next");
    if (!box || box.classList.contains("is-lenke")) return;
    var textEl = box.querySelector(".fn-next-text");
    var label = box.querySelector(".fn-next-label");
    var name = norm(((textEl && textEl.textContent) || "").split(/\s[—–-]\s/)[0]);
    var here = location.pathname.replace(/\/+$/, "");

    function fallback() { cue(box, "#Footer-Contact-Form", "Få beskjed i Nøttposten →", toNewsletter); }
    if (!name) return fallback();

    fetch("/fjordnotater", { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var hit = null;
        doc.querySelectorAll('a[href^="/fjordnotater/"]').forEach(function (a) {
          if (hit) return;
          var href = a.getAttribute("href").replace(/\/+$/, "");
          var t = a.querySelector(".product-collection-name, h2, h3");
          var n = norm(t ? t.textContent : a.textContent.replace(/N[º°o]\s*\d+/g, ""));
          if (href !== here && n && n === name) hit = href;
        });
        if (!hit) return fallback();
        if (label) label.textContent = "Neste notat";
        cue(box, hit, "Les notatet →");
      })
      .catch(fallback);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
