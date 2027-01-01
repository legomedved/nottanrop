# «Ut av glasset»: the redrawing

Status, 1 January 2027: the movement is approved by Lego («Movement is right»). Lego and the room are built from drawings that already exist, without credits (Lego: «you should have better picture of this somewhere, maybe you can continue building?»). Lego has seen the stills beside the sheet and said yes («Yes, that is me»). The final files are in `assets/ut-av-glasset/`. The prompts further down are kept for the day we want to draw something new; nothing has been drawn with them. Plan: `docs/superpowers/plans/2027-01-01-ut-av-glasset.md`, task 7.

## How it is made

```bash
python3 tools/utavglasset-kunst.py <folder with the three originals as <id>.png>
```

It prints where everything stands; those numbers go in `src/utavglasset/kunst.js`, and `tools/utavglasset.test.mjs` fails if they don't fit the pictures. The originals (36 MB) stay in Magnific, not in git.

| What | From (Magnific id) | What is changed |
|---|---|---|
| Lego from behind, scoop, bowl, scale, towel | `s7aLevel8e` | re-inked after the sheet `bxaOKUg5Y2`: brown hair, black scrunchie, stubble for the full beard, plum sweater, grey apron, rust brown trousers with turn-ups, cream high-tops for the red clogs |
| The mill, the box of pistachios | `JNj0MeoOq4` («Anropet v2», approved by Lego 1 January 2027) | cut out; the box's right corner was behind an arm and is drawn by code |
| Jars on the red board, stool, box of nuts, shelves | `UPQPEljwny` | cut out; the paper between the things on the shelves is gone, so the tiles show through |
| Counter, floor, tiles, boards, shadows | drawn by code | in the look of «Anropet v2» |
| Nøtteverden, Helt Nøtta, the jay | as in the rough cut | |

## What it costs (asked of Magnific 1 January 2027, three reference pictures attached)

| Model | 2K | 4K |
|---|---|---|
| Google Nano Banana 3 | 65 | 145 |
| Google Nano Banana Pro | 75 | 150 |

The scene is 2400 x 1350 on wide screens and 1080 x 1920 on phones. A 4K picture is 5504 x 3072, so 2K should be 2752 x 1536 (worked out, not yet seen), which is enough. So we draw in 2K and go to 4K only if the dots come out muddy. Four or five drawings at up to three tries each: 780–975 credits. This replaces the plan's guess of 1,500–2,250.

## Decisions that bind the drawings

- **The melanger stands still.** No speed lines, no blurred or doubled stones (Lego, 1 January 2027: «it looks like it spins but it shouldnt»).
- Lego is drawn from the sheet `bxaOKUg5Y2`. On the sheet the apron's bow is tied in front, so from behind we see the crossed straps and the tie running round the waist, no bow. This is my reading of the sheet and differs from the plan, which says a bow at the back. The bow in `s7aLevel8e` is therefore taken away. Lego has approved the drawing without it.
- No lettering anywhere. Labels are blank.
- Light from the upper left, shadow to the lower right.

## Style block (first in every prompt, unchanged)

> 1960s Scandinavian printed comic illustration, brush ink outlines in dark brown, halftone dot shading, risograph print grain, slight colour misregistration, limited palette of orange, brick red, seafoam aqua, olive green, camel and dark brown on warm cream paper, flat colour fills, mid-century magazine print, grown-up and elegant, not childish

## Last in every prompt

> No text, no letters, no labels with writing, no watermark. Not photorealistic, not 3D, not glossy, not airbrushed, no pure black, no pure white, no motion blur, no speed lines.

## 1. Lego from behind (2:3, Nano Banana 3, 2K)

References, in this order: `bxaOKUg5Y2` (who), `UPQPEljwny` (pose), `LwqiFHPswO` (line and dots).

> The man from the first image, seen from behind and slightly from the right, standing at a workbench that is not drawn. Same pose as the man in the second image: head bent a little to the left, left hand holding the rim of a steel bowl at hip height, right hand pouring chopped green pistachios from a metal scoop into it. Same print finish as the third image. He has dark brown hair gathered in a full, round bun high on the back of the head, held by a black scrunchie, with a few loose strands; the sides and the neck are a close skin fade. Copper and brown headphones hang round his neck. Plum knitted sweater with ribbed cuffs, sleeves pushed up to the elbows. Grey canvas apron: two straps cross between the shoulder blades, and the waist tie runs round the back. A cream tea towel with two brick red stripes hangs from his right hip. Rust brown trousers with turned-up cuffs, cream canvas high-top shoes. Lean, tall, grown-up proportions. Full figure from the top of the bun to the soles, with space around him, on plain flat cream paper. No furniture, no floor, no shadow on the ground.

## 2. The room, wide (16:9)

References: `UPQPEljwny` (layout), `bxXQ31A5Y2` (the melanger), `xSmKzsejfW` and `1lIbALOr4r` (the real workshop), `LwqiFHPswO` (line and dots).

> The workshop from the first image, without the man, without the squirrel and without the bird. A long counter with a pale marble top and steel doors runs from the left edge to two thirds of the width. On it, from left to right: an open cardboard box of chopped green pistachios, a black kitchen scale, a red cutting board with five small glass jars of green pistachio cream with dark lids, the stone grinder from the second image, and a jar of wooden spoons. The stone grinder stands still: a round steel drum open towards us, two pairs of grey granite wheels at rest, one flat steel bar across the front, a tubular steel stand. In front of the counter a wooden stool with an open cardboard box of nuts. Pale wooden floorboards. The scale has an empty place in front of it, where a person will stand. Everything behind and above the counter is plain flat cream paper: no wall, no window, no shelves, no sky.

## 3. The room, tall (9:16)

From the approved wide one. Same things, closer together, with the lower third of the picture only floorboards.

## 4. The back wall (16:9, straight on)

> A kitchen wall seen straight on, with no perspective: square glazed seafoam aqua tiles in an even grid, thin dark brown joints, a soft glint in the upper left corner of each tile, every tile a little different in tone. Two wide horizontal wooden planks along the foot. Nothing else.

The shelves are separate cut-outs in front of the tiles, as in the rough cut.

## 5. The jay

Only if the one we have does not fit beside the new drawings.

## Log

| Date | What | Magnific id | Chosen |
|---|---|---|---|
| 1 January 2027 | Lego from behind, with the full bun, the fade and the headphones | `s7aLevel8e` | yes, re-inked |
| 1 January 2027 | «Two of you»: the back of the head drawn from photographs | `yibOmjLPW9` | no: a leg is covered in the full figure |
| 1 January 2027 | «Anropet v2» | `JNj0MeoOq4` | yes: the mill and the pistachio box |
| 1 January 2027 | the kitchen used in the rough cut | `UPQPEljwny` | yes: jars, stool, shelves. No longer for Lego or the mill |

No credits used.
