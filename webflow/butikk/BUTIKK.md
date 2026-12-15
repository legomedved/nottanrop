# Butikk: Webflow sells, Shopify takes the money

Webflow is the shop window: design, stories, CMS. Shopify is the till: prices, stock, cart, checkout, payment, shipping.
They meet in `handlekurv.js`, which talks to Shopify's **Storefront API** from the browser.

```
nottanrop.no/produkt/mandelykke ──► size chips + "Legg i kurven"  ──►  Shopify cart (Storefront API)
any page                        ──► cart pill + drawer           ──►  "Til kassen" = Shopify checkout
```

Prices are never read from Webflow. A price change in Shopify is live on the site at once.

## One-time setup (Shopify admin)

1. **Install the Headless channel** (free, by Shopify): Apps → Shopify App Store → "Headless" → Add sales channel → Create storefront.
2. In the storefront: **Storefront API → Manage permissions**: tick `unauthenticated_read_product_listings`,
   `unauthenticated_read_product_inventory`, `unauthenticated_write_checkouts`, `unauthenticated_read_checkouts`. Save.
3. Copy the **public access token** (not the private one).
4. **Publish the products** to the Headless channel (product page → Publishing → Manage → tick Headless).
5. **Stock:** set inventory per variant, or allow selling at 0 for preorders.
6. Optional: Settings → Domains → connect `butikk.nottanrop.no`, so checkout doesn't show `9hf0uh-u7.myshopify.com`.

## Webflow (done 1 Dec 2026)

Two registered site scripts:

- `nanshopcfg` (head, inline): `window.NAN_SHOP = { domain: '9hf0uh-u7.myshopify.com', token: '<public Storefront token>', apen: false }`
- `nanhandlekurv` (footer): `handlekurv.js` from jsDelivr, pinned to a commit, with an SRI hash.

**Closed until `apen: true`.** Before that, `?butikk` on any URL previews the shop in that browser tab
(`?butikk=av` ends the preview). To open the shop: set `apen:true` in `nanshopcfg` (new version), remove the
`nanprelaunch` script, publish. To ship a new `handlekurv.js`: push, then register a new version of
`nanhandlekurv` with the new commit URL and its `sha384` hash.

Shopify side: the Headless channel («Min Butikk Headless») holds the 7 products we sell. The public token is
meant to sit in the page; never paste the private one anywhere.

## What is sold where

`PRODUKTER` at the top of `handlekurv.js` maps each Webflow slug to a Shopify handle, plus the sizes shown on the site.
A size listed there but missing in Shopify is skipped.

**The buy box (15 Dec 2026, Lego: «just those available, and if nothing is available show the preorder button»).**
One row of sizes, light to heavy: only what is in stock now, new and old labels together, each chip with its price
and nothing else. A size in stock hides the preorder sizes. Nothing in stock: the sizes that can be preordered, the
button says «Forhåndsbestill» and the small-batch note shows. Nothing at all: «Utsolgt akkurat nå», no chips. «Fra … kr»
in the hero is set to the cheapest size shown. The Spleis gift card line under the hero is hidden on product pages
(the Spleis link in the top bar stays). «Passer godt med» in the drawer offers old-label jars too, while in stock.

| Webflow slug | Shopify handle | Sizes on the site | Price (kr) |
|---|---|---|---|
| mandelykke | mandelykke | 100, 250, 400, 700 g (+ old 85, 230, 350 g while in stock) | 89 / 129 / 199 / 329 (old 79 / 119 / 179) |
| sunntella | sunntella | 100, 250, 400, 700 g | 109 / 159 / 249 / 409 |
| cashewdrom | cashewdrom | 100, 250, 400 g | 99 / 149 / 229 |
| cashewdrom-med-jordbaer | cashewdrom-med-jordbaer | 100, 250 g | 119 / 179 |
| cashewdrom-med-matcha | cashewdrom-med-matcha | 100, 250 g | 119 / 179 |
| pistasjel | pistasjkrem | 100, 250 g | 189 / 309 |
| gledespakke | gledespakke (Gledespakke Klassisk) | 3×250, 3×400 g (Mandelykke, Sunntella, Cashewdrøm) | 479 / 729 |
| gledespakke-cashew | gledespakke-cashew | 3×250 g (Cashewdrøm, jordbær, matcha) | 529 |

Prices live in Shopify; this table is only a note (1 Dec 2026). Rule used: scaled from the old per-gram price,
nearest 9-ending, and a bigger jar is never dearer per gram.

Both gift packs are Shopify fixed bundles (fixed price, priced from the old 3×230 g packs: 439 / 639 / 489). Klassisk: each variant is made of one 250 g (or 400 g) Mandelykke, Sunntella and
Cashewdrøm. Shopify shows as many packs as the scarcest of the three jars allows, and a sold pack deducts all three.

Jars: 100 g in Kaviár 0.125 (T.O. 66), 250 g in Sturz Rovný 0.277 (T.O. 66), 400 g in Sturz Vysoký Rovný 0.435 (T.O. 82),
700 g in Organic 0.72 (T.O. 82 Deep). Labels: `art/nye-glass/etiketter.js`, jar sizes in `GLASS` (millimetres).

To put a buy box anywhere (e.g. Gledespakke on the front page): a div with `data-nan-kjop="gledespakke"`.

Override without a new release: `window.NAN_SHOP.produkter = { … }`.

## Extras

- Any link to `#kurv` (e.g. a nav item in the Designer) opens the cart.
- `?kurv` in a URL logs every Storefront call in the console.
- From other scripts: `NanKurv.open()`, `NanKurv.add(variantGid, qty)`.

## Gift pack pages (1 Dec 2026)

`/produkt/gledespakke` and `/produkt/gledespakke-cashew` are items in the CMS «Produkter», like the jars. Each jar's
ingredients and nutrition per 100 g sit in the four «Hva er i pakken?» cards; the per-100 g fields stay empty, and
three rules at the end of the Produkter template's head code hide the empty nutrition column and label caption.
Images: `art/gledespakke/lag.py` fans out the three jar stickers. Replace them with photos of the real packs.

## Old-label jars and preorders (2 Dec 2026)

- **Old sizes** (85 / 230 / 350 g, old prices) are back in Shopify while the last old-label jars sell. The buy box shows them
  among the other sizes only while in stock (never as a preorder); a sold-out old size disappears by itself.
  Afterwards, delete or hide those variants in Shopify to tidy up. Listed under `gamle` in `PRODUKTER`.
- **Preorder:** a variant with inventory policy «continue selling when out of stock» is offered as a preorder (when no
  size is in stock), with a note about small batches. On now: Cashewdrøm 250 g and 400 g, and both gift packs (they need Cashewdrøm). Shopify counts a
  pack's stock from the jars in stock only, so the cart marks a pack as preorder when any jar inside it is.
- Shopify reports «out of stock» in a cart as a warning, not an error; the cart now shows that message instead of
  claiming the item was added.

## Preorders from a planned batch (2 Dec 2026)

One batch makes **25 × 230 g, 20 × 250 g, 16 × 350 g, 12 × 400 g or 8 × 700 g**, or a mix. Each jar uses a share of
the batch: 230 g = 1/25, 250 g = 1/20, 350 g = 1/16, 400 g = 1/12, 700 g = 1/8. A mix fits when the shares add up
to 1 or less. Example: 10 × 250 g + 6 × 400 g = 10/20 + 6/12 = 1 batch.

To sell a batch before it's filled:
1. Shopify → product → size: enter the planned number as stock. Keep «sell when out of stock» OFF (that's the cap).
2. Tick **Forhåndsbestilling** on that size (variant metafield `custom.forhandsbestilling`, visible to the site).
   When no size is in stock, the buy box offers it: the button says «Forhåndsbestill», and the small-batch note appears.
   Gift packs containing that jar are labelled the same way, and share the same stock.
3. When the jars are filled and labelled: untick Forhåndsbestilling. Same stock, sold as normal.

Now: Cashewdrøm 250 g = 10 and 400 g = 6 planned, ticked.

## Menu basket, breadcrumbs, «Passer godt med» (2 Dec 2026)

- `handlekurv.js` 1.4.0 takes over Webflow's own nav cart button (`.w-commerce-commercecartopenlink`, the basket
  illustration) and makes it open our drawer, with an orange count badge. When the menu scrolls away, a round floating
  basket takes its place top right, mirroring the floating menu button (1.4.1). On phones under 420 px the «Kontakt» pill steps aside for the basket (it's in the menu).
- `produktside.js` (`nanproduktside`, footer): breadcrumbs (Forsiden › Produkter › name, plus BreadcrumbList JSON-LD)
  above the hero eyebrow, and a «Passer godt med» section (gift packs: «Du vil kanskje også like») with three cards.
  The cards are fetched from /produkter, so they follow the CMS and the card design there. Pairings: `PAR` at the top.
- Shopify product images: every product needs one, or the cart and Shopify's checkout show an empty frame.

## Checkout needs the store password off

The Headless cart's checkout link runs through the online store domain. While Online Store → Preferences →
Password protection is on, customers land on «Opening soon» instead of the checkout. Turn it off.

## Fri frakt og «Passer godt med» i kurven (5 Dec 2026)

**Free shipping.** Shopify: Standard 75 kr, free from 1 200 kr (the rate, unchanged). On top, until Christmas, an
automatic discount **«Fri frakt over 1 000 kr til jul»** (Discounts): Norway only, Standard only (shipping price up to
75 kr, so Ekspress stays paid), from 5 Dec and **ending by itself 25 Dec 2026 00:00**. It combines with product and
order discounts. HELTNOTTA10 combines with shipping discounts (since 6 Dec): the threshold counts what the customer
pays for the goods **after** the code, so 1 100 kr − 10 % = 990 kr still pays 75 kr. The drawer can't see a code typed
at checkout, so it says «Grensen regnes etter rabattkode.»

The drawer shows «N kr unna fri frakt» and a bar, then «Fri frakt. Helt Nøtta bærer pakka.», and the fee line
«Frakt 75 kr · fri over 1 000 kr (Norge). Grensen regnes etter rabattkode.». Shopify won't tell the browser its rates before there's an address, so the
site carries the threshold itself: `FRAKTFRI` at the top of `handlekurv.js` (1 000 kr until 25 Dec 00:00, then
1 200 kr). **Change both places together.** Without a release: `NAN_SHOP.fraktfri = 899` (or a schedule
`[{ til: '2027-…', belop: 899, merke: 'til nyttår' }, { belop: 1200 }]`), `NAN_SHOP.frakt = 75`.

**The same threshold elsewhere** (6 Dec): the top bar (desktop; Webflow hides it on phones) adds «Fri frakt over 1 000 kr
til jul» after «Se glassene» (`merke` gives «til jul»; from 25 Dec «Fri frakt over 1 200 kr»). Under every «Legg i
kurven»: «Fri frakt over 1 000 kr (Norge), ellers 75 kr.» with an empty cart, then «Du er N kr unna fri frakt.» /
«Du har fri frakt.». The add confirmation says the same sentence to screen readers only (it's already on screen).

**«Passer godt med» in the drawer.** Up to two paired products for what's in the cart, never one already in it.
The smallest size, unless one size alone reaches free shipping: then the cheapest such size, tagged «→ fri frakt».
Sold-out sizes are skipped; preorders say so. [+] adds it without leaving the drawer.

**One list of pairings.** `PAR` now lives in `handlekurv.js` (`NanKurv.PAR`). `NAN_SHOP.par` overrides single products (`{ mandelykke: [...] }`); the rest keep their pairings, and a broken entry is ignored. A broken `NAN_SHOP.fraktfri` falls back to the built-in schedule.
`produktside.js` reads it from there and keeps its own copy only for when the cart script isn't loaded.

**For tracking.** Every add fires `nankurv:add` on `document` with `{ kilde: 'produktside' | 'kurv-forslag', handle,
variant, antall }`.

**Tests.** `node --test tools/kurv-logikk-test.js` (the choices), `node tools/kurv-test.js <out-dir>` (staging page
with the local scripts swapped in; real carts, never orders; `KURV_TEST=frakt|forslag|produktside|robust|steder` runs one part).
