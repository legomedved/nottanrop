# Produktuniverset: the live product template, mapped onto the spine

Plan Task 7, step 1. Read 3 Dec 2026. The template itself is unchanged; only CMS copy changed (Lego's decisions, see `docs/produktunivers/mandelykke-tekst.md`). Lego sees this before step 2.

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

## Fields to add to the Produkter collection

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
