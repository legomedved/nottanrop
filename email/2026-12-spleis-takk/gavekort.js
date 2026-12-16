/* Gavekort + e-postbilder for takkemailen etter Spleis «Nødanrop for Nøttanrop» (des. 2026).
   Designet følger de trykte markedskortene (nan-gavekort v3, 135 × 95 mm): forside med Helt Nøtta
   i flukt, bakside med kode og QR. 250 kr bruker mint-utgaven, 500 kr den oransje.

   node email/2026-12-spleis-takk/gavekort.js                  → bilder/ (e-postbilder, uten kode: kan ligge offentlig)
   node email/2026-12-spleis-takk/gavekort.js <data.json> <ut>  → én PDF per gavekort, MED kode (privat: aldri i git)
   node email/2026-12-spleis-takk/gavekort.js --sjekk <ut>      → forside/bakside i 300 dpi, for å sammenligne med trykkfilene

   data.json: { gavekort: [{ kode, verdi }] }.
   Kunst: kort-v3/ (hentet ut av trykkfilene). Fonter: fonts-local/gavekort-v3/ (git-ignorert; Fraunces, DM Sans og
   Space Mono fra Google Fonts, OFL; Fraunces italic er den variable med WONK-aksen). QR: Python-pakken qrcode (QR_PY peker på en mappe der den ligger). */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "../..");
const HER = __dirname;
const MIME = { ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg" };
const data = (f) => `data:${MIME[path.extname(f)]};base64,${fs.readFileSync(f).toString("base64")}`;
const kunst = (f) => data(path.join(HER, "kort-v3", f));
const fnt = (f) => data(path.join(ROOT, "fonts-local/gavekort-v3", f));
const GYLDIG = "31.12.2027";
const TLF = "929 70 305";

/* Kortet tegnes i 300 dpi-piksler (1594 × 1122 = 135 × 95 mm), som trykkfilene ble målt i. */
const W = 1594, H = 1122;
const PX_PER_MM = W / 135;

const NIVA = {
  250: { navn: "Førstehjelp", linje: "Nok til å redde en tirsdag.", tema: "mint" },
  500: { navn: "Utrykning", linje: "Redder en helg. Kanskje to.", tema: "oransje" },
};
const TEMA = {
  mint: { bg: "#b9e0d5", tall: "#573819", skygge: "#f97728", tekst: "#37423e", etikett: "#5a3a1c", strek: "#37423e" },
  oransje: { bg: "#f97728", tall: "#f3eee6", skygge: "#e23c2e", tekst: "#1b1108", etikett: "#5a3a1c", strek: "#1b1108" },
};

function qrSvg(url) {
  const py = `import qrcode,sys
q=qrcode.QRCode(border=0,error_correction=qrcode.constants.ERROR_CORRECT_M);q.add_data(sys.argv[1]);q.make(fit=True)
m=q.get_matrix();n=len(m)
print(n);print(''.join('1' if c else '0' for r in m for c in r))`;
  const env = { ...process.env, PYTHONPATH: process.env.QR_PY || "" };
  const [n, bits] = execFileSync("python3", ["-c", py, url], { env }).toString().trim().split("\n");
  let d = "";
  for (let i = 0; i < bits.length; i++) if (bits[i] === "1") d += `M${i % n} ${Math.floor(i / n)}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="#1b1108"/></svg>`;
}

const CSS = () => `
${[["Fraunces", "normal", 900, "Fraunces-normal-900"], ["Fraunces", "italic", "100 900", "Fraunces-italic-900"],
   ["DM Sans", "normal", "100 1000", "DMSans-normal-400"], ["Space Mono", "normal", 400, "SpaceMono-normal-400"],
   ["Space Mono", "normal", 700, "SpaceMono-normal-700"]].map(([fam, st, w, f]) =>
  [["latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"],
    ["latin-ext", "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"]]
    .map(([s, r]) => `@font-face{font-family:"${fam}";font-style:${st};font-weight:${w};src:url(${fnt(`${f}-${s}.woff2`)});unicode-range:${r}}`).join("")).join("\n")}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:transparent}
.side{position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:"DM Sans",sans-serif;font-variation-settings:"opsz" 9}
.side>*{position:absolute;white-space:nowrap;line-height:1}
.mono{font-family:"Space Mono",monospace;font-weight:700;text-transform:uppercase}
.fr{font-family:Fraunces,serif;font-weight:900;font-variation-settings:"opsz" 144,"SOFT" 100,"WONK" 0}
.korn{inset:0;width:100%;height:100%;mix-blend-mode:multiply;opacity:.9;pointer-events:none}

/* forside */
.forside{background:var(--bg)}
.forside .sirkel{left:${281 - 424}px;top:${576 - 424}px;width:848px;height:848px;border-radius:50%;background:#f3efeb}
.forside .raster{right:0;bottom:62px;width:${720 / 304 * 300}px}
.forside .ekorn{left:-76px;top:188px;width:${1150 / 418 * 300 * 1.01}px}
.forside .merke{left:1050px;top:69px;width:${699 / 2581 * 300}px}
.forside .ord{left:1156px;top:104px;width:${931 / 764 * 300}px}
.forside .gk{left:813px;top:243px;font-size:28px;letter-spacing:3.3px;color:var(--etikett)}
.forside .belop{left:813px;top:268px;font-size:318px;letter-spacing:-3.5px;color:var(--tall);text-shadow:7px 5px 0 var(--skygge)}
.forside .belop span{font-size:122px;letter-spacing:-3px;margin-left:6px;text-shadow:4px 3px 0 var(--skygge)}
.forside .navn{left:810px;top:590px;font-size:71px;letter-spacing:-.35px;font-variation-settings:"opsz" 144,"SOFT" 0,"WONK" 0;color:var(--tekst)}
.forside .linje{left:813px;top:684px;font-size:39px;color:var(--tekst)}
.forside .strek{left:813px;top:958px;width:58px;height:5px;background:var(--strek)}
.forside .brukes{left:892px;top:948px;font-size:25px;letter-spacing:3.2px;color:var(--tekst)}
.forside .striper{left:0;right:0;bottom:0;height:61px;border-top:6px solid #37160c;
  background:repeating-linear-gradient(-60deg,var(--stripe4) 0 36px,#e23c2e 36px 72px,#573819 72px 108px,#f3efeb 108px 144px);background-position:-111px 0}

/* bakside */
.bakside{background:#fff;color:#5a3a1c}
.bakside .bar{left:57px;top:58px;width:1478px;height:165px;border-radius:30px;background:var(--bg)}
.bakside .merke{left:104px;top:86px;width:${699 / 2581 * 300 * 0.82}px}
.bakside .ord{left:194px;top:110px;width:${931 / 764 * 300 * 1.026}px}
.bakside .hd{right:${W - 1489}px;top:128px;font-size:30px;letter-spacing:3.8px;color:var(--tekst)}
.bakside .slik{left:70px;top:297px;font-size:27px;letter-spacing:3.8px;color:#1b1108}
.bakside .steg{left:69px;top:348px;width:760px;white-space:normal;line-height:51px;font-size:35.8px}
.bakside .steg li{list-style:none;position:relative;padding-left:62px;margin-bottom:14px}
.bakside .steg li::before{content:attr(data-n);position:absolute;left:0;top:5px;width:40px;height:40px;border-radius:50%;
  background:var(--bg);color:#1b1108;font:700 21px/40px "Space Mono",monospace;text-align:center}
.bakside .kursiv{left:71px;top:624px;font:italic 700 40px/1 Fraunces,serif;font-variation-settings:"opsz" 72,"WONK" 0;letter-spacing:-2.15px}
.bakside .boks{left:898px;top:290px;width:624px;height:255px;border:3px solid #1b1108;border-radius:24px}
.bakside .gkk{left:898px;width:624px;top:333px;text-align:center;font-size:24px;letter-spacing:4.0px;color:#5a3a1c}
.bakside .kode{left:898px;width:624px;top:396px;text-align:center;font-size:53.5px;letter-spacing:1.4px;color:#1b1108;word-spacing:-4px}
.bakside .nr{left:898px;width:624px;top:483px;text-align:center;font-weight:400;font-size:21.3px;letter-spacing:3.8px;color:#8a6a4a}
.bakside .qr{left:898px;top:586px;width:188px;height:188px}
.bakside .url{left:1120px;top:619px;font-size:36px;font-weight:700;color:#1b1108}
.bakside .ved{left:1120px;top:669px;font-size:30.8px}
.bakside .tlf{left:1120px;top:710px;font-size:30.8px}
.bakside .fot{top:1026px;font-family:"Space Mono",monospace;font-weight:400;font-size:22.1px;letter-spacing:2.9px;color:#8a6a4a}

/* e-postbilde: forsiden alene */
.epost{width:1200px;height:${Math.round(1200 * H / W)}px;overflow:hidden}
.epost .side{transform:scale(${1200 / W});transform-origin:0 0}

/* utskriftsark A4 liggende: brettekort (bakside til venstre, forside til høyre) + klistremerke */
.ark{position:relative;width:297mm;height:210mm;background:#fff;font-family:"DM Sans",sans-serif;color:#5a3a1c}
.ark .kortpar{position:absolute;left:13.5mm;top:18mm;width:270mm;height:95mm;display:flex}
.ark .kortpar .flate{width:135mm;height:95mm;overflow:hidden;position:relative}
.ark .kortpar .flate .side{transform:scale(${(96 / 25.4) / PX_PER_MM});transform-origin:0 0}
.ark .merk{position:absolute;background:#9a9a9a}
.ark .brett{position:absolute;left:148.5mm;top:12mm;height:107mm;border-left:.25mm dashed #b5b5b5}
.ark .klistre{position:absolute;left:25mm;top:129mm;width:51mm;height:51mm}
.ark .tekst{position:absolute;left:92mm;top:133mm;width:180mm;font-size:10.5pt;line-height:1.5}
.ark .tekst b{font-family:Fraunces,serif;font-weight:900;font-size:15pt;display:block;margin-bottom:2mm;color:#1b1108}
.ark .tekst .m{font:700 7.5pt/1.6 "Space Mono",monospace;letter-spacing:.14em;text-transform:uppercase;margin-top:4mm;color:#8a6a4a}
`;

function vars(verdi) {
  const t = TEMA[NIVA[verdi].tema];
  return `--bg:${t.bg};--tall:${t.tall};--skygge:${t.skygge};--tekst:${t.tekst};--etikett:${t.etikett};--strek:${t.strek};--stripe4:${NIVA[verdi].tema === "mint" ? "#f97728" : "#f97728"}`;
}

function forside(verdi) {
  const n = NIVA[verdi], tema = n.tema;
  return `<div class="side forside" style="${vars(verdi)}">
  <img class="raster" src="${kunst(`raster-${tema}.png`)}" alt="">
  <div class="sirkel"></div>
  <img class="ekorn" src="${kunst("ekorn-flyr.png")}" alt="">
  <img class="merke" src="${kunst("merke.png")}" alt="">
  <img class="ord" src="${kunst(`ordmerke-${tema}.png`)}" alt="Nøttanrop">
  <p class="mono gk">Gavekort</p>
  <p class="fr belop">${verdi}<span>kr</span></p>
  <p class="fr navn">${n.navn}</p>
  <p class="linje">${n.linje}</p>
  <div class="strek"></div><p class="mono brukes">Brukes på nottanrop.no</p>
  <div class="striper"></div>
  <img class="korn" src="${kunst("korn.png")}" alt="">
</div>`;
}

function bakside(verdi, kode, nr, qr) {
  const tema = NIVA[verdi].tema;
  const gruppe = kode ? kode.replace(/(.{4})(?=.)/g, "$1 ") : "NOTT EKSE MPEL";
  return `<div class="side bakside" style="${vars(verdi)}">
  <div class="bar"></div>
  <img class="merke" src="${kunst("merke.png")}" alt="">
  <img class="ord" src="${kunst(`ordmerke-${tema}.png`)}" alt="Nøttanrop">
  <p class="mono hd">Gavekort · ${verdi} kr</p>
  <p class="mono slik">Slik bruker du det</p>
  <ol class="steg">
    <li data-n="1">Velg nøttesmør for ${verdi} kroner på<br>nottanrop.no.</li>
    <li data-n="2">Skriv inn koden i gavekortfeltet i kassa.</li>
    <li data-n="3">Restbeløpet blir stående til neste gang.</li>
  </ol>
  <p class="kursiv">Nøttesmør kvernet på stein ved Oslofjorden.</p>
  <div class="boks"></div>
  <p class="mono gkk">Gavekortkode</p>
  <p class="mono kode">${gruppe}</p>
  <p class="mono nr">${kode ? `Spleis · nr. ${String(nr).padStart(2, "0")}` : "Eksempel · ikke gyldig"}</p>
  <div class="qr">${qr}</div>
  <p class="url">nottanrop.no</p>
  <p class="ved">Ved nøtt-nød:</p>
  <p class="tlf">${TLF}</p>
  <p class="fot" style="left:69px">GYLDIG T.O.M. ${GYLDIG}</p>
  <p class="fot" style="right:${W - 1522}px">KAN IKKE VEKSLES I KONTANTER</p>
</div>`;
}

function ark(verdi, kode, nr, qr) {
  const L = 13.5, T = 18, R = L + 270, B = T + 95, len = 6, gap = 2;
  const m = [];
  for (const x of [L, L + 135, R]) { m.push(`left:${x - 0.125}mm;top:${T - gap - len}mm;width:.25mm;height:${len}mm`); m.push(`left:${x - 0.125}mm;top:${B + gap}mm;width:.25mm;height:${len}mm`); }
  for (const y of [T, B]) { m.push(`top:${y - 0.125}mm;left:${L - gap - len}mm;height:.25mm;width:${len}mm`); m.push(`top:${y - 0.125}mm;left:${R + gap}mm;height:.25mm;width:${len}mm`); }
  return `<div class="ark">
  ${m.map((s) => `<div class="merk" style="${s}"></div>`).join("")}
  <div class="kortpar"><div class="flate">${bakside(verdi, kode, nr, qr)}</div><div class="flate">${forside(verdi)}</div></div>
  <div class="brett"></div>
  <img class="klistre" src="${kunst(`klistremerke-${NIVA[verdi].tema}.png`)}" alt="">
  <div class="tekst"><b>Klipp, brett, gi bort.</b>
    Skriv ut på 100 % (ikke «tilpass til side»), helst på kartong. Klipp langs merkene og brett på den stiplede linja,
    så forsiden havner utenpå. Klipp ut klistremerket, skriv Til og Fra, og forsegl konvolutten med det.
    <p class="m">Koden er pengene: ta vare på kortet som kontanter.</p></div>
</div>`;
}

const page = (body, extra = "") => `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>${CSS()}${extra}</style></head><body>${body}</body></html>`;

(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch();
  const qr = qrSvg("https://nottanrop.no");
  const last = async (p, html) => { await p.setContent(html, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); };

  if (args[0] === "--sjekk") {
    const ut = args[1]; fs.mkdirSync(ut, { recursive: true });
    const p = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: W, height: H } });
    for (const v of [250, 500]) {
      await last(p, page(forside(v))); await p.locator(".side").screenshot({ path: path.join(ut, `forside-${v}.png`) });
      await last(p, page(bakside(v, "", 0, qr))); await p.locator(".side").screenshot({ path: path.join(ut, `bakside-${v}.png`) });
    }
    const pa = await browser.newPage();
    await last(pa, page(ark(500, "NOTTEKSEMPEL", 1, qr), "@page{size:297mm 210mm;margin:0}"));
    await pa.pdf({ path: path.join(ut, "ark-500-eksempel.pdf"), width: "297mm", height: "210mm", printBackground: true });
    console.log("✓ sjekk →", ut);
  } else if (!args[0]) {
    const ut = path.join(HER, "bilder"); fs.mkdirSync(ut, { recursive: true });
    const p = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: 1200, height: 900 } });
    for (const v of [250, 500]) {
      await last(p, page(`<div class="epost">${forside(v)}</div>`));
      const fil = path.join(ut, `nan-gavekort-${v}.jpg`);
      await p.locator(".epost").screenshot({ path: fil, type: "jpeg", quality: 88 });
      console.log("✓", path.relative(ROOT, fil));
    }
  } else {
    const [dataFil, utDir] = args;
    const { gavekort } = JSON.parse(fs.readFileSync(dataFil, "utf8"));
    fs.mkdirSync(utDir, { recursive: true });
    const p = await browser.newPage();
    for (const [i, g] of gavekort.entries()) {
      await last(p, page(ark(g.verdi, g.kode, i + 1, qr), "@page{size:297mm 210mm;margin:0}"));
      const fil = path.join(utDir, `Nottanrop-gavekort-${g.verdi}kr-${g.kode}.pdf`);
      await p.pdf({ path: fil, width: "297mm", height: "210mm", printBackground: true });
      console.log("✓", path.basename(fil));
    }
  }
  await browser.close();
})();
