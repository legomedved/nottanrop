# «Ut av glasset»: out of the real jar, through the wall (design)

Date: 2027-01-01 · Status: approach and design approved by Lego in chat (1 Jan 2027: «Redraw me and the room»); built, and on staging since 1 Jan 2027 («Put it on staging»); not live · Related: `art/glass-3d/README.md` (the 3D jar), `docs/superpowers/specs/2026-12-02-notteverden-film-design.md` (print language, lessons about video)

## Intent

The scroll scene on `/produkter` is rebuilt around the locked 3D Pistasjel. The lid opens, we dive in, and we land in the workshop with Lego from behind. The wall is whole when we arrive. Then it comes down, and Nøtteverden is there.

Lego's words: «now we locked the new design of the 3d pistasjel, so lets use it to build this animation», «lets improve the overall graphics and the image ofg me in the kitchen», «the kitchen has wall and on click, or scroll or some logic - it will blow up/decompose/fall out and the nøtteverden will be there».

My reading of the why (not confirmed): the scene shows that the jar, Lego's hands and Nøtteverden are one world, and it is the door to `/notteverden`.

## Goals

- The jar is the same 3D Pistasjel as on its product page: same label, lid, seal, ribbon, filling and print.
- There is a real moment: a whole, quiet room first, then the wall falls.
- Lego is drawn as on the sheet approved 1 Jan 2027 (Magnific `bxaOKUg5Y2`): fuller bun with a black scrunchie, skin fade, copper headphones round the neck, plum sweater, grey apron tied with a bow, striped tea towel, brown trousers, white high-tops.
- No empty cream stretch in the dive.
- It works with scroll alone, mouse, touch and keyboard, on desktop and phone.

## Non-goals

- The product cards, filters and reviews on `/produkter` stay as they are.
- The closing picture on the product pages («Mens Hasselhoff venter», `webflow/site/venter.js`) uses the same old drawing. It could take the new one later; that is a separate yes.
- No sound, no video.

## Anti-goals (a failure even if it works)

- Looks rendered, not printed: blur, motion blur, soft 3D shadows, wobbling lines.
- Slapstick or violence. The wall comes apart like cut paper; nothing hits anyone. Lego keeps pouring.
- The reader gets stuck: a wall that only falls on a click, or a scene that has to be finished to get past.
- The 3D jar on the product pages changes, or gets slower.

## The scene

| # | Beat | What you see | Driven by |
|---|---|---|---|
| 1 | The jar | Pistasjel on cream paper, «Scroll for å skru opp ↓». The seal strip tears, the lid turns, lifts and lands beside the jar. | scroll |
| 2 | The dive | The jar tips towards us. We pass the glass rim and the green fills the screen. | scroll |
| 3 | The room | The green breaks into print dots that shrink, and the workshop is behind them: aqua tiles, shelf, counter, melanger, Lego from behind at the scale. Pistachio runs from the scoop, a loose strand moves. The melanger stands still (Lego, 1 Jan 2027). | scroll, then time |
| 4 | The knock | One tile trembles. A small button invites: «Bank på veggen». | time |
| 5 | The fall | The wall cracks from the point you touched and comes down: tiles first, then planks, then the shelf. Ink speed lines. | time, about 2 s |
| 6 | Nøtteverden | The same world as the hero on `/notteverden`. Helt Nøtta and the jay fly in. The text card with «Gå inn i Nøtteverden →» appears, clear of Lego's legs. | time |

### The wall's logic

- The fall has one state, whole or open, and always plays in time. Scroll only decides *when*. A wall scrubbed by scroll looks weightless.
- It opens when the reader clicks, taps, or presses Enter or Space on the wall button, or when the scroll passes a set point. The crack starts where they touched; from the scroll or the keyboard it starts at the trembling tile.
- Scrolling back above the room builds the wall again, the same fall played backwards and faster.
- If someone knocks, the scroll point does nothing more.

### Reduced motion, no WebGL, no script

- Reduced motion: no pinned scroll. One still picture with the wall open, the text under it, as today.
- No WebGL or a slow start: the jar's still picture (`nan-3d-pistasjel.webp`) stands in, and the scene cuts from the jar to the room through the green dots.
- If the room's pictures fail or are very late, today's flat kitchen picture shows behind the green dots, with the same text card.

## Approaches

1. **Redraw as layers, move them in code (chosen by Lego).** New drawings of the room and of Lego, each on its own layer. Real depth, and Lego matches the approved sheet. Needs Magnific credits: 6 are left on 1 Jan 2027, a 4K picture costs 150, and the guess is 10–15 pictures.
2. **Cut up today's picture.** No credits. Lego keeps the old clothes, and the missing wall is patched by hand. Less rich.
3. **Generate the fall as video.** Dropped: drawn lines wobble (learnt on the Nøtteverden film), a click cannot choose where the crack starts, and it weighs several MB.

## How it is built (my calls)

- **One new module**, `src/utavglasset.js` → `dist/utavglasset.min.js`. It finds the existing section on `/produkter`, builds the new scene off screen, and takes over as soon as the jar's still picture is ready. The room loads during the first two beats. If the reader is already at the section by then, today's scene stays for that visit, so the page never jumps. It replaces `webflow/site/ut-glass.js`. `pv3.js` is not edited.
- **The jar:** `src/glass3d.js` gets an opt-in `aapning` (opening). With it, the jar has a mouth, a wall thickness, a filling surface with a swirl, and lid, seal and ribbon parts that can move. Without it, the jar draws exactly as today; a pixel test guards that.
- **The wall:** drawn on one canvas. The pieces are cut from the wall picture along its tile joints and plank edges, and each piece's path is a fixed function of time and of where the crack started, so it can run backwards.
- **The living details** (pistachio stream, strand of hair, trembling tile) are drawn by code over the stills.
- **Loading:** nothing of the 3D or the room loads with the page. It starts when the reader is about one and a half screens away. The 3D stops when it is out of sight.

## Art to draw

| Layer | Desktop | Phone | Source |
|---|---|---|---|
| Room without Lego and without back wall (counter, floor, side shelf, boxes, melanger) | new | new | workshop photos `1lIbALOr4r`, `w4QlMO57EI`, `xSmKzsejfW`, `bxXQ31A5Y2`; drawing quality of `LwqiFHPswO` |
| Back wall, whole: aqua tiles, planks, shelf | new | same drawing, cropped | as above |
| Lego from behind, cut out | new | same cut-out | sheet `bxaOKUg5Y2`, pose of `UPQPEljwny` |
| Nøtteverden | exists | same drawing, cropped | `prototype/nv/nan-hero-notteverden-stratosfaere-2000.webp` |
| Helt Nøtta, flying | reuse an approved one, checked against the locked ears and crest | same | `brand/helt-notta/` |
| The jay | reuse or redraw after the locked sheet | same | the character board |

The codex applies: ink `#1B1108`, light from the upper left, 45° halftone, colour plate slightly out of register, no lettering in the picture, calm and grown-up.

## Limits

- Phone: all pictures of the scene together under about 500 KB, on top of the 3D (about 145 KB zipped plus 140 KB label and lid). My target, measured in the plan.
- The repository must stay under 50 MB (jsDelivr). It is at 45.4 MB. Large originals stay in Magnific.
- New Norwegian text: only «Bank på veggen» (proposed, needs Lego's yes). The rest is today's text.
- Staging only. Production only on Lego's yes.

## Gates (Lego decides)

1. **Rough cut with stand-in art:** the real jar opening, the dive, and the wall falling, with today's drawing cut up as a placeholder. Judges movement and timing before credits are spent.
2. **Stills** of the redrawn Lego, room and wall, before they go in.
3. **Staging**, on desktop and a real phone. Live only on Lego's yes.

## Left to the builder

- Exact scroll lengths, easing and fall timing, kept in one list.
- Size and number of wall pieces (fewer on phones).
- How the lid lands beside a jar that fills a phone's width.
