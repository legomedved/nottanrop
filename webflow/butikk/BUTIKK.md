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

## Webflow (site head, before the registered scripts)

```html
<script>window.NAN_SHOP = { domain: '9hf0uh-u7.myshopify.com', token: 'PUBLIC-STOREFRONT-TOKEN' };</script>
```

Then load `handlekurv.js` site-wide (footer), pinned to a commit:

```html
<script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/webflow/butikk/handlekurv.js" defer></script>
```

When the shop opens, remove the `nanprelaunch` script (it hides Webflow's own cart and writes "Nettbutikken åpner …").
Without a token, `handlekurv.js` does nothing, so it's safe to load before the shop opens.

## What is sold where

`PRODUKTER` at the top of `handlekurv.js` maps each Webflow slug to a Shopify handle, plus the sizes shown on the site.
A size listed there but missing in Shopify is skipped. A size at 0 stock shows as *utsolgt*.

| Webflow slug | Shopify handle | Sizes on the site |
|---|---|---|
| mandelykke | mandelykke | 230, 350, 700 g |
| sunntella | sunntella | 230, 350, 700 g |
| cashewdrom | cashewdrom | 230, 350 g |
| cashewdrom-med-jordbaer | cashewdrom-med-jordbaer | 230, 350 g (350 g not yet in Shopify) |
| cashewdrom-med-matcha | cashewdrom-med-matcha | 230, 350 g (350 g not yet in Shopify) |
| pistasjel | pistasjkrem | 100, 230 g (Shopify has 85 g, not 100 g) |
| gledespakke | gledespakke | 230, 350 g (product not yet in Shopify) |

Override without a new release: `window.NAN_SHOP.produkter = { … }`.

## Extras

- Any link to `#kurv` (e.g. a nav item in the Designer) opens the cart.
- `?kurv` in a URL logs every Storefront call in the console.
- From other scripts: `NanKurv.open()`, `NanKurv.add(variantGid, qty)`.
