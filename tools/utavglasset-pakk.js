/* Packs prototype/ut-av-glasset.html into one file that needs nothing beside it: styles, scripts, 3D and pictures go inside.
   node tools/utavglasset-pakk.js <out.html>   (run npm run build:utavglasset first) */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), ut = process.argv[2];
if (!ut) { console.error("which file?"); process.exit(1); }
const les = (f) => fs.readFileSync(path.join(R, f), "utf8"), data = (f) => "data:image/webp;base64," + fs.readFileSync(path.join(R, f)).toString("base64"), js = (s) => s.replace(/<\/script/gi, "<\\/script");
const mappe = "prototype/ut-av-glasset/", glass = "assets/glass3d/nan-3d-pistasjel", bilder = {};
for (const f of fs.readdirSync(path.join(R, mappe)).filter((f) => f.endsWith(".webp"))) bilder[mappe + f] = data(mappe + f);
for (const f of ["", "-etikett", "-lokk"]) bilder[glass + f + ".webp"] = data(glass + f + ".webp");
// the scene asks for its pictures by address: hand it the ones inside the file
// and inside another site's frame a browser ignores «start a little early» (rootMargin) unless the frame's own page is named as root
const bytt = `{const B=${JSON.stringify(bilder)},q=(u)=>B[u]||u,p=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{...p,set(u){p.set.call(this,q(u))}});const m=NanGlass3D.mount;NanGlass3D.mount=(c,o)=>m(c,{...o,etikett:q(o.etikett),lokk:q(o.lokk)});const I=window.IntersectionObserver;window.IntersectionObserver=function(f,o){return new I(f,{...o,root:document})}}`;
let h = les("prototype/ut-av-glasset.html");
const sett = (fra, til) => { if (h.split(fra).length !== 2) throw new Error("not found once: " + fra); h = h.replace(fra, () => til); };
sett('<link rel="stylesheet" href="../webflow/produkter-v3/pv3.css">', "<style>" + les("webflow/produkter-v3/pv3.css") + "</style>");
sett('<script src="../dist/utavglasset.min.js"></script>', `<script>${js(les("dist/glass3d.min.js"))}</script>\n<script>${js(bytt)}</script>\n<script>${js(les("dist/utavglasset.min.js"))}</script>`);
// today's picture lives in an older commit: taken from there, at the address the page gives
h = h.replace(/https:\/\/cdn\.jsdelivr\.net\/gh\/legomedved\/nottanrop@(\w{40})\/([\w\/.-]+\.webp)/g, (_, c, f) => "data:image/webp;base64," + require("child_process").execFileSync("git", ["-C", R, "show", c + ":" + f], { maxBuffer: 1e7 }).toString("base64"));
fs.writeFileSync(ut, h); console.log(ut, Math.round(fs.statSync(ut).size / 1024) + " kB", "left outside:", [...new Set(h.match(/(?:src|href|srcset)="(?!data:|#)[^"]{1,90}/g) || [])].join(" | "));
