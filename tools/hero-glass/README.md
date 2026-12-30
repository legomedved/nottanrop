# Hero glass (29 Dec)

The product heroes show the real 250 g jar (Lego: «products on hero will show the 250g jar always»), drawn by
`art/etiketter-v8/glassbilde.py` and given the scenes' print, instead of the painted jars.

Working folder: `$HERO_ARBEID` (default `./arbeid`, not in the repo):
- `up/<k>-<d|m>-2x.png`: each scene at 2×. Made with Canva's 4× upscale (Canva upscale-image), halved with Lanczos.
  k: mand, sunn, cash, pist, jord, matc; plus cali-d, svar-d, viet-d.
- `jar/`: `glassbilde.py mandelykke sunntella cashewdrom --g 250 --bredde 1400 --ut jar`
- `jar/hold/`: `glassbilde.py pistasjel jordbaer matcha --g 250 --bredde 1400 --ut jar/hold --uten-skygge`
- `comp/`: the scripts write here.

1. `printpass.py`: the print treatment (flattened tones, 45° halftone on the lower right, grain).
2. `hold.py`: the held jars. Each covers the painted jar; the paw is laid back on top inside a hand-traced polygon
   (`zones`), minus anything with the painted jar's colours. The polygons are in 2× scene pixels.
3. `free.py`: the free-standing glass layers and their new boxes (1.3× the old jar's area, same centre and table line).
4. `eksport.py`: writes the WebP files into `assets/produktunivers/`. Each 1× file is kept at the old file's size, and
   desktop 2× files at about 650 KB (2880 px wide at most). No mobile 2× files: a mobile plate is already about 2× on a phone.

## 29 Dec: today's jars, drip label (Lego: «bottom row»)

The heroes now show the jars sold today with today's label in its drip version. Render them, then point
hold.py / free.py at these files instead of the 250 g ones (jboxes, zones and old boxes stay as they are):

    node art/etiketter-v8/gamle-etiketter.js
    cd art/etiketter-v8
    python3 glassbilde.py mandelykke cashewdrom --g 230 --bredde 1400 --ut $HERO_ARBEID/jar --stil drypp --lokk svart
    python3 glassbilde.py sunntella --g 350 --bredde 1400 --ut $HERO_ARBEID/jar --stil drypp --lokk svart
    python3 glassbilde.py jordbaer matcha --g 230 --bredde 1400 --ut $HERO_ARBEID/jar/hold --uten-skygge --stil drypp --lokk svart
    python3 glassbilde.py pistasjel --g 85 --bredde 1400 --ut $HERO_ARBEID/jar/hold --uten-skygge --stil drypp --lokk svart   # 85 jar = 100 g

Files: nan-glass-<id>-<g>g-drypp.webp. Export only the glass layers and the held scenes (the room plates are unchanged),
and drop the mobile -2x files. When the new glass arrives, render with the v8 label (no --stil/--lokk) at the new size.

## 30 Dec: Jordbær in separate layers, the jar as print

`trykkglass.py` redraws the real jar render in the scene's own inks (flat colours, 45° dots, brown-darkest contour; `rent=True`
gives the clean jar on the same outline). `jordbaer.py` builds the scene from it: a clean plate with an empty paw, the jar, the
paw that grips it, and the stretched arm for the interaction. It replaces `hold.py` for this jar; its header lists the inputs.

- The paw edits were made with Muse Image 2 in Magnific («& nan - Nøttanrop»), from the scene's own crop, so the face is unchanged.
- The label is always our own file, never the generated one.
- `gamle-etiketter.js` needs only the *size* of `out/nan-etikett-v8-<id>-<g>g.png`. Without the scenes from Drive, a blank
  picture of that size is enough (230 g: 2156 × 991 px).

## rekk/: Helt Nøtta rekker glasset (skisse, ikke i `src/` ennå)

Kilder i Canva: `DAHfKNjli68` (side 1 = p2, 2 = p0, 3 = p1, 4 = p3, 5 = p4, eksporteres 1536 px) og etiketten `DAHHbY29ONs` side 6.
Tegningene ligger ikke i repoet, fordi det må holde seg under 50 MB. Skriptene kjøres fra en arbeidsmappe med `p0..p4.png` og `g1.webp`:

1. `etikett.py` lager Jordbær-etiketten av den trykte Cashewdrøm-etiketten.
2. `faser.py`, `hull.py` legger tegningene over hverandre og finner glassets åpning.
3. `mellom.py` lager 15 bilder. Glasset beveger seg jevnt; hånden byttes med rene kutt, aldri overtoning (det gir to tomler).
4. `plate.py`, `kappe.py`, `lapp.py` lager platen, kappen i produktfarge, benken og vaffelen.
5. `ut.py` (med `albue.py`) baker hvilebildet og pakker arket. Hvert bilde må også dekke hvilestillingen under.
6. `pakk.py` skriver AVIF. `skisse.html` er den spillbare skissen, `skudd.js` prøver mus, trykk, tastatur og redusert bevegelse.
