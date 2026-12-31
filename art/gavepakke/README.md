# The gift box pictures

`assets/gavepakke/nan-gavepakke-{klassisk,cashew}[-mobil].webp`, shown on the two gift pack pages by «Hero plass» in the product
template's head (`webflow/produktunivers/hero-plass.html`), in place of the picture in the CMS.

- Drawn from Lego's photos of the real boxes (31 Dec 2026). Jars left to right as in the photos.
- Lego asked for 350 g. We have photos of the 230 g box only: the 350 g box's proportions are an assumption.
- Klassisk labels: the real 350 g labels (Canva, «& nan labels», pages 3, 5, 7), drips as on the photographed jars.
- Cashew labels: rebuilt from the photos (CASHEWDRØM / Matcha, Original, Jordbær). No 350 g print file found yet.
- Portraits on the band: cut from the photos. Swap `portrett-*.webp` when the print files turn up.
- «God jul!» is left off, so the picture works all year.

Run: `node boks.js && python3 trykk.py klassisk && python3 trykk.py cashew` (needs `fonts-local/Recoleta-SemiBold.otf`).
`etiketter.js` made the labels (from the Canva pages, kept outside git); `art/etiketter-v8/glassbilde.py` wrapped them on the 350 g jar (`glass/`).
