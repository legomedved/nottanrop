# Kodeks: Gjengen (Helt Nøtta's people)

Ready-to-paste additions for the `nottanrop-art-direction` skill, after §5 (Helt Nøtta).
Until the skill is updated, **this file is the canon.** Design and reasoning:
`docs/superpowers/specs/2026-12-04-gjengen-karakterer-design.md`.

Labels: **[decided]** Lego/Barbora decided it · **[proposed]** Claude's call, not yet confirmed.

---

## 5c. Gjengen: the family

**The principle: likeness at a distance.** [decided 4 Dec 2026]
Each family member resembles the real person enough that people who know them recognise them, but stays far enough from a portrait that any parent can see their own family in the drawing. Real, yet universal. When a new drawing looks like a photo traced in ink, it has gone too close. When it could be any child, it has gone too far.

**Shared sign:** a knotted scarf striped in the cape colours (red, orange, cream, brown). [proposed]
**Helt Nøtta stays wild:** he never comes inside their house; they meet outdoors. [proposed]
**Drawing style for the family: Lego's line is the standard.** [decided 5 Dec 2026: "lets stick to my type of lines, same hatching for all"]
A clean, bold brown-black outline, sparse and confident hatching, flat colour fills, soft shading. Less fine cross-hatching than Keeperen's first sheet. Every family member is drawn in it. How: attach Lego's canonical drawing as the style reference ("Image 2 is the style master: copy its line weight…"). Cohesion with Helt Nøtta is still tested in the group image (design step 3).

### Keeperen: the goalkeeper, Nøtteskrike's apprentice

| | |
|---|---|
| Status | **Canonical v2** [decided 5 Dec 2026]: candidate A, redrawn in Lego's line. (v1, 4 Dec: "Satisfied enough for now, we can still evolve.") |
| Face | Slim oval face, narrow chin, almond-shaped dark brown eyes, straight light brows, straight nose, a small calm lopsided closed-mouth smile. **No freckles, no blush.** |
| Hair | Pale golden-blond, straight, jaw length, soft fringe, a scruffy little topknot on the crown. Lego loves the hair, keep it. |
| Kit | Goalkeeper: yellow jersey with black shoulder and sleeve panels, long black padded keeper trousers (quilted hips and knees), black and yellow gloves, cream socks, dark boots. [decided] |
| Prop | Wooden acorn-shaped whistle on a cord. [proposed] |
| Role | When Nøtteskrike screams, he hears her first and blows the acorn whistle. [proposed] |
| Pose v1 | Standing, gloved hands on hips, one boot on an old football. |
| Never | Open-mouth grin, big cartoon eyes, button nose, animal ears or tail (the family is human). |

**Known to fix in the next evolution** (not blocking):
- The head is slightly large for a child's body.
- He faces front; the codex prefers three-quarter, facing into the page.
- Ink colours: the yellow and black should be pulled to mango gold `#FFB02E` and brown-darkest `#1B1108` when the art is prepared for print.

**Pose library (Magnific, project "& nan - Nøttanrop"):** find the pictures by ID. The file names here are shortened, so they differ from the names in Magnific.

| Pose | Original | Cut-out |
|---|---|---|
| Goalkeeper, hands on hips, foot on ball, in Lego's line (**canonical v2**) | 1lIvXu0r4r (`nan-keeper-kanon-v2`) | lJfQk3bgv9 (`nan-keeper-kanon-v2-utklipp`) |
| Same, candidate B (cleaner line; not chosen) | gOCFhKtSXO (`nan-keeper-lubomir-strek-b`) | — |
| Same pose, fine hatching (canonical v1, superseded) | gOCoit2SXO (`nan-keeper-kanon-v1`) | bxXDHbW5Y2 (`nan-keeper-kanon-v1-utklipp`) |
| Same face, green football kit (face round) | 8aA4FFpIrU | — |
| Earlier squirrel-folk sheet (superseded, drawing base) | 0eOW2s5TfW (`nan-ekorn-keeper`) | — |

**Likeness references** (real photos, cropped to him alone; never publish): `ref-keeper-ansikt-1` (jUhDM3DLD0), `ref-keeper-ansikt-2` (vQW6NlTa47), `ref-keeper-hel-1` (mEn94jYhJQ).

**How to make a new pose:** attach the canonical v2 plus `ref-keeper-ansikt-1` as references, say "keep his face, hair and line style exactly as in image 1", then describe only the new pose. The edit model that held his face best: Nano Banana Pro (`imagen-nano-banana-2`).

### Lego: dispatch (Utrykningssentralen)

| | |
|---|---|
| Status | **Canonical v1** [decided 4 Dec 2026]. Lego: "It looks very similar to how I feel about myself." |
| Face | Lean, angular face, warm, slightly ironic sideways look, a calm closed-mouth half-smile. |
| Hair | Top-knot bun with a black scrunchie; **the sides cut short and clean** (undercut). Lego loves how clean the head reads. Keep it. |
| Facial hair | A short, neat moustache (no long handlebar ends) and a short goatee, dark brown with a little grey. [decided] |
| Build | Lean and natural, **not muscular**; a visible neck and a wiry structure. Lego likes the neck and the body as drawn. Keep it. [decided] |
| Clothes | Sweatshirt in solbær plum (`#7A2E68`) with pushed-up sleeves, grey canvas apron with pencils, notepad and a striped tea towel, rolled brown trousers, cream canvas sneakers. |
| Props | Copper-orange headphones around the neck (the dispatch headset); wooden **drumsticks** in his right hand; a Mandelykke jar in his left. |
| Not his | The orange **nutcracker** belongs to Helt Nøtta only. Never put it in Lego's hand. [proposed] |
| The drum | **Hasselhoff**, his real 50 cm Ugandan drum, the biggest of a trio, for special occasions. He answers every nøtt-nød on it. Drawn from Lego's own photos (5 Dec 2026); see *Hasselhoff* below. Never invent a generic drum. [decided] |
| Line style | **The family standard** (see 5c). Lego's canonical drawing is the style reference for everyone. |

**The jar rule.** The canonical drawing has a **blank label on purpose** (cream with an orange band, no letters). AI lettering misspelled the brand (*Nottanrop*, without the ø) in every try. Lay the real label art over the jar in post. Never regenerate text on it.

**The real label source:** artifact *Nøttanrop – Emballasjesystem 2027*, file `project/Mandelykke-Master.dc.html`, composite asset `694d98d9386a8876368b2bd6d435fe3d` (Mandelykke 700 g print master, 1098 × 581 px). The front panel used on the jar is the crop x 335–765, y 24–236 (logo, *Nøttanrop*, *Mandelykke*). Method: crop the front panel → cylinder-warp it (edges compressed like a round jar) → perspective-fit it to the label area → **multiply** it only onto the drawing's cream pixels, so fingers and ink outlines stay on top. Done at 2× the drawing's size so the lettering holds. Result: `nan-lubomir-utrykning-kanon-v1-ekte-etikett` (CqTpWwhEEy, 1696 × 2528).
At jar size *Nøttanrop* is about 1 mm tall in print; the ø is there but reads small. That is honest: it's the real label, scaled.

**Pose library (Magnific, project "& nan - Nøttanrop"):**

| Pose | Original | Cut-out |
|---|---|---|
| Standing, drumsticks and jar, blank label, black lid (**canonical v1**) | 1lIB71lr4r (`nan-lubomir-utrykning-kanon-v1`) | bxXpSna5Y2 (`nan-lubomir-utrykning-kanon-v1-utklipp`) |
| Same, **real Mandelykke label composited** (use this one where the jar shows) | CqTpWwhEEy (`nan-lubomir-utrykning-kanon-v1-ekte-etikett`) | — |
| Same, with the AI label (don't use; kept as the source of the face) | mEnAQ1bhJQ (`nan-lubomir-utrykning-kanon-v1-ai-etikett`) | — |
| Earlier squirrel-folk sheet (superseded, drawing base) | Do9Vng7pcl (`nan-ekorn-lego`) | — |

No likeness photos were used: the face comes from Lego's own earlier sheet, and he confirmed it.

| Pose with the drum | Original |
|---|---|
| Answering a call: headphones on, leaning in, both palms on Hasselhoff, **drum at real scale [decided 6 Dec 2026: final for now]** | 0ey6ljrTfW (`nan-lubomir-hasselhoff-v2-a`) |
| Same, smaller drum, face turned further (likeness drifts) | DoNZwg9pcl (`nan-lubomir-hasselhoff-v2-b`) |
| v1 A/B and two retries: drum too big, top at hip height (~90 cm); don't use | UPuqsJpwny, N21Ly3u6D9, N21sQYR6D9, YM74jX8WeC |

**Scale rule:** Hasselhoff is 70 cm tall with a 50 cm head [decided]. Next to an adult man the top is level with mid-to-upper thigh, below the apron's waist tie; the head is about shoulder-wide. Measured on v2 A with Lego at 175 cm [decided 5 Dec]: ≈ 72 cm tall, ≈ 53 cm head, within 2–3 cm of the real drum. **The edit model won't shrink a drum already in the image:** start from a drawing without the drum and state the size as a share of his height ("about 40 percent of his height, top at mid-thigh").

### Hasselhoff (the drum)

Drawn from Lego's photos, cropped to the drum alone (his living room and the brand cap left out).

| | |
|---|---|
| Head | 50 cm. Pale tan rawhide with the hair on; the dark brown-black hair sits in **one irregular band along one side of the rim**, fading into the middle in streaks. Never a symmetric pattern. |
| Lacing | A deep band (about a quarter of the height) of **dense, tightly packed twisted cords**, running down from the rim and ending in a row of small pale pegs/knots. |
| Handles | Two small coiled rope loops on the rim, roughly opposite. |
| Body | Dark brown hide with short hair, worn pale in scuffs. Tapers from the wide head to a narrower flat base, like an egg or an acorn (Claude's observation: a nut shape, fitting the name). |
| Height | **70 cm** [decided, Lego 5 Dec 2026]. |
| Never | A conga-like tall narrow drum, a djembe shape, a symmetric four-patch head, sparse lacing, big side handles. |

| Sheet | Original |
|---|---|
| Four views: three-quarter, side, from above, lacing close-up (**v2 B, [decided 6 Dec 2026: final for now]**) | ks8hHf816B (`nan-hasselhoff-ark-v2-b`) |
| v2 A (the "from above" view shows the base instead; don't use) | DoNRcAOpcl (`nan-hasselhoff-ark-v2-a-feil-toppvisning`) |
| v1 B (symmetric four-patch head; superseded) | CqTpmGhEEy (`nan-hasselhoff-ark-v1-b`) |
| v1 A (too tall, conga-like; never use) | 8aAYeNWIrU (`nan-hasselhoff-ark-v1-a-for-hoy`) |

Known to fix: the lacing is still sparser than on the real drum.

**Photo references** (Lego's own, cropped; never publish): `ref-hasselhoff-tre-kvart` (6ArsyEciJO), `ref-hasselhoff-topp` (UPuqLBswny), `ref-hasselhoff-hode-hand` (XmRGM7jBfo), `ref-hasselhoff-snoring` (w4Qbs8h7EI), `ref-hasselhoff-kropp` (rgtabVuxtc), `ref-hasselhoff-profil` (9ZkjJCZNYZ).

### Barbora: the source

| | |
|---|---|
| Status | **Canonical v1** [decided 5 Dec 2026]: candidate A. Drawn from her earlier sheet, no photos; a closer likeness can come later from photos if she wants it. |
| Drawing base | Her squirrel-folk sheet `nan-ekorn-barbora` (SyCl1oDUb8), squirrel traits removed, redrawn in Lego's line. |
| Face | Warm brown eyes, defined brows, soft knowing closed-mouth smile, plum lipstick. **No freckles.** [decided] No likeness photos used yet. |
| Hair | Long, straight, chestnut with copper ends. |
| Clothes | Black jacket embroidered with fruit (apples, grapes, pomegranates), mango-gold knotted top, enamel collar necklace in plum and cream, thin gold hoops, dark trousers rolled at the ankle, brown lace-up boots. [proposed, from her sheet] |
| Prop | Vintage film camera, **no brand name on it**. [proposed] |
| Role | The source: the kitchen at Vinterbro, the stone mill. [proposed] |

| Pose | Original | Cut-out |
|---|---|---|
| Standing, camera at chest height (**canonical v2, three kilos down** [decided 6 Dec 2026]) | huYmNYfvqL (`nan-barbora-kilden-kanon-v2-tre-kilo-ned`) | none yet: use ks8hQPw16B with `slim()` (same 97.5 % narrowing) |
| Standing, camera at chest height (v1, superseded) | IfGWRDCtvE (`nan-barbora-kilden-kanon-v1`) | ks8hQPw16B (`nan-barbora-kilden-kanon-v1-utklipp`) |
| Same, candidate B (not chosen) | P35rFgz42C (`nan-barbora-kilden-v1-b`) | — |

**How to make a new pose:** attach the canonical v1 and Lego's canonical drawing (style master), say "keep her face, hair, clothes and line style exactly as in image 1", then describe only the new pose. Model: Nano Banana Pro (`imagen-nano-banana-2`).
| Earlier squirrel-folk sheet (drawing base) | SyCl1oDUb8 (`nan-ekorn-barbora`) | — |

## 5b. Nøtteskrike

A Eurasian jay (*Garrulus glandarius*), **she**, the siren. Drawn from real photos, anatomically honest, the same realism as Helt Nøtta. [decided: "from real photos"]

| | |
|---|---|
| Status | **Canonical v1** [decided 5 Dec 2026]: round 3 A. Lego asked for a stronger line and "more vibrancy in colours, just a little more warmth", then: "it's good now". |
| Markings | Warm, glowing pinkish-brown body (saturated camel and almond, a touch of warm rose; **not lilac, not pastel, not neon**) [decided 5 Dec: more vibrant, a little warmer], pale streaked crown that rises in alarm, bold black moustache stripe, pale eye, pale throat, white rump, black tail, black flight feathers with a white patch. |
| Wing patch | **Aqua-green with dark brown bars**, instead of nature's blue (`green-dark #98B8AF` as the target ink). [decided 5 Dec 2026: Lego briefly asked for the real blue, then kept the sheet as it is. Two blue versions exist for comparison, not chosen.] |
| Line | The family line (Lego's drawing as style master), with ink strokes for feathers and hatching in the shadows. Round 1 came out thin and pastel, like a bird guide; round 2 added outline, hatching and warmth; round 3 pushed line and colour further on Lego's ask. |
| Never | Eyelashes, big glossy eyes, smile, open-beak "grin" (an open beak means a scream, only in alarm), clothing, human gestures, speech bubbles with AI lettering. |

| Sheet | Original |
|---|---|
| Five views: perched side, three-quarter, alarm scream, flight, wing close-up (**canonical v1**, round 3 A) | LwvudzIswO (`nan-notteskrike-kanon-v1`) |
| Same, wing patch in the real blue (not chosen, unreviewed) | YM74x93WeC, XmRzOYIBfo (`nan-notteskrike-ark-v3-bla-*-ikke-valgt`) |
| Round 3 B (redrew her into a pink finch-like bird, lost the white rump and black tail; never use) | KLohT3Ekqp (`nan-notteskrike-ark-v3-b-feil-anatomi`) |
| Round 2 A (cooler, lighter line; superseded) | 1lIvHKnr4r (`nan-notteskrike-ark-v2-a`) |
| Same, round 2 B (pinker) | fH0DIvZCDY (`nan-notteskrike-ark-v2-b`) |
| Round 1 A (thin line, pastel lilac; superseded) | YM7PZUuWeC (`nan-notteskrike-ark-v1-a`) |
| Round 1 B (has AI numbers 1–5 on it; never use) | nVwyRSbYQD (`nan-notteskrike-ark-v1-b-har-tall`) |

**Real photo references** (Freepik stock, licensed through Magnific; all titled Eurasian jay; the drawing confirms the Eurasian markings, not the American blue jay):
`ref-notteskrike-sidefot-tre` (8aAYpPnIrU), `ref-notteskrike-portrett` (tCzcdNhmZJ), `ref-notteskrike-gren` (bxXIEcP5Y2), `ref-notteskrike-bakken` (rgtaqDDxtc), `ref-notteskrike-flukt` (79F5smbJAL, premium).
Note: Magnific can't preview stock creations to the agent; they work as generation references.

**Watch out:** when pushing colour, the model drifts towards a pink finch. Always check the black moustache stripe, white rump, black tail and barred wing patch survive.

**How to make a new pose:** attach the chosen sheet, Lego's canonical drawing (style master) and one or two of the photo references; say "the same jay as image 1, same markings, aqua-green wing patch", then describe only the pose.

## 5d. Gjengen together: the group image (design step 3)

**Round 1, 5 Dec 2026: the cohesion test.** Prompt built from the codex blocks (§11), all official drawings attached as references, Helt Nøtta hanging from the pine above the family (he stays wild).

| Image | Original | Verdict |
|---|---|---|
| Group, version A | O6q1Czpynm (`nan-gjengen-gruppe-v1-a`) | One world, but the drum is a conga, Keeperen in shorts, Lego in a beard |
| Group, version B | IfGcibytvE (`nan-gjengen-gruppe-v1-b`) | Best composition; drum is a **djembe** (on the never-list) |
| B with Keeperen's keeper trousers fixed | SyEqmt8Ub8 (`nan-gjengen-gruppe-v2-b-beste-hittil`) | Best so far; the djembe and the beard stayed |
| Fix attempt that redrew everything | N21sHFm6D9 (`nan-gjengen-gruppe-v2-a-mistet-alle`) | Never use: a blue jay (American), Helt Nøtta without his cape, generic faces |

**What the test showed:**
1. **The world holds.** Paper, grain, halftone, dusk light: the people sit naturally in Helt Nøtta's printed world.
2. **But the model gets there by redrawing the family in style A**, and canon leaks: likeness, the facial hair, the keeper kit.
3. **Hasselhoff can't be held in a many-character scene.** The model swaps in a djembe or conga every time, and edits don't remove it.

**Round 2, 5 Dec 2026: composed from layers.** Lego's choice ("with helt nøtta and nøtteskrike"). Nobody is redrawn: the background plate is a new style-A drawing, and every character is their own canonical cut-out.

| Layer | Source | Note |
|---|---|---|
| Plate: svaberg at dusk, campfire, pine with long branch, Nøtteskrike on the low bough | 79FKEZCJAL (`nan-gjengen-plate-svaberg-skrike-v1`) | An edit of the empty plate 79FKfGHJAL with the official jay as reference. She is drawn *into* the plate, because a cut-out jay brings her own twig, which floated |
| Lego with Hasselhoff | fH0pzsKCDY (cut-out of 0ey6ljrTfW) | 0.60 × image height; faces the fire |
| Barbora | ks8hQPw16B | 172 cm against Lego's 175 cm **[decided 5 Dec]**. Measured crown to sole (not Lego's bun), her drawing is at 98.1 % of him (target 98.3 %) |
| Keeperen | lJfQk3bgv9 | 0.66 × Lego (a child) |
| Helt Nøtta | v1: rgo7R33xtc with the snowy branch masked away. v2: summer version ov2YAJc829 (cut-out of 9ZkL1WPNYZ), own branch masked, only the fur of the paw kept | His paw grips the plate's own pine branch; he faces left toward the group |
| Result v1 | ov2YRhg829 (`nan-gjengen-gruppe-komp-v1`) | Clean figures, winter-hero cut-out. Superseded |
| Result v2 | jUhEaNMLD0 (`nan-gjengen-gruppe-komp-v2-riso`) | Summer, riso print pass. Superseded |
| Result v2.1 | TdPiNIHVNR (`nan-gjengen-gruppe-komp-v2-1-riso`) | Keeperen's face deepened (it read too bright, L 189 vs Barbora 161 and Lego 181; now 169). Superseded |
| Result v3 | ks8vmuq16B (`nan-gjengen-gruppe-komp-v3-riso`) | Helt Nøtta redrawn in the family line. Lego: "so far so good". Superseded |
| Result v3.1 | s7aQFIsl8e (`nan-gjengen-gruppe-komp-v3-1-riso`) | Barbora "three kilos down" (Lego). Superseded |
| **Result v4** | **rgtfryYxtc (`nan-gjengen-gruppe-komp-v4-riso-ekte-etikett`, 2528 × 1696)** | **Real Mandelykke label on Helt Nøtta's jar. Published as the private page "Gjengen". [proposed]** |

Not used: empty grey plate aFcDGxBfSh, alternative jay plate TdPiJtrVNR, jay single poses TdPiwagVNR / KLohpyBkqp (cut-out ks8vdVt16B).

Unifying pass (script `komp-gruppe.py`, scratch): figures multiplied warm (R 1.0, G 0.95, B 0.86) and slightly darker; soft brown contact shadows; firelight glow; one shared grain over everything; cream border restored from the plate.

**Helt Nøtta in the family line (v3), Lego: "bring here helt nøtta in lines like us, make him blend with the rest".**
- He was redrawn from the summer hanging pose, with Lego's sheet and Keeperen's sheet as the line master and his face reference attached. Bold even outline, flat orange fill, a few fur strokes instead of engraved fur.
- Result: gOCHQPHSXO (`nan-hero-heng-sommer-familielinje-a`), cut-out TdPiNk7VNR. Version B 0ey69XzTfW lost all fill colour; never use it.
- In the composite his ink is thickened by one step before scaling, because he is scaled down more than the family. Two steps clogged his face and emblem.
- This applies to images where he stands *with the family* (the group image, the episode). **The homepage hero is not changed [decided 6 Dec 2026]**: it keeps style A. The winter family-line drawing (5f) gets another place.

**Barbora, three kilos down (v3.1).** Her body is narrowed to 97.5 % width below the neck, around her own centre line. The head is untouched, with a soft ramp across the shoulders. **[inference]** 3 kg is about 4–5 % of body mass; at the same height that is roughly 2–3 % in width. **Canon [decided 6 Dec 2026]**, Lego: "Yes, of course, not only in the group image." Carried into her sheet as v2 huYmNYfvqL, same numbers, face and head untouched. Every new image of Barbora starts from v2.

**Story in the frame:** the jay calls from the left, Lego answers on the drum, Helt Nøtta hangs over the fire, Barbora photographs, Keeperen guards the goal by the pine. The upper-left sky stays calm, ready for type.

**Known issues:**
- ~~Helt Nøtta's jar has a blank label~~: fixed in v4. The front panel of `label700.png` (logo, Nøttanrop, Mandelykke) is wrapped on the line-style cut-out, giving ks8vkOx16B (`nan-hero-heng-sommer-familielinje-a-utklipp-ekte-etikett`). In the composite the label area is **protected from the riso colour-plate step**, which otherwise erases small lettering (the label keeps paper, ink drift and grain).
- Hasselhoff here is the drum from 0ey6ljrTfW, final for now [decided 6 Dec 2026] (lacing sparser than the real drum).
- ~~The figures are cleaner than the plate~~: fixed in v2 by the riso pass below.

**Riso print pass (v2), Lego: "riso 60s focus".** Applied in `komp-gruppe.py`:
1. **Figures only:** near-black pulled to brown-darkest `#1B1108`. A 45° halftone (10 px pitch at 2528 px) on mid-shadows only, never on light fur or a face's front plane.
2. **Whole panel:** paper shows through the ink (6 %); uneven ink laydown (±4 %, low frequency).
3. **Misregistration the riso way:** the image is split into an ink plate (dark lines) and a colour plate (fills). The colour plate slips 4 px right and 2 px down; the ink stays sharp on top. Not a channel shift: that gives red/cyan 3D-glasses edges.
4. Clumpy monochrome grain, multiply 5 %.
5. Ink-plate threshold kept low (L < 68) so brown hair stays colour, not ink.

## Rule: universal means summer [decided 5 Dec 2026]

Lego: "bring it summer not snow branches there, this is universal."

- **Every universal (year-round) image is summer:** green needles, bare bark, no snow.
- **Snow belongs only to winter and Christmas campaign pieces** (julemarked, the Christmas ferry, the winter homepage plate).
- **Seasonal pieces follow the season [decided 6 Dec 2026].** Lego: "right now it's winter, so let's keep summer vibes for the summer." Winter now, summer in summer.
- **The homepage hero stays as it is [decided 6 Dec 2026].** Lego: "we are not going to change the homepage hero, but we are going to find some other place where to put it." (Claude had misread an earlier answer as a go-ahead; nothing on the site was changed.)
- **Helt Nøtta hanging, summer version:**
  - 9ZkL1WPNYZ (`nan-hero-heng-sommer-a`), cut-out ov2YAJc829. Use it for every non-seasonal use.
  - B, SyEquR9Ub8, is nearly identical and not chosen.
  - Its resolution is lower (848 × 1264) than the winter v2 (2336 × 3504), so upscale it before using it as a hero.

## 5e. Episode 1: «Første anrop» (design step 4)

Six panels, 1080 × 1440 (3:4), one call told from the empty jar to the rescue. Every panel is in the **family line** (bold even outline, flat fill) with the riso pass from 5d. Captions are set in HTML by `carousel/forste-anrop.js`, never drawn in the art. Art: `carousel/art/forste-anrop/`.

**[assumption]** Summer morning light throughout: the call comes at 07.12, and the universal rule says summer. Dusk stays with the group image.

| # | Beat | Finished (Magnific) | Raw pick | Not chosen |
|---|---|---|---|---|
| 1 | Kitchen table, 07.12: empty jar, rotary phone | vQWDE6Ya47 | w4Q5wHH7EI | s7aQsC1l8e |
| 2 | Nøtteskrike raises the alarm over the fjord | lJfHwX6gv9 | jUhEjfCLD0 | mEnTmc8hJQ |
| 3 | Keeperen in goal answers on the acorn whistle | KLovx0Tkqp | rgtfrfjxtc | yibryrRPW9 (blush cheeks) |
| 4 | Lego at Utrykningssentralen, Hasselhoff | SyEbJ8NUb8 | composite, see below | mEnTmTthJQ (face drift), 3zjS3UnREY (beard, djembe) |
| 5 | Barbora fills a new jar at the stone mill | ks8ajVz16B | CqTeCXqEEy | 79FK7klJAL |
| 6 | Helt Nøtta already in the air with the jar | p86ABw3ehw | mEnTmDvhJQ | EbVdEoguuO (cute eyes) |

**Panel 4 is a composite.** Both generations of Lego drifted off-model (a new face; a beard and a djembe instead of Hasselhoff). So the room was generated empty (vQWDf2Da47; 3zjUZ5PREY not chosen) and the official Lego-with-Hasselhoff cut-out from fH0pzsKCDY stands in it: scaled to 2/3 of the panel height, warmed to the room, riso figure pass, soft contact shadow. **Rule [proposed]:** when a family member must be exactly on model, composite the sheet cut-out on an empty plate rather than regenerate the person.

**Real labels.** Panels 5 and 6 carry the real Mandelykke front panel (`label700.png`), wrapped on the drawn jar with the 5d method and protected from the riso colour-plate step. Panel 1's jar is deliberately unlabelled: it is the empty jar, and the brand is not the subject yet.

**Copy [decided 6 Dec 2026]:** written by Claude, approved by Lego as is. The draft pill is off (`UTKAST = false`); set it back to `true` for any new draft.

1. Kl. 07.12. Glasset er tomt. / Det er nøtt-nød.
2. Nøtteskrika hører det først. / Hun slår alarm over hele fjorden.
3. Keeperen svarer fra hagen. / Eikenøttfløyta sender beskjeden videre.
4. Utrykningssentralen. / Lego tar imot anropet. Hasselhoff varsler resten.
5. Barbora fyller et nytt glass. / Kvernet på stein, samme morgen.
6. Helt Nøtta er allerede i lufta. / Ved nøtt-nød – ring oss.

Caption boxes sit where the drawing is calmest: top right on 1 and 4, bottom left on 2 and 6, bottom right on 3 and 5. Faces and the jar are never covered.

**Status:** copy approved, Hasselhoff final for now: the episode is ready to post. Slides: `carousel/out/nan-car-forste-anrop-0N.png` (re-render with `node carousel/forste-anrop.js`).

## 5f. Helt Nøtta in winter, family line (place on the site: the julemarked page)

A winter version of the family-line hanging pose, made for the season. **Not for the homepage hero**, which stays as it is; where it goes on the site is open. The mock shows him over the winter fjord plate rgBKalYxtc only to judge the drawing in context.

| Step | Magnific | Notes |
|---|---|---|
| Winter edit of the family-line hanging pose | **tCzI9R2mZJ** (`nan-hero-heng-vinter-familielinje-valgt`) | Edit of gOCHQPHSXO: snow on top of the branch and needles only, snow placement from MBytQSODCm. Chosen over 3zjiFKqREY because the needles stay green under the snow and the branch still reads small. |
| Upscale 4× (ultra-sublime) | rgt1D3Fxtc | 3392 × 5056, faithful |
| Cut-out | 0eycsS6TfW | 2684 × 4000 |
| Cut-out with the real label | **fH0a2ptCDY** (`…-utklipp-ekte-etikett`) | `label700.png` front panel at full resolution, the 5d method. The label is narrower on the jar than in the scan, so the lettering stays sharp. |
| Hero layer (riso figure pass, label kept clean) | mEntiVRhJQ (PNG 1035 × 1560) | Web file: `art/helt-notta-vinter/nan-ill-helt-notta-vinter-familielinje-lag.webp`, 776 × 1170, 156 KB (1.5× density; the 2× file was 240 KB, over the 200 KB budget) |
| Mock over the winter fjord, 2880 × 1500 | O6qJaxGynm | `art/helt-notta-vinter/nan-ill-helt-notta-vinter-fjord-mock-1440.webp` |

**Layout in the mock (context only):** plate trimmed at the bottom edge of the water, so the whole dusk sky stays free for the headline on the left; Helt Nøtta on the right, facing left into the page, the branch running off the top edge where the nav sits; soft shadow to the lower right.

**Summer twin:** the same pose in the family line already exists for summer (gOCHQPHSXO, labelled cut-out ks8vkOx16B).

**Place on the site:** the julemarked page [decided 7 Dec 2026]. The homepage hero stays unchanged.

- Webflow page "Julemarked", slug `/julemarked`, id `6b1646253c47deed79302e8a`. Not a draft; published to **staging only** (nottanrop-staging.webflow.io) on 7 Dec 2026, not to the custom domains. Built as a duplicate of Presse (nav, hero, drip, `section-enkel`, footer).
- Banner: the fjord mock re-encoded to 1440×750 WebP, 186 KB, Webflow asset `6b164632f5bce20827eddb04` (`nan-ill-julemarked-helt-notta-vinter-1440.webp`). Classes `julemarked_art` (figure) and `julemarked_art-img` (16:8.3 on desktop, 4:3 from 767 px down, focus 70 % so Helt Nøtta stays in frame). Also the page's share image.
- Hero colour: Christmas red, world `page_wrapper verden-noed` (the brand's emergency red, not Sunntella's product world) [decided 7 Dec 2026]. The hero keeps Presse's `Section` + `Hot Pink` and `SVG Drip` + `Hot Pink`. **Don't replace them:** the site's custom code makes `.section.hot-pink` follow the page world (gradient `--w-top/--w-mid/--w-bot`, grain in soft-light, text colours, drip padding). The Designer doesn't run that code, so its snapshots show the template orange; only the published page shows the truth. An attempt with page-made combos took the hero out of the system (flat grey grain on staging) and was removed.
- Alt text: «Ekornhelten Helt Nøtta henger i en snødekt grein over Oslofjorden i vinterskumringen, med et glass Mandelykke i poten.»
- Facts on the page, each from the inbox:
  - Haneborg gård, Drøbak: Sat 12 + Sun 13 Dec confirmed by Ane Johnsen 11 Nov. Hours 10–16 from her 16 Oct invite to all exhibitors (not restated in the confirmation). In «Markedet» behind the farm shop, entrance through the shop.
  - Vippa, Akershusstranda 25 (Oslos Supermarked): 12–13 Dec confirmed by Tone 2 Nov; 12–18; entry 49 kr, free 12–13 and 17–18 (practical-info PDF).
  - Søndagsmarkedet i Ingens gate, Oslo: Sun 20 Dec, the last market [Lego, 7 Dec]. Hours 12–17 (exceptionally 16) and julemarked surcharge «for markedet fire søndager før juledag» from the organiser's seller FAQ. Pitches are booked in Deskbird from Sat 19 Dec 12:00 (24 h before, Vipps prepay); the spot is not secured before then. Homansbyen/Aanerud (Bogstadveien) is NOT on: they declined a one-day booking 4 Nov.
  - What we bring: Mandelykke, Sunntella, Cashewdrøm, special editions of new flavours and gift packs (our own words to Haneborg, 11 Nov).
- Both markets are the same weekend. The page does not say who stands where.
- Not on the page: prices, tasting, the Ringsaker (4–5 Dec) and Ås (5 Dec) markets, which are past. Schrader never answered.
- **Temporary site-wide access** (until the last market, Sun 20 Dec) [decided 7 Dec 2026]. Everything is marked `data-midlertidig="julemarked"`:
  - nav component: «Julemarked» first among the main links (desktop);
  - footer component: «Julemarked» in Utforsk, above Fjordnotater;
  - mobile menu: it is built by `webflow/meny/nan-meny.js`, so an HtmlEmbed in the nav component (`webflow/julemarked/meny-julemarked.html`) clones the Fjordnotater row to the top of Utforsk, borrowing its icon;
  - fullscreen_menu component: a «Julemarked» Fs Link, which never shows because the old menu is hidden. Remove it with the rest.
  - The nav topbar text is rewritten by site script, so it is not used.
- After 20 Dec: remove the four `data-midlertidig="julemarked"` elements, set the page back to draft, publish.
