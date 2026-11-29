/* Builds marked/art/sor-norge.svg: the stockist map in the market deck (southern Norway, Natural Earth 1:10m via world-atlas),
   printed like the globe: aqua water, flat olive land plate (misregistered), brown-black key ink.
   The projection is written onto the <svg> (data-scale, data-tx, data-ty) so marked/deck.js can place the shops by lat/lon.
   Run: node tools/sornorge.js  (only needed if the frame changes) */
const fs = require("fs");
const path = require("path");
const { feature, mesh } = require("topojson-client");
const d3 = require("d3-geo");
const topo = require("world-atlas/countries-10m.json");
const landTopo = require("world-atlas/land-10m.json");

const W = 560, H = 600;
const frame = { type: "MultiPoint", coordinates: [[4.7, 57.75], [12.4, 61.35]] };
const proj = d3.geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], frame);
proj.clipExtent([[0, 0], [W, H]]);
const p = d3.geoPath(proj).digits(1);

// d3 clips this land ring to the frame inside-out (sea becomes the fill); adding the frame rect under evenodd flips it back
const land = p(feature(landTopo, landTopo.objects.land));
const borders = p(mesh(topo, topo.objects.countries, (a, b) => a !== b));
const grat = p(d3.geoGraticule().step([2, 1])());
const [tx, ty] = proj.translate();
const r = (x) => Math.round(x * 1000) / 1000;
const lbl = (lon, lat, text, anchor = "start", dx = 6, dy = 4) => {
  const [x, y] = proj([lon, lat]);
  return `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}">${text}</text>`;
};

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" data-scale="${r(proj.scale())}" data-tx="${r(tx)}" data-ty="${r(ty)}" role="img" aria-label="Kart over Sør-Norge med butikkene som fører Nøttanrop">
<rect width="${W}" height="${H}" fill="#d1ede5"/>
<path d="${grat}" fill="none" stroke="#1b1108" stroke-opacity="0.16" stroke-width="0.6" stroke-dasharray="1 4"/>
<path d="M0 0H${W}V${H}H0Z${land}" fill="#b8be6e" fill-rule="evenodd" transform="translate(2.2 1.6)"/>
<path d="${land}" fill="none" stroke="#1b1108" stroke-width="1.1" stroke-linejoin="round"/>
<path d="${borders}" fill="none" stroke="#1b1108" stroke-width="0.9" stroke-dasharray="5 3 1 3" stroke-opacity="0.7"/>
<g font-family="Space Mono, ui-monospace, monospace" font-size="10" letter-spacing="1" fill="#1b1108" opacity="0.75">
${lbl(10.75, 59.912, "OSLO", "end", -8, -6)}
${lbl(11.6, 59.6, "SVERIGE", "start", 0, 0)}
${lbl(6.2, 57.9, "SKAGERRAK", "start", 0, 0)}
${lbl(9.3, 57.85, "DANMARK", "start", 0, 0)}
</g>
</svg>
`;
const out = path.join(__dirname, "../marked/art/sor-norge.svg");
fs.writeFileSync(out, svg);
console.log("sor-norge.svg", svg.length, "bytes", { scale: proj.scale(), tx, ty });
