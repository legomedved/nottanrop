# Nøtteverden: the nut globe and its carousel

One source of truth, two outputs:

```
src/notter.json  ──►  dist/nottekart.min.js   (the globe on the Webflow Nøtteverden page)
                 └──►  carousel/out/*.png      (Instagram carousel, 1080 × 1440)
```

Fix a fact once in `notter.json`, rebuild, and it's fixed on the site and on Insta.

## Art direction

A 1965 school atlas, printed (see the `nottanrop-art-direction` skill). The globe is built as a print stack:
cream paper → grainy light on the water only → flat olive land plate (offset 2 px, misregistered) → brown-black key ink →
45° halftone on the shadow side → risograph grain. Light comes from the upper left, like the rest of the illustration set.

- **Utrykning (call-out):** pick something that's in our jars, and Helt nøtta flies the parcel along a dashed route to Nesodden. The siren on Nesodden blinks when he lands.
- **Bare avstand (distance only):** nuts we don't use get a thin dotted line and no hero. The flight means *this comes to us*, so we don't fake it.
- **Atlas furniture:** a title cartouche (top left) and an Oslofjord inset (real coastline from Natural Earth 1:10m, built by `node tools/inset.js` into `src/oslofjord.json`) with the siren on Vinterbro.
- **Dusk:** a grainy glow on the sunlit edge only (upper left). **The print registers itself:** on each pick, the colour plates slide from ~10 px off into register.
- **The stamp:** every entry gets a botanical verdict: *Ekte nøtt* (true nut), *Ikke nøtt* (not a nut, in red, alarm), *Omstridt* (disputed) or *Ingrediens* (ingredient).

## Files

| File | What it is | Who edits it |
|---|---|---|
| `src/notter.json` | **All content**: 20 nuts, seeds and impostors; history, jokes, stamps, our suppliers | You and Barbora |
| `src/nottekart.js` / `.css` | The globe | Claude / developer |
| `assets/` | Art the globe loads (Helt nøtta, 27 KB) | — |
| `dist/nottekart.min.js` | The finished file Webflow loads. **Generated, so don't edit it** | — |
| `carousel/render.js` | Carousel part 1, "Nøtt eller bedrager?" (`npm run carousel`) | Claude |
| `carousel/del2.js` | Carousel part 2, "Alt som er i glassene": all 12 ingredients of the 6 jars (`npm run carousel:del2`). Reads `ingredienser` in `src/notter.json`: confirmed `vaare` → globe route, otherwise "Venter på datablad" | Claude |
| `carousel/lib.js` | Shared carousel parts: fonts, paper grain, globe snapshots, PNG export | Claude |
| `carousel/art/` | Illustrations from Magnific (project "& nan - Nøttanrop") | — |
| `carousel/out/` | The finished PNGs. **Not in git** (jsDelivr serves at most 50 MB per version); regenerate with the npm scripts | — |
| `demo/index.html` | Local test page that imitates the Webflow page | — |

## Fact-check (25 Nov 2026)

Every entry was researched, then verified line by line against pages that were actually opened and read
(Wikipedia with its cited references, Store norske leksikon). Claims that couldn't be confirmed were removed.
Each card shows the sources under **Faktasjekket**. To add a fact: add a source to `kilder` too.

## Our own ingredients

From the nutrition declarations: **Eldorado** (hazelnuts, cashews, coconut); almonds now come from a new supplier, origin California, Central Valley (confirmed 2 Dec 2026; supplier names are never shown on the site), **Freia** (cocoa powder),
**Dansukker** (cane sugar). Growing countries confirmed so far: matcha (Japan), strawberries (grown in Slovakia,
packed in Czech Republic), cocoa (Brazil). The rest: read the country of origin off the Eldorado bags and add it to `vaare`.

## Honesty rules (built in)

- Every entry has `verifisert: false` until a source is added in `kilder`. The site shows "Utkast · fakta ikke verifisert" (draft, facts not verified). Every carousel slide carries a red **"Utkast · ikke publiser"** (draft, don't publish) pill until the facts are verified.
- `vaare` (where OUR ingredients come from) stays `null` until the supplier is confirmed. Matcha (Japan) and strawberries (Czech Republic) are the only ones filled in, from the brand guide.

## Put it in Webflow

1. Nøtteverden page → **Embed** element:
   ```html
   <div data-nottekart data-nk-start="mandel"></div>
   ```
Already done on the Nøtteverden page: in the Designer, the "Kartet" section holds a div named
**"Nøttekart (globus)"** with the attributes below; the old dotted map next to it is hidden ("Gammelt prikkekart (skjult)").
The page's custom code (footer) loads the script, pinned to an exact commit. To update: change the commit hash there and publish.
Each card links to its entry in the Nøtteverden CMS (`side` in `src/notter.json`). For other pages:

2. Page settings → *Before </body> tag*:
   ```html
   <script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@main/dist/nottekart.min.js" defer></script>
   ```
   The script finds its art in `assets/` next to itself. For launch, pin a version tag (`@v0.2.0`) instead of `@main` so the site never changes by surprise.
3. Optional: `data-nk-scroll` to turn the globe while scrolling (GSAP + ScrollTrigger on in Webflow).
4. From a GSAP timeline: `Nottekart.instances[0].goTo("cashew")`. Listen for `nottekart:select`.

Weight: script about 43 KB compressed (map included), plus 27 KB for Helt nøtta.

## Rebuild (developer)

```
npm install
npm run build       # the globe
npm run carousel    # the Insta slides (put Recoleta-Bold.woff2/.otf in fonts-local/ – never committed, it's licensed)
```

## Nye glass (Nov 2026): Kastanjetta and Hjernetrim, product hero, missing art

- `art/nye-glass/etiketter.js`: the labels in HTML → PNG (`node art/nye-glass/etiketter.js`): 230 g, 85 g and the round lid for **Kastanjetta** (sweet chestnut, accent `#9a4a2c`, proposed) and **Hjernetrim** (walnut, working name, night blue `#2f4b6e`, proposed). Scenes in `art/nye-glass/src/` are from Magnific (project «& nan - Nøttanrop»). Recipes and nutrition are **drafts**: every label says «Utkast · oppskrift ikke endelig».
- `art/nye-glass/klistremerke.py`: the drip sticker for product cards from a jar cut-out.
- `art/nye-glass/mockup/`, `art/nye-glass/video/`: table mockups and 12 s ping-pong loops (Seedance). Label lettering in these is redrawn by the AI (weights drift); composite the real label before print use.
- `webflow/produkt-hero/produkt-hero.js`: what's on the label is thrown across the room and lands around the jar (GSAP MotionPath, ink speed lines, colour plate that snaps into register; still under reduced motion). Config per product in `PRODUCTS`. Test page: `prototype/produkt-hero.html?p=kastanjetta`. Loaded on the Webflow *Produkter Template* (page footer), pinned to a commit.
- `webflow/heroes-nv/embed-nv-art.html`: the Nøtteverden hero routes, now 7: + kakao · Brasil, matcha · Japan, jordbær · Slovakia.
- `art/notteverden/`: 43 new illustrations (900 px) for the Nøtteverden CMS, plus 512/160 px in the usual places for the globe. `manifest.json` lists the Magnific ids and four flagged ones (barunott, bunya-nott, karuka, marcona-mandel).
- Globe: new group «Snart i et glass» (`kommer` in `notter.json`) for kastanje, valnøtt, mango, ananas, solbær, açaí, vanilje. The new fruit entries are `verifisert: false` until someone fact-checks them.

## Spleis-speilet (Dec 2026): the campaign mirrored on the site

Campaign: [spleis.no/project/513075](https://www.spleis.no/project/513075) «Nødanrop for Nøttanrop».

```
spleis.no (public JSON) ──► GitHub Action every ~10 min ──► data/spleis.json ──► raw.githubusercontent ──► the site
```

- `webflow/spleis/spleis.js`: two embeds reading the same data. `<div data-nan-spleis></div>` is the full section: a jar that fills with one layer per anrop (oldest at the bottom, the newest in orange; it counts company, not money), the total and a bar toward the goal, days left, the thank-you note and *Anropsloggen* (every gift is an "anrop", newest first). `<div data-nan-spleis="band"></div>` is a slim band for the whole site (sum, bar, link; `data-nan-spleis-lenke="#spleis"` points it at the section). `data-nan-spleis-vis="12"` sets how many show before "Vis alle". Test page: `prototype/spleis.html`.
- `tools/spleis-hent.js`: reads Spleis's public JSON (the endpoints spleis.no's own pages use, verified 1 Dec 2026; not a documented API, so it can change) and writes `data/spleis.json`. It writes only when something changed.
- `.github/workflows/spleis.yml`: runs the script every ~10 min and commits. **Scheduled runs only start once this is on `main`.** It can also be started by hand under Actions → Spleis-speilet.
- `data/spleis.json`: `takk` is our own thank-you note. Edit it by hand; the script never overwrites it. Everything else is overwritten.
- `skjul` in `data/spleis.json`: Spleis gift ids that should not show on the site (spam, abuse, or the giver asked). Ours, never overwritten. The daily agent (a scheduled Claude task, every morning) may add to it and always says so in its report.
- Spleis doesn't publish what each person gave, only the total. Givers who chose anonymity on Spleis show as "Anonym helt"; hidden comments are left out.
- Webflow: add the embed div where the section should be, and in the site footer
  `<script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/webflow/spleis/spleis.js" defer></script>`
  (pin the commit, as with the globe; the data itself is read live from `main`).

## Film (Dec 2026): the Nøtteverden preloader

An 11-second printed-comic film that plays once per visit before the Nøtteverden hero: bee → bread → the Mandelykke
kitchen → Helt Nøtta over the orchard → the hero itself. Spec `docs/superpowers/specs/2026-12-02-notteverden-film-design.md`,
plan `docs/superpowers/plans/2026-12-02-notteverden-film.md`. Live since 3 Dec 2026; Webflow wiring, switch-off and
rollback in `webflow/notteverden-film/README.md`.

**Files**

| File | Role |
|---|---|
| `src/notteverdenfilm.js` | entry: guard, overlay, skip button, hand-off |
| `src/film/skudd.js` | the shot list: the film is whatever this list says |
| `src/film/motor.js` | the shot engine: cuts (form, trekk, vindu, sky), pushes, two-shot lookahead, late-shot hand-off |
| `src/film/vakt.js`, `overlevering.js`, `heltnotta.js` | when it plays; landing on the hero; Helt Nøtta living in the hero afterwards |
| `src/plate.js` | layered art on a plate (shared with the product pages); `<picture>` with AVIF + WebP |
| `webflow/notteverden-film/head.html` | the page-head guard (decides before first paint) |
| `assets/notteverden-film/` | the finals, AVIF + WebP, each ≤200 KB |
| `tools/film-finale.py`, `tools/film-kjokken.js` | export the finals from the Magnific masters (`art/notteverden-film/manifest.json`) |
| `tools/film-test.js` | 47 checks; `--url <page>` runs them on staging or live |
| `tools/film-opptak.js` | records the film to mp4 for review |

**Retime a shot:** change its `varighet` in `src/film/skudd.js`. The cues and the total (`LENGDE`) follow. Then
`npm run build:film`, `node tools/film-test.js <out-dir>` (the cue check holds every shot to its start ±0.4 s), and
record it with `tools/film-opptak.js` to judge the pace.

**Add a shot:** export its stills (AVIF + WebP, ≤200 KB, desktop 16:9 and mobile 9:16) into `assets/notteverden-film/`,
add an entry to `SKUDD` with `inn` (how it arrives), `punkt` (the point the cut flies into) and `lag`, and keep the
last entry the hero (`hero: true`). The coverage check fails if any frame shows paper or a box edge.

## Samarbeid hero (Jan 2027): the pier

The hero on `/samarbeid`: two boats at a pier at dusk. Three buttons (*I hylla*, *På stand*, *I gaveesken*) change what the
aqua boat carries, and the link under them goes to the matching section. Spec `docs/superpowers/specs/2027-01-01-samarbeid-brygge-design.md`,
plan `docs/superpowers/plans/2027-01-01-samarbeid-brygge.md`.

| File | Role |
|---|---|
| `art/samarbeid-brygge/` | sources (`kilde/`), the builder `bygg.py`, and `maal.json`: the measurements art and page share |
| `assets/samarbeid/` | the finished pictures, AVIF + WebP. **Generated, so don't edit them** |
| `webflow/samarbeid/hero.html` | the source for what is in Webflow |
| `webflow/samarbeid/hero.css`, `hero.js` | all styling, and the three choices. Loaded on this page only |
| `webflow/samarbeid/hero-for.html` | the old hero with its Webflow ids, kept as the way back |
| `tools/samarbeid-bilder-test.py`, `tools/samarbeid-test.js` | checks for the pictures and for the page |

**In Webflow** (page Samarbeid): `section.nh-hero.nh-sa` holds one embed (`nh-sa__scene`, the pictures) and `nh-sa__inn`, where the
words are ordinary elements you can edit in the Designer. The link under the buttons takes its words from the section's own heading.
Keep `data-last` on the three links and the id `nh-sa-sporsmaal` on the question; the script needs them. The classes have no styles in Webflow.

**Change a word:** the Designer is not enough. `webflow/samarbeid/hero.html` and the constants in `tools/samarbeid-test.js` must follow.
The picture descriptions live in `hero.js` (`ALT`) and in the embed.

**Change a cargo:** the renders in `art/samarbeid-brygge/kilde/` come from the 3D engine on the branch `ramen-and-pho/magical-bardeen-1caxgy`
(`src/glass3d.js`, `src/eske3d.js`). `PLASS` in `bygg.py` places them, and the build needs numpy and Pillow 13.

**Update it:** push, then put the new commit hash in three places: the embed, the page's head code (`hero.css`) and its footer code
(`hero.js`). A changed `hero.js` also needs a new `integrity`, or the browser refuses it:
`openssl dgst -sha384 -binary webflow/samarbeid/hero.js | base64 -w0`.

**Rebuild the art** (about 92 s), then check it:

```
python3 -I art/samarbeid-brygge/bygg.py
python3 -I tools/samarbeid-bilder-test.py
```

**Test the page** (about 2 min, needs Playwright):

```
node tools/samarbeid-test.js             # this repo's hero on the staging page, before anything is published
node tools/samarbeid-test.js --staging   # what staging really serves
```

`--before` also compares everything below the hero, and the neighbour pages, with photographs from before. They are not in git, and
they are out of date on purpose (the contact card further down changes next), so without the flag those comparisons are skipped.
Don't run it with `--for`: that replaces the photographs.

**Go back to the old hero:** rebuild what is inside the section from `webflow/samarbeid/hero-for.html` (tags, classes, texts, links and
image assets are all there), remove the embed and `nh-sa__inn`, empty the page's head and footer code, and publish. The section itself stays,
and the old styles are still loaded by the embed above it (`heroes.css`).

## The nut pages (/notteverden/…) and the contact card on /samarbeid

`webflow/notteverden-oppslag/oppslag.css` styles the 43 nut pages: open running text in a 36rem column, a numbered line over each chapter,
product cards with the real jars, and the nøtteskrike card at the end. It is linked first in the head code of the CMS template
(`webflow/notteverden-oppslag/head.html` is a copy of that head code). The two pictures lie next to it, and the file finds them by itself.

`webflow/samarbeid/kontakt.css` is the warm paper card «Fortell oss hva du tenker på.». It is linked in the page head of /samarbeid only.
Never load it on the whole site: /presse and /investor-b2b carry the same class.

**Update them:** push, then put the new commit hash in the link, in the template's head code or the page's head code.

**Test:** run the three parts side by side, about a minute each. Without `--staging` they try this repo's files on the staging pages.

```
node tools/papirkort-test.js --staging --nott=1/2
node tools/papirkort-test.js --staging --nott=2/2
node tools/papirkort-test.js --staging --kort
```
