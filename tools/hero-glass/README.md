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
