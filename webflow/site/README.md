# Site-wide pieces

## `drips.js`: every drip on the site

Registered in Webflow as the hosted site script **nandrypp3** (Site settings → Custom code), loaded from jsDelivr
pinned to a commit, with an SRI hash. It replaces the old **nanfix7** (drip seams + the `.legal_hero-kicker` rule,
which it carries over), so the site stays at Webflow's 15-script limit.

**The rule:** one drip shape, one direction. The colour *above* melts *down* into what's below, on every page.

**The shape:** the site's original hand-drawn template drip, turned so the drops hang. The notch where its two
halves were glued together is smoothed away. One period (tile + mirror) is seamless. It's always drawn at natural
proportions, never stretched, and each page gets its own offset, so no two pages drip alike.

**Where:**
| Seam | How |
|---|---|
| hero → next section (home, produkter, produkt/*, product/*, nøtteverden, om, forhandlere, legal pages, faq/presse/investor) | the hero is masked along its bottom edge and pulled down over the next section. The drops *are* the hero (its gradient, grain and picture run into them). The gaps show the real section below. Nothing to colour-match, so nothing can seam. |
| last section → footer | when the last section is see-through (most pages, and Om oss with its fixed night sky), the drops are cut out of the footer, so the real backdrop shows through, colour-exact. Otherwise it's a drip layer in the last section's bottom-edge colour. Either way nothing above the footer is clipped (the review cards on /produkter hang over it). The strip grows if the footer content rides up over it, so drop tips are never cut. |
| new heroes (`.nh-hero`: Nøtteverden, Fjordnotater, Samarbeid) | same as the other heroes; they keep their built-in drip space |
| Om oss fjord strip | the strip drips down into the night |
| review cards, /produkt/* smak and glass cards | the frame colour drips into the card (drawn 1.9× wider at this size) |
| product cards (home, /produkter) | the picture drips down into the card body (was a cream wave rising up) |

| any other seam (v3, 3 Dec) | two full-bleed sections whose edge colours differ (plain colour, or the first/last stop of a vertical gradient): the upper one drips into the lower one, same mask method as the heroes. Forhandlere (5 bands), the FAQ block into Utforsk mer, the recipe hero, the Fjordnotat caption band. Skipped: cards/sheets with side margins (Om oss), sections something hangs out of (a mask would cut it), pictures (can't read one colour) |
| FAQ teaser (håndverk.css) | its cream drip now takes the colour of the section above (peach on Forhandlere, orange under Hvorfor on /product/*) and the site's shape, tiled instead of stretched |
| Hvorfor Nøttanrop (home, /product/*) | the template waves that rose up are now drips: cream into orange at the top, orange into cream at the bottom. Straight before the FAQ teaser the bottom one is dropped, so orange drips straight into red |

When drips chain (one section drips into the next, which drips into the next), each upper one gets a higher `z-index`,
so its drops lie over the section below. Sections a script puts after `.page_wrapper` (Passer godt med on /product/*)
count as page sections, also for the footer seam. Debug: set `window.nanDripDebug=1` before the script runs and the
console lists every seam with both edge colours.

**Retired:** the white-wave masks (they pointed *up*), the rising footer SVG drip, the legal wave, the per-hero
template SVGs, the home mask PNG and `drip-seams.js` / nanfix7.

**To change it:** edit `drips.js`, commit and push, then point the registered script at the new commit
(new version + SRI hash: `openssl dgst -sha384 -binary drips.js | openssl base64 -A`), then publish.
`drip-seams.js` and `nanfix7-1.0.0.js` (on the older branch) are history.

- **v3.1 (3 Dec):** the footer seam uses the same edge reader as the section seams, so a soft radial wash on the last section no longer hides its colour. Kontakt: the FAQ's brown now drips into the red footer instead of a cream band. Checked against all 99 sitemap pages: only Kontakt changes visibly.
- **v3.2 (3 Dec):** a shaded last section (a gradient or a multiply grain, like the FAQ teaser) drips its own drops over the footer strip, so its ink and grain run on into them; one flat colour can't match an angled gradient. Drips also re-runs when another script adds or removes a section later (Passer godt med on product pages loads after drips and left a brown footer band under a cream section).
- **v3.3 (5 Dec): edge hook.** Any stylesheet can give one seam another edge without overriding the mask: set `--nan-drip` (the tile, an image where black is kept and the drops hang down) and `--nan-drip-w` (the tile width) on the dripping section, e.g. `.nan-pu-seksjon.nan-drips{--nan-drip:url(...riv.svg);--nan-drip-w:420px}`. Height (`--nan-drip-h`), padding, offsets and layering stay with drips.js. Defaults are unchanged.

## hyllekort.js (nanhyllekort 0.5.2)
The product cards (`.produkt-kort[data-verden]`) wherever they appear: /produkter, home, the «Passer godt med» row on
/product/* (injected late; a MutationObserver picks it up) and the «Du vil kanskje også like» row (`.nan-relatert`) on
/produkt/*. A page script on home and /produkter (the site footer block is full at 15); on /product/* and /produkt/*
(CMS templates take no page scripts via the API) drips.js loads it, pinned with SRI — bump that pin on every release.
- Plate: one flat ink + grain, nothing else (the nut wallpaper `::before`, the glow and the gradient are switched off).
- Drip: the plate's ink runs down onto the paper, gathered toward the right edge so the title side stays calm
  (`.hk-drypp`, an SVG mask anchored right, drawn per product from a seed; each drop is one lopsided shape and the lip
  sags where ink gathers; the `DR` table sets each product's character — drops, neck width, run length, loose droplets). It replaces the drips.js `::after` on cards.
- Herbarium: one specimen per product (`H` table) with a typed label, Latin + Norwegian. Mandelykke shows the almond on
  the card; its honeybee lives on the product page (produktunivers). Products are ecosystems:
  a creature goes in only once the product universe (produktunivers) has sourced it; until then the plant stands in.
- Recipe instead of the five shared tags: the house ingredient illustrations + the ingredient line from the product page.
  The shared claims are printed once under the list as an almond label panel (not on product pages, which carry their own).
- Till: big printed price and a spoon button, «Ta en skje» for jars, «Pakk opp» for gift packs (replaces «Se glasset»).
- Wide cards (container ≥560px) go landscape: jar right, specimen left; name, line and till left, recipe right.
  A shelf of four or more cards gets two columns from 992px.
- GSAP: press pass on scroll (the drip runs out elastically), a two-sheet parallax on hover, the drip stretches and the
  spoon scoops; the claims icons pop in. Nothing moves under reduced motion.
A product missing from `R` keeps its old look; add new products to `R` (recipe) and `H` (specimen).
