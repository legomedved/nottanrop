# Kurven: «Passer godt med» and the free-shipping bar

Approved by Lego, 5 Dec 2026. Short design (small change).

## Why

The cart drawer is where people decide, and today it says nothing that helps them: suggestions only live on the
product pages, and «Frakt regnes ut i kassen» hides both the shipping price and the free-shipping threshold until
Shopify's checkout. Two real orders so far (612 and 733 kr); free shipping has been at 1 200 kr in Shopify all along,
but no visitor could see it.

## Goals

- Show the shipping price and how far the cart is from free shipping, in the drawer, live.
- Suggest up to two paired products in the drawer, addable with one tap without leaving it.
- Lower the threshold to 1 000 kr until Christmas, then back to 1 200 kr, without anyone having to remember.

Non-goals: tracking (separate design: consent-gated GA4 + Meta, tracking choice A), Brevo ↔ Shopify (separate
design, email choice A), discounts, subscriptions.

Anti-goals: anything that feels like pressure (timers, fake scarcity); a drawer so full on a phone that the cart
itself scrolls away.

## Approaches considered

1. **Compact rows with Shopify's image and live price (chosen).** Fits a narrow drawer, no extra page fetch, prices
   always true.
2. Reuse the illustrated product-page cards (fetched from /produkter). Rejected: two cards push the cart off a phone
   screen, and it adds a page fetch on every open.
3. Threshold read from Shopify. Not possible: the Storefront API gives shipping rates only for a cart with an
   address, and automatic discounts are not readable in advance. The site carries the threshold in config.

## Design

**Suggestions («Passer godt med»)**
- Source: the pairings in `PAR`, for the products in the cart, in cart order then `PAR` order; drop products
  already in the cart; at most two rows. Empty cart: no rows.
- `PAR` moves into `handlekurv.js` (exposed as `NanKurv.PAR`, overridable via `NAN_SHOP.par`); `produktside.js`
  reads `NanKurv.PAR` when present and keeps its own copy only as a fallback.
- Size: the smallest available size. Exception: if one size of a paired product on its own brings the subtotal to
  the free-shipping threshold, show that size, tagged «→ fri frakt» (the cheapest such size).
- Sold-out sizes are skipped; a product with nothing available is skipped; preorder sizes say «forhåndsbestill».
- [+] adds the variant (`NanKurv.add`), the drawer re-renders, a new suggestion takes the freed slot.
- Data: one Storefront query for the candidate handles (title, featured image, variants with price, availability,
  inventory policy, preorder metafield), cached for the page view.

**Free-shipping bar**
- Above the subtotal: «N kr unna fri frakt» with a print-style bar; when reached, «Fri frakt. Helt Nøtta bærer
  pakka.» The fee line reads «Frakt 75 kr · fri over 1 000 kr (Norge)».
- Threshold from `NAN_SHOP.fraktfri`, default a schedule: 1 000 kr until 25 Dec 2026 00:00 Oslo time, then
  1 200 kr. The fee (75 kr) from `NAN_SHOP.frakt`, default 75.
- Shopify: the existing rates stay (Standard 75 kr under 1 200, 0 kr from 1 200). An **automatic free-shipping
  discount** «Fri frakt over 1 000 kr til jul», minimum subtotal 1 000 kr, Norway only, only rates up to 75 kr (so
  Ekspress stays paid), ends 25 Dec 2026 00:00 Oslo. It expires by itself; the site schedule ends at the same time.

**Ready for tracking**
- Adding from a suggestion dispatches `nankurv:add` with `{ kilde: 'kurv-forslag', handle, variant }` on `document`;
  ordinary adds dispatch the same event with `kilde: 'produktside'`. The tracking layer will listen later.

**Release**
- `handlekurv.js` 1.5.0, `produktside.js` 1.1.0. Tested on staging with `?butikk`; Lego approves before the
  registered scripts point at the new commit on nottanrop.no.

## Calls made by Claude (correct if wrong)

- «Until Christmas» = until 25 Dec 00:00 (Norway celebrates on the 24th; parcels after that arrive after Christmas).
- Wording («unna fri frakt», «Helt Nøtta bærer pakka», «→ fri frakt») is Claude's suggestion.
- Free shipping covers Standard only, as today at 1 200 kr.
