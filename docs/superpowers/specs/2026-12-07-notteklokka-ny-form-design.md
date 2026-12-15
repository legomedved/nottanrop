# Nøtteklokka, new form: sky on arcs, a rolling nut, one text block (design, 7 Dec 2026)

Follows `2026-12-05-notteklokka-levende-design.md` (the living clock, on staging @b177ce4). Everything there still
holds unless this note changes it. Lego approved the brief below on 7 Dec ("3c - lets finish the clock first").
Everything marked **[call]** is mine and open to his correction.

Design approved by Lego on 14 Dec 2026 after the spec and proof («approved the brief for now»). Type decided the same
day: DM Mono, the site's Webflow font "Dmmono", for the label and times («dm mono»). Space Mono is retired from the
website for good («take out space mono of the website - we will stick to dm mono for good»).

## 1. Intent

The clock was right but busy: six labels round it, sun and moon pinned to the hand. The new form is quieter. The
painting gets a real sky (sun and moon travel their own arcs and slip behind the hills), one small nut rolls round the
case with the hand, and the words sit in one still block beside the clock instead of six around it.

Go-live is on HOLD until this is finished and Lego says go. Staging only.

## 2. The approved brief (Lego, 7 Dec)

a. **Sun and moon on their own arcs.** The painting has a horizon (the treeline). Each body moves by the dial's hour,
   not with the hand: the sun rises in the east (right) about 06 and sets in the west (left) about 18; the moon goes
   through the night. Both are hidden behind the treeline.

b. **The six labels go.** One small nut, about the size of a painted nut on the case, orbits just outside the case at
   the hand's angle. It rolls: its turn = distance travelled / its radius. Its sprite is the zone's nut:

   | Zone | Hours | Sprite |
   |---|---|---|
   | natt (Cashewdrøm) | 22.30–03.30 | cashew |
   | morgentåke (Cashewdrøm med matcha) | 03.30–07 | matcha |
   | morgen (Sunntella) | 07–10.30 | hasselnøtt |
   | midt på dagen (Cashewdrøm med jordbær) | 10.30–14.30 | jordbær |
   | gyllen time (Pistasjel) | 14.30–18 | pistasj |
   | skumring (Mandelykke) | 18–22.30 | mandel |

   Hours are the zone edges `lysVed` already uses (`src/timer.js` dial points, nearest wins). Crossing an edge,
   mid-drag too, swaps the nut: the old one tips out, the new one pops in with a small overshoot. With reduced motion
   the swap is instant and the nut does not roll.

c. **One fixed text block** that changes only when the hand is parked: on pointerup, on keyboard settle, and when the
   hand arrives home. Never mid-drag. Desktop: to the right of the clock. Phone: below it. Left-aligned, one column:
   - a DM Mono label (Webflow "Dmmono", weight 500 at most), e.g. «SKUMRING · 18–22.30»
   - the jar's name, large, in Recoleta
   - the approved microcopy, unchanged
   - a quiet link to the jar

d. **A thin ring** just outside the case: six short arcs in each jar's accent colour, with gaps. The zone the hand is in
   stays in the slider's `aria-valuetext`. Each arc shows its jar's name on hover and on keyboard focus.

## 3. My calls

- **[call] The treeline is traced from the painting**, not drawn by hand in code: 25 points along the far hills
  (`src/notteklokka-horisont.json`, fractions of the face). Sun and moon are clipped to the sky above it, so they set
  behind the hills and the fog on the right, not on the water.
- **[call] The arcs ride the treeline.** Each body's base is the treeline under it, so it is half up exactly at its
  edge hour wherever the hills stand. Sun: 06 (east, right) → 18 (west, left), 0.80 r wide, rising 0.40 r: it stays in
  the painted dawn-and-dusk band above the hills and never sits among the stars. Moon: 18 → 06, 0.72 r wide, rising
  0.62 r: at midnight it is up among the stars. Both rise and set over roughly an hour around their edge hour.
- **[call] The sun is drawn in code** as a printed sun: a flat orange disc (#FF7A2A), a lighter plate offset up-left,
  an ink contour in brown-darkest, twelve short rays and a soft glow. The approved sun sprite is a half sun made for the
  horizon and can't travel an arc. The moon sprite is reused as it is.
- **[call] Glitter follows the sun:** the day glitter sits on the water under the sun's x, and fades with the sun's
  height. No glitter at night.
- **[call] Ring and orbit follow the case's shape.** The case is a rounded square, so the ring is a rounded square too,
  a few pixels outside it. A circle would cut the painted corner nuts. The nut rolls on a second rounded square just
  outside the ring. The point for an angle is where the hand's ray from the window's centre meets the track. Rolling
  uses the distance along the track.
- **[call] The nut is about 6 % of the case** (24 px floor, 40 px cap): the size of one painted hazelnut.
- **[call] The arcs are links** to the six jar pages, each named in a small tooltip on hover and focus. They replace the
  six labels' job as the way to the other jars, for mouse and keyboard alike. This page's own arc carries
  `aria-current="page"`.
- **[call] Labels show real zone hours**, Norwegian style: «NATT · 22.30–03.30», «MORGEN · 07–10.30».
- **[call] The text block keeps today's words.** The time line stays: «Klokka er 18:40 ved Oslofjorden.» (or «Klokka
  19 ved Oslofjorden.» once the hand is parked away from now). The sentence is Lego's SETNING verbatim. The linked jar
  name at its end is the quiet link. On a jar's own page the existing own-hour sentence and its "Neste" link stay.
  No new words.
- **[call] Keyboard settle** = 250 ms after the last arrow or Home/End key.
- **[call] Layout.** Desktop (≥ 1100 px): clock and block side by side, centred together, block about 22 em wide.
  Phone: the clock shrinks a little (about 296 px at 390 wide) to leave room for the ring and the nut outside the case;
  the block sits under it.
- **[call] A visual proof comes first.** It is a throwaway render at four hours, desktop and phone, and it is a STOP for
  Lego before the build.

## 4. Unchanged

The turned dial, the painting and case, the duotone light that follows the hand, the hand's drag, keys, snap and tick,
the 2.5 s swing home, the reserve face and fallbacks, the full-bleed section, no "section-produkt" class, no drips, and
the cards and «Mens Hasselhoff venter» stepping down below the clock.

## 5. Not in this round

A moon phase, a moon glitter path, and seasonal sun heights.

## 6. Built (14 Dec 2026, staging only)

Built subagent-driven from `docs/superpowers/plans/2026-12-14-notteklokka-ny-form.md`, commits e17c41d..d89c4db, pinned on
the product template at d89c4db with SRI and published to the webflow.io subdomain only. `npm run test:produkt` passes
locally (191 checks) and against `https://nottanrop-staging.webflow.io/produkt/mandelykke` (170 checks).

Where the build differs from the text above:
- Phone (§3): the case is `min(100vw − 110px, 420px)`, 280 px at 390 wide and 210 px at 320, not about 296 px. The scene
  is capped at 100vw − 22px, so the ring may sit in the page's padding but never scrolls the page sideways.
- The ring draws the arc of the zone the hand is in 1.75× bolder, and a focused arc gets an ink stroke, not an outline.
- On the left and right arcs the tooltip reaches inward, over the clock, so it doesn't cover the block's label.
- Two things only the staging page showed, now fixed and covered by checks: Webflow's `svg:not(:root){overflow:hidden}`
  clipped the ring, and the site CSS took the underline off the line's jar link.

After review, on Lego's picks (staging only, pinned at 0d1da35; local 193 checks, staging 172):
- The 24 studs are glazed enamel beads: an almond-to-camel gradient lit from the upper left, a brown edge, a soft brown
  shadow to the lower right, and slightly uneven hand-set sizes (larger at 00, 06, 12 and 18). Lego: «lets go with B».
- The hand is an enamel almond on a thin stem with a nut counterweight and a cream bead pivot, drawn at 95 % so its tip
  clears the top stud by 2.3 units. Lego: «c - 5% smaller so it does not touch the dots, let it breathe».
- The jar name in the block takes the page headings' colour, `var(--_color-schemes---heading, #5a3a1c)`: Webflow's per-jar
  colour mode (#663010 on Mandelykke), brown where a page has none, no print shadow. At 1100 px and up the clock section
  drops its bottom padding, so the ring sits 144 px above the cards' first line instead of 264 px. Lego, 14 Dec: «yes».
  Pinned at c1c59db; local 196 checks, staging 175.
