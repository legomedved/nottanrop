# Menu links and product pages on phones (6 Dec 2026)

> **Published 6 Dec, 19:37** (all four domains + staging), checked live: menu → `/produkt/…`; `/produkt/…` indexable
> with Product JSON-LD and `produkt-hero.js@715b9f4`; `/product/…` noindex + code redirect (tested in a browser);
> `/produkter` ItemList on `/produkt/…`. **Not in it:** the seal fix (`responsiv.css` pin in the site head is still
> `@3451a0f`; swap to `@715b9f4` and publish) and the three 301s in Site settings.

Barbora and Lego noticed: the menu leads to the old product pages, and something looks wrong on the
product pages on phones. Checked on www.nottanrop.no (production, published 5 Dec) with a crawl of every
page in the sitemap and headless Chromium as iPhone 13, Pixel 5 and iPhone SE.

## 1. The menu went to the old shop. Fixed in the Designer, waiting for a publish

The `fullscreen_menu` component (on 23 pages, desktop and phone) linked Mandelykke, Cashewdrøm and
Sunntella to `/product/…`: the old Webflow Ecommerce template, with its own cart ("Add to Cart", in
English) and Webflow checkout. Since 1 Dec the real shop is `/produkt/…` with the Shopify cart
(`webflow/butikk/BUTIKK.md`). The footer and /produkter already pointed at `/produkt/…`.

Why: SEO.md §4 (26 Nov) chose `/product/…` as the main page and pointed the menu there; the move to
Shopify on 1 Dec didn't undo it.

**Done (6 Dec, in the Designer):** the three links now go to `/produkt/mandelykke`, `/produkt/cashewdrom`,
`/produkt/sunntella`. **Not live until the site is published.**

## 2. Search now points at the new product pages (approved 6 Dec, staged, waiting for a publish)

Lego said yes to moving search from `/product/…` (old Ecommerce cart) to `/produkt/…` (the Shopify shop).
This reverses SEO.md §4 option (a) from 26 Nov. Done through the MCP:

| Where | Change |
|---|---|
| Produkter Template, head code | `<meta name="robots" content="noindex, follow">` removed; comment updated. The rest is unchanged (label styling, Delekort `og:image`) |
| Produkter Template, Schema markup | New: `Product` (name, `seo-beskrivelse`, `hovedbilde`, `AggregateOffer` from `pris-fra` / `pris-til` in NOK) + `BreadcrumbList`, all on `/produkt/{slug}`. Same shape the old template had |
| Products Template (old), head code | `<meta name="robots" content="noindex, follow">` added at the top |
| /produkter, Schema markup | `ItemList` now lists the 8 published products on `/produkt/…` (was 3 on `/product/…`) |

**Left for a person: 301 redirects.** The API only manages redirects on Enterprise plans. In Site settings →
Publishing → 301 redirects, add:

| Old path | Redirect to |
|---|---|
| `/product/mandelykke` | `/produkt/mandelykke` |
| `/product/sunntella` | `/produkt/sunntella` |
| `/product/cashewdrom` | `/produkt/cashewdrom` |

Stand-in until then (done 6 Dec): the old Products template's head now redirects in code
(`location.replace`) from those three paths to `/produkt/…`, keeping `?query` and `#hash` (tested in a browser:
all three go, other paths are left alone). Visitors and old links land on the new page. Google follows a code
redirect less reliably than a 301, so the three 301s above are still worth the minute. Once they work, the
script never runs; remove it then.

Those are the only three items in the Ecommerce Products collection. Three exact rules rather than `/product/(.*)`, so
nothing else gets caught. *Not verified:* whether Webflow lets a redirect win over a live template page. After
publishing, `curl -sI https://www.nottanrop.no/product/mandelykke` should answer `301` with `location: /produkt/mandelykke`.
If it answers `200`, the `noindex` still keeps the old pages out of search; Google drops them in days to weeks.

**After publishing:** in Search Console, inspect `/produkt/mandelykke` and request indexing, then resubmit `sitemap.xml`.
Google Merchant Center: if any feed or listing uses `/product/…` URLs, switch them to `/produkt/…`.
`webflow/site/llms.txt` (branch `claude/relaxed-einstein-qd51hv`, not uploaded; `/llms.txt` is 404 today) still
links the three jars at `/product/…`: change them to `/produkt/…` before uploading it.

### Still open (not done, needs a yes)
- **Old template pages still live and in the sitemap:** `/category/chocolate|frosted|glazed|powdered|special|sprinkled`
  (Donutland categories, they link to `/product/…`). Exclude from the sitemap / switch off.
- **Recipe categories `/kategorier/*` (7 pages)** still use the template's old header ("Header Navigation -
  Transparent"): logo → `/old-home` (404) and 20 dead dropdown links (Home 01, About 02, Subscribe 04 …).
  Nothing on the site links to these pages, but they are in the sitemap, so Google can send people there.
  Swap the header for the `nav` + `fullscreen_menu` components on the oppskriftskategorier template.
- The menu lists three jars; the range has six plus two gift packs (only "Alle glass og gledespakker" reaches them).

## 3. Product pages on phones

No sideways scroll on any of the 8 product pages at 320, 390 and 393 px. Menu, sizes, cart all work.
Two real problems, both fixed in code here (need a repin + publish):

| Problem | Fix |
|---|---|
| The flying ingredients (produkt-hero.js) landed on the sizes, the preorder note, "Finn en forhandler" and "Gavekort" on every product. On phones the jar sits below the buy box, the pieces were measured before the jar photo loaded, and the scroll drift lifted them further up. Taps still worked (pointer-events: none), but text over drawings was hard to read. | `webflow/produkt-hero/produkt-hero.js`: when the layout is stacked, wait for the jar photo, never land above the jar's top edge, re-place after layout shifts, no scroll drift. Desktop untouched (screenshots at 1440 identical before/after). |
| The seal on «Slik smaker den» covered the end of the text at every width under 992. | `webflow/site/responsiv.css`, see RESPONSIV.md. |

### To ship
1. Site settings → Custom code → Head code: in the `responsiv.css` `<link>`, change
   `@3451a0f80ed0566cfcd2bd7d22809aa84e3f48b9` to `@715b9f4258e81e6b3a6f1997af73a859c0a1a137`.
   Left for a person: the block is 32,000 characters and the API only replaces it whole, so retyping it
   through the MCP risks breaking every page for a one-hash change.
2. ~~Produkter Template → before `</body>`: same for `produkt-hero.js`.~~ Done through the MCP (6 Dec), now `@715b9f4…`.
3. Publish (also ships the menu fix from §1).
4. Check: `curl -sL https://www.nottanrop.no/produkt/mandelykke | grep -o 'nottanrop@[0-9a-f]*/webflow/[a-z/-]*'`
   should show `715b9f4…` for both `site/responsiv.css` and `produkt-hero/produkt-hero.js`.

### Note for whoever tests next
A headless browser in a sandbox may not reach `d3e54v103j8qbb.cloudfront.net` (Webflow's jQuery). Then
every page throws "l is not a function" and Webflow's interactions don't run, which looks like a broken
site but isn't. Serve jQuery 3.5.1 from npm; it is byte-identical (same SRI hash).
