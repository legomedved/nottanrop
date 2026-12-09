/* Builds the dashboard's data from the merged farm-shop CSV.
   Run from the repo root (needs the repo's devDependencies: npm ci):
     node gardsbutikker/tools/build_dashboard.js gardsbutikker/data/gardsbutikker.csv
   Writes gardsbutikker/dashboard/shops.json and copies src/norge.json beside it.
   Points use the same projection as the shop map (src/norge.json, Transverse Mercator on 15°E). */
const fs = require("fs");
const path = require("path");
const { geoTransverseMercator } = require("d3-geo");

function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

const src = process.argv[2] || "gardsbutikker/data/gardsbutikker.csv";
const root = path.join(__dirname, "../..");
const norge = JSON.parse(fs.readFileSync(path.join(root, "src/norge.json"), "utf8"));
const proj = geoTransverseMercator().rotate([-15, 0]).scale(norge.scale).translate(norge.translate);
const rows = parseCsv(fs.readFileSync(src, "utf8"));

const out = rows.map((r, i) => {
  const o = {
    id: r.organisasjonsnummer || "w" + i, t: r.tier, n: r.navn, co: r.foretak_navn !== r.navn ? r.foretak_navn : "",
    org: r.organisasjonsnummer, a: r.adresse, pn: r.postnummer, ps: r.poststed, k: r.kommune, fy: r.fylke,
    w: r.hjemmeside, e: r.epost, p: r.telefon, m: r.mobil, nk: r.naeringskode, nb: r.naering,
    akt: r.aktivitet, src: r.kilde, why: r.treff === "nettside" ? "" : r.treff, u: r.kilde_url, gp: r.geo_presisjon,
  };
  if (r.lat && r.lon) {
    const xy = proj([+r.lon, +r.lat]);
    if (xy && xy[0] > -50 && xy[0] < 850 && xy[1] > -50 && xy[1] < 1050) { o.x = +xy[0].toFixed(1); o.y = +xy[1].toFixed(1); }
  }
  for (const k of Object.keys(o)) if (o[k] === "" || o[k] == null) delete o[k];
  return o;
});

const dir = path.join(root, "gardsbutikker/dashboard");
fs.writeFileSync(path.join(dir, "shops.json"), "[\n" + out.map((o) => JSON.stringify(o)).join(",\n") + "\n]\n");
fs.copyFileSync(path.join(root, "src/norge.json"), path.join(dir, "norge.json"));
console.log("shops.json", out.length, "rows,", out.filter((o) => o.x != null).length, "on the map");
