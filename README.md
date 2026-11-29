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
| `carousel/out/` | The finished PNGs | — |
| `demo/index.html` | Local test page that imitates the Webflow page | — |

## Fact-check (25 Nov 2026)

Every entry was researched, then verified line by line against pages that were actually opened and read
(Wikipedia with its cited references, Store norske leksikon). Claims that couldn't be confirmed were removed.
Each card shows the sources under **Faktasjekket**. To add a fact: add a source to `kilder` too.

## Our own ingredients

From the nutrition declarations: **Eldorado** (almonds, hazelnuts, cashews, coconut), **Freia** (cocoa powder),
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

## Market deck (`marked/`)

A tap-forward presentation for markets that runs **without internet**, on a laptop and on an iPad. 23 slides:

1. **Om oss** as one 24-hour batch in the melanger, Før start → 24:00 (the bottom bar is the "Maletid" clock)
2. **Glassene**: tap a jar for ingredients, taste, three moments, hours on stone, allergens, in the jar's own colour world
3. **Nøttekjøkkenet**: eight recipes, tap for the full recipe (the Pistasjel kringle is left out until Pistasjel is on sale)
4. **Nøtteverden**: the live globe, then all 12 ingredients with their confirmed countries (tap for a «visste du?»), then "nut or not?" stamps
5. Det vi ikke gjør · the people as a varedeklarasjon · nøtt-fakta
6. **Her finner du oss**: southern Norway with all 14 stockists (tap one for address and hours)
7. Ved nøtt-nød – ring oss, with a QR code to nottanrop.no

All texts are copied from the Webflow page/CMS and `src/notter.json`, so if a fact changes there, change it here too:
`marked/index.html` for the story, the data arrays at the top of `marked/deck.js` for jars, recipes, ingredients and stockists.
The stockist map is `marked/art/sor-norge.svg`, built from Natural Earth 1:10m by `node tools/sornorge.js`.

```
npm run marked        # → marked/ut/  (git-ignored: it contains the licensed Recoleta)
```

| Output | Use it for |
|---|---|
| `marked/ut/nottanrop-marked.html` | **Laptop.** One file, everything baked in. Double-click, press F for fullscreen. |
| `marked/ut/nottanrop-marked/` (+ `.zip`) | **iPad.** Host the folder once (e.g. GitHub Pages), open it in Safari while online, page through once, then Share → *Add to Home Screen*. From then on it opens fullscreen in flight mode. |
| `marked/ut/nottanrop-marked.pdf` | Backup that opens anywhere: every slide, plus a page for each jar, each recipe and the ingredient facts (38 pages). |

Controls: arrows/space/clicker or tap the screen edges · tap the clock (or M) for contents · ▶ (or A) for **exhibition mode**:
it pages itself, flies Helt Nøtta around the globe and stamps the nuts; when someone touches it, it waits 45 s before carrying on.
The screen is kept awake where the browser allows it.

`marked/sw.js` is generated by the build and lets `marked/` itself work offline when the repo is served (e.g. GitHub Pages at
`/nottanrop/marked/`); Recoleta then comes from the Webflow CDN, which allows cross-origin loading.
