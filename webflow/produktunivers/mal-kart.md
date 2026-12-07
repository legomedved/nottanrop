# Produktuniverset: the live product template, mapped onto the spine

Plan Task 7. Step 1 (the map below) was read on 3 Dec 2026, before anything changed. **Step 2 is built, on staging only,
and differs from the map in one big way: the new copy lives in its own CMS collection.** Read "As built" first; the
sections after it are the step-1 map, kept for the record.

## As built (step 2, 3 Dec 2026, staging only)

**Why a second collection.** Produkter hit Webflow's limit of 60 fields per collection, so the spine's copy lives in a
new collection, **Produktunivers** (`6b10e4ad5023bf3da0edd03a`), one item per jar, slug = the jar's Produkter slug.
Fields: `time-tekst`; `felt-tittel/-tekst/-kilde`; `skapning-tittel/-tekst/-kilde`; `prosess-tittel/-tekst`;
`skygge-tittel/-tekst/-kilde`; `oppskrift-tittel/-tekst`; `gave-tittel/-tekst` (`*-tekst` of skapning, prosess and skygge
are rich text; `*-kilde` are links). Its own template page (`/produktunivers/<slug>`) can't be drafted, so its head has
`noindex, nofollow` and a redirect to `/produkt/<slug>`.

**On the product template** (`6afa8f2411b585310e04fef9`), inside `.page_wrapper`:

1. The hero section has `data-nan-slot="hero"`; its text column has `section-produkt-hero_text`.
2. A collection list of Produktunivers with class **`nan-pu-ny`** (Webflow: `display: none`), so nothing shows anywhere
   until the script runs. Each item holds a DOM `div[data-nan-univers]` bound to the item's slug, and in it seven sections,
   class `nan-pu-seksjon`, each with `data-nan-slot` (`time`, `felt`, `skapning`, `prosess`, `skygge`, `oppskrift`, `gave`),
   a static label and the template's own type classes (`section-produkt_container`, `_label`, `_heading`, `_big-text`).
   `felt`, `skapning` and `skygge` are DOM sections so they can carry `data-nan-kilde` bound to their `*-kilde` field.
   `time` holds an empty `div[data-nan-timer]` (the day strip).
3. The old `section-produkt-glass` carries `data-nan-slot="ingredienser"`, the old story `data-nan-slot="historie"`
   (not in Mandelykke's list, so hidden). Kort sagt and the label facts have no slot and stay below the spine.

**The script** (`src/produktunivers.js`, built to `dist/produktunivers.min.js`) on a jar with a config in `src/produkter.js`:
keeps this jar's CMS item and removes the others (`velgUnivers`), shows the slots in the jar's list and hides the rest,
including a sourced slot whose source is empty (`applySlots`), moves them right after the hero in list order (`ordne`),
adds the "Kilde:" link (`kildeLenker`), picks the ink for the world band (`blekk`), draws the day strip and mounts the hero.
A jar without a config is left exactly as it was.

**The gate.** `aktiv()` is true only on `*.webflow.io`, localhost and `file:`, or when `window.NAN_PU_PAA === true`.
On www.nottanrop.no the script does nothing and the list stays hidden, so a site publish by anyone is safe.

**Footer code of the template**, in this order (order matters):
1. the colour-worlds inline script;
2. `produktunivers.min.js` from jsDelivr at a pinned commit, with SRI, **not deferred** (it must set `NAN_PH_ONLY`
   before produkt-hero runs, so produkt-hero steps aside for jars the universe owns);
3. `produkt-hero.js`, deferred.

To update: push, check the jsDelivr copy matches `dist/` (`cmp`), compute
`openssl dgst -sha384 -binary dist/produktunivers.min.js | openssl base64 -A`, change hash and integrity in the footer,
publish to the webflow.io subdomain only, run `node tools/produkt-test.js <out> --url https://nottanrop-staging.webflow.io/produkt/mandelykke`.

**The rhythm.** Each chapter is its own paper and the site's `drips.js` melts each colour into the next: time (body
cream), felt (almond), skapning (body cream), glass (painted body cream, so it can drip), prosess (the jar's world colour,
`--w-mid`), skygge (brown), oppskrift (almond, with a printed recipe card), gave (body cream). The tests check contrast on
every sheet, that no two neighbours nearly match, and on staging that every colour change drips.

---

# Step 1 map (3 Dec 2026, before the build)

- Template: `/produkt/<slug>`, CMS collection **Produkter** (`6afa8f2411b585310e04fe97`), template page `6afa8f2411b585310e04fef9`.
  All six jars and both gift packs live here. (`/product/<slug>` is the old ecommerce template with three jars; the
  site no longer links to it, but it still answers.)
- Scripts on the page now include `webflow/produkt-hero/produkt-hero.js` (pinned `add670c`), `webflow/butikk/produktside.js`,
  `handlekurv.js`, `lansering.js`, `foto.js`, `drips.js`, `nan-meny.js`.

## Sections today → slots

| Live section (top to bottom) | What it holds (CMS fields) | Becomes |
|---|---|---|
| `section-produkt-hero` | eyebrow, name, `kort-beskrivelse`, price `pris-fra`, buy block `.nan-kjop` (shown by `handlekurv.js`: "Velg størrelse", "Legg i kurven"), link "Finn en forhandler", sticker `hovedbilde` | **1 hero** (rebuilt, see below) |
| — (new) | — | **2 time**: heading + an empty `div[data-nan-timer]` |
| `section-produkt-historie` "Fra nøtt til glass", label **Opphavet** | `historie-opphav` | **3 felt** (Opphavet moves here, with the field plate) |
| — (new) | — | **4 skapning** |
| `section-produkt-glass` "Hva er inni glasset?" | `ingrediens-1..4-tittel/-tekst` (live since 3 Dec: Mandel, Havsalt, Søt ikke bitter, Ingenting annet) | **5 ingredienser**: two cards (Mandel, Havsalt) with the `nan-ill-*` drawings and the "why" line |
| `section-produkt-historie`, label **Kverna** + photo `livsstilsbilde` | `historie-kverna` | **6 prosess** |
| — (new) | — | **7 skygge** |
| — (new) | — | **8 oppskrift** |
| — (new) | — | **9 gave** (text only) |
| `section-produkt-smak` "Kort sagt" | `beskrivelse`, `smaksnotat`, `tre-oyeblikk` | **Not a slot. Stays for every jar** [Lego, 3 Dec]. Sits below the spine, no `data-nan-slot` |
| `section-produkt-fakta` "Det som står på etiketten" | label photo, nutrition table, `ingrediensliste`, `allergener`, panels `panel-1` (Ingredienser) and `panel-2` (Holdbarhet) | **Stays below the spine, unchanged**, except the duplicate "Ingredienser" panel (`panel-1`), which slot 5 replaces |

## Hero: what step 2 changes

- The text column is an unclassed `div`. It gets the class **`section-produkt-hero_text`** (the script's DOM contract).
- Add `data-nan-slot="hero"`. Keep the sticker image as the fallback (other jars and no-script).
- The shop is open [Lego, 3 Dec]. Keep the `.nan-kjop` block and its `handlekurv.js` wiring exactly as they are; the rebuild only moves it into the dusk sky.

## Fields to add to the Produkter collection (superseded: see "As built")

| Field | Type | For |
|---|---|---|
| `felt-tittel`, `felt-kilde` | Plain text, Link | slot 3 (`historie-opphav` stays the text) |
| `skapning-tittel`, `skapning-tekst`, `skapning-kilde` | Plain text, Plain text, Link | slot 4 |
| `ingrediens-1-hvorfor`, `ingrediens-2-hvorfor` | Plain text | slot 5 (or reuse `ingrediens-N-tekst`) |
| `skygge-tittel`, `skygge-tekst`, `skygge-kilde` | Plain text, Rich text, Link | slot 7 |
| `oppskrift-tittel`, `oppskrift-tekst` (or a reference to Nøttekjøkkenet) | Plain text / Reference | slot 8 |
| `gave-tekst` | Plain text | slot 9 |

`data-nan-kilde` is bound to the `*-kilde` Link field, so an empty field hides the slot. **To verify in step 2**
[assumption]: that Webflow lets a custom attribute be bound to a CMS field on this plan. If not, the fallback is a hidden
link in the section that the script reads.

## Other jars

They have no config in `src/produkter.js`, so the script leaves their pages alone, slots included. But the new
sections (2, 4, 7, 8, 9) are in the shared template. Each one therefore gets Webflow's conditional visibility ("show
when field is set"), so the other jars show nothing new until their turn. The Sunntella page on staging is the check
(plan step 4).

## Load order

The bundle is loaded on the template page, after GSAP, through jsDelivr at a pinned commit (`dist/produktunivers.min.js`,
`NAN_PU_BASE` pointing at the same commit). `produkt-hero.js` loses its `mandelykke` entry in the same change, so the two
never both build a hero.

## Needs from Lego before step 2

1. ~~"Kort sagt"~~: stays for all [Lego, 3 Dec].
2. ~~The hero button~~: the shop is open, keep `.nan-kjop` [Lego, 3 Dec].
3. The copy in `docs/produktunivers/mandelykke-tekst.md` (Task 6): still open are "11 hours" (stone or roast?) and the
   shadow side's "what we do".
4. A yes to start step 2 on staging.
