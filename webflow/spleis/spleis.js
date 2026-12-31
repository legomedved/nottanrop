/* Spleis-speilet: the Spleis campaign mirrored on nøttanrop.no.
   Every contribution is logged as an "anrop" (a call in), and the goal is a jar that fills up.

   Two shapes, same data:
     <div data-nan-spleis></div>               full section: jar, sum, thank-you note, the call log
     <div data-nan-spleis="band"></div>        slim band for the whole site (navbar / global symbol): sum + bar + link

     <div data-nan-spleis="takk"></div>        after the campaign: the full section as a thank-you. The jar with one layer
                                               per call, the thank-you, the messages. No sum, goal, bar or amounts.

   Options (attributes on the div):
     data-nan-spleis-src="<url>"   where the JSON lives (default: data/spleis.json in this repo, via raw.githubusercontent,
                                   which allows cross-site reads and caches for ~5 min; jsDelivr would cache @main for hours)
     data-nan-spleis-belop="nei"   hide each supporter's amount (only the total is shown)
     data-nan-spleis-vis="12"      how many calls show before "Vis alle"

   Data shape: see data/spleis.json. Names and messages are always set with textContent, never as HTML.
   Re-reads the JSON every 2 minutes while the tab is visible; the total is announced politely to screen readers
   only when it changes. prefers-reduced-motion: the jar is simply full to its level, nothing pours. */
(function () {
  "use strict";
  var DEFAULT_SRC = "https://raw.githubusercontent.com/legomedved/nottanrop/main/data/spleis.json";
  var POLL_MS = 120000;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var kr = new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 0 });
  var dato = new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "short", timeZone: "Europe/Oslo" });
  var klokke = new Intl.DateTimeFormat("nb-NO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" });

  var CSS =
    ".nan-sp{--sp-ink:#1b1108;--sp-brown:#5a3a1c;--sp-paper:#fbf7f3;--sp-almond:#f5e0c6;--sp-camel:#c49a6c;--sp-orange:#ff7a2a;--sp-red:#e23c2e;" +
    "color:var(--sp-brown);font-family:'DM Sans',system-ui,sans-serif;line-height:1.43}" +
    ".nan-sp *{box-sizing:border-box}" +
    ".nan-sp__wrap{display:grid;grid-template-columns:minmax(220px,340px) 1fr;gap:clamp(32px,6vw,88px);align-items:start}" +
    "@media (max-width:767px){.nan-sp__wrap{grid-template-columns:1fr}.nan-sp__jar{max-width:240px;margin:0 auto}}" +
    ".nan-sp__mono{font:700 .75rem/1.2 'Space Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}" +
    ".nan-sp__h{font:700 clamp(2.2rem,5vw,3.6rem)/1 Recoleta,Fraunces,Georgia,serif;margin:.4em 0 .3em;color:var(--sp-brown)}" +
    ".nan-sp__sum{font:700 clamp(2.6rem,7vw,4.6rem)/1 Recoleta,Fraunces,Georgia,serif;color:var(--sp-brown);margin:0}" +
    ".nan-sp__of{margin:.4em 0 0;font-size:1.1rem}" +
    ".nan-sp__bar{height:14px;margin:1.2em 0 .6em;background:var(--sp-almond);border:2px solid var(--sp-ink);border-radius:999px;overflow:hidden}" +
    ".nan-sp__bar span{display:block;height:100%;width:0;background:var(--sp-orange);transition:width 1.6s cubic-bezier(.2,.7,.2,1)}" +
    ".nan-sp__takk{font-size:1.2rem;max-width:34em;margin:1.4em 0}" +
    ".nan-sp__cta{display:inline-block;background:var(--sp-orange);color:#000;text-decoration:none;padding:14px 22px;border-radius:999px;font-weight:700}" +
    ".nan-sp__cta:hover{background:#cc6121;color:var(--sp-paper)}" +
    ".nan-sp a:focus-visible,.nan-sp button:focus-visible{outline:3px solid var(--sp-ink);outline-offset:3px}" +
    ".nan-sp__draft{display:inline-block;background:var(--sp-red);color:var(--sp-paper);padding:6px 10px;border-radius:999px;margin-bottom:1em}" +
    /* the call log: a printed ledger */
    ".nan-sp__log{list-style:none;margin:2.2em 0 0;padding:0;border-top:2px solid var(--sp-ink)}" +
    ".nan-sp__row{display:grid;grid-template-columns:9.5em 1fr auto;gap:.3em 1em;padding:.9em 0;border-bottom:1px dashed var(--sp-camel)}" +
    ".nan-sp__row[hidden]{display:none}" +
    ".nan-sp__row .nan-sp__mono{color:var(--sp-camel);padding-top:.25em}" +
    ".nan-sp__navn{font:700 1.2rem/1.2 Recoleta,Fraunces,Georgia,serif;color:var(--sp-brown)}" +
    ".nan-sp__belop{font:700 1rem/1.4 'Space Mono',ui-monospace,monospace;white-space:nowrap}" +
    ".nan-sp__msg{grid-column:2/4;margin:0;font-size:1rem}" +
    ".nan-sp__msg::before{content:'\\201C'}.nan-sp__msg::after{content:'\\201D'}" +
    ".nan-sp__row.is-ny{animation:nan-sp-ring 1.2s ease-out 2}" +
    "@keyframes nan-sp-ring{0%{background:rgba(255,122,42,.25)}100%{background:transparent}}" +
    "@media (max-width:479px){.nan-sp__row{grid-template-columns:1fr auto}.nan-sp__row>.nan-sp__mono{grid-column:1/3}.nan-sp__msg{grid-column:1/3}}" +
    ".nan-sp__more{margin-top:1.2em;background:none;border:2px solid var(--sp-ink);color:var(--sp-brown);padding:10px 18px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer}" +
    ".nan-sp__ut{margin:1.6em 0 0}.nan-sp__lenke{display:inline-block;padding:10px 0;color:var(--sp-brown);font-weight:700;text-underline-offset:4px}" +
    ".nan-sp__tom{margin-top:2em;font-size:1.1rem}" +
    /* the jar */
    "@media (min-width:768px){.nan-sp__jar{position:sticky;top:96px}}" +
    ".nan-sp__jar svg{width:100%;height:auto;display:block;overflow:visible}" +
    ".nan-sp__plate{transition:transform 1.2s cubic-bezier(.2,.7,.2,1) .9s}" +
    /* band */
    ".nan-sp--band{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:10px 16px;background:var(--sp-almond);border-bottom:2px solid var(--sp-ink);font-size:.95rem}" +
    ".nan-sp--band .nan-sp__bar{flex:1 1 140px;max-width:280px;margin:0;height:10px}" +
    ".nan-sp--band a{color:var(--sp-brown);font-weight:700}" +
    ".nan-sp__sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
    "@media (prefers-reduced-motion:reduce){.nan-sp *{transition:none!important;animation:none!important}}";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function num(v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; }
  function pct(d) { var m = num(d.kampanje.maal); return m ? Math.min(1, num(d.kampanje.innsamlet) / m) : 0; }
  function safeUrl(u) { return /^https:\/\/(www\.)?spleis\.no\//.test(u || "") ? u : "https://www.spleis.no/"; }
  function kroner(v) { return kr.format(num(v)) + " kr"; }

  // a nut-butter jar in the print stack: almond paper, spread plate, ink key line, halftone on the shadow side
  var uid = 0;
  function jar() {
    var id = "nansp" + (++uid);
    var w = document.createElement("div");
    w.className = "nan-sp__jar";
    w.innerHTML =
      '<svg viewBox="0 0 240 300" aria-hidden="true" focusable="false">' +
      "<defs>" +
      '<clipPath id="' + id + 'c"><path d="M42 92 Q42 76 58 74 H182 Q198 76 198 92 V262 Q198 282 178 284 H62 Q42 282 42 262 Z"/></clipPath>' +
      '<pattern id="' + id + 'h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="1.4" fill="#1b1108"/></pattern>' +
      '<linearGradient id="' + id + 's" x1="0" x2="1"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<mask id="' + id + 'm"><rect x="0" y="0" width="240" height="300" fill="url(#' + id + 's)"/></mask>' +
      "</defs>" +
      '<path d="M42 92 Q42 76 58 74 H182 Q198 76 198 92 V262 Q198 282 178 284 H62 Q42 282 42 262 Z" fill="#fbf7f3"/>' +
      '<g clip-path="url(#' + id + 'c)">' +
      // misregistered colour plate: arrives 6px off and slides into register
      '<g class="nan-sp__plate" style="transform:translate(6px,4px)">' +
      '<g class="nan-sp__fill"></g>' +
      "</g>" +
      '<rect x="0" y="0" width="240" height="300" fill="url(#' + id + 'h)" mask="url(#' + id + 'm)" opacity=".35"/>' +
      "</g>" +
      // key ink
      '<path d="M42 92 Q42 76 58 74 H182 Q198 76 198 92 V262 Q198 282 178 284 H62 Q42 282 42 262 Z" fill="none" stroke="#1b1108" stroke-width="5" stroke-linejoin="round"/>' +
      '<rect x="50" y="40" width="140" height="34" rx="8" fill="#ff7a2a" stroke="#1b1108" stroke-width="5"/>' +
      '<path d="M66 50 V64 M86 50 V64 M106 50 V64 M126 50 V64 M146 50 V64 M166 50 V64" stroke="#1b1108" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>' +
      // the siren on the lid, the brand's lighthouse
      '<path d="M108 40 V30 Q108 18 120 18 Q132 18 132 30 V40 Z" fill="#e23c2e" stroke="#1b1108" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M120 4 V10 M98 14 L102 19 M142 14 L138 19" stroke="#1b1108" stroke-width="3.5" stroke-linecap="round"/>' +
      '<rect x="72" y="100" width="96" height="56" rx="6" fill="#fbf7f3" stroke="#1b1108" stroke-width="3"/>' +
      '<text class="nan-sp__jarn" x="120" y="130" text-anchor="middle" font-family="Recoleta,Fraunces,Georgia,serif" font-weight="700" font-size="30" fill="#5a3a1c">0</text>' +
      '<text x="120" y="148" text-anchor="middle" font-family="Space Mono,ui-monospace,monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#5a3a1c">ANROP</text>' +
      "</svg>";
    return w;
  }

  // One layer of spread per anrop, oldest at the bottom, the newest in orange on top.
  // The jar counts company, not money: the money is in the bar and the sum beside it.
  // Layers are 8 units thick until they would overflow, then they get thinner, so the jar never spills.
  function setJar(root, bidrag) {
    var fill = root.querySelector(".nan-sp__fill"), plate = root.querySelector(".nan-sp__plate"), t = root.querySelector(".nan-sp__jarn");
    if (!fill) return;
    var NS = "http://www.w3.org/2000/svg", n = bidrag.length, h = n ? Math.min(8, 186 / n) : 0;
    var oldest = bidrag.slice().reverse();
    fill.textContent = "";
    oldest.forEach(function (b, i) {
      var y = 284 - (i + 1) * h, w = (i % 2 ? -1 : 1) * Math.min(3, h * 0.4);
      var g = document.createElementNS(NS, "path");
      // wavy top edge, alternating direction like spoonfuls settling
      g.setAttribute("d", "M30 " + (y + w) + " Q75 " + (y - w) + " 120 " + (y + w) + " T210 " + (y + w) + " V300 H30 Z");
      g.setAttribute("fill", i === n - 1 ? "#ff7a2a" : b.navn ? (i % 2 ? "#b8895a" : "#c49a6c") : "#f5e0c6");
      g.setAttribute("stroke", "#5a3a1c"); g.setAttribute("stroke-opacity", ".35"); g.setAttribute("stroke-width", "1");
      if (!reduce) {
        g.style.transition = "transform .7s cubic-bezier(.2,.9,.3,1.2) " + (i * 0.06).toFixed(2) + "s, opacity .3s " + (i * 0.06).toFixed(2) + "s";
        g.style.transform = "translateY(-120px)"; g.style.opacity = "0";
      }
      // each layer fills down to the bottom, so paint top-down: the lower layer covers the rest of the one above
      fill.insertBefore(g, fill.firstChild);
    });
    var go = function () {
      [].forEach.call(fill.children, function (g) { g.style.transform = "none"; g.style.opacity = "1"; });
      plate.style.transform = "translate(0,0)";
    };
    if (reduce) go(); else requestAnimationFrame(function () { requestAnimationFrame(go); });
    t.textContent = String(n);
  }

  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return dato.format(d).replace(".", "") + " · " + klokke.format(d);
  }

  function row(b, nr, visBelop) {
    var li = el("li", "nan-sp__row");
    var stamp = el("span", "nan-sp__mono", "Anrop " + String(nr).padStart(3, "0"));
    if (b.tid) { stamp.appendChild(el("br")); stamp.appendChild(document.createTextNode(when(b.tid))); }
    li.appendChild(stamp);
    li.appendChild(el("span", "nan-sp__navn", b.navn ? String(b.navn) : "Anonym helt"));
    li.appendChild(el("span", "nan-sp__belop", visBelop && num(b.belop) ? kroner(b.belop) : ""));
    if (b.melding) li.appendChild(el("p", "nan-sp__msg", String(b.melding)));
    return li;
  }

  function renderSection(root, d, opts) {
    var k = d.kampanje, p = pct(d), bidrag = (d.bidrag || []).slice().sort(function (a, b) { return new Date(b.tid) - new Date(a.tid); });
    var antall = num(k.antall) || bidrag.length;
    root.textContent = "";
    var wrap = el("div", "nan-sp__wrap");
    wrap.appendChild(jar());
    var txt = el("div");
    if (d.eksempel) txt.appendChild(el("div", "nan-sp__mono nan-sp__draft", "Eksempeldata · ikke publiser"));
    txt.appendChild(el("div", "nan-sp__mono", "Anropsloggen · Spleis"));
    txt.appendChild(el("h2", "nan-sp__h", "De som redder dagen"));
    var bar = el("div", "nan-sp__bar"), fillBar = el("span");
    if (!opts.takk) {
    var sum = el("p", "nan-sp__sum", kroner(k.innsamlet));
    txt.appendChild(sum);
    txt.appendChild(el("p", "nan-sp__of",
      (num(k.maal) ? "av " + kroner(k.maal) + " · " : "") + antall + " anrop så langt"));
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Innsamlet av målet");
    bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(Math.round(p * 100)));
    bar.setAttribute("aria-valuetext", Math.round(p * 100) + " prosent, " + kroner(k.innsamlet));
    bar.appendChild(fillBar); txt.appendChild(bar);
    }
    var meta = [];
    var slutt = k.slutt ? new Date(k.slutt) : null;
    if (slutt && !isNaN(slutt)) {
      var dager = Math.ceil((slutt - Date.now()) / 864e5);
      meta.push(dager > 1 ? dager + " dager igjen" : dager === 1 ? "Siste dag" : "Spleisen er avsluttet");
    }
    if (opts.takk) meta = meta.concat(antall + " anrop"); else if (k.oppdatert) meta.push("Sist oppdatert " + when(k.oppdatert));
    if (meta.length && !opts.takk) txt.appendChild(el("div", "nan-sp__mono", meta.join(" · ")));
    if (d.takk) txt.appendChild(el("p", "nan-sp__takk", String(d.takk)));
    var cta = el("a", "nan-sp__cta", slutt && !isNaN(slutt) && slutt < Date.now() ? "Se spleisen" : "Bli med på spleisen");
    cta.href = safeUrl(k.url); cta.target = "_blank"; cta.rel = "noopener";
    cta.appendChild(el("span", "nan-sp__sr", " (åpner spleis.no i ny fane)"));
    if (opts.takk) { cta.className = "nan-sp__lenke"; txt.appendChild(el("div", "nan-sp__mono", meta.join(" · "))); } else txt.appendChild(cta);

    // the thank-you shows those who left words first; the rest wait behind "Vis alle"
    var nr = new Map(); bidrag.forEach(function (b, i) { nr.set(b, bidrag.length - i); });
    if (opts.takk) bidrag = bidrag.filter(function (b) { return b.melding; }).concat(bidrag.filter(function (b) { return !b.melding; }));
    if (bidrag.length) {
      var log = el("ol", "nan-sp__log");
      log.setAttribute("aria-label", "Alle som har bidratt, nyeste først");
      var vis = opts.vis, seen = root._seen || {};
      bidrag.forEach(function (b, i) {
        var li = row(b, nr.get(b), opts.belop);
        var key = (b.tid || "") + "|" + (b.navn || "") + "|" + b.belop;
        if (root._seen && !seen[key]) li.classList.add("is-ny");
        seen[key] = 1;
        if (i >= vis) li.hidden = true;
        log.appendChild(li);
      });
      root._seen = seen;
      txt.appendChild(log);
      if (bidrag.length > vis) {
        var more = el("button", "nan-sp__more", "Vis alle " + bidrag.length);
        more.type = "button";
        more.addEventListener("click", function () {
          [].forEach.call(log.children, function (li) { li.hidden = false; });
          more.remove();
          log.children[vis] && log.children[vis].setAttribute("tabindex", "-1");
          log.children[vis] && log.children[vis].focus();
        });
        txt.appendChild(more);
      }
    } else {
      txt.appendChild(el("p", "nan-sp__tom", "Linjen er åpen. Bli den første som ringer inn."));
    }
    if (opts.takk) { var p2 = el("p", "nan-sp__ut"); p2.appendChild(cta); txt.appendChild(p2); }
    txt.appendChild(root._live);
    wrap.appendChild(txt);
    root.appendChild(wrap);
    setJar(root, bidrag.slice().sort(function (a, b) { return nr.get(b) - nr.get(a); }));
    requestAnimationFrame(function () { fillBar.style.width = Math.round(p * 1000) / 10 + "%"; });
  }

  function renderBand(root, d) {
    var k = d.kampanje, p = pct(d);
    root.textContent = "";
    root.appendChild(el("span", "nan-sp__mono", "Spleis"));
    var s = el("span"); s.appendChild(el("strong", null, kroner(k.innsamlet)));
    if (num(k.maal)) s.appendChild(document.createTextNode(" av " + kroner(k.maal)));
    root.appendChild(s);
    var bar = el("div", "nan-sp__bar"), f = el("span");
    bar.setAttribute("aria-hidden", "true"); bar.appendChild(f); root.appendChild(bar);
    var a = el("a", null, "Se hvem som har ringt inn"); a.href = root.getAttribute("data-nan-spleis-lenke") || safeUrl(k.url);
    root.appendChild(a);
    root.appendChild(root._live);
    requestAnimationFrame(function () { f.style.width = Math.round(p * 1000) / 10 + "%"; });
  }

  function load(root) {
    var src = root.getAttribute("data-nan-spleis-src") || window.NAN_SPLEIS_SRC || DEFAULT_SRC;
    var band = root.getAttribute("data-nan-spleis") === "band";
    var opts = {
      takk: root.getAttribute("data-nan-spleis") === "takk",
      belop: root.getAttribute("data-nan-spleis-belop") !== "nei" && root.getAttribute("data-nan-spleis") !== "takk",
      vis: parseInt(root.getAttribute("data-nan-spleis-vis"), 10) || 12,
    };
    root.classList.add("nan-sp");
    if (band) root.classList.add("nan-sp--band");
    root._live = el("span", "nan-sp__sr");
    root._live.setAttribute("aria-live", "polite");
    var last = null;

    function pull() {
      fetch(src + (src.indexOf("?") < 0 ? "?" : "&") + "t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          if (!d || !d.kampanje) throw new Error("mangler kampanje");
          var sig = JSON.stringify([d.kampanje.innsamlet, d.kampanje.antall, (d.bidrag || []).length]);
          if (sig === last) return;
          var first = last === null;
          last = sig;
          var live = root._live;
          if (band) renderBand(root, d); else renderSection(root, d, opts);
          if (!first) live.textContent = "Nytt bidrag. Innsamlet nå " + kroner(d.kampanje.innsamlet) + ".";
        })
        .catch(function (e) {
          if (last === null && !band) {
            root.textContent = "";
            root.appendChild(el("p", null, "Spleisen lar seg ikke hente akkurat nå. "));
            var a = el("a", null, "Se den på spleis.no"); a.href = "https://www.spleis.no/"; root.firstChild.appendChild(a);
          }
          if (window.console) console.warn("[nan-spleis]", e);
        });
    }
    pull();
    setInterval(function () { if (!document.hidden) pull(); }, POLL_MS);
  }

  function init() {
    if (!document.getElementById("nan-sp-css")) {
      var s = document.createElement("style"); s.id = "nan-sp-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    [].forEach.call(document.querySelectorAll("[data-nan-spleis]"), function (n) { if (!n._nanSp) { n._nanSp = 1; load(n); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
