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
homepage, «Passer godt med» and the gift pack cards. The Cashew pack shows the 350 g Cashewdrøm: there is no 3D jar of the
230 g Original yet. Pins: site script `nanproduktkort2` (pv3.css, kort.js), page scripts `nanpv3head` (pv3.css) and `nanpv3velg` (pv3.js). On staging since 1 January 2027, 20:23 UTC: page script `nanutavglasset` 1.0.0 (`dist/utavglasset.min.js` at `5099415`), the new «Ut av glasset» scene. It lies over the old scene and `nanutglass`, which both stay as the fallback; remove `nanutavglasset` and the page is as before. It is not on nottanrop.no, and its own check also keeps it to `*.webflow.io`: to go live, set `window.NAN_UT_AV_GLASSET = true` on the page or lift that check, and only after Lego's yes.
