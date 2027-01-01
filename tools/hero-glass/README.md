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

Kilder i Canva: `DAHfKNjli68` side 2 (armen, eksporteres 1536 px) og etiketten `DAHHbY29ONs` side 6.
Tegningene ligger ikke i repoet, fordi det må holde seg under 50 MB.

Anatomi: skulder, overarm, albue ved ribbeina, smalt håndledd, fire tynne fingre med små klør, nesten ingen tommel.
Hånden på glasset skal være like stor som den på rekka (`HS` i `arm.py`). Én riktig tegnet arm beveges fra albuen. Tegn aldri en ny hånd per bilde, og lim aldri en albue oppå den gamle armen.

1. `etikett.py` lager Jordbær-etiketten av den trykte Cashewdrøm-etiketten.
2. `faser.py`, `hull.py`, `mellom.py` lager det trykte og det rene glasset (`j_*.npy`, `r_00.npz`).
3. `plate.py`, `kappe.py`, `lapp.py` lager platen, kappen i produktfarge, benken og vaffelen.
4. `merke.py` trykker det ekte merket (`brand/logo/`) som emaljemerke på brystet. Kjøres på platene før `ut.py`. Aldri en AI-tegnet logo.
5. `reg.py` legger tegningen over platen. `arm.py` klipper ut armen, tegner himmelen bak og lager 15 bilder.
6. `ut.py` baker hvilebildet og pakker arket for desktop og mobil. Hvert bilde dekker også hvilestillingen.
7. `skisse.html` er den spillbare skissen, `skudd.js` prøver mus, trykk, tastatur og redusert bevegelse.

Bygd inn på produktsiden 30. des 2026: `src/rekk.js` spiller lagene, `cfg.rekk` i `src/produkter.js` har plasseringene (fra `info.json` som `ut.py` skriver), lagene heter `nan-hero-jordbaer-rekk-*`. Sjekk med `node tools/rekk-test.js <mappe>` (`--url` for staging).

### rekk/matcha/: samme grep for Matcha (på staging 30. des 2026)

Tegningen: Canva `DAHfKNjli68` side 1, eksporteres 1536 px som `a0.png`. `P.png` er utsnittet 1560,740 (960 px) av `-desktop-2x.webp`, skalert til 1536.
Rekkefølge: `etikett.py`, `glassbilde.py matcha --stil marked`, `glass.py`, `reg.py`, `sett.py`, `arm.py`, `plate.py`, `ut.py`, `eksport.py` (skriver filene inn i `assets/`). Kjør så `reim.py` én gang: den maler toppen av den løftede reima ferdig i matchagrønt (Lego, 30. des) og skriver ut nye bokser for `kappe`. Telefonbildet finnes fra selve tegningen (SIFT), ikke for hånd.

### Jordbær og Matcha med den ekte etiketten (på staging 1. jan 2027, Lego: «Fix both heroes»)

Den gamle Jordbær- og Matcha-etiketten var laget av oss (`etikett.py`), ikke den som trykkes. Den ekte er Canva `DAHYBnCHKAs`, side 13 (Jordbær) og side 10 (Matcha), 149 × 58 mm.
`glass230.py <ut>` lager begge glassene, trykt og rent, fra `etikett-jordbaer.webp` og `etikett-matcha.webp`. Den erstatter `etikett.py`, `glassbilde.py --stil marked`, `hull.py` og `matcha/glass.py`. Omrisset er det samme, så hånden passer.

- Jordbær: legg `j_trykk.npy` og `j_rent.npy` i `arbeid/`, kjør `arm.py`, `ut.py`, `jordbaer_merke.py`, `eksport.py`.
- Matcha: legg `matcha-trykk.png` og `matcha-rent.png` som `j_trykk.png` og `j_rent.png`, kjør `arm.py`, `plate.py`, `ut.py`, `eksport.py`. Kappefilene i repoet skal stå: `reim.py` har alt malt dem.
- Matchafyllet er oliven siden 1. jan 2027 (målt på bildet av gaveesken, samme som 3D-glasset); før var det etikettgrønt.
- CASHEWDRØM og cashewtegningen trykkes fastere på det trykte glasset (`fast`), ellers forsvinner de i rasteret. Det rene glasset viser fila urørt.
- Ny etikett: bytt webp-fila og kjør det samme. Delekortene: `node art/og/render-verden.mjs`.

### rekk/pistasjel/: Pistasjel (på staging 30. des 2026)

Tegningen: Canva `MAHfMjM8e7A`, `DAHfKNjli68` side 5, eksporteres 1536 px som `a0.png`. `P.png` er utsnittet 1330,620 (1500 px) av den gamle `-desktop-2x.webp` (`git show cba58af:…`), skalert til 1536.
Siden 1. jan 2027 har glasset den ekte, trykte etiketten (Canva `DAHYBnCHKAs` side 16, `rekk/etikett-pistasjel.webp`), og innholdet er (114, 128, 58), som 3D-glasset. Ny etikett: bytt webp-fila.
Rekkefølge: `glass.py .`, `reg.py`, `bygg.py d` og `bygg.py m` (samtidig, ca. 40 s), `eksport.py`.
Figuren bygges én gang per bakgrunn, fordi himmel og furu er ulike på desktop og telefon. Munnen er dempet i `bygg.py`.

### rekk/cashewdrom/: Cashewdrøm (bygd på staging 30. des 2026)

Lego: «yes hes lovely, a little riso here and there in the full image», og om møblene: «doesnt look deep enough in its dimensions», «what is wall and what furniture».

Kjøkkenet er tegnet på nytt (Canva `MAHfNIKBz7A`): rolig vegg, frittstående skap med brune vegger inni, eget vindu, benk med ekte skuffer. Helt Nøtta er den godkjente tegningen (Canva `MAHfMw_8GKw`), lagt inn på samme sted.

Rekkefølge: `plate.py`, `rom.py` (leser de gamle lagene: hent dem fra commit 1b0ce92), `forste.py`, `figur.py` (klipper ham ut), `mobel.py` (legger ham på det nye kjøkkenet), `form.py` (kropp og lys: ved siden av de andre heltene var han for menneskelig, så slankere arm og bein, lavere mage, lys fra øvre venstre med blekkstrøk i pelsen), `scene.py` (én vegg, riso), glasset med `glassbilde.py cashewdrom --stil marked` og `trykkglass.trykk` (`j0.png` trykt, `j1.png` rent), `trykk.py`, `bygg.py`, `eksport.py`.

Riso over hele bildet, lett nivå etter merkevaremanualen 7.5: korn 6 % likt over alt, runde 45°-prikker på 4,9 px (ved 1080) bare i møblenes skygger, én fargeplate 1,5 px ned mot høyre. Ikke på ansiktet, etiketten eller veggen bak teksten. Lego har ikke låst nivået i manualen ennå.

### rekk/sunntella/: Sunntella (30. des 2026)

Tegningen av ham: Canva `MAHfNI0rdsU`, `DAHfKNjli68` side 8, eksporteres 1536 px som `a0.png`. `ref-rom.png` er utsnittet 1220,0 (1660 px) av rommet (`plate-d.png`, 2880 × 1888), skalert til 1536; `a.png` er tegningen lagt over det (SIFT).
Etiketten er den trykte 350 g (`DAHHbY29ONs` side 5): `glassbilde.py sunntella --g 350 --stil marked --lokk svart --uten-skygge`.
Rekkefølge: `scene.py` (rom + han + bord, lett riso), `bygg.py` (lagene), `eksport.py`. `skisse.py` er skissen, ikke bygget.
- `syltetoy.py`: mors syltetøyglass tegnet på nytt i 6x (rutestoff, folder, hyssing, bringebær). `bordet.py`: prestekrager i glass og hasselnøtter.
- `fjes.py`: blunk og smil når glasset er framme, eget ark (`rekk.fjes` i `src/produkter.js`, `src/rekk.js`). Ingen ny tegning: hans egen pels dras ned som øyelokk.
- 80 px er lagt til øverst, bak menyen, så ørene går klar. Telefonen er et utsnitt av samme bord.
- Kappen i Sunntella-rødt og off-white, aldri mot rosa (det er jordbær).

### rekk/mandelykke/: Mandelykke (på staging, 30. des 2026)

Tegningen av ham: Canva `MAHfN5OijYA`, `DAHfKNjli68` side 10, eksporteres 1536 px som `b0.png` (side 9 er den første, sammenkrøpne). Etiketten er 230 g drypp: `glassbilde.py mandelykke --g 230 --bredde 1400 --stil drypp --lokk svart --uten-skygge`.
Rekkefølge: hent de gamle lagene fra git (`git archive eaab93c assets/produktunivers/mandelykke | tar -x -C <lag>`), `LAG=<lag> rom.py <mappe>` (kjøkkenet uten ham og glasset, med mer himmel øverst så ørene går klar av menyen), så `bygg.py` og `eksport.py` i mappa. `fjes.py` er blunket og smilet.
Scenen er tre lag: rommet, skyggen og Helt Nøtta. Derfor kan han hoppe inn (`sprang` i `src/aapninger.js`), og fem mandler faller ned i glasset etter ham. Rekk-lagene lastes og knappen kommer først når han står. På nettbrett har scenen eget utsnitt (`tablet.fokus`) og et oransje slør bak teksten.
Nytt glass senere: bytt etikettbildet, kjør `bygg.py` og `eksport.py`.
Merket sitter i pelsen med `rekk/merke_pels.py`: samme låste merke fra `merke.py`, bøyd etter brystet, med pels over kanten.

### Brystmerket er låst (Lego, 30. des 2026: «lock his crest»)

Fasit er merket fra Jordbær: `rekk/merke.py` (`VINK=5`, `SMAL=1.03`), ferdig bilde i `brand/helt-notta/nan-ill-brystmerke-laast.png`. Nye poser **importerer** `merke.py`; aldri kopier, tegn på nytt, vri eller farg om.
- Festet hører med: to brune skulderreimer med nagle der kappen slutter, brunt belte ut på hver side, ingen spenne (`rekk/matcha/feste.py`).
- Skala følger kroppen (plate-px 2880 bred: Jordbær 1,0, Matcha 1,2). Merket og lærreimene holder fargen når kappen skifter.
- AI tegner bare plassen til merket. Det ekte legges på etterpå.
- Magnific, prosjekt «& nan - Nøttanrop»: merket `aFdnFUjfSh`, på brystet `SyKayWIUb8`, hele Helt Nøtta `JNxuNM4Oq4`.
- Jordbær bærer det bøyd etter brystet, ren kant uten pels (Lego, 31. des 2026: «Build B»): `rekk/jordbaer_merke.py`, siste steg etter `ut.py`. Lagre bildene ett om gangen; fire i parallell ødela telefonbildet.
- Cashewdrøm bærer det på samme måte (31. des 2026), satt midt mellom reimene så det dekker den tomme lærplata tegningen har under. Legges på i `rekk/cashewdrom/bygg.py`.
- `ut.py` leser telefonbildet fra `m-for.webp` (originalen, `git show e6f571c:…-mobil.webp`), aldri fra den ferdige fila.

### Ørene er låst (Lego, 30. des 2026: «lock his ears too ... it is kind of his signature»)

Fasit er de tegnede ørene fra Jordbær: `brand/helt-notta/nan-ill-orer-laast.png`, lagt på med `rekk/orer.py`. «Not too ridiculously long but also not the shortest.»

- Mål: øre med dusk = 0,85 × hodets lengde (nesetipp til bakhode). Løse, spisse hår, lengst i tuppen, mørk kant og varm midte.
- Nye poser **importerer** `orer.py` og oppgir bare rot og tupp for hvert øre. Aldri strekk dem, aldri la AI finne på dusken.
- Mørk bakgrunn: `moerkt=True` trykker de ytterste hårene varme, som på Matcha. Ellers forsvinner dusken og ørene ser korte ut.
- Jordbær og Pistasjel har dem fra før. Matcha ser oss forfra og har sin egen, litt lengre sveip.
