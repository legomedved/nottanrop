# The gift box as a lit object (31 Dec 2026)

Lego, on the first drawn box beside the jay: «work a little more on packages, we can go further in quality of depiction».
These files make `assets/gavepakke/nan-skrike-eske-{klassisk,cashew}[-mobil].webp`. Same names, same 900 x 683 frame and the middle of
the handle in the same place, so the bird, the scene, `src/skrike.js` and the hero code are untouched. `../boks.js`, `../trykk.py` and the
box part of `../skrike/lag.py` make the older, flat box: running them writes over these pictures.

    node band.js                       # the paper band as a flat picture (needs fonts-local/Recoleta-SemiBold.otf, never in git)
    python modell.py klassisk 2000 48  # pip install bpy; about two minutes on four cores, then the same for cashew
    python trykk3d.py klassisk         # ink, hatching, the scene's dots and grain; needs opencv and pillow

- The jars come from `../glass/*.webp`, wrapped on turned glass. New label or weight: change it there and run the last two lines.
- Measures are those of `../boks.js` (from Lego's photos). **Assumed, not checked against the photos:** the depth of the box, the side
  panels, the gable folds, the inner liner round the windows and the shape of the gold bow.
- The ribbon (Lego, 31 Dec 2026): «the real ribbon is unicolor with no stripes on the sides, its very vibrant orange». So: one orange, no crease lines
  or hatching on it, and it lies on top of the card with its own shadow. Keep the loop's lower edge clear of the roof in `modell.py`.
