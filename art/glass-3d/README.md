# Printed jar in 3D (sketch, 31 Dec 2026)

Lego: "dying to know if we can make such quality 3d model with that style". A real 3D jar (three.js), printed live: shade becomes halftone dots, edges become ink lines, grain and paper on top. Light and dots stay still while the jar turns.

- Label: Canva `DAHHbY29ONs` page 3 (Mandelykke 350 g). Lid: Canva `DAHcw7IcpJY`, recoloured orange, handwriting from `art/glass-trykk/lokk.js`.
- Code: `src/glass3d.js` (the jar and its print), `src/snu.js` (the section «Snu på glasset», before the label facts). `npm run build:produkt` builds both files in `dist/`; the page's bundle carries the 3D file's fingerprint.
- `side.html` here is the sketch page (open it through a local server). `node tools/glass3d-bilde.js mandelykke` renders the still, `node tools/snu-test.js <out> [--lokal]` checks the section on staging.
- A new product needs its label, lid label and still in `assets/glass3d/`, an entry in `SNU` (src/snu.js) and its colours in `FARGER` (src/glass3d.js). The ribbon is orange on every jar.
- On the Mandelykke page, staging, 31 Dec 2026. The lid carries the batch number and the best-before date, as Lego writes them by hand (Lego, 31 Dec 2026). 31.12.27 is 12 months from the day it was drawn, not checked against the real batch 113.127. Sizes assume a jar 80 mm wide.
- Round 2 (Lego: "Refine the 3D jar"): brushed glints (`br`), uneven dots, livelier contour, soft tone under the dots, dots that step aside for lettering, the drawing's flat perspective (9° lens), dot size that follows the jar, fewer pixels on slow devices.
- Lid label and front label face the same way, the seal strip runs straight down the back (Lego, 31 Dec 2026).
- Sunntella 350 g (on the Sunntella page, staging, 31 Dec 2026): label Canva `DAHHbY29ONs` page 5, lid as Mandelykke's with Sunntella red and batch 113.128 (our guess: the next number). Filling colour is by eye, not from a photo. `python3 art/glass-3d/samle.py <out.html>` packs the sketch page into one file.
- Cashewdrøm 350 g (sketch, 31 Dec 2026, not on any page): label Canva `DAHHbY29ONs` page 7, lid Canva `DAHcw7IcpJY` untouched (it is Cashewdrøm's own; its seal strip has the ring's colour), batch 113.129 (our guess). Pale jars need `glans`, `tone` and `fin` in `FARGER`. Sunntella's filling made darker after Lego's note of 29 Dec («little darker in glass»); staging still has the lighter one.
