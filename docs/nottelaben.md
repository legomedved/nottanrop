# Nøttelaben: a food system, not a recipe list

Drafted 7 Dec 2026 from Lego's brief: recipes that bring the jars into many directions (peanut-butter swaps,
dips, sauces, dressings, desserts, pistachio), plus the knowledge around them: history, process, food ideology,
the vegan way and other diets, allergens, taste, a century of change, the state of the commodities, and the honest
case for plant-based. "Like a nut lab, with a very artsy approach: the 60s and modernity."

Status labels: **[proposed]** = Claude's proposal, not yet decided.

## 1. The risk to avoid first

The site already has three knowledge places: **Nøtteverden** (the globe and the lexicon: one entry per nut, with
botany, origin, history and sources), **Fjordnotater** (essays), and **Allergeninformasjon** / **FAQ**.
A new "lab" that repeats them would split the knowledge and double the upkeep. So the lab is the
**connective tissue**: it owns what's practical (how to use the jars, how to swap, how it tastes, how it's made)
and links to the lexicon and the essays for the rest. [proposed]

| Question a visitor has | Where it lives |
|---|---|
| What can I make with this jar? | **Nøttekjøkkenet**: recipes |
| I have a peanut-butter recipe. Can I use Mandelykke? | **Nøttekjøkkenet → Byttebordet** (the swap table) |
| How does it taste, what goes with it? | **Nøttekjøkkenet → Smaksspekteret** |
| How does a nut become a spread? | **Nøttekjøkkenet → Fra nøtt til glass** (process, the melanger) |
| Where does the cashew come from, is it a nut? | **Nøtteverden** (already built) |
| A century on the bread slice; the state of cocoa; why plant-based | **Fjordnotater**: long-form essays with sources |
| Can my child with a nut allergy eat this? | **Allergeninformasjon** (exists; gets a clearer table) |

## 2. One source of truth, many outputs (like `src/notter.json`)

`src/kjokken.json` [proposed] holds:
- `oppskrifter[]`: id, title, jars[], category, tradition (one sentence plus source), what the jar does
  (fat · emulsifier · thickener · flavour), ingredients, steps, swap notes, allergens (EU 14), diet tags, time,
  difficulty, `status` (`utkast` → `testet` (Barbora has cooked it) → `publisert`), photo/illustration id.
- `bytter[]`: the swap rules (peanut butter → Mandelykke, tahini → Mandelykke, Nutella → Sunntella, pistachio
  paste → Pistasjel…), each with ratio, what changes (sweetness, salt, oil), and a source.
- `smak[]`: the taste profile per jar for the spectrum chart.

Outputs from that one file:
1. Webflow CMS **Oppskrifter** with real recipe pages (today the 9 recipes are cards with no page behind them).
2. The **product pages' `oppskrift` slot** (already in the Produktunivers spec on `main`): picks the jar's best recipe automatically.
3. **Instagram carousels** (same pipeline as the Nøtteverden carousels).
4. A **printable recipe card** (A6, riso look) per recipe: the "oppskriftskartotek" in the visitor's own kitchen.
5. Nøttpost (newsletter): a "card of the month".

Honesty rule carried over from the globe: a recipe shows **"Utkast · ikke testet"** until Barbora has cooked it,
and every tradition or fact has an opened source.

## 3. The look: a 1965 recipe tin, set in today's type [proposed]

- **Oppskriftskartoteket:** each recipe is an index card (ruled lines, a tab in the jar's accent, the meta line typed
  in mono, a hole for the ring). The list page is the tin: tabs by jar and by meal.
- **Byttebordet** as a mid-century **conversion chart / slide rule** ("omregningstabell"): peanut butter on the
  left, our jar on the right, the ratio and what to adjust in the middle.
- **Smaksspekteret** as a printed **colour wheel / spectrum strip**: roast level from light to dark, sweet to
  savoury, with the four jars placed on it.
- **Fra nøtt til glass** as a riso **process diagram**: roasting → cracking → stone mill → jar, with the real
  melanger drawing already made for the globe.
- Illustrations: style A from the codex (ink, halftone, riso grain, plate offset), made with the hero's pipeline
  (redraw → creative upscale → `art/nottekjokkenet/trykk.py`).

## 4. Where to start [proposed]

1. **Byttebordet + the first 12 recipes** (researched, drafted, sourced; Barbora tests). Most useful to visitors,
   answers the brief directly, feeds the product pages.
2. **Recipe pages in the CMS** with the recipe-card design, and the existing 9 cards redrawn in style A.
3. **Smaksspekteret** and **Fra nøtt til glass**.
4. **Fjordnotater essays:** "Hundre år på brødskiva" (the century), then "Råvarene våre" (the commodities, each with its
   problems and what we do), then "Hvorfor plantebasert" (the honest numbers).

Research files for all of this: `docs/nottelaben/` (recipes, history and process, commodities and diets).
