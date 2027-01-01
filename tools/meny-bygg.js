// Builds the menu proposal from webflow/meny/meny.html + meny.css + ikoner/*.svg
//   webflow/meny/embed-ressurser.html   paste into the Embed inside the Ressurser dropdown
//   webflow/meny/embed-fullskjerm.html  paste into an Embed at the top of the page (or site footer)
//   prototype/meny.html                 local preview that imitates the staging nav
//   webflow/meny/nan-meny.js            site-wide script for Webflow (CSS + markup + behaviour in one file)
// Run: node tools/meny-bygg.js
const fs = require("fs");
const path = require("path");
const rot = path.join(__dirname, "..");
const dir = path.join(rot, "webflow/meny");
const kilde = fs.readFileSync(path.join(dir, "meny.html"), "utf8");
const css = fs.readFileSync(path.join(dir, "meny.css"), "utf8");

let nr = 0; // each inlined copy gets its own ids: a closed dropdown is display:none, and ids inside it can't be borrowed
const ikon = (navn) => {
  const n = `${navn.replace(/^nan-/, "")}-${++nr}`;
  const f = path.join(dir, "ikoner", `${navn}.svg`);
  return fs.readFileSync(f, "utf8").trim()
    .replace("<svg ", '<svg aria-hidden="true" focusable="false" ')
    .replace(/<title>.*?<\/title>/, "")
    // every inlined file gets its own filter ids, so two glyphs never share one
    .replace(/id="([^"]+)"/g, (_, id) => `id="${n}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${n}-${id})`);
};
const fyll = (s) => s.replace(/\{\{fil:([a-z-]+)\}\}/g, (_, n) => ikon(n));
const del = (navn) => {
  const m = kilde.match(new RegExp(`<!-- DEL ${navn} -->([\\s\\S]*?)<!-- /DEL -->`));
  if (!m) throw new Error(`Fant ikke DEL ${navn}`);
  return fyll(m[1]).trim();
};
const mini = (c) => c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,>])\s*/g, "$1").replace(/;}/g, "}").trim();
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
const live = fs.readFileSync(path.join(dir, "live.js"), "utf8")
  .replace("/*VERSJON*/", "2.1.0")
  .replace("/*CSS*/", () => JSON.stringify(minCss + mini(fs.readFileSync(path.join(dir, "live.css"), "utf8"))))
  .replace("/*ARK*/", () => JSON.stringify(ressurser.replace(/>\s+</g, "><")))
  .replace("/*MENY*/", () => JSON.stringify(fullskjerm.replace(/>\s+</g, "><")))
  .replace("/*RING*/", () => JSON.stringify(ikon("nan-ico-ring-riso")))
  .replace("/*JS*/", () => js.trim());
fs.writeFileSync(path.join(dir, "nan-meny.js"), live);
console.log("Bygget: embed-ressurser.html, embed-fullskjerm.html, prototype/meny.html, nan-meny.js (" + live.length + " B)");
