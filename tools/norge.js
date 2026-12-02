/* Builds src/norge.json: mainland Norway and its neighbours as projected SVG paths, plus the projection
   parameters so the shop map can place points at runtime.
   Source: Natural Earth via world-atlas (Norway 1:10m, neighbours 1:50m). Transverse Mercator centred on 15°E,
   which is what UTM 33 (the projection of official Norwegian maps) is built on.
   Run: node tools/norge.js   (only when the frame changes) */
const fs = require("fs");
const path = require("path");
const d3 = require("d3-geo");
const { feature } = require("topojson-client");
const W = 800, H = 1000, PAD = 34;
const hi = feature(require("world-atlas/countries-10m.json"), require("world-atlas/countries-10m.json").objects.countries).features;
const lo = feature(require("world-atlas/countries-50m.json"), require("world-atlas/countries-50m.json").objects.countries).features;
const no = hi.find((f) => f.properties.name === "Norway");
// mainland only: drop Svalbard, Jan Mayen and Bouvet Island
const mainland = { type: "Feature", geometry: { type: "MultiPolygon", coordinates: no.geometry.coordinates.filter((p) => {
  const xs = p[0].map((c) => c[0]), ys = p[0].map((c) => c[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return cy > 57 && cy < 71.5 && cx > 3 && cx < 32;
}) } };
const proj = d3.geoTransverseMercator().rotate([-15, 0]).fitExtent([[PAD, PAD], [W - PAD, H - PAD]], mainland);
const wide = d3.geoTransverseMercator().rotate([-15, 0]).scale(proj.scale()).translate(proj.translate())
  .clipExtent([[-W * 0.4, -H * 0.3], [W * 1.4, H * 1.3]]);
const nb = lo.filter((f) => ["Sweden", "Finland", "Russia", "Denmark", "Estonia", "Latvia"].includes(f.properties.name));
// Absolute "Lx,y" pairs → relative "ldx,dy": the same drawing in about half the bytes.
const rel = (d) => d.replace(/M([^MZ]+)Z?/g, (m, body) => {
  const pts = body.split("L").map((t) => t.split(",").map(Number));
  let out = `M${pts[0][0]},${pts[0][1]}`, [px, py] = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const dx = +(pts[i][0] - px).toFixed(1), dy = +(pts[i][1] - py).toFixed(1);
    if (!dx && !dy) continue;
    out += `l${dx}${dy < 0 ? "" : ","}${dy}`; px = +(px + dx).toFixed(1); py = +(py + dy).toFixed(1);
  }
  return out + (m.endsWith("Z") ? "z" : "");
});
const out = {
  w: W, h: H, scale: +proj.scale().toFixed(3), translate: proj.translate().map((v) => +v.toFixed(2)),
  land: rel(d3.geoPath(proj).digits(1)(mainland)),
  naboer: nb.map((f) => d3.geoPath(wide).digits(0)(f)).join(""),
  rutenett: d3.geoPath(wide).digits(0)(d3.geoGraticule().step([5, 2]).extent([[-10, 54], [45, 74]])()),
};
fs.writeFileSync(path.join(__dirname, "../src/norge.json"), JSON.stringify(out));
console.log("norge.json", (JSON.stringify(out).length / 1024).toFixed(0), "KB; land", (out.land.length / 1024).toFixed(0), "KB");
