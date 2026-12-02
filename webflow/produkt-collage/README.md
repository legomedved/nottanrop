# Produkter-hero «klipp og lim»

The hero on /produkter: a 1960s paste-up. Real photos as riso clippings (two-ink duotone, real halftone, plates off
register, torn and scissor-cut edges) made by `tools/produkt-collage.py`; the three jars in full colour on top; typed
captions 1-2-3 (nuts → stone → glass), tape, a hand-drawn route, a rubber stamp, and a newspaper column with copy
verbatim from Om oss. Pieces are pasted on one by one at load; reduced motion shows the finished board.
Prototype: `prototype/produkt-collage.html`. Live since 2 Dec 2026.

| Webflow, page «Produkter» | |
|---|---|
| Page scripts, header | `nanklipphead` (inline): `html.kl-js`, a 4 s failsafe, writes in `kl.css`, Libre Caslon and a preload |
| Page scripts, footer | `nanklipp` (hosted): `kl.js` from jsDelivr, pinned to a commit, with SRI |

`kl.js` moves Webflow's `.products-hero_content-wrapper` (heading, line, button) into the headline clipping, so they
stay editable in the Designer. The kiosk poster and the three jar images in the section are hidden by `kl.css`.
The newspaper column is decoration (aria-hidden) and is exempt from the site's 12 px text floor; captions are not.

Weight: ≈ 219 KB for the module and all art (AVIF, WebP fallback).
