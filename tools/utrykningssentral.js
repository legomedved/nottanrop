/* Builds the "Utrykningssentralen" panel (direction B) for the intranet's Salg screen: a static, dark dispatch
   board with the real coast, radar rings from the kitchen and a log of the shops by distance.
   Prints the markup; run: node tools/utrykningssentral.js > panel.html */
const d3 = require("d3-geo");
const { feature } = require("topojson-client");
const topo = require("world-atlas/countries-50m.json");
const reserve = require("../src/butikker.json").butikker;
const HJEM = { lat: 59.7296, lon: 10.7335 };
const STED = { "Hole Gardsutsalg": "Voll, Jæren", "Fredheim Gårdsutsalg": "Stange", "Matfatet": "Brumunddal", "Lindesnes Gård": "Vigeland", "Søndeled Gårdsbakeri": "Søndeled", "Torghandleriet": "Kragerø", "Møyland Gårdsbutikk": "Andebu", "Røeds Delikatesse": "Jeløy, Moss", "Romeriksmat": "Jessheim", "Øverland Andelslandbruk": "Bærum", "Haneborg Gård": "Drøbak", "Hokholt Gård": "Nesodden", "Gårdsbutikken på Schrader Gartneri": "Nesoddtangen", "Fager Bakst": "Fagerstrand" };
const all = feature(topo, topo.objects.countries).features;
const no = all.find((f) => f.properties.name === "Norway");
const mainland = { type: "Feature", geometry: { type: "MultiPolygon", coordinates: no.geometry.coordinates.filter((p) => {
  const xs = p[0].map((c) => c[0]), ys = p[0].map((c) => c[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return cy > 57 && cy < 71.5 && cx > 3 && cx < 32;
}) } };
const W = 440, H = 560;
const proj = d3.geoTransverseMercator().rotate([-15, 0]).fitExtent([[18, 18], [W - 18, H - 18]], mainland);
const path = d3.geoPath(proj).digits(1);
const wide = d3.geoPath(d3.geoTransverseMercator().rotate([-15, 0]).scale(proj.scale()).translate(proj.translate()).clipExtent([[0, 0], [W, H]])).digits(0);
const nb = all.filter((f) => ["Sweden", "Finland", "Russia", "Denmark"].includes(f.properties.name)).map((f) => wide(f)).join("");
const km = (a, b) => { const r = Math.PI / 180; return Math.acos(Math.sin(a.lat * r) * Math.sin(b.lat * r) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.cos((a.lon - b.lon) * r)) * 6371; };
const shops = Object.entries(reserve).map(([navn, s]) => ({ navn: navn.replace(/^Gårdsbutikken på /, ""), sted: STED[navn] || "", status: s.status, d: km(HJEM, s), xy: proj([s.lon, s.lat]) })).sort((a, b) => a.d - b.d);
const [hx, hy] = proj([HJEM.lon, HJEM.lat]), perKm = proj.scale() / 6371;
const f = (n) => n.toFixed(1);
const mono = "font-family:'Space Mono',ui-monospace,monospace", serif = "font-family:'Recoleta','Fraunces',Georgia,serif";
const nord = shops.slice().sort((a, b) => a.xy[1] - b.xy[1])[0];
const stat = (s) => s.status === "Ny" ? ["NY", "#FF7A2A"] : /Prøve/.test(s.status) ? ["PRØVEDRIFT", "#EA766C"] : ["I DRIFT", "#A5BE70"];
const sweepA = -1.35, sweepB = -0.8, SR = 300;
const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Norgeskart med de ${shops.length} forhandlerne som lyspunkter og avstandsringer fra kjøkkenet på Vinterbro" style="display:block;width:100%;height:auto">
<defs><path id="us-land" d="${path(mainland)}"/><radialGradient id="us-glow"><stop offset="0" stop-color="#E23C2E" stop-opacity="0.85"/><stop offset="1" stop-color="#E23C2E" stop-opacity="0"/></radialGradient>
<radialGradient id="us-sweep" cx="${f(hx)}" cy="${f(hy)}" r="${SR}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FF7A2A" stop-opacity="0.5"/><stop offset="1" stop-color="#FF7A2A" stop-opacity="0"/></radialGradient></defs>
<path d="${nb}" fill="none" stroke="#FBF7F3" stroke-opacity="0.13" stroke-width="0.8"/>
<use href="#us-land" fill="#5A3A1C" fill-opacity="0.6"/>
<use href="#us-land" fill="none" stroke="#FF7A2A" stroke-opacity="0.35" stroke-width="4"/>
<use href="#us-land" fill="none" stroke="#FBF7F3" stroke-width="1"/>
${[100, 250, 400].map((r) => `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(r * perKm)}" fill="none" stroke="#FBF7F3" stroke-opacity="0.38" stroke-dasharray="3 6"/><text x="${f(hx + r * perKm * 0.71 + 5)}" y="${f(hy - r * perKm * 0.71)}" font-family="'Space Mono',ui-monospace,monospace" font-size="9" fill="#FBF7F3" fill-opacity="0.75">${r} KM</text>`).join("")}
<path class="us-sweep" d="M${f(hx)},${f(hy)} L${f(hx + SR * Math.cos(sweepA))},${f(hy + SR * Math.sin(sweepA))} A${SR} ${SR} 0 0 1 ${f(hx + SR * Math.cos(sweepB))},${f(hy + SR * Math.sin(sweepB))} Z" fill="url(#us-sweep)" style="transform-origin:${f(hx)}px ${f(hy)}px"/>
${shops.map((s) => `<circle cx="${f(s.xy[0])}" cy="${f(s.xy[1])}" r="11" fill="url(#us-glow)"/><circle cx="${f(s.xy[0])}" cy="${f(s.xy[1])}" r="3.4" fill="#FFA169" stroke="#1B1108"/>`).join("")}
<circle cx="${f(hx)}" cy="${f(hy)}" r="22" fill="url(#us-glow)"/><path d="M${f(hx - 7)} ${f(hy + 1)} A7 7 0 0 1 ${f(hx + 7)} ${f(hy + 1)} Z" fill="#E23C2E" stroke="#FBF7F3" stroke-width="1.2"/><rect x="${f(hx - 9)}" y="${f(hy + 1)}" width="18" height="4" rx="1" fill="#FBF7F3"/>
</svg>`;
const rows = shops.map((s, i) => { const [t, c] = stat(s); return `                  <div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:12px;align-items:baseline;padding:8px 0;border-bottom:1px dashed rgba(251,247,243,0.22)">
                    <span style="${mono};font-size:10.5px;color:#C49A6C">${String(i + 1).padStart(2, "0")}</span>
                    <div style="min-width:0"><span style="${serif};font-weight:700;font-size:15.5px;color:#FBF7F3">${s.navn}</span> <span style="font-size:12px;color:#D9BE9C">${s.sted}</span></div>
                    <span style="${mono};font-size:10px;letter-spacing:1px;color:${c}">${t}</span>
                    <span style="${mono};font-size:12.5px;color:#FFA169;min-width:68px;text-align:right">≈ ${s.d < 10 ? (Math.round(s.d * 2) / 2).toLocaleString("nb-NO") : Math.round(s.d)} km</span>
                  </div>`; }).join("\n");
const nye = shops.filter((s) => s.status === "Ny").length;
console.log(`          <!-- UTRYKNINGSSENTRALEN (retning B): forhandlerne som stasjoner, avstand i luftlinje fra kjøkkenet. Bygget av tools/utrykningssentral.js i nottanrop-repoet, 2. des. 2026. -->
          <div style="position:relative;overflow:hidden;background:radial-gradient(ellipse at 28% 78%,#3A2410,#24170B 58%,#1B1108);border:2px solid #1B1108;border-radius:6px;padding:34px;box-shadow:5px 5px 0 #FF7A2A;margin-bottom:26px;color:#FBF7F3">
            <div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:10px 24px;margin-bottom:8px">
              <div style="${mono};font-size:11px;letter-spacing:2px;color:#FFA169">UTRYKNINGSSENTRALEN · NESSETVEIEN 75, VINTERBRO</div>
              <a href="https://nottanrop-staging.webflow.io/forhandlere" target="_blank" rel="noopener" style="${mono};font-size:11px;letter-spacing:1px;color:#1B1108;background:#FF7A2A;text-decoration:none;padding:8px 13px;border-radius:999px">Se kartet på nettsiden →</a>
            </div>
            <h2 style="${serif};font-weight:700;font-size:44px;line-height:0.98;letter-spacing:-0.02em;margin:0 0 6px;color:#FBF7F3">${shops.length} stasjoner i drift.</h2>
            <div style="font-size:15px;line-height:1.5;color:#D9BE9C;max-width:560px;margin-bottom:22px">Ved nøtt-nød: kjør til nærmeste. ${nye} er nye i høst, én bod er i prøvedrift, og nord for ${nord.sted.split(",")[0]} er det ingen dekning ennå.</div>
            <div style="display:flex;flex-wrap:wrap;gap:28px 40px;align-items:flex-start">
              <div style="flex:1 1 320px;max-width:460px;min-width:0">
                ${svg.replace(/\n/g, "")}
              </div>
              <div style="flex:999 1 380px;min-width:0">
                <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:6px">
                  <span style="${mono};font-size:11px;letter-spacing:1.5px;color:#FF7A2A">LOGG · AVSTAND FRA KJØKKENET</span>
                  <span style="${mono};font-size:10px;color:#C49A6C">LUFTLINJE</span>
                </div>
                <div style="display:flex;flex-direction:column;border-top:1.5px solid rgba(251,247,243,0.45)">
${rows}
                </div>
                <div style="${mono};font-size:10.5px;line-height:1.6;color:#C49A6C;margin-top:14px">Kilde: Forhandlere i Webflow CMS, 2. des. 2026. Avstandene er regnet i luftlinje fra kjøkkenet.</div>
              </div>
            </div>
          </div>
`);
