---
name: "nottanrop-art-direction"
description: "Nøttanrop's 1960s printed-comic art direction (Helt Nøtta squirrel, Oslofjord at dusk, nuts, icons, stickers). Use for any Nøttanrop illustration, icon, hero, Magnific prompt, or graphic export for web, Canva, print or social."
---

# Nøttanrop art direction — "Helt nøtta" codex

This skill defines how Nøttanrop *draws*. The `nottanrop-brand` skill defines who Nøttanrop *is* (voice, colour tokens, type, logo). Always load both. If they conflict on colour or type, `nottanrop-brand` wins. If they conflict on illustration, this skill wins.

Status labels used below:
- **[decided]** Lego/Barbora decided it.
- **[proposed]** Claude proposed it and it hasn't been confirmed yet. Follow it, but raise it if it feels wrong in practice.

---

## 1. North star

**A Norwegian printed comic from about 1965, describing the Oslofjord today.** [decided 24 Nov 2026]

- Earthbound, never space-age: no rockets, helmets or sci-fi. [decided]
- Earth and nature, not the universe: browns plus greens. [decided]
- One archive era: Norwegian homes and kitchens, roughly 1955–1975 ("granny's kitchen"). [decided]
- Local yet universal. Nesodden, Oslo and Akershus are recognisable, but someone who moved here last year should feel invited, not excluded. [decided]
- Wit comes from the *image*, not from puns pasted on top. [decided]
- Grown-up, never childish. No baby proportions, no blush cheeks, no sparkly eyes. Barbora's veto on childish illustration is a standing constraint. [decided]

Test every graphic with one question: *does it look like it was printed, or like it was rendered?* It should look printed.

---

## 2. The print stack (how every illustration is built)

Think of each image as five physical layers, bottom to top.

| # | Layer | Rule |
|---|---|---|
| 1 | **Paper** | `nan-cream #FBF7F3` or `nan-almond #F5E0C6`. Never pure white. |
| 2 | **Light** | Grainy gradient. Used **only** for sky, light or water. [decided] Default time: dusk over the fjord; variant: morning. |
| 3 | **Flat spot colour** | Land, water, objects, the squirrel's fur and cape. Flat fills, no airbrush. |
| 4 | **Ink** | Brush contour in brown-black (`brown-darkest #1B1108`), never `#000`. Halftone dots for shadow and volume, in ink or in a darker step of the spot colour. |
| 5 | **Print artefacts** | Risograph grain over everything. Slight misregistration: colour plates offset 1–3 px (at 1080 px width) against the ink. Grain is constant; it never switches off. [decided] |

### Parameters [proposed]: tune once, then lock

- **Colour count:** at most 4 spot inks plus paper per illustration. Fewer is better.
- **Contour weight:** primary contour about 0.4–0.6 % of the short edge (≈5 px at 1080). Interior lines are about half that. Brush taper allowed; vector-even lines are not.
- **Halftone:** round dots at a 45° screen, ≈4–6 px pitch at 1080 px. Shadow side only. Never halftone a face's front plane.
- **Grain:** monochrome noise at 6–10 % opacity in multiply mode, the same strength on every asset in a set.
- **Misregistration:** offset one plate in one direction per image (for example red plate +2 px right, +1 px down). Never jitter randomly.
- **Light direction:** from the upper left, low (dusk sun over the fjord, west/southwest). Shadows fall to the lower right on every asset, so pieces can be combined.

---

## 3. Palette as inks

The colour tokens are defined in `nottanrop-brand`. Here they act as printing inks.

| Ink role | Token(s) | Notes |
|---|---|---|
| Paper | nan-cream, nan-almond | |
| Key ink (lines, dots) | brown-darkest `#1B1108`, brown `#5A3A1C` | Brown is the main dark everywhere. [decided] |
| Squirrel fur, energy | orange `#FF7A2A` (+ orange-dark for halftone) | |
| Alarm, siren, cape lining | red `#E23C2E` | |
| Fjord water | aqua ramp: green-light `#D1EDE5` → green `#BEE6DB` → green-dark `#98B8AF` | In Webflow, "green" means the Cashewdrøm aqua. |
| Forest, grass, islands | matcha `#7FA233`, pistasj `#B8BE6E` and their darks | These are the "new greens". [decided: greens; proposed: these tokens] |
| Earth, rock, bark, branches | camel `#C49A6C`, brown | |
| Dusk sky | orange-light `#FFA169` → red-light `#EA766C` → solbaer-light `#A26D95` at the top | [proposed] Use sparingly. Plum only at the very top of the sky. |
| Morning sky | orange-lightest → mango-lighter → green-lighter | [proposed] |

Rules:
- A **product's accent** colour appears in an illustration only when that product is in the scene (a jar or a spread).
- No new hex values. If a shade is missing, use the 8-step ramp maths in `nottanrop-brand`.
- Print CMYK values are unproofed conversions. Proof before any print run.

---

## 4. Composition

- **Illustration plus clean typography plus air.** Illustrations never carry body text. The type around them stays clean and modern. [decided]
- **Empty space is part of the design.** [decided] Guide [proposed]: at least ~35 % calm area (sky, water or paper) in any hero.
- **Recurring local motifs:** Nesodden's peninsula silhouette (the "tooth" / nes-odden) [decided]; fjord islands, ferry wake, sailboats, pine and spruce, rocky skerries (svaberg), red and white boathouses, 1960s kitchen objects (enamel pots, rotary phone, radio, waffle iron).
- **Bird's-eye fjord:** a high oblique view, roughly 30–45° above the horizon, not straight top-down. That keeps it readable as a landscape and gives the sky room for type. [proposed]
- **The Nesodden ferry** (white with a black hull) only sails between the tip of Nesodden (Nesoddtangen) and Oslo. Never draw it elsewhere on the fjord. [decided]
- **Geography reference:** draw the shape of the peninsula from the real aerial photo `cpUnsJn0eP`, never from imagination.
- **Facing direction:** when a character sits at the right edge of a layout, he faces left, into the page.
- **Ornament:** the nutcracker (orange, from the thrift shop) is the brand symbol [decided]. Siren and alarm motifs come from the logo.

---

## 5. Helt Nøtta — character bible

**Name:** always written **Helt Nøtta**, with a capital N, because it is a name. [decided 25 Nov 2026]

**Who:** a squirrel superhero. His name means both "completely nuts" and "the hero nut". [decided]

**Look** [decided]:
- An orange squirrel with rather realistic anatomy. Not a cartoon baby.
- No face mask.
- A cape only in the logo's base colours: red, orange, brown and an off-white cream.
- A chest emblem echoing the real Nøttanrop mark: a nut with a siren/alarm signal.
- An orange nutcracker in hand, as his signature prop.
- Drawn in the comic style A (ink outline, halftone, risograph grain). [decided over style B, the photo-risograph]
- Gear that stands for brand values is welcome (for example a sign that the products are vegan). The exact items are **not decided**.

**Character and face** [decided 25 Nov 2026]:
- He is calm, alert and self-assured, quietly proud to serve people. He is serious about his mission: saving Norway from nut emergencies.
- He may smile now and then, but he is never a cheeky, always-grinning cartoon.
- Strength in the pose: one paw holds the branch, the other holds the jar firmly.
- Canonical face: almond-shaped eyes with heavy lids, a longer adult muzzle and ear tufts. Reference face: Magnific `s7myK7Ql8e`. Always attach it when generating new poses.
- Who he speaks to: parents, mainly mothers aged 30–50 who manage the family budget. He does not speak to children.
- He is not a continuation of any existing cartoon squirrel. Keep him visually distinct from all of them.

**Movement and actions** [decided 3 Dec 2026, replaces "always flying, hanging, or in a superhero leap"]: he flies, hangs and leaps, and he also stands, sits, works and rests. Each scene gives him the action that fits its story, so he is not the same flight every time. Lego: "He doesn't necessarily have to fly all the time. Let's give him more situations, more actions."
- Seeing from above, the bigger picture, stays his signature: even on the ground he is the lookout, alert and watchful.
- The six actions [decided 4 Dec 2026, all six approved by Lego; finals in the pose library]: lookout on a pine branch over the fjord; cracking a hazelnut with the orange nutcracker at a kitchen window with Oslo domkirke's tower outside; tasting the cream at a hand-turned stone quern; holding a jar up to the light like a jeweller; on the bow of the Nesodden ferry heading for Oslo with the City Hall ahead (the ferry rule holds; his favourite, Lego's too); resting against a pine on a svaberg at dusk with a nut.
- **His day** [decided 4 Dec 2026, Lego: "I trust you with your direction"]: on product pages his action follows the jar's hour in the day strip (`src/timer.js`), so the six jars make one day of his:
  - Søndag morgen, Sunntella: cracking a hazelnut at the window (on staging: on the sill).
  - Morgentåke, Cashewdrøm med matcha: tasting at the hand quern, the morning's work at the stone.
  - Midtsommer middag, Cashewdrøm med jordbær: on the ferry bow heading for Oslo, in high summer light.
  - Gyllen time, Pistasjel: holding the jar up to the low gold light.
  - Tirsdag i skumringen, Mandelykke: the lookout on an almond branch (on staging).
  - Klokka to om natta, Cashewdrøm: resting with a nut, the dream after the day's watch.
  Each jar's cameo is a new cut-out of that action, drawn to fit its room and light; the six 3:2 finals are the masters. A cut-out belongs to one jar: never point two jars at the same file.
- The stone mill [decided 4 Dec 2026, Lego]: draw it as the physical, classic hand quern: two thick round granite stones on a wooden base, a feed hole in the centre of the upper stone, ONE upright wooden peg handle near its rim (no crank, no gears, no side arm), the butter running out between the stones into a wooden collar and spout. Prompt it that explicitly, or the model draws a coffee-grinder crank.
- Real Oslo buildings (domkirke, rådhus) are drawn from a photo reference attached to the prompt, and checked against it.
- Whatever the action, he stays calm, grown-up and serious about the mission. Resting is a watchful pause, never lounging or slapstick.

**The cape as a stand-alone motif** [decided as direction, 25 Nov 2026]: the cape is his trace and can appear without him. Uses:
- a cape frame around the logistics section
- a cape band as a section divider (sparingly)
- a cape corner poking into a section

To show motion, never use digital blur. Use ink speed lines and a double-printed colour plate that is slightly offset. The trim always stays sharp.

**Never:**
- Big glossy eyes, a smirk with teeth, or kawaii proportions.
- A cape in colours outside the logo's base colours.
- AI-drawn text on his body or props. Replace any lettering with the real logotype afterwards; AI tends to write "Nottanrop" without the ø.

**Dose on the website**: signature moments [proposed]: the homepage hero, the 404 page, the newsletter signup, the empty cart, the footer sign-off, and campaign pages (Spleis, julemarked). On product pages he may appear as a small cameo, sparingly, never the subject; the product stays the hero [decided by Lego, Dec 2026]. Rarity keeps him special and keeps the site grown-up.

**Pose library (Magnific, project "& nan - Nøttanrop"):**

| Pose | Original | Cut-out |
|---|---|---|
| Character sheet | vQGX7Vca47 | — |
| Style A references | oviT3IO829, gOhKvwtSXO | — |
| Hanging with jar | LwIbTwqswO (upscaled CqY8fFiEEy) | YMg3Ye2WeC |
| Flying | fHno4a1CDY (upscaled 8a3MoflIrU) | rgBFrO9xtc |
| Standing | fHn8uvACDY | SyvrJ9rUb8 |
| Phone / emergency call | 1lXqhKfr4r | fHntpOSCDY |
| Flying with parcel | 1lXqvjQr4r | UPaLbD3wny |
| Sitting, eating nut | SyvjH44Ub8 | SyvjqpDUb8 |
| Action sheet, six non-flying actions (sketch, 3 Dec 2026; finals below) | 5jBJL60Kxe | — |
| Final: lookout on a pine branch over the fjord (3:2, 3072 px) | MB9PjekDCm | — |
| Final: cracking a hazelnut, kitchen window, Oslo domkirke outside | s7ahM7hl8e | — |
| Final: tasting at the hand quern (upright peg handle) | 8aAZ7EZIrU | — |
| Final: jar against the light (plain jar, no label) | 4RKbmnU9Aa | — |
| Final: ferry bow, heading for Oslo rådhus | p869sEYehw | — |
| Final: resting on the svaberg at dusk, one nut | p869SkMehw | — |
| **Web hero v2: real jar, emblem in logo shape, cape in brand colours (canonical)** | MBytQSODCm | rgo7R33xtc |
| Web hero v1: face reference, hanging, faces left | s7myK7Ql8e | N25zOUl6D9 |
| Winter landscape plate, homepage | rgBKalYxtc | VXO8zvuMMU (upscaled, 11008 px) |
| Christmas ferry (string lights, wreath) | KLdS9Dhkqp | xS8JZZCjfW |
| Fjord at dusk (background) | w4fxgZM7EI (upscaled 9ZqU4GLNYZ) | — |

Warning: the upload named "nottanrop-logo-mark" (huAUCsRvqL) is actually an Instagram logo. Don't use it.

Always generate new poses **from the character sheet** as a reference, never from text alone.

---

## 6. Nut library

Every ingredient gets one **hero illustration** (full print stack) and one **icon** (section 7).

The set: almond, hazelnut, cashew, coconut, cacao (pod and bean), pistachio, matcha (leaf or tea field), strawberry, mango, blackcurrant. Add new ones when the range grows.

Rules [proposed]:
- **Botanically honest.** This is an honest brand.
  - Almond: pitted shell, teardrop kernel.
  - Hazelnut: with its leafy husk.
  - Cashew: kidney-shaped kernel. The cashew apple is optional.
  - Pistachio: split shell, green-purple kernel.
  - Cacao: ribbed pod plus beans.
- **Same view for all:** three-quarter view, lit from the upper left, shadow to the lower right.
- **Composition per nut:** the whole nut, an opened or cracked nut, and loose kernels.
- **Colour:** natural colour in camel and brown, with halftone in brown-darkest. The product accent appears only as a small drip or background disc, never painted on the nut itself.
- **Scale:** each nut drawn to fill the same square, so they can sit side by side in a row.
- **Uses:** product page ingredient accordions, the "Hvor det kommer fra" section, Nøttprat carousels, packaging, stickers.

---

## 7. Icon system (two tiers) [proposed: Lego didn't choose; confirm]

**Tier 1, icons (below 96 px):** clean vector SVG.
- 48 × 48 grid with 4 px padding. Stroke 2.5 px at 48, round caps and joins, in brown.
- One flat spot-colour fill, offset +1.5 px right and down from the outline. That offset is the only print artefact, a nod to misregistration.
- No halftone, no grain. Both turn to mud at small sizes.
- Exported as optimised SVG using `currentColor` for the ink, so Webflow colour modes can recolour it.

**Tier 2, illustrations (96 px and up):** the full print stack from section 2.

### Value icons (Hvorfor Nøttanrop and site-wide)

These concepts are [proposed].

| Value | Concept |
|---|---|
| **Norsk opprinnelse** / Laget ved Oslofjorden | Nesodden's peninsula silhouette with a small location pin or siren dot on the tip |
| **100 % plantebasert** | A nut sprouting one leaf |
| **Bare det du trenger** | A spoon holding a single nut |
| **Familiedrevet** | Three spoons in one jar (two big, one small) |
| Håndlaget | A hand turning the stone mill (melanger) |
| Kvernet på stein | Two millstones with a drip |
| Få ingredienser | A jar with a short ingredient tag (2–4 dots) |

All icons share one grid, stroke and offset. Draw them as a set, never one at a time.

---

## 8. Stickers and photography

- **Product jars as stickers:** a warm-white die-cut border (#FFFCF6), a thin brown-darkest outline, the jar's accent as an off-register plate peeking out, a small print shadow, and a mild, warm riso print on the real photo (grain, halftone only in the darks, label white warmed to paper). No drips. Made by `tools/glass_klistremerke.py`. [decided 7 Dec 2026: "drips gone for good", "mild riso, warm colors"; replaces the drip sticker]
- **Risograph photo treatment** suits market and event photos. It doesn't suit product shots. [decided]
- Collage elements are cut from **real photographs** and recoloured (risograph or duotone), not painted. [decided]
- Comic illustration and photo-collage can share a page, but not the same frame. Keep a clean edge or some space between them. [proposed]

---

## 9. Typography around illustration

- Display type is **Recoleta Bold**. For HTML or PNG exports where Recoleta isn't available, the fallback is Fraunces (Soft); it was used in the julemarked carousel.
- Body text is DM Sans. Labels, dates and "utrykning" tags are DM Mono (Webflow font "Dmmono", weights 300–500). Space Mono is retired from the website (Lego, 14 Dec 2026: "we will stick to dm mono for good").
- **No comic-lettering fonts.** The illustration is retro; the type stays now.
- Labels can sit in pills or rounded tags in brand colours, as on the carousel. [proposed]

---

## 10. Website hero spec (homepage)

Concept: Helt nøtta hangs from a branch above a high oblique view of the Oslofjord at dusk, with Nesodden recognisable. [direction decided; details proposed]

- **The branch belongs to the hero, not the navigation.** The nav is sticky; anything attached to it tears loose when the page scrolls. Align the branch so it *appears* to grow from behind the nav bar's edge.
- **Two art crops, planned from the start:**
  - Desktop: 2880 × 1500, wide fjord, type on the left in the sky.
  - Mobile: 1080 × 1920, portrait. Squirrel on top, fjord below, type in between.
- **Built in separate layers:** sky, far land, fjord, near shore, branch, squirrel. Export each as WebP/AVIF with transparency.
- **Motion** [proposed default]: launch static for 1 December. The layers allow gentle parallax and a slight sway later. Respect `prefers-reduced-motion`.
- **Performance:** total hero weight under ~350 KB on mobile. The sky can be a CSS gradient plus a grain overlay instead of a bitmap.
- **Top and bottom of the page in the same colour,** to match the existing hero drip system. [decided]
- **Alt text:** describe the scene in Norwegian, one sentence, for example "Ekornhelten Helt nøtta henger i en grein over Oslofjorden i skumringen."

---

## 11. Generating with Magnific

Build each prompt from three blocks.

**Style block (always first, unchanged):**
> 1960s Scandinavian printed comic illustration, brush ink outlines in dark brown, halftone dot shading, risograph print grain, slight colour misregistration, limited palette of orange, brick red, seafoam aqua, olive green, camel and dark brown on warm cream paper, flat colour fills, mid-century magazine print, grown-up and elegant, not childish

**Subject block:** describe the scene concretely. Name the pose, the prop, the light ("low dusk sun from upper left"), and the Oslofjord elements (islands, svaberg, pine, sailboats).

**Negative block:** photorealistic, 3D render, glossy, airbrushed, kawaii, chibi, big eyes, mask, space, rocket, helmet, text, letters, watermark, pure black, pure white.

For Helt nøtta, always attach the character sheet (vQGX7Vca47) and one style-A reference as image references.

After generating:
1. Upscale.
2. Cut out.
3. Replace any lettering with the real logotype.
4. Check colours against section 3 and pull stray hues back to tokens.
5. Save to the Magnific project and record the IDs in this skill's pose library or the project docs.

---

## 12. Export specs by medium

| Medium | Format | Spec |
|---|---|---|
| Webflow icons | SVG | Optimised, `currentColor` ink, viewBox 0 0 48 48, with a `<title>` |
| Webflow illustrations | WebP (AVIF if supported) | 2× density, alpha where needed, ≤200 KB per asset; hero layers per section 10 |
| Canva | PNG, transparent | 2000 px long edge; upload to the Nøttanrop brand kit; name per the convention below |
| Social | PNG | Carousel 1080 × 1440 (3:4) for in-app posting; 1080 × 1350 (4:5) for scheduler and Meta API tools |
| Print | PDF/X or TIFF, CMYK | 300 dpi at final size. Halftone sized for print, not scaled from web. For true risograph printing, separate the spot plates (max 4). Proof colours first. |
| Textile | Vector + Pantone TCX | Use the confirmed TCX codes in `Nøttanrop_Pantone_TCX_Colors.md` |

**Naming:** `nan-<type>-<subject>-<variant>-<size>.<ext>`
- type: `ill`, `ico`, `stk`, `hero`, `bg`
- Example: `nan-ill-hasselnott-aapnet-2x.webp`, `nan-ico-plantebasert-48.svg`, `nan-hero-hjem-mobil-fjord.webp`

---

## 13. QA checklist (before anything ships)

- [ ] Looks printed, not rendered (grain, dots, plate offset are present)
- [ ] Only brand inks, at most 4 plus paper
- [ ] Ink is brown-darkest, not black; paper is cream or almond, not white
- [ ] Light from the upper left, consistent with the rest of the set
- [ ] Grown-up: no childish proportions
- [ ] No AI lettering left; real logotype used
- [ ] Product accent appears only when the product is present
- [ ] Text on or near art passes contrast (see the contrast pairs in `nottanrop-brand`)
- [ ] Alt text written (Norwegian)
- [ ] Exported per section 12 and named per the convention

---

## 14. Open decisions (update this list as they're settled)

1. Helt nøtta's site dose (section 5): signature moments is the proposal; product-page cameos are decided.
2. Icon tiers (section 7): the two-tier system is the proposal.
3. Hero motion (section 10): static at launch, layered for later, is the proposal.
4. Value-gear items for Helt nøtta.
5. Final parameter lock for section 2 after the first nut set is made.
6. Value icon concepts (section 7).
7. Pantone TCX for almond and camel (still unconfirmed).
8. Where the six 3:2 action finals are used as whole pictures (beyond the product-page cameos, which follow his day, section 5).