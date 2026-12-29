# Helt Nøtta: true emblem on the pictures served from this repository (29 Dec 2026)

The nut-with-siren on his chest is now the real logo in eight pictures (13 files). File names are unchanged:

- `webflow/hjem-hero/img/ekorn-{640,1100}.{avif,webp}` (Home)
- `assets/notteverden-film/nan-film-heltnotta-motiv-{desktop,mobil}.{avif,webp}` (Nøtteverden film)
- `assets/nan-ill-heltnotta-flyr-tom-360.webp` (Nøtteverden and Forhandlere globes)
- `assets/forhandlere/nan-ill-postkort-fredheim-gardsutsalg-1200.webp` (Forhandlere)
- `assets/produktunivers/{mandelykke,cashewdrom,sunntella}/nan-hero-*-heltnotta.webp` (product heroes)

## Frozen scripts

`dist/<name>.<commit>.min.js` are byte-for-byte copies of the scripts the site already ran, from the commit in the
file name. They sit here so they find the repaired pictures in `assets/`. Don't rebuild or edit them.
`webflow/hjem-hero/` is copied from a8774b2; only the four `ekorn-*` files differ.
The other added files in `assets/` are unchanged copies from the same commits (fc7c32e, afbf175, 02f3a25).

## When another branch is published

Branches that don't contain this commit still hold the old pictures. Before pointing Webflow at a new commit from
one of them, bring the 13 files above along, or the old emblem comes back.
