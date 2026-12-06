/*
  Gjengen – episode 1: «Første anrop» (seks ruter)
  Kjør: node carousel/forste-anrop.js  →  carousel/out/nan-car-forste-anrop-NN.png

  Kunst: carousel/art/forste-anrop/nan-ill-forste-anrop-NN-1080.webp (familielinja + riso, se docs/kodeks-gjengen.md §5e).
  Tekst settes her, aldri i kunsten. Teksten er godkjent (6. des. 2026); sett UTKAST = true igjen ved nye utkast.
*/
const { chromium } = require("playwright");
const { H, art, fontCSS, BASE_CSS, exportSlides, hasRecoleta } = require("./lib");

const UTKAST = false; // copy approved by Lego 6 Dec 2026
const pad = (n) => String(n).padStart(2, "0");

// pos: where the caption box sits, chosen per panel to cover the calmest part of the drawing
const RUTER = [
  { pos: "tr", tittel: "Kl. 07.12. Glasset er tomt.", linje: "Det er nøtt-nød." },
  { pos: "bl", tittel: "Nøtteskrika hører det først.", linje: "Hun slår alarm over hele fjorden." },
  { pos: "br", tittel: "Jakob svarer fra hagen.", linje: "Eikenøttfløyta sender beskjeden videre." },
  { pos: "tr", tittel: "Utrykningssentralen.", linje: "Lubomir tar imot anropet. Hasselhoff varsler resten." },
  { pos: "br", tittel: "Barbora fyller et nytt glass.", linje: "Kvernet på stein, samme morgen." },
  { pos: "bl", tittel: "Helt Nøtta er allerede i lufta.", linje: "Ved nøtt-nød – ring oss." },
];

const CSS = `
${fontCSS()}
${BASE_CSS}
.slide.rute{padding:0;background:var(--cream)}
.rute .kunst{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.boks{position:absolute;z-index:4;max-width:640px;background:var(--cream);color:var(--key);
  border:4px solid var(--key);border-radius:6px;padding:26px 32px 28px;box-shadow:8px 8px 0 var(--orange)}
.boks .mono{display:block;color:var(--brown);margin-bottom:12px;font-size:22px}
.boks h2{font:600 54px/1.02 var(--display);margin:0;letter-spacing:-.01em;text-wrap:balance}
.boks p{font:400 32px/1.3 var(--body);margin:12px 0 0;color:var(--brown)}
.tl{top:96px;left:96px}.tr{top:96px;right:96px}.bl{bottom:96px;left:96px}.br{bottom:96px;right:96px}
.utkast{position:absolute;z-index:5;top:56px;left:50%;transform:translateX(-50%);font:500 22px/1 var(--mono);letter-spacing:.08em;
  text-transform:uppercase;background:var(--red);color:var(--cream);padding:12px 20px;border-radius:999px}
`;

(async () => {
  console.log(hasRecoleta() ? "Recoleta: fonts-local ✓" : "Recoleta missing in fonts-local/ – using Fraunces stand-in");
  const slides = RUTER.map((r, i) => `<section class="slide rute">
    <img class="kunst" src="${art(`forste-anrop/nan-ill-forste-anrop-${pad(i + 1)}-1080.webp`)}" alt="">
    ${UTKAST ? '<span class="utkast">Utkast · ikke publiser</span>' : ""}
    <div class="boks ${r.pos}">
      <span class="mono">Første anrop · ${i + 1} / ${RUTER.length}</span>
      <h2>${r.tittel}</h2>
      <p>${r.linje}</p>
    </div>
  </section>`);
  const html = `<!doctype html><html lang="nb"><meta charset="utf-8"><style>${CSS}</style><body>${slides.join("\n")}</body></html>`;
  const browser = await chromium.launch();
  await exportSlides(browser, html, "nan-car-forste-anrop");
  await browser.close();
  if (H !== 1440) console.log("(4:5 variant: the art is cropped top and bottom)");
})();
