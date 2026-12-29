/* Today's labels, for the jars as they are sold now (Lego, 29 Dec 2026: «it will still be few months, two three months with
   the old glass, we can actually create 230g real versions with the current label design we have … make also a version with
   the old labels from ellco etikett and ours with the simple drips, just like we have them now»).
   Two looks, both drawn from the photos of today's jars (the drip stickers on the site, nan-*-klistremerke-820):
     ellco  : white label, a band of the jar's colour top and bottom, a tab hanging from the top band with «EST. 2025» and
              the mark; «Nøttanrop», the name in serif capitals, the line under it, the weight, www.nøttanrop.no
     drypp  : the same label, the tab replaced by simple drips running down from the top band (as on the painted hero jars)
   The texts on the front are the printed labels' own (photos); Pistasjel, Jordbær and Matcha have no photographed Ellco label,
   so their front follows the same layout with the facts from produkter.js. Sides: ingredients and producer from produkter.js.
   Each label is drawn at the exact size of the v8 label for that jar (out/nan-etikett-v8-<id>-<g>g.png, 300 dpi), so
   glassbilde.py wraps it the same way:  python3 glassbilde.py <id> --g 230 --stil ellco --lokk svart
   Run:  node art/etiketter-v8/gamle-etiketter.js   → out/nan-etikett-{ellco,drypp}-<id>-<g>g.png */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = require("./produkter");

const DIR = __dirname, ROOT = path.join(DIR, "..", "..");
const OUT = path.join(DIR, "out");
const url = (f) => "file://" + f;
const font = (pkg, f) => url(path.join(ROOT, "node_modules/@fontsource", pkg, "files", f));
const MARK = url(path.join(ROOT, "docs/merkevaremanual/img/logo-mark-hi.webp"));
const ORD = url(path.join(ROOT, "docs/merkevaremanual/img/ordmerke-brun.svg"));
const PXMM = 300 / 25.4;

// which jar each flavour is sold in today, and the front texts. Ellco text from the photos, verbatim (lower case kept).
const JOBB = [
  { id: "mandelykke", g: 230, farge: "#e0763c", navn: "MANDELYKKE", linje: "100% mandelsmør, 0% tull" },
  { id: "sunntella", g: 350, farge: "#d8402f", navn: "SUNNTELLA", linje: "Hasselnøttpålegg uten drama" },
  { id: "cashewdrom", g: 230, farge: "#a9d3cb", navn: "CASHEWDRØM", linje: "cashew-kokos pålegg som redder dagen", navnFarge: "#b49a72" },
  { id: "jordbaer", g: 230, farge: "#e0567a", over: "CASHEWDRØM", navn: "Jordbær" },
  { id: "matcha", g: 230, farge: "#7fb03a", over: "CASHEWDRØM", navn: "Matcha" },
  { id: "pistasjel", g: 85, farge: "#9aa94a", navn: "PISTASJEL", linje: "Pistasjkrem, grønn av glede" },
];
const vekt = (j) => ((P[j.id].vekt || {})[j.g] || j.g) + "g";
const fjern = (h) => h.replace(/<[^>]+>/g, "");

function html(j, stil, bmm, hmm) {
  const p = P[j.id], lav = hmm < 50, k = lav ? 0.5 : 1;
  const band = lav ? 2.2 : 4;
  // the drips: a fixed pattern of rounded runs, longest near the middle, none across the front text
  // the low label (Pistasjel 100 g) shows less of its width from the front: short drips beside the logotype, clear of the name
  const drypp = (lav ? [[-34, 7], [-27, 11], [-20, 5], [19, 6], [26, 10], [33, 6]] : [[-40, 9], [-31, 14], [-24, 7], [-12, 5], [13, 6], [22, 12], [30, 8], [41, 15]])
    .map(([x, l]) => `<i style="left:calc(50% + ${x}mm);height:${l * k + band}mm"></i>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Fraunces";font-weight:400;src:url(${font("fraunces", "fraunces-latin-400-normal.woff2")})}
@font-face{font-family:"Fraunces";font-weight:600;src:url(${font("fraunces", "fraunces-latin-600-normal.woff2")})}
@font-face{font-family:"Fraunces";font-weight:700;src:url(${font("fraunces", "fraunces-latin-700-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:400;src:url(${font("dm-sans", "dm-sans-latin-400-normal.woff2")})}
@font-face{font-family:"DM Sans";font-weight:700;src:url(${font("dm-sans", "dm-sans-latin-700-normal.woff2")})}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${bmm}mm;height:${hmm}mm;overflow:hidden}
body{background:#fbf8f2;color:#3a2a1c;font-family:"DM Sans";position:relative}
.band{position:absolute;left:0;right:0;height:${band}mm;background:${j.farge}}
.t{top:0}.b{bottom:0}
.tab{position:absolute;left:50%;top:0;transform:translateX(-50%);width:13mm;height:22mm;background:${j.farge};border-radius:0 0 6.5mm 6.5mm;
  display:flex;flex-direction:column;align-items:center;padding-top:${band + 1}mm}
.tab b{font:600 1.7mm "Fraunces";letter-spacing:.15mm;color:#fbf8f2}
.tab img{height:11mm;margin-top:1mm;filter:drop-shadow(0 0 .35mm #fbf8f2) drop-shadow(0 0 .2mm #fbf8f2)}
.dr i{position:absolute;top:0;width:${3.2 * k}mm;background:${j.farge};border-radius:0 0 ${1.6 * k}mm ${1.6 * k}mm}
.dr i:nth-child(2n){width:${2.4 * k}mm}
.front{position:absolute;left:50%;transform:translateX(-50%);width:${lav ? 74 : 70}mm;text-align:center;
  top:${lav ? band + 2.2 : stil === "ellco" ? 25 : 22}mm;display:flex;flex-direction:column;align-items:center}
.mark{height:${lav ? 0 : 11}mm;${lav || stil === "ellco" ? "display:none;" : ""}margin-bottom:2mm}
.ord{height:${lav ? 3.2 : 4.6}mm}
.over{font:400 ${lav ? 4 : 6.2}mm/1 "Fraunces";color:#b49a72;letter-spacing:.2mm;margin-top:${lav ? 1.2 : 3}mm}
.navn{font:${j.over ? 700 : 400} ${j.over ? (lav ? 7 : 12) : lav ? 6.2 : 9.6}mm/1 "Fraunces";color:${j.navnFarge || j.farge};
  letter-spacing:${j.over ? 0 : ".25mm"};margin-top:${j.over ? 1 : lav ? 1.2 : 3.2}mm;filter:brightness(${j.navnFarge ? 1 : .92})}
.linje{font:400 ${lav ? 2.3 : 3.3}mm "DM Sans";margin-top:${lav ? .8 : 1.6}mm}
.vekt{font:600 ${lav ? 3.6 : 5.6}mm "Fraunces";margin-top:${lav ? 1.2 : 5}mm}
.www{font:400 ${lav ? 1.9 : 2.6}mm "DM Sans";margin-top:${lav ? .4 : 1.2}mm;letter-spacing:.1mm}
.side{position:absolute;top:${band + (lav ? 1.5 : 4)}mm;width:${lav ? 34 : 38}mm;font-size:${lav ? 1.55 : 2}mm;line-height:1.32}
.side h4{font:700 ${lav ? 1.7 : 2.2}mm "DM Sans";margin:${lav ? .6 : 1.4}mm 0 .3mm}
.v{left:${lav ? 5 : 8}mm}.h{right:${lav ? 5 : 8}mm}
</style></head><body>
<div class="band t"></div><div class="band b"></div>
${stil === "ellco" && !lav ? `<div class="tab"><b>EST. 2025</b><img src="${MARK}"></div>` : ""}
${stil === "drypp" ? `<div class="dr">${drypp}</div>` : ""}
<div class="side v"><h4>Ingredienser</h4>${p.ingredienser}<h4>Allergener</h4>${p.allergener}${p.opprinnelse ? `<h4>Opprinnelse</h4>${p.opprinnelse}` : ""}</div>
<div class="side h"><h4>Produsent</h4>Ramen &amp; Pho AS<br>Nessetveien 75, 1407 Vinterbro<h4>Ved nøtt-nød</h4>929 70 305<br>hei@nottanrop.no</div>
<div class="front"><img class="mark" src="${MARK}"><img class="ord" src="${ORD}">
${j.over ? `<div class="over">${j.over}</div>` : ""}<div class="navn">${j.navn}</div>
${j.linje ? `<div class="linje">${j.linje}</div>` : ""}<div class="vekt">${vekt(j)}</div><div class="www">www.nøttanrop.no</div></div>
</body></html>`;
}

(async () => {
  const b = await chromium.launch();
  for (const j of JOBB) {
    const ref = path.join(OUT, `nan-etikett-v8-${j.id}-${j.g}g.png`);
    const dim = require("child_process").execFileSync("python3", ["-I", "-c", `from PIL import Image;print(*Image.open(${JSON.stringify(ref)}).size)`]).toString().trim().split(" ").map(Number);
    const bmm = dim[0] / PXMM, hmm = dim[1] / PXMM;
    for (const stil of ["ellco", "drypp"]) {
      const pg = await b.newPage({ viewport: { width: Math.round(bmm * 96 / 25.4), height: Math.round(hmm * 96 / 25.4) }, deviceScaleFactor: dim[0] / Math.round(bmm * 96 / 25.4) });
      const tmp = path.join(require("os").tmpdir(), `nan-gamle-${stil}-${j.id}.html`);
      fs.writeFileSync(tmp, html(j, stil, bmm, hmm));
      await pg.goto(url(tmp), { waitUntil: "load" });
      await pg.evaluate(() => document.fonts.ready);
      const png = path.join(OUT, `nan-etikett-${stil}-${j.id}-${j.g}g.png`);
      await pg.screenshot({ path: png });
      await pg.close();
      console.log(path.basename(png), dim.join("x"), fjern(P[j.id].navn));
    }
  }
  await b.close();
})();
