// Bygger webflow/merkevaremanual/manual.js fra docs/merkevaremanual/index.html.
// Én kilde: artefaktet og staging-siden leser samme HTML.
// Kjør: node webflow/merkevaremanual/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, "../../docs/merkevaremanual/index.html"), "utf8");

const styles = [...src.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const body = src.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1].replace(/<script>[\s\S]*?<\/script>/g, "");

// Recoleta kommer fra Webflow-sidens egen @font-face, aldri fra repoet.
const css = styles
  .replace(/@font-face\{[^}]*\}/g, "")
  .replace(/:root\[data-theme=(light|dark)\]/g, ":host([data-theme=$1])")
  .replace(/:root/g, ":host")
  .replace(/(^|[}\s])html\{[^}]*\}/g, "$1")
  .replace(/(^|[}\s])body\{/g, "$1.nan-mm{")
  + "\n:host{display:block}.nan-mm{min-height:100vh}[id]{scroll-margin-top:72px}";

const out = `/* Nøttanrop · Merkevaremanual (staging). Generert av build.mjs — ikke rediger for hånd. */
(function () {
  var me = document.currentScript;
  var base = window.__nanMMBase || (me && me.src ? me.src.replace(/webflow\\/merkevaremanual\\/manual\\.js.*$/, "docs/merkevaremanual/") : "");
  if (!document.querySelector('link[data-nan-mm-fonts]')) {
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.setAttribute("data-nan-mm-fonts", "");
    l.href = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap";
    document.head.appendChild(l);
  }
  var host = document.querySelector("[data-nan-merkevaremanual]");
  if (!host) { host = document.createElement("div"); host.setAttribute("data-nan-merkevaremanual", ""); document.body.appendChild(host); }
  if (host.shadowRoot) return;
  var root = host.attachShadow({ mode: "open" });
  var CSS = ${JSON.stringify(css)};
  var HTML = ${JSON.stringify(body)}.replace(/(src|href)="img\\//g, '$1="' + base + "img/");
  root.innerHTML = "<style>" + CSS + "</style><div class=\\"nan-mm\\" lang=\\"nb\\">" + HTML + "</div>";
  var shim = {
    getElementById: function (id) { return root.getElementById(id); },
    querySelector: function (s) { return root.querySelector(s); },
    querySelectorAll: function (s) { return root.querySelectorAll(s); },
    createElement: function (t) { return document.createElement(t); }
  };
  var observe = function (cb) { new MutationObserver(cb).observe(root, { childList: true, subtree: true }); cb(); };
  (function (document, MutationObserver) {
${scripts.map(s => s.replace(/\.observe\(document,/g, ".observe(document.__root,")).join("\n;\n")}
  })(Object.assign(shim, { __root: root }), MutationObserver);
  root.querySelectorAll('img[src^="img/"]').forEach(function (i) { i.src = base + i.getAttribute("src"); });
  root.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var t = root.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", a.getAttribute("href"));
  });
  if (location.hash) { var t0 = root.getElementById(decodeURIComponent(location.hash.slice(1))); if (t0) { setTimeout(function () { t0.scrollIntoView(); }, 50); addEventListener("load", function () { t0.scrollIntoView(); }); } }
})();
`;
// ASCII-trygg: tegnsettet til verten spiller ingen rolle.
const ascii = out.replace(/[\u0080-\uffff]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
fs.writeFileSync(path.join(here, "manual.js"), ascii);
// Same bundle as text: jsDelivr refuses .js files from this repo (package over 50 MB) but serves text files. The page loader fetches this one.
fs.writeFileSync(path.join(here, "manual.txt"), ascii);
console.log("manual.js", out.length, "bytes");
