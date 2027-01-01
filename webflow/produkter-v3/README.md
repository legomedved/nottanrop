# /produkter v3

The redesigned /produkter: products at the very top on calm almond paper, a bold category filter and an hour-of-day
filter, one card per jar with its own universe (emblem, hour, Oslofjord place, colour, organic drips), drafts as
«Kommer snart», and two side cards (a draggable dotted globe for Nøtteverden, an unscrewable copper-lid jar with a
recipe inside for Nøttekjøkkenet). Below the hero, scrolling lifts the lid of a wide Pistasjel jar and dives through
its mouth into the workshop illustration («Mens Hasselhoff venter»). The reviews keep the reader-letter look.

Source of truth: `prototype/produkter-v3.html`. Build: `python3 tools/bygg_produkter_v3.py` (writes pv3.css, pv3.js).

| Webflow, page «Produkter» | |
|---|---|
| Header | inline starter: `html.pv3-js`, 4 s failsafe, writes in `pv3.css` (staging hosts only) |
| Footer | inline starter: `pv3.js` from jsDelivr pinned to a commit, with SRI (staging hosts only) |

Production hosts keep loading the old «klipp og lim» module until Lego approves the redesign.

Data: names, lines, prices and links come from Webflow's CMS list `.products-page_feed-section .produkt-kort[data-verden]`
(the list is then hidden). The universes, the four drafts and the recipe map live in the script. Drafts' «Si ifra» scrolls
to the footer newsletter (#Footer-Contact-Form). Fonts: Recoleta 600, Dmsans, Dmmono 500 (no Space Mono).

## 29 Dec 2026: code moved to branch ampersand-house/lucid-bell-q0busq

The module's code (prototype, build script, kl.js/kl.css inputs, pv3.js, pv3.css) now lives on this branch, next to the
product pages that go live with the big bump. The pictures stay at commit 62239f7 (branch claude/zealous-cannon-tk7d26),
so `B` in pv3.js is a fixed jsDelivr address there instead of the script's own URL. Changes in this commit:
the «kommer snart» cards carry the names and lines Lego decided on 28 Dec (Solbærskyss, «Mandelkrem med solbær, hele veien
hjem.»; Chillimangaro, «Mandelkrem med mango og chili som biter tilbake.»), and the fallback names lose «med».

## 1 Jan 2027: today's jars on the cards

Lego: «Build A on staging». `glass-v9/glass-<jar>` for the six launched jars is now the 3D jar from «Snu på glasset», rendered
small by `node tools/kort-glass.js` (the older v9 pictures live at the commits that used them). They show on /produkter, the
homepage, «Passer godt med» and the gift pack cards. Since the same evening the gift pack cards show the 230 g
jars, in the box's own order (Lego: «Build 230 g cards»): `glass-<jar>-230.webp`, and the existing Matcha and Jordbær. Pins: site script `nanproduktkort2` (pv3.css, kort.js), page scripts `nanpv3head` (pv3.css) and `nanpv3velg` (pv3.js).

Later the same evening the single jars went about an eighth smaller (47.5 %, tall jars 40.5 %; phones 42.5/38.5 %), so the
scenes behind them show (Lego: «just a little big on the cards»). Only pv3.css changed, so its two pins are newer than the scripts'.

The globe card (Lego, 1 Jan 2027: no dark spot, the nøtteskrike and the glow; «Build B on staging»): almond paper, the dusk glow of
the Nøtteverden globe on the sunlit edge only, print dots in the shade, and the canonical jay calling from her pine branch
(`skrike/nan-ill-notteskrike-roper.webp`, from Magnific ks8vdVt16B, mirrored, light print pass). A tapped ingredient makes her call and
travels home along its thread; with reduced motion she sits still. The globe was egg-shaped: `.side>div` padded it.

The kitchen card «Hva gjør jeg med glasset?» (Lego, 1 Jan 2027: «Build it on staging», warm paper and the glow instead of aqua): the
real 3D jar in two layers (`aapen/<jar>-{krukke,lokk}`, `node tools/kort-aapen.js`), the lid comes off and the recipe rises out of the jar.
Neck, thread and spoon swirl are drawn without a photo of an open jar. The webp files are small fallbacks for browsers without avif.

## Page jump (1 Jan 2027)
`pv3.js` and `kort.js` are loaded from the **head** and build as soon as the page's own sections are parsed, instead of after every
other script. Until then `pv3.css` holds the measured height of what is coming (`html.pv3-js` on /produkter, `html.nan-hjem` on the
homepage). If cards, reviews or sections are added or removed, measure those heights again: they must stay at or just under the real height.
If `pv3.js` fails, the class is removed and Webflow's own cards show.
