# The gift box pictures

`assets/gavepakke/nan-gavepakke-{klassisk,cashew}[-mobil].webp`, shown on the two gift pack pages by «Hero plass» in the product
template's head (`webflow/produktunivers/hero-plass.html`), in place of the picture in the CMS.

- Drawn from Lego's photos of the real boxes (31 Dec 2026). Jars left to right as in the photos.
- Weights (Lego, 31 Dec 2026: «230g and 350g so far»): Klassisk shows 350 g; Cashew shows 230 g, because Jordbær and Matcha are not made in 350 g.
- Klassisk is drawn as 350 g. We have photos of the 230 g box only: the 350 g box's proportions are an assumption.
- Klassisk labels: the real 350 g labels (Canva, «& nan labels», pages 3, 5, 7), drips as on the photographed jars.
- Cashew labels: rebuilt from the photos (CASHEWDRØM / Matcha, Original, Jordbær).
- Portraits on the band: cut from the photos. Swap `portrett-*.webp` when the print files turn up.
- «God jul!» is left off, so the picture works all year.

Run: `node boks.js && python3 trykk.py klassisk && python3 trykk.py cashew` (needs `fonts-local/Recoleta-SemiBold.otf`).
`etiketter.js` made the labels (from the Canva pages, kept outside git); `art/etiketter-v8/glassbilde.py` wrapped them on the 350 g jar (`glass/`).

## Nøtteskrika (31 Dec 2026)

The box now hangs from a jay's bill in both gift pack heroes (`src/skrike.js`, room and still in `webflow/produktunivers/hero-plass.html`).

- `skrike/skrike.webp`, `skrike/venstre.webp`: the two drawings (Canva working file, pages 11 and 12). No lettering in either; the box in the first is blank and is cut away.
- Her wing patch is aqua-green, as on the globe card (1 Jan 2027). The drawing itself still has it blue; `lag.py` recolours it.
- `skrike/lag.py` makes everything in `assets/gavepakke/`: the still scene (wide and phone), the clean sky, the bird in parts (body, head, bill, eyelid) and the two boxes. Run `node boks.js`, `python3 trykk.py klassisk ren`, `python3 trykk.py cashew ren`, then `python3 skrike/lag.py`.
- New glass or new label: change it in `boks.js`/`etiketter.js` and run the same four commands. The bird stays as it is.
- The movement: feet > body > neck > box, each turning about its own joint; the box is a damped pendulum (`steg()` in `src/skrike.js`), so every start and stop makes it swing, and it is at rest after about 3.5 s.
- The stills `nan-gavepakke-*` from earlier the same day are gone from the tree; the pages pinned to 736797c still find them there.
