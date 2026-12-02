// Builds projected SVG paths for mainland Norway + neighbours, and shop points, for the sketches.
const fs=require('fs'), path=require('path');
const d3=require('d3-geo'); const {feature}=require('topojson-client');
const topo=require('world-atlas/countries-10m.json');
const all=feature(topo, topo.objects.countries).features;
const no=all.find(f=>f.properties.name==='Norway');
// keep mainland Norway (drop Svalbard / Jan Mayen / Bouvet)
const mainland={type:'Feature',geometry:{type:'MultiPolygon',coordinates:no.geometry.coordinates.filter(p=>{const xs=p[0].map(c=>c[0]),ys=p[0].map(c=>c[1]);const cx=(Math.min(...xs)+Math.max(...xs))/2, cy=(Math.min(...ys)+Math.max(...ys))/2;return cy>57&&cy<71.5&&cx>3&&cx<32;})}};
const nb=all.filter(f=>['Sweden','Finland','Russia','Denmark'].includes(f.properties.name));
const W=+process.argv[2]||1080,H=+process.argv[3]||1350, pad=+process.argv[4]||60;
const proj=d3.geoTransverseMercator().rotate([-15,0]).fitExtent([[pad,pad],[W-pad,H-pad]],mainland);
const p=d3.geoPath(proj).digits(1);
const shops=JSON.parse(fs.readFileSync(path.join(__dirname,'shops.json')));
const out={W,H,norway:p(mainland),nb:nb.map(f=>p(f)).join(''),grat:p(d3.geoGraticule().step([5,2])()),
 shops:shops.map(s=>({...s,xy:proj([s.lon,s.lat]).map(v=>+v.toFixed(1))})),
 home:proj([10.7335,59.7296]).map(v=>+v.toFixed(1)), scale:proj.scale()};
// lupe (Oslofjord zoom) projection: same projection, zoomed
const lupe=d3.geoTransverseMercator().rotate([-15,0]).fitExtent([[0,0],[360,360]],{type:'MultiPoint',coordinates:[[10.2,59.25],[11.3,60.2]]});
const lp=d3.geoPath(lupe).digits(1);
out.lupe={d:lp(mainland), shops:shops.map(s=>({...s,xy:lupe([s.lon,s.lat]).map(v=>+v.toFixed(1))})), home:lupe([10.7335,59.7296])};
fs.writeFileSync(path.join(__dirname,`geo-${W}x${H}.json`),JSON.stringify(out));
console.log('ok', out.norway.length, 'chars');
