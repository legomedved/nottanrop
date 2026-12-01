/* Fetches the Spleis campaign and writes data/spleis.json in the shape webflow/spleis/spleis.js reads.
   Run: node tools/spleis-hent.js            (SPLEIS_ID overrides the project id)
   The GitHub Action .github/workflows/spleis.yml runs this every ~10 minutes and commits when something changed.

   Spleis's public JSON (the same endpoints spleis.no's own pages use; not a documented API, so it can change).
   Verified 1 Dec 2026 against project 513075:
     /api/public/project/<id>                                   title, moneygoal, ends_at
     /api/public/project/ids/collected-amount?projectIds=<id>   totalCollected, giverCount
     /api/public/transaction/project/<id>?current=<offset>&count=<n>
                                                                newest first: createdAt, name, anonymous, comment{comment,hidden}
   Spleis does not publish what each person gave, only the total, so bidrag[].belop is always null.
   These endpoints send no CORS header, which is why the site reads our copy and never Spleis directly. */
"use strict";
const fs = require("fs");
const path = require("path");

const ID = process.env.SPLEIS_ID || "513075";
const BASE = "https://www.spleis.no";
const OUT = path.join(__dirname, "..", "data", "spleis.json");
const PAGE = 50;

async function get(p) {
  const res = await fetch(BASE + p, { headers: { accept: "application/json", "user-agent": "nottanrop-spleis-speil" } });
  if (!res.ok) throw new Error(p + " svarte " + res.status);
  return res.json();
}

function tekst(v) {
  const s = typeof v === "string" ? v.trim() : "";
  return s || null;
}

async function main() {
  const [prosjekt, sum] = await Promise.all([
    get(`/api/public/project/${ID}`),
    get(`/api/public/project/ids/collected-amount?projectIds=${ID}`),
  ]);
  const tx = [];
  for (let offset = 0; offset < 20000; offset += PAGE) {
    const side = await get(`/api/public/transaction/project/${ID}?current=${offset}&count=${PAGE}`);
    if (!Array.isArray(side)) throw new Error("Uventet svar fra transaksjonslista");
    tx.push(...side);
    if (side.length < PAGE) break;
  }
  if (typeof sum.totalCollected !== "number") throw new Error("Uventet svar: mangler totalCollected, lar fila stå.");

  const gammel = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  const ny = {
    _les_meg: "Skrives av tools/spleis-hent.js. Ikke rediger for hånd, bortsett fra «takk» og «skjul» (gave-id-er som ikke skal vises), som er våre egne og aldri overskrives.",
    kampanje: {
      tittel: prosjekt.title || "",
      url: `${BASE}/project/${ID}`,
      maal: typeof prosjekt.moneygoal === "number" && prosjekt.moneygoal > 0 ? prosjekt.moneygoal : null,
      innsamlet: sum.totalCollected,
      antall: typeof sum.giverCount === "number" ? sum.giverCount : tx.length,
      slutt: prosjekt.ends_at || null,
      oppdatert: null,
    },
    takk: gammel.takk || "",
    // gift ids hidden from the site (spam, abuse, or at the giver's request). Ours, never overwritten.
    // The daily Spleis agent may add to it; it always says so in its report.
    skjul: Array.isArray(gammel.skjul) ? gammel.skjul : [],
    bidrag: tx
      .filter((t) => !(Array.isArray(gammel.skjul) && gammel.skjul.includes(t.id)))
      .map((t) => {
        const c = t.comment && !t.comment.hidden ? tekst(t.comment.comment) : null;
        return { id: t.id, navn: t.anonymous ? null : tekst(t.name), belop: null, melding: c, tid: t.createdAt || null };
      }),
  };

  // only touch the file (and the timestamp) when the campaign actually changed, so the Action commits nothing otherwise
  const strip = (d) => JSON.stringify({ ...d, kampanje: { ...(d.kampanje || {}), oppdatert: null } });
  if (gammel.kampanje && !gammel.eksempel && strip(gammel) === strip(ny)) {
    console.log("Ingen endring:", ny.kampanje.innsamlet, "kr,", ny.bidrag.length, "bidrag");
    return;
  }
  ny.kampanje.oppdatert = new Date().toISOString();
  fs.writeFileSync(OUT, JSON.stringify(ny, null, 2) + "\n");
  console.log("data/spleis.json:", ny.kampanje.innsamlet, "kr,", ny.bidrag.length, "bidrag");
}
main().catch((e) => { console.error(e.message); process.exit(1); });
