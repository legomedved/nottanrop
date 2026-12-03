// Builds the menu proposal from webflow/meny/meny.html + meny.css + ikoner/*.svg
//   webflow/meny/embed-ressurser.html   paste into the Embed inside the Ressurser dropdown
//   webflow/meny/embed-fullskjerm.html  paste into an Embed at the top of the page (or site footer)
//   prototype/meny.html                 local preview that imitates the staging nav
// Run: node tools/meny-bygg.js
const fs = require("fs");
const path = require("path");
const rot = path.join(__dirname, "..");
const dir = path.join(rot, "webflow/meny");
const kilde = fs.readFileSync(path.join(dir, "meny.html"), "utf8");
const css = fs.readFileSync(path.join(dir, "meny.css"), "utf8");

const ikon = (navn) => {
  const f = path.join(dir, "ikoner", `nan-ico-${navn}-48.svg`);
  return fs.readFileSync(f, "utf8").trim()
    .replace("<svg ", '<svg aria-hidden="true" focusable="false" ')
    .replace(/<title>.*?<\/title>/, "");
};
const fyll = (s) => s.replace(/\{\{ikon:([a-z-]+)\}\}/g, (_, n) => ikon(n));
const del = (navn) => {
  const m = kilde.match(new RegExp(`<!-- DEL ${navn} -->([\\s\\S]*?)<!-- /DEL -->`));
  if (!m) throw new Error(`Fant ikke DEL ${navn}`);
  return fyll(m[1]).trim();
};
const minCss = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,>])\s*/g, "$1").replace(/;}/g, "}").trim();

const ressurser = del("ressurser");
const fullskjerm = del("fullskjerm");
const js = fs.readFileSync(path.join(dir, "meny.js"), "utf8");

fs.writeFileSync(path.join(dir, "embed-ressurser.html"), `<style>${minCss}</style>\n${ressurser}\n`);
fs.writeFileSync(path.join(dir, "embed-fullskjerm.html"), `${fullskjerm}\n<script>${js}</script>\n`);

const proto = fs.readFileSync(path.join(rot, "prototype/meny.mal.html"), "utf8")
  .replace("/*CSS*/", css)
  .replace("<!--RESSURSER-->", ressurser)
  .replace("<!--FULLSKJERM-->", fullskjerm)
  .replace("/*JS*/", js);
fs.writeFileSync(path.join(rot, "prototype/meny.html"), proto);
console.log("Bygget: embed-ressurser.html, embed-fullskjerm.html, prototype/meny.html");
