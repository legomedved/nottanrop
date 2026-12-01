/* Fetches the Spleis campaign and writes data/spleis.json in the shape webflow/spleis/spleis.js reads.
   Run: SPLEIS_ID=<project id> node tools/spleis-hent.js

   STATUS: NOT CONNECTED. Spleis's data format has not been verified yet (spleis.no was unreachable from the
   build environment on 1 Dec 2026). Before this runs on a schedule:
     1. Open the campaign on spleis.no, DevTools → Network → Fetch/XHR, reload, and find the request that returns
        the total and the list of gifts. Put that URL in SPLEIS_URL below.
     2. Fill in fraSpleis() with the real field names.
     3. Only then add a scheduled GitHub Action that runs this every ~10 min and commits data/spleis.json.
   Until then fraSpleis() refuses to guess and the script exits without touching data/spleis.json. */
"use strict";
const fs = require("fs");
const path = require("path");

const ID = process.env.SPLEIS_ID;
const SPLEIS_URL = null; // e.g. `https://www.spleis.no/...${ID}...` – fill in after step 1
const OUT = path.join(__dirname, "..", "data", "spleis.json");

// Map Spleis's response to our shape. Only public supporters: anyone Spleis marks as anonymous gets navn: null.
function fraSpleis(raw) {
  throw new Error("fraSpleis() er ikke koblet til ennå: feltnavnene fra Spleis er ikke bekreftet.");
  // return {
  //   kampanje: { tittel, url, maal, innsamlet, antall, slutt, oppdatert: new Date().toISOString() },
  //   bidrag: raw.<gifts>.map(g => ({ navn: g.<anonymous> ? null : g.<name>, belop: g.<amount>, melding: g.<message> || null, tid: g.<date> })),
  // };
}

async function main() {
  if (!ID || !SPLEIS_URL) {
    console.error("Mangler SPLEIS_ID eller SPLEIS_URL. Se kommentaren øverst i fila.");
    process.exit(1);
  }
  const res = await fetch(SPLEIS_URL, { headers: { "user-agent": "nottanrop-spleis-speil" } });
  if (!res.ok) throw new Error("Spleis svarte " + res.status);
  const ny = fraSpleis(await res.json());
  const gammel = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  ny.takk = gammel.takk || ""; // the thank-you note is ours, edited by hand; never overwritten
  if (!ny.kampanje || typeof ny.kampanje.innsamlet !== "number") throw new Error("Uventet svar, lar fila stå.");
  fs.writeFileSync(OUT, JSON.stringify(ny, null, 2) + "\n");
  console.log("data/spleis.json:", ny.kampanje.innsamlet, "kr,", ny.bidrag.length, "bidrag");
}
main().catch((e) => { console.error(e.message); process.exit(1); });
