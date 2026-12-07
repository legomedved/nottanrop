# Nøttekjøkkenet: bringing the page up to the rest of the site

Started 3 Dec 2026. Page: `/nottekjokkenet` on nottanrop-staging.webflow.io (`page_wrapper verden-kjokken`).
Direction: **upscaled ink + 1960s riso poster.** Every illustration gets the Magnific creative upscale that the
home hero got, then our own print stack (`art/nottekjokkenet/trykk.py`). Typography and furniture around the art
borrow from a press sheet: slug line, registration marks, colour control strip, rubber stamp.

## Why it fell behind (evaluation, 3 Dec)

| | Home / Forhandlere / Nøtteverden | Nøttekjøkkenet before |
|---|---|---|
| Art resolution | Magnific creative 2× (11 008 px), crisp ink | Never upscaled. The 5504 px "4K" master is itself soft: smeared lines, mushy halftone |
| Print stack | Grain, plate offset, halftone | Clean AI comic: no plate offset, uniform vector-like line |
| Product truth | Real jars, real labels | Three blank jars: the products weren't on their own kitchen counter |
| Type | Kicker + claim + lead + way in | One word with a digital glow shadow (three stacked text-shadows) |
| Layout | Printed objects with hard shadows | A soft rounded photo card; the sticky nav overlapped the art by 24 px (light band across the top) |
| Phones | Planned crop | A centre crop that lost the kitchen |

## 1. Hero — «Plakat fra kjøkkenet» (on staging 7 Dec)

- **Art:** redrawn in Magnific from the old hero (same composition) with the real jars (orange Mandelykke,
  red Sunntella, aqua Cashewdrøm bands, no AI lettering) and a dusk window-light falling across the counter.
  Then creative 2× upscale (ArtAndIllustration, creativity 2, resemblance 4). Magnific project "& nan - Nøttanrop":
  redraw *rgI1hN1xtc*, upscale *ksoKmH716B*. Variant with a ferry mid-fjord (*tCGIYrQmZJ*) rejected: the ferry
  only sails Nesoddtangen–Oslo.
- **Print stack** (`trykk.py`): Lanczos down to 2400 / 1600 / 1080 phone crop (4:5), pure black and white snapped to
  key ink and paper, colour plate printed +2/+1 px (at 1080) under the ink. Grain is a 192 px tile in CSS, not baked.
  Weights: 380 KB (2400), 204 KB (1600), 137 KB (phone), 20 KB grain.
- **Sheet:** cream paper, key-ink trim, hard offset shadow (sibling of the Forhandlere postcards); slug line
  "Nøttekjøkkenet · Plakat nr. 1 · Trykket på Vinterbro · Vinter 2026" between registration marks; a red
  rubber stamp "Prøvekjøkkenet · Vinterbro — Vi tester" (honest: the recipes are still being tested); the original
  `<h1>` moved onto the counter with the orange plate off-register instead of glow; the lead on the paper, not on
  the art (codex §4); a colour control strip with only the inks on this plate; "Se oppskriftene ↓".
  The plates slide into register once on load (off under reduced motion).
- **Files:** `src/kj-hero.js`, `src/kj-hero.css` → `dist/kjokken.min.js` (`npm run build:kjokken`), art in
  `assets/kjokken/`. Test: `node tools/kj-hero-test.js <out-dir>` (staging page + local build, 4 widths).
- **To ship:** load the script on the Nøttekjøkkenet page (registered hosted script or page footer), pinned to a
  commit, then publish to the webflow.io subdomain. Without the script the old hero stays.
- **Copy marked proposed:** kicker "Oppskrifter fra et norsk kjøkken", lead "Vafler, grøt og riskrem slik de alltid
  har vært laget. Bare med en skje nøttesmør i." All text sits in `TEKST` at the top of `kj-hero.js`.

## Deploy (7 Dec 2026)

- Registered hosted script **`nankjokken` 1.0.0** on the site, pinned to commit `946e442`
  (`cdn.jsdelivr.net/gh/legomedved/nottanrop@946e442…/dist/kjokken.min.js`, SRI sha384), applied to the
  Nøttekjøkkenet page footer next to `nanutforsk` and `nansmafiks` (untouched). Published to the webflow.io
  subdomain only; nottanrop.no not published.
- **To update:** rebuild, commit, push, then `update_registered_script` with the new commit URL, new SRI hash and a
  new version (1.0.1 …), re-apply that version on the page, publish to the subdomain.
- **To roll back:** `remove_page_script` `nankjokken` on the page; the old Webflow hero comes back by itself.

## 2. Intro block (next)

- "Kommer 1. desember · Vi tester fortsatt" is stale (today is past 1 Dec). Needs a decision: are the recipes
  live, or still in test? The stamp in the hero says "Vi tester" and should change with it.
- Turn the intro into the index of the poster: filter chips by jar (in that product's accent) and by meal
  (Frokost, Bakverk, Dessert…), styled as press tags.

## 3. Recipe cards (biggest gap after the hero)

The nine card illustrations are a different style: soft, painterly, storybook light, no ink contour, no halftone.
They clash with the stamp cards in "Utforsk mer" just below.
- Redraw each in style A with the old image as the composition reference (as done for the hero), real jars with
  bands, then creative upscale and `trykk.py`. One batch, same seed family, same light (upper left).
- Card as a recipe card from granny's tin: ruled index card, a tab in the product's accent, the meta line typed in
  mono. The product accent appears only on that product's card.

## 4. Recipe template (CMS)

Not yet looked at. Same language: ingredients as a typed card, steps with riso-numbered circles, print button
that actually prints a clean card.

## 5. Byttebordet — «Omregningstabell nr. 1» (on staging 7 Dec)

The first piece of Nøttelaben (`docs/nottelaben.md`), placed between the recipe cards and «Utforsk mer» (`#byttebordet`).
- A 1965 conversion chart on almond paper (sibling of the hero sheet): slug line, a red «Utkast · ikke testet ennå»
  stamp, a **regnestav** (slide rule: 25–500 g, a glass cursor with a red hairline, the inked part in orange halftone)
  that sets how much the recipe asks for, **index-card tabs** per jar, and a table: *Oppskriften sier → Bruk → Juster*,
  with «Prøv i» chips naming the draft recipes. Below: «Seks regler ved benken» in riso-numbered circles, sources line
  and the allergen link.
- Nine swaps: two kinds of peanut butter, ground almonds, tahini → Mandelykke; chocolate-hazelnut spread → Sunntella;
  pistachio cream → Pistasjel; vanilla in whipped cream → Cashewdrøm (fixed 2–3 tbsp per 3 dl); butter in cinnamon
  filling → ⅔ Mandelykke + ⅓ margarine; peanut-butter cookies flagged «Ikke et rent bytte».
- **Data:** `src/kjokken.json` (`krukker`, `bytter`, `regler`, `oppskrifter`), all `status: utkast`. No claim about
  Cashewdrøm's sweetness: the product table on main lists no sugar for it.
- **Files:** `src/kj-bytte.js`, `src/kj-bytte.css`; the page entry is now `src/kjokken.js` (hero + Byttebordet →
  `dist/kjokken.min.js`, 37.6 KB). Test: `node tools/kj-bytte-test.js <out-dir>`.

## 6. Bottom of the page

"Utforsk mer" (stamp cards) is already at standard. Check that the footer drip uses the same world colour as the
top of the page (decided rule).
