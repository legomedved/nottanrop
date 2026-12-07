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

Weight: ≈ 381 KB for the module and all art (AVIF, WebP fallback), measured 7 Dec 2026.

## Anmeldelser as reader letters (2 Dec 2026)

The same module restyles the reviews section on /produkter (`.reviews_section`): the julemarked illustration is
replaced by the real stall (Lego under the bulbs, riso clipping `anm-bod`) with the real tasting tray taped on
(`anm-smak`, natural colour: it is a product shot). Each review is a clipped letter on newsprint: torn edge, tape,
serif quote, typed signature, the jar as a small stamp, and the product colour as an off-register plate. The quotes
and names are still Webflow's own content.

## Bolder jars (7 Dec 2026, staging)

The three jars are the drip-free stickers (`art/glass/klistremerke`, made by `tools/glass_klistremerke.py`) at 560 px,
about 1.6× their first size, and each is a link to its product page (`a.kl-glass`, named by the image's alt). The board
no longer has `role="img"`: the clippings are aria-hidden and a visually hidden sentence tells the story. Board up to
1680 px wide. Up to 860 px the board becomes a column: headline → the three jars in a row → «Tre glass» → the story two
by two; the newspaper column is hidden there. Page check: `node tools/kl-test.js` (`--lokal` serves this folder).
