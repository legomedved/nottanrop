/* Gavekort + e-postbilder for takkemailen etter Spleis «Nødanrop for Nøttanrop» (des. 2026).

   node email/2026-12-spleis-takk/gavekort.js                 → bilder/ (e-postbildene, uten kode: kan ligge offentlig)
   node email/2026-12-spleis-takk/gavekort.js <data.json> <ut> → én A5-PDF per gavekort, MED kode (privat: aldri i git)

   data.json: { gavekort: [{ kode, verdi }] }. Fonter fra fonts-local/ (git-ignorert, lisensiert Recoleta). */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "../..");
const HER = __dirname;
const MIME = { ".otf": "font/otf", ".ttf": "font/ttf", ".png": "image/png", ".webp": "image/webp" };
const data = (f) => `data:${MIME[path.extname(f)]};base64,${fs.readFileSync(f).toString("base64")}`;
const font = (f) => data(path.join(ROOT, "fonts-local", f));
const art = (f) => data(path.join(ROOT, f));
const GYLDIG = "10.12.2027";

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>")}")`;

const CSS = `
@font-face{font-family:Recoleta;font-weight:600;src:url(${font("Recoleta-SemiBold.otf")})}
@font-face{font-family:"DM Sans";font-weight:100 1000;src:url(${font("DMSans.ttf")})}
@font-face{font-family:"DM Mono";font-weight:500;src:url(${font("DMMono-Medium.ttf")})}
*{box-sizing:border-box;margin:0}
html,body{background:transparent}
.kort{--papir:#fbf7f3;--blekk:#5a3a1c;--myk:#c49a6c;--ramme:#ff7a2a;
  position:relative;width:1200px;height:846px;overflow:hidden;background:var(--papir);color:var(--blekk);
  font-family:"DM Sans",system-ui,sans-serif}
.kort.dyp{--papir:#5a3a1c;--blekk:#fbf7f3;--myk:#f5e0c6}
.kort::after{content:"";position:absolute;inset:0;background-image:${GRAIN};opacity:.13;mix-blend-mode:multiply;pointer-events:none;z-index:9}
.kort.dyp::after{opacity:.22;mix-blend-mode:soft-light}
.ramme{position:absolute;inset:30px;border:6px solid var(--ramme);border-radius:30px}
.stripe{position:absolute;left:30px;right:30px;bottom:30px;height:22px;border-radius:0 0 24px 24px;
  background:repeating-linear-gradient(-45deg,var(--ramme) 0 18px,transparent 18px 36px);opacity:.9}
.inn{position:absolute;inset:84px 96px 92px 96px;display:flex;flex-direction:column}
.topp{display:flex;align-items:center;gap:18px}
.topp img{height:46px}
.dyp .topp img.ord{filter:brightness(0) invert(.96) sepia(.15)}
.mono{font:500 21px/1.2 "DM Mono","Space Mono",monospace;letter-spacing:.12em;text-transform:uppercase}
.etikett{margin-left:auto;border:2px solid var(--blekk);border-radius:999px;padding:9px 18px 8px}
.ovr{margin-top:auto;color:var(--myk)}
.ovr b{color:var(--ramme);font-weight:500}
.belop{font:600 262px/.86 Recoleta,Fraunces,Georgia,serif;letter-spacing:-.02em;margin:18px 0 0 -8px}
.belop span{font-size:.36em;letter-spacing:0;margin-left:.12em}
.tekst{font-size:31px;line-height:1.35;margin-top:26px;max-width:15.5em}
.bunn{display:flex;align-items:flex-end;gap:40px;margin-top:34px}
.bunn .mono{font-size:18px;color:var(--myk);line-height:1.55}
.kode{margin-left:auto;text-align:right}
.kode .mono{display:block;margin-bottom:6px}
.kode strong{font:500 44px/1 "DM Mono",monospace;letter-spacing:.08em;color:var(--blekk);white-space:nowrap}
.linjer{display:flex;gap:34px;font-size:24px;margin-top:30px}
.linjer span{flex:1;border-bottom:2px dotted var(--myk);padding-bottom:8px}
.nott{position:absolute;right:52px;top:70px;width:530px;transform:rotate(-7deg);filter:drop-shadow(0 18px 22px rgba(27,17,8,.18))}
.stempel{position:absolute;right:104px;bottom:150px;width:178px;height:178px;border-radius:50%;
  border:3px solid var(--ramme);display:grid;place-items:center;transform:rotate(9deg);color:var(--ramme)}
.stempel img{width:54px}
.dyp .stempel{background:#f5e0c6}
.stempel .mono{position:absolute;font-size:14px;letter-spacing:.2em;inset:0}
.stempel svg{position:absolute;inset:0}
/* bannere for e-posten */
.banner{position:relative;width:1200px;height:640px;overflow:hidden;background:#f5e0c6;color:#5a3a1c;font-family:"DM Sans",system-ui,sans-serif}
.banner::after{content:"";position:absolute;inset:0;background-image:${GRAIN};opacity:.14;mix-blend-mode:multiply}
.banner .sol{position:absolute;right:-60px;top:-120px;width:820px;height:820px;border-radius:50%;
  background:repeating-conic-gradient(from 0deg,rgba(255,122,42,.20) 0 6deg,transparent 6deg 16deg)}
.banner .h{position:absolute;left:84px;top:120px;font:600 132px/.92 Recoleta,Georgia,serif;letter-spacing:-.01em}
.banner .h em{font-style:normal;color:#e23c2e}
.banner .mono{position:absolute;left:88px;top:76px;color:#5a3a1c}
.banner .under{position:absolute;left:88px;bottom:82px;font-size:30px;max-width:15em;line-height:1.35}
.banner img.fig{position:absolute;right:70px;bottom:-6px;height:600px}
`;

function stempel() {
  return `<div class="stempel"><svg viewBox="0 0 178 178"><defs><path id="s" d="M89,89 m-66,0 a66,66 0 1,1 132,0 a66,66 0 1,1 -132,0"/></defs>
  <text font-family="DM Mono" font-weight="500" font-size="15" letter-spacing="3.4" fill="#ff7a2a"><textPath href="#s">EST. 2025 · LAGET PÅ NESODDEN · </textPath></text></svg>
  <img src="${art("art/nye-glass/src/logo-mark.png")}" alt=""></div>`;
}

function kort({ verdi, kode }) {
  const dyp = verdi >= 500;
  const pdf = Boolean(kode);
  const gruppe = pdf ? kode.replace(/(.{4})(?=.)/g, "$1 ") : "";
  return `<div class="kort${dyp ? " dyp" : ""}"><div class="ramme"></div><div class="stripe"></div>
  <img class="nott" src="${art("carousel/art/nan-ill-heltnotta-flyr-tom-1024.webp")}" alt="">
  ${pdf ? "" : stempel()}
  <div class="inn">
    <div class="topp"><img class="ord" src="${art("art/nye-glass/src/logo-wordmark.png")}" alt="Nøttanrop"></div>
    <p class="mono ovr">Gavekort · <b>Åpnes ved nøtt-nød</b></p>
    <p class="belop">${verdi}<span>kr</span></p>
    <p class="tekst">Nøttesmør for ${verdi} kroner i nettbutikken på nøttanrop.no.</p>
    ${pdf ? `<div class="linjer"><span>Til:</span><span>Fra:</span></div>` : ""}
    <div class="bunn">
      <p class="mono">Gyldig t.o.m. ${GYLDIG}<br>Restbeløpet blir stående til neste gang</p>
      ${pdf ? `<p class="kode"><span class="mono">Gavekortkode</span><strong>${gruppe}</strong></p>` : ""}
    </div>
  </div></div>`;
}

function banner() {
  return `<div class="banner"><div class="sol"></div>
  <p class="mono" style="font:500 22px/1 'DM Mono',monospace;letter-spacing:.14em">NØDANROP FOR NØTTANROP · SPLEIS</p>
  <p class="h">Anropet<br>ble <em>hørt</em>.</p>
  <p class="under">Takk for at du ringte inn. Nå er det vår tur til å svare.</p>
  <img class="fig" src="${art("carousel/art/nan-ill-heltnotta-telefon-800.webp")}" alt=""></div>`;
}

const page = (body) => `<!doctype html><html lang="nb"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`;

(async () => {
  const [dataFil, utDir] = process.argv.slice(2);
  const browser = await chromium.launch();
  const p = await browser.newPage({ deviceScaleFactor: 1 });
  const shot = async (html, sel, fil) => {
    await p.setContent(page(html), { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready);
    await p.locator(sel).screenshot({ path: fil, type: "jpeg", quality: 86 });
    console.log("✓", path.relative(ROOT, fil));
  };
  if (!dataFil) {
    const ut = path.join(HER, "bilder");
    fs.mkdirSync(ut, { recursive: true });
    await shot(kort({ verdi: 250 }), ".kort", path.join(ut, "nan-gavekort-250.jpg"));
    await shot(kort({ verdi: 500 }), ".kort", path.join(ut, "nan-gavekort-500.jpg"));
    await shot(banner(), ".banner", path.join(ut, "nan-takk-anropet-ble-hort.jpg"));
  } else {
    const { gavekort } = JSON.parse(fs.readFileSync(dataFil, "utf8"));
    fs.mkdirSync(utDir, { recursive: true });
    for (const g of gavekort) {
      await p.setContent(page(kort(g)), { waitUntil: "load" });
      await p.evaluate(() => document.fonts.ready);
      await p.addStyleTag({ content: "@page{size:1200px 846px;margin:0}html,body{margin:0}" });
      const fil = path.join(utDir, `Nottanrop-gavekort-${g.verdi}kr-${g.kode}.pdf`);
      await p.pdf({ path: fil, width: "1200px", height: "846px", printBackground: true, pageRanges: "1" });
      console.log("✓", path.basename(fil));
    }
  }
  await browser.close();
})();
