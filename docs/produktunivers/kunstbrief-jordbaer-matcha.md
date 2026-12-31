# Art brief: section figures for Cashewdrøm Jordbær and Cashewdrøm Matcha

Draft, 28 Dec 2026. Lego asked for it («Draft the art briefs»). Nothing has been generated yet; every figure waits for Lego's yes.

**The bar:** Mandelykke. Its spine carries a figure in five sections. Each figure is drawn from a phrase in the section's own approved copy (Produktunivers CMS), and it hides itself if that phrase leaves the copy (`krever` in src/pynt.js). The same rule applies here. Every figure below quotes the sentence it comes from.

**What both jars already have:** the 14-hour stone dial (prosess) and scattered berries or tea leaves on the recipe (oppskrift).

**Style:** all art follows the nottanrop-art-direction codex (1960s Norwegian printed comic, max 4 inks plus paper, brown-darkest ink, halftone on the shadow side, grain, one plate offset, light from the upper left). The product accent appears only because the product is in the scene.

Status labels: **[from copy]** the subject comes straight from approved text. **[proposal]** Claude's idea, not decided.

---

## Cashewdrøm Jordbær (accent #E2506E, dark step #b54058)

### 1. Felt · Slovakia: «bitte små nøtter» [from copy]
> «Det vi kaller bæret, er egentlig blomsterbunnen som har svulmet opp. De ekte fruktene er de små prikkene utenpå: bitte små nøtter.» (source in CMS: snl.no/jordbær)

- **Figure:** one strawberry, three-quarter view. Beside it, one achene (a seed from the skin) drawn large, like a nut in the nut library: same view, same light, same square as the almond and the hazelnut. A thin ink line links the dot on the berry to the large drawing, as in an old botany plate.
- **Why:** it is the copy's surprise (a strawberry jar is a nut butter too), and it ties the jar into the nut library.
- **No text in the art.** The section's copy says it.
- `krever: ["bitte små nøtter"]` · file `nan-ill-jordbaer-noetter-480.webp` / `-780.webp`

### 2. Prosess · «Jordbærene kommer sist» [from copy, proposal for form]
> «Jordbærene kverner vi inn helt til slutt, så varmen ikke tar fra dem friskheten.»

- **Figure:** no new picture. The 14-hour dial gets one mark at its last stretch: a small strawberry where the hand ends. This is code work on the existing dial (src/timer.js); it uses the existing scattered-berry drawing.
- `krever: ["helt til slutt"]`

### 3. Gave · «Til den som alltid plukker jordbærene av kaka» [from copy]
- **Figure:** a 1960s kitchen still life. A slice of bløtkake on an enamel-rim plate, with its strawberries already picked off and lined up on the plate's rim. The fork rests on the plate, mid-act. No person.
- **Why:** the gift line is about a person you know by one habit; the picture shows the habit, not the person. Mandelykke's gave figure (guest slippers by the door) works the same way.
- **Ink:** cream cake, strawberry accent, camel plate rim, brown ink. Three inks plus paper.
- `krever: ["plukker jordbærene av kaka"]` · file `nan-ill-kakejordbaer-480.webp` / `-780.webp`

### 4. Gren · connecting ornament [proposal]
- Mandelykke has a flowering almond branch linking felt to skapning, and skygge to oppskrift.
- **For jordbær:** a strawberry runner (the creeping stem the plant spreads by), with a small leaf rosette where it roots. It crawls along the page between sections the way the plant crawls across a bed.
- Botanically honest, and it is the plant's own way of travelling. Assumption to confirm: Lego likes a ground-level ornament instead of a branch.
- file `nan-pynt-jordbaerutloeper.webp`

---

## Cashewdrøm Matcha (accent #7FA233, dark step #668229)

### 1. Felt · Japan: the shade [from copy]
> «To til tre uker før høsting dekkes tebuskene til, så bladene vokser i skygge. Det er skyggen som gir den klare grønne fargen.» (source in CMS: en.wikipedia.org/wiki/Matcha)

- **Figure:** two tea leaves side by side, drawn like a botany plate. Left: a leaf grown in sun, a lighter yellow-green. Right: a leaf grown under the cloth, deeper and brighter green. Above the right leaf, a strip of the dark shade cloth casts a halftone shadow.
- **Why:** the colour of the jar is explained by one difference, and the picture shows only that difference.
- **Botany:** Camellia sinensis leaves, glossy and serrated, pointed tip.
- `krever: ["skyggen som gir den klare grønne fargen"]` · file `nan-ill-teblad-skygge-480.webp` / `-780.webp`

### 2. Prosess · «To prosent grønt» [from copy, chart]
> «Rundt to prosent av glasset. Der vanlig te trekkes og kastes, spiser du bladet.»

- **Figure:** a chart, not a picture, drawn in code like Mandelykke's «over halvparten» figure. The jar's outline is filled in cream, with a thin green band of 2 % at the bottom.
- It sits beside the 14-hour dial.
- **No new art needed;** it needs a new figure type in src/pynt.js (`andel`).
- `krever: ["to prosent"]`

### 3. Gave · «Til den som drikker te når alle andre drikker kaffe» [from copy]
- **Figure:** a 1960s kitchen table seen from above. Four coffee cups with saucers and an enamel coffee pot, and one small handleless teacup with green tea among them. No people, no hands.
- **Ink:** cream table, brown coffee, matcha accent for the one cup only. Three inks plus paper.
- `krever: ["drikker te når alle andre drikker kaffe"]` · file `nan-ill-tekopp-480.webp` / `-780.webp`

### 4. Gren · connecting ornament [proposal]
- **For matcha:** a tea twig (two leaves and a bud, the pluck the copy's tea comes from), or a length of the bamboo pole from the hero's shade frame.
- My pick is the twig: it is the plant, and it echoes Mandelykke's almond branch.
- file `nan-pynt-tekvist.webp`

---

## What I don't propose

- **Skapning (both):** the copy has no creature section for these jars, so there is no figure. Writing one would need a sourced fact first. A possible lead, not checked: the insects that pollinate strawberries.
- **Skygge (both, the cashew text):** Cashewdrøm has no figure here either. A drawing would sit next to «rundt 14 500 barn». I recommend no picture: the text should stand alone. If Lego wants one, the only form I'd defend is typographic, the number set large in brown ink, with no children drawn.

## Cost and order

- **New pictures:** 4 (jordbær: nøtter, kake; matcha: teblad, tekopp).
- **New ornaments:** 2.
- **Code-only figures:** 2 (strawberry mark on the dial, the 2 % chart).
- **Process per picture:** about 3–4 Magnific generations at most, then cut-out and upscale, the same route as Mandelykke's bee and slippers. Each picture is shown to Lego as two or three options before it goes in.
- **Proposed order:** the two code figures first (free, quick to check on staging). Then gave for both jars (the warmest pictures). Then felt, then the ornaments.

## Magnific prompt skeleton (codex §11)

- **Style block,** unchanged and always first: «1960s Scandinavian printed comic illustration, brush ink outlines in dark brown, halftone dot shading, risograph print grain, slight colour misregistration, limited palette of orange, brick red, seafoam aqua, olive green, camel and dark brown on warm cream paper, flat colour fills, mid-century magazine print, grown-up and elegant, not childish».
- **Subject block:** per figure above, plus «isolated object on plain cream paper, three-quarter view, low light from upper left, shadow to lower right».
- **Negative block:** codex §11, plus «people, hands, children».
- **Reference images:** the existing scattered-ingredient drawings (nan-ill-jordbaer-160, nan-ill-matcha-160), and Mandelykke's bee and slippers for line weight.
