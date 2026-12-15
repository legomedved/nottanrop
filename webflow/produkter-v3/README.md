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
