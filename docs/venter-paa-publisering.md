# Waiting for the next full site publish

Staged in Webflow, not yet on www.nottanrop.no. Whoever does the next site publish (custom domains): these go live with it.
Don't revert them. Remove a line once it's live.

## Origins (Lego, 4 Dec 2026: cashew from Vietnam, pistachio from Iran)
CMS items are already published live. Static parts are staged:
1. `/notteverden` intro paragraph (static `nv_lead`): "cashew fra Vietnam".
2. `/faq` page JSON-LD: the same answers as the FAQ CMS items (live still has one "fra India" in it).
3. Nøtteverden page footer: the globe is pinned to commit `1dc1c46eadec260101fdad3ec85f976f2ffd6b65` (it was `2294d00`). This
   commit is built on top of main's "Reisen til kjøkkenet" journeys. Keep this pin or build on top of it.
4. Old ecommerce `/product/cashewdrom`: India → Vietnam (ecommerce items can't be published one by one).

## Produktunivers (staging by design)
The product template's footer loads `dist/produktunivers.min.js`, gated to `*.webflow.io`. A site publish is safe: on the live
domains it does nothing and the new sections stay hidden. Going live is Lego's call (`webflow/produktunivers/README.md`, part 4).
