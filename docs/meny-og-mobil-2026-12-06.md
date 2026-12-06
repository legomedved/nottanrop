# Menu links and product pages on phones (6 Dec 2026)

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

## 2. Still pointing the old way (needs a decision, not done)

- **Google sees the wrong page.** The Produkter template's head code has
  `<meta name="robots" content="noindex, follow">` (from SEO.md §4), so `/produkt/…` (the real shop) is kept
  out of search, while `/product/…` (old cart) is indexed. Proposed: remove that line from the Produkter
  template; on the Products template (old) add `noindex` and `<link rel="canonical" href="https://www.nottanrop.no/produkt/{slug}">`,
  or 301-redirect `/product/mandelykke|sunntella|cashewdrom` → `/produkt/…` in Site settings → Publishing
  (check that Webflow honours a redirect on a live Ecommerce template path; not verified).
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
