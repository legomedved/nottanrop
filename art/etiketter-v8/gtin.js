/* GTIN-er for Nøttanrop: én fil, gtin.csv, er kilden. Etikettene (etiketter.js) og gaveeskene (gave.js) leser herfra.
   Fyll inn kolonnen «gtin» med numrene fra GS1 Norge, og kjør: node art/etiketter-v8/gtin.js
   Kontrollen sjekker 13 siffer, kontrollsifferet og at ingen nummer brukes to ganger. Tom celle = «GTIN mangler» på trykk. */
const fs = require("fs"), path = require("path");
const FIL = path.join(__dirname, "gtin.csv");

function les() {
  const linjer = fs.readFileSync(FIL, "utf8").replace(/^\ufeff/, "").split(/\r?\n/).filter(Boolean);
  const felt = (l) => { const ut = []; let c = "", q = false;
    for (let i = 0; i < l.length; i++) { const t = l[i];
      if (q) { if (t === '"' && l[i + 1] === '"') { c += '"'; i++; } else if (t === '"') q = false; else c += t; }
      else if (t === '"') q = true; else if (t === ";") { ut.push(c); c = ""; } else c += t; }
    ut.push(c); return ut; };
  const hode = felt(linjer[0]);
  return linjer.slice(1).map((l) => Object.fromEntries(felt(l).map((v, i) => [hode[i], v.trim()])));
}

const kontroll = (n) => { const d = [...n.slice(0, 12)].map(Number);
  return (10 - (d.reduce((s, x, i) => s + x * (i % 2 ? 3 : 1), 0) % 10)) % 10; };

function sjekk(rader = les()) {
  const feil = [], sett = new Map();
  for (const r of rader) { const g = r.gtin.replace(/\s/g, ""); if (!g) continue;
    if (!/^\d{13}$/.test(g)) feil.push(`${r.nokkel}: ${g} er ikke 13 siffer`);
    else if (kontroll(g) !== +g[12]) feil.push(`${r.nokkel}: ${g} har feil kontrollsiffer (skal være ${kontroll(g)})`);
    if (sett.has(g)) feil.push(`${r.nokkel}: ${g} er allerede brukt på ${sett.get(g)}`); else sett.set(g, r.nokkel); }
  return feil;
}

const MAP = (() => { const rader = les(), feil = sjekk(rader);
  if (feil.length) throw new Error("gtin.csv har feil:\n" + feil.join("\n"));
  return Object.fromEntries(rader.filter((r) => r.gtin).map((r) => [r.nokkel, r.gtin.replace(/\s/g, "")])); })();

/* hent("mandelykke:400") eller hent("gave-klassikere:400") → nummer eller undefined */
const hent = (nokkel) => MAP[nokkel];
module.exports = { hent, les, sjekk, kontroll };

if (require.main === module) {
  const rader = les(), fylt = rader.filter((r) => r.gtin);
  console.log(`${fylt.length} av ${rader.length} har GTIN. Ingen feil.`);
  const mangler = rader.filter((r) => !r.gtin);
  if (mangler.length) console.log(`Mangler: ${mangler.length} (${mangler.filter((r) => r.type === "glass").length} glass, ${mangler.filter((r) => r.type === "gaveeske").length} gaveesker)`);
}
