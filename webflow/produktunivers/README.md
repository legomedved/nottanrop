# Produktuniverset: how to give a jar its world

Mandelykke is the pilot. This is the checklist for the next jar. The architecture is in `mal-kart.md` ("As built");
the copy rules and the Mandelykke copy with its sources are in `docs/produktunivers/mandelykke-tekst.md`.

The rules that bind every line: no fact without a source you have read; nothing beyond the label (no health or
nutrition claims, no "kilde til protein"); no "økologisk", "øko" or "bio" until Debio certifies; never name a
competitor; suppliers by origin only, never by name. Helt Nøtta may appear on product pages, sparingly, as a cameo,
never the subject (Lego, spec section 2; this overrides the codex's older proposal).

## 1. The copy (Webflow CMS)

1. Write every line in a `docs/produktunivers/<slug>-tekst.md` first, like the Mandelykke file: slot, text, source.
   Lego approves it before it goes in.
2. In the **Produktunivers** collection, add an item whose **slug is exactly the jar's Produkter slug** (`/produkt/<slug>`).
   Fill the fields for the slots the jar will show.
3. A sourced slot (`felt`, `skapning`, `skygge`) shows only when its `*-kilde` link is filled. Leave it empty and the
   section hides itself; that is the gate, not a bug.
4. Publish the item. Nothing shows on the live site: the list is hidden and the script only acts on staging.

## 2. The world (this repo)

1. `src/produkter.js`: add the jar. `slots` lists the sections in page order (`hero` first; `ingredienser` is the
   template's glass cards; leave `historie` out to hide the old story). Set `time` (one of the six hours in
   `src/timer.js`), `lys`, `aksent`, the opening, and the hero's `format`, `fokus` and layers per crop.
2. Hero art: `assets/produktunivers/<slug>/nan-hero-<slug>-<layer>-<crop>.webp`, drawn to the art direction
   (printed comic, about 1965, brand inks, light from the upper left). Keep the text's sky clear. Mobile layers
   under about 350 KB in all. On desktop the art is cover-fitted into a stage about 1.4:1 on a laptop (the hero is as
   tall as its text column), and the text column takes the left third down to the links: draw the scene into the right
   ~55 % with bare wall on the left, anchor it with `fokus` x 100, and check 1280, 1440 and 1920 on staging, not only the
   prototype (its hero is shorter). `himmel` sets the hero's background colour behind the art.
3. The world band (`prosess`) takes the jar's world colour (`--w-mid`). The ink turns cream on its own for a dark
   world; nothing to list.
4. `npm run build:produkt`, then `node tools/produkt-test.js <out-dir>` against the prototype
   (`prototype/produktunivers.html?p=<slug>`). Look at the screenshots, not only the checks.
5. Commit and push to the working branch.

## 3. Staging

1. Check the jsDelivr copy: `curl` `https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/dist/produktunivers.min.js`
   and `cmp` it with `dist/produktunivers.min.js`.
2. Integrity: `openssl dgst -sha384 -binary dist/produktunivers.min.js | openssl base64 -A`, prefixed `sha384-`.
3. In the product template's footer code, change the commit hash and the `integrity` of the `produktunivers.min.js`
   line. Keep the order: colour worlds, then produktunivers (not deferred), then produkt-hero (deferred).
4. Publish to the **webflow.io subdomain only** (no custom domains).
5. `node tools/produkt-test.js <out-dir> --url https://nottanrop-staging.webflow.io/produkt/<slug> --slug <slug>`, and
   check another jar's page is unchanged. Until the jar's Produktunivers item is published, the page keeps the
   template's own sections (`UTEN_UNIVERS`: hero, ingredienser, historie) and the test checks that fallback instead of
   the spine.

## 4. Live (only on Lego's yes)

Going live is a decision, not a step. When Lego says yes: change `aktiv()` in `src/produktunivers.js` to let the jar
run on the live domains (or set `window.NAN_PU_PAA = true` before the script in the footer), repin, and publish with
the custom domains. Agree with whoever owns the next site publish first; a site publish ships every pending change.
