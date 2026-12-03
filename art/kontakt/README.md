# Kontakt: new Mandelykke jar (2 Dec 2026)

This replaces `fh-l5-glass-mandelykke.webp` on `/kontakt-oss`, which showed the old 230 g jar with the old label.

| File | What |
|---|---|
| `nan-foto-kontakt-mandelykke-250-2x.webp` | **For the page.** 1226 × 1894 (2× the old 613 × 947), a transparent die-cut sticker like the old one: cream border, soft nan-brown offset shadow. |
| `nan-foto-kontakt-mandelykke-250-bord.webp` | The same jar on an oak table against a cream wall (1072 × 1600), for other uses. |
| `referanse.png` | The structural reference that Magnific worked from. |
| `kode/` | The scripts that made it (paths are relative to a working folder; see the steps below). |

## Numbers

- **Jar:** Sturz Rovný 0.277 T.O. 66 (the 250 g jar). Bricol outer diameter 70 mm, height 113 mm.
- **Label:** `art/etiketter/out/nan-etikett-mandelykke-250g.webp`, from `art/etiketter/etiketter.js` on branch `claude/amazing-allen-eh3ctp`.
  - Band height 78 mm (`etikett_h`).
  - Wrap = π·70 − 20 mm seal gap = 199.9 mm.
  - The art is 1600 × 624 px, about 8 px/mm.
- **Front of the jar:** the name panel's centre (x = 727 px of 1600). From the front you see half the circumference, 110 mm of label.
- **Lid:** black T.O. 66 twist-off, 15 mm tall, over the thread. Black was chosen to match the current product photos. **Check that the real lid is black.**
- **Camera:** looking down 11°, light from the upper left.

## Method

1. **`kode/glass.py`** ray-maps the true label onto a 70 × 113 mm cylinder (the shoulder narrows to the 66 mm neck). It renders the lid, the almond butter behind the glass, the glass edges and the shadow. Output: `referanse.png`.
2. **Magnific** (project «& nan - Nøttanrop»), Nano Banana Pro, image reference = the render, 2:3, 2k, 2 variants. Prompt:
   > Turn this render into a real product photograph. Keep the jar exactly as it is: same position, size and proportions, the black twist-off lid, and the paper label with all its artwork and text unchanged (Nøttanrop, MANDELYKKE, 100% mandelsmør, 0% tull, Mandelsmør, 250 g). Make it a real glass jar filled with smooth roasted almond butter, real glass reflections and thickness at the edges and base, the label as matte printed paper. Warm natural daylight from the upper left, soft contact shadow on a light oak table, plain warm cream wall behind.

   **Variant B was used** (speckled almond butter). The large type came out right, but the small heart and the «uten tilsatt sukker» stamp at the edges were garbled.
3. **The true label goes back on.**
   - `kode/align.py` and `kode/komp.py` fit the render's geometry to the photo by edge correlation: scale 1.0, offset 0, −8 px.
   - `glass.py labelonly` renders the label alone at 2× and scales it down, so the edges stay clean.
   - `kode/skygge.py` lights the label with the photo's own light (the paper brightness of each column and row in the photo), matches the paper's warmth, and adds grain.

   Every letter on the label is now the real artwork, not AI.
4. **Magnific background removal** on variant B gives the alpha mask. `kode/klistremerke.py` makes the sticker.

**Credits:** 2 × 75 (generation) + 3 (background) = 153.

## Known limits

- The almond butter, glass and lid are Magnific's interpretation, not a photo of a real jar.
- The lid colour and the fill level are assumptions.
- When a real photo of the new 250 g jar exists, swap it in.
