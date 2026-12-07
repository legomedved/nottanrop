# Jar stickers without drips, and a bolder Produkter hero (design, 7 Dec 2026)

Lego's words are quoted. Everything marked **[call]** is mine and open to his correction.

## 1. Intent

Lego, 7 Dec, on the Produkter hero: "it is not too significant and it should the most eye catching in a simple way so
that the products will get attention … layout feels fine its maybe too small for the desktop and too messy on phones."
And: "product photos in drip frame border dont serve the purpose anymore, lots of graphic are around, we need to drop
the drip from them, making it rather cleaner stickers with 60s vibe, riso, but mildly so that their visuals are
recognizable and lovely." Asked whether that holds only for the hero: "drips gone for good". Of the two test strengths:
"mild riso, warm colors".

So the jars stop competing with the page's graphics and become the clearest thing on it. The story (nuts → stone →
glass) stays, quieter.

## 2. Goals, non-goals, anti-goals

- **Goal:** every jar picture on the site becomes the new sticker, with no drip. The Produkter hero shows the jars first
  and biggest: larger on desktop, cleaner on phones.
- **Non-goals:** the drip edges between page sections (`nan-drip-mask-*`, the hero drip system) stay. **[call]** "Drips"
  means the jar stickers. The labels' own printed drips are part of the real label and stay.
- **Anti-goals:** a jar that no longer looks like the jar on the shelf. Garbled label lettering. A riso effect strong
  enough to read as a filter rather than as print.

## 3. The sticker (approved look: A, mild riso, warm)

One script, `tools/glass-klistremerke.py`, turns a jar cut-out into the sticker. The approved test is
`docs/produktunivers/klistremerke-test-mandelykke.jpg`, column A.

1. **White balance.** The label's white is set to the warm white of printed paper (approved: "warm colors").
2. **Mild print.** A light duotone pull towards brown-darkest #1B1108 and cream #FBF7F3, with no pure black. Halftone dots
   (45°, 6 px) only in the darkest parts: the lid and the shadows. A light monochrome grain over the jar. Strength 0.45
   on the test scale.
3. **Die-cut border.** Warm white (#FFFCF6) and 30 px at 600 px jar width, smoothed. A 3 px brown-darkest ink outline.
4. **Off-register plate.** The jar's own accent colour, the jar's shape shifted 8 px right and 6 px down, peeking out in
   the border.
5. **Print shadow.** Brown-darkest, 7 px right and 8 px down, under the whole sticker.

Accents: Mandelykke #FF7A2A, Sunntella #E23C2E, Cashewdrøm #98B8AF, matcha #7FA233, jordbær #E2506E, pistasj #B8BE6E.
The four new jars take theirs from `art/nye-glass`.

**Sources.** For the six jars on sale today, the cut-out is taken out of the current drip sticker: the jar inside the
white border, lifted exactly, with no redraw (checked on Mandelykke). For the four new jars, the cut-outs are in
`art/nye-glass/src`. **[call]** The same file names as today, so every place that uses them picks up the new picture:
`nan-<slug>-klistremerke-820.webp`.

## 4. Where they go

| Place | What it is today | Change |
|---|---|---|
| CMS «Produkter», sticker image (six jars) | drip `-820.webp` | new sticker |
| Three older drip PNGs (`nan-<jar>-klistremerke.png`, loaded on every page) | drip | find what uses them; replace or retire |
| Produkter hero jars (`webflow/produkt-collage/img/glass-*.{avif,webp}`) | drip | new sticker |
| Four new jars (`art/nye-glass/out/*-klistremerke-820.webp`, not on the site yet) | drip | new sticker |
| Art codex §8 (`docs/codex/nottanrop-art-direction-SKILL.md`) | "drip stickers … [decided]" | rewritten to this decision |

Swapping the CMS images means publishing CMS items. That happens only on Lego's explicit yes.

## 5. The bolder Produkter hero

The hero is the «klipp og lim» module (`webflow/produkt-collage/kl.css`, `kl.js`). Another session built it and it has
been live since 2 Dec. I'll bring it onto this branch and tell that session before staging a change. The layout stays
as it is. What changes is scale and order.

- **Desktop [call]:** the board may grow to 1680 px (from 1440). The three jars become the largest pieces on the board,
  about 1.6× today's size. The story clippings shrink about 15 % to make room. The headline clipping keeps its size.
- **Phone [call]:** the order becomes headline clipping → the three jars, big, side by side and slightly overlapping
  across the full width → «Tre glass. Uten palmeolje.» → the story. The story clippings get smaller, two to a row, and
  the decorative newspaper column is left out on phones, where it made most of the mess.
  Decided by Lego (7 Dec 2026, "hidden on phones"), knowing he had earlier asked for the column's verbatim Om oss
  text to stay: it stays on desktop and large tablets, hidden at 860 px and below.
- **[call] Each jar links to its product page**, since the hero's job is now to send people to the jars. Each link is
  named after the jar.
- Unchanged: the paste-up animation, reduced motion showing the finished board, the 12 px text floor for captions, and
  Webflow's heading, line and button staying editable in the Designer.

## 6. Order of work and gates

1. Script and the ten stickers. A contact sheet goes to Lego.
2. The hero on staging. Desktop and phone screenshots go to Lego.
3. The CMS images (needs his explicit yes), then production with the rest, on his go.

Staging only until he says go. This sits beside the Nøtteklokka hold. It doesn't change that.
