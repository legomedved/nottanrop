import { heroFarger, luminans } from "../src/herofarge.js";
import { PRODUKTER } from "../src/produkter.js";
const L = (h) => luminans(h), K = (a, b) => { a = L(a); b = L(b); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
let feil = 0;
for (const p of Object.values(PRODUKTER)) {
  const sky = (p.himmel || "").match(/#[0-9a-f]{6}/gi) || ["#fbf7f3"];
  const f = heroFarger(p.aksent, sky.map(L));
  const t = f.tittel ? Math.min(...sky.map((s) => K(f.tittel, s))) : 99, b = K(f.knapp, "#fffcfb");
  const ok = t >= 3 && b >= 7; if (!ok) feil++;
  console.log((ok ? "ok  " : "FAIL") + " " + p.slug.padEnd(24) + JSON.stringify(f) + " tittel " + t.toFixed(1) + " knapp " + b.toFixed(1));
}
process.exit(feil ? 1 : 0);
