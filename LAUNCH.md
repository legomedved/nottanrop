# Nøttanrop: launch checklist

**Stage 1 — website live today (26 Nov 2026), shop switched off.**
**Stage 2 — shop live by 1 Dec 2026.**

Staging: https://nottanrop-26.webflow.io · Webflow site `693eb2bc3e42b68a1bb20701`

## Where the work stands (26 Nov, 10:15)

| Chat | Result |
|---|---|
| Om oss redesign | Riso heroes, Samarbeid cards, Fjordnotater. `nv-hopp` hero hidden, not deleted |
| Drips (first chat) | Drips hang down on Hjem and Fjordnotat articles |
| Nøtteverden globe | Rounds 1 and 2 live, 22 entries, Oslofjord inset |
| Cards consistency | One card system (`kort.css` v1.2.0), DM Sans / DM Mono everywhere, FAQ button now "Ring oss" |
| Drips polish | One drip script (`nandrypp3` 1.1.0), checked at 1440 and 390 px |
| Launch prep (this chat) | Audit and the fixes below |

## Done in the launch pass (published to staging)

- [x] 404 page was the Donutland template (English "Page Not Found" and a donut photo). It now shows Helt Nøtta on the phone, "Oi. Denne siden finnes ikke." and "Men nøttepålegget finnes – og det er ganske bra." (copy taken from the page's own meta description)
- [x] All H1s are now Recoleta in sentence case. FAQ, Samarbeid, Presse and Investor og B2B were uppercase (`nanlansering` script)
- [x] Removed two site scripts that were HTML registered as JavaScript (`nan_brand_css_variables`, `nan_google_fonts`). They never ran and caused the console error on every page
- [x] Internal style guide (`/admin/style-guide`) set to draft
- [x] Checked: only DM Sans, DM Mono and Recoleta load on screen
- [x] Checked: menu opens and closes on desktop and mobile; "Ring oss" is `tel:+4792970305` in the same tab
- [x] Checked: 70 pages crawled. No lorem ipsum or template leftovers, one H1 per page, Norwegian meta descriptions, no sideways scroll
- [x] Checked: prelaunch mode hides cart and buy buttons and shows "Nettbutikken åpner 1. desember"

## Readability and language pass (published to staging)

All in `webflow/site/lansering.js`, loaded as site script `nanlansering2` (1.1.0, pinned to a commit with SRI).
Measured on 25 pages at 1440 and 390 px: axe-core for text on plain colour, rendered-pixel contrast for text on images and gradients.

- [x] **Mid-tone worlds:** small hero text and the Nøttpost band take the world's own deep shade (as mango, cashew and matcha already do); big titles keep cream with a riso plate shadow
  - mandelykke orange: cream measured 2.3–2.7:1 → deep orange-brown #421C08 (6.7–8:1)
  - jordbær pink: 3.4–3.9 → #24060C
  - nød coral (FAQ, Kontakt): 3.0–3.8 → #2A0604; FAQ subtitle also enlarged from ~12px to 16–18px
  - fjord sage band: 2.2–2.5 → #1F2B28
  - Om oss lead and kicker on salmon → deep plum #2E0F18
  - sunntella band and cookies (praktisk 3): neither colour reaches 4.5:1 → cream kept, with a dark halo
- [x] **Accent orange on cream** (#CC6121, 3.7–3.9:1): every legal link and section number, the Nøtteverden kickers, "Se glasset →" → #A3470F (5.4:1). Bright #FF7A2A text (2.5:1: stats, 404) → #C9541A for large text, #A3470F for small
- [x] **Buttons and labels:** cream on orange buttons → ink; cream on red "Telefonbeskjed", "Ring inn" and "Åpner 1. des" → fill deepened to pass
- [x] **Minimum 12px** for all text (was down to 8.5px: footer copyright on mobile, "Via Google", "Est. 2025")
- [x] **Home hero line:** weight 325 → 400, plus a soft plum halo over the snowy land
- [x] **Norwegian dates** on Fjordnotater ("26. november 2026"); "Emne" placeholder on Kontakt (was "Last name")
- [x] Already fine and left alone: light worlds (mango, cashew, matcha, pistasj, kjøkken, samarbeid, mint), dark worlds (praktisk 1–2, Nøtteverden), the Fjordnotater title (riso shadow), "Se glasset", "Utforsk produkter"

## Waiting for Barbora

- [ ] **Om oss, Barbora's founder card:** "Ingredienser", "Kan inneholde spor av" and "Oppbevaring" still read "[Barbora skriver selv]". The rows are hidden on the site until she writes them in the Designer; they reappear on their own once the text changes

## Move nottanrop.no to this site (needs you, in the Webflow dashboard — the API can't move domains or plans)

The live nottanrop.no is the site **"& nan – Nøttanrop coming soon"**, in the same workspace. It holds `nottanrop.no`, `www.nottanrop.no`, `nøttanrop.no` and `www.nøttanrop.no`, and has no form submissions to save. Both sites are on Webflow, so the DNS records stay as they are.

- [ ] 🔴 Workspace → Site plans: move the coming-soon site's plan to **Nøttanrop (nottanrop-26)**, upgrading to Ecommerce if it's Basic or CMS
- [ ] 🔴 Coming-soon site → Site settings → Publishing: remove the four domains
- [ ] 🔴 Nøttanrop → Site settings → Publishing: add the four domains; make `www.nottanrop.no` (or the bare domain) the default
- [ ] 🔴 Nøttanrop → Site settings → SEO: indexing on, auto sitemap on; keep "disable Webflow subdomain indexing" on
- [ ] Then Claude publishes to all domains and checks robots.txt, sitemap, redirects and HTTPS on the live domain

## Pre-launch sweep (26 Nov, afternoon)

- [x] **Share images:** 12 of 14 main pages had no og:image (a shared link showed no picture). All static pages and the product, Nøtteverden and recipe templates now have hero art
- [ ] 🟡 Optional, Designer: bind the template share images to each item's `hovedbilde`, so every jar and nut shows its own picture (the API can't set CMS bindings)
- [x] **Favicon and phone icon were the Donutland pink donut.** New icon: Helt Nøtta's head on brand brown (`webflow/site/ikon/`). Swapped in browser tabs by `lansering.js` 1.2.0 as a stopgap
- [ ] 🔴 Site settings → General: upload `favicon-32.png` as Favicon and `webclip-256.png` as Webclip (search engines read these, not the script)
- [x] Tablet (820px) checked on 7 pages: layout holds, no sideways scroll
- [x] Forms: Kontakt and Nøttpost are wired, with Norwegian success and error messages
- [ ] 🟡 External links (Spleis, Instagram, TikTok, Facebook, retailers, Forbrukertilsynet, Datatilsynet) could not be reached from the audit machine; tap through them once on a phone
- [ ] 🟡 Speed: /produkter is about 8 MB; the biggest files are PNG jar stickers of 0.7–0.9 MB each. Converting them to WebP would roughly halve the page (Webflow converts in place, so approve first)

## Still open (small)

- [x] "Kjøp nå" on the home hero stays as it is (decided 26 Nov)
- [ ] 🟡 **"Endre samtykke"** on /cookies links to `#` and should reopen the consent banner
- [ ] 🟡 **Unused fonts:** remove Anton and Plus Jakarta Sans (Site settings → Fonts) and the Space Mono upload. Nothing changes on screen; two fewer downloads
- [ ] Final click-through on your phone

## Keep when publishing

- Nøtteverden page footer (page `693eb2bc3e42b68a1bb206e9`) loads the globe from `main` at `bd1b271526da84a856017f2cdc9a3a0d9ec610e3` (new-jars globe + Nøttemånen). Keep that hash or a newer `main` commit when editing that footer, or the moon is dropped (note from the world-map chat, 30 Nov)

## Stage 2 — shop live by 1 Dec

Status 30 Nov, 23:58: the four domains are still on the coming-soon site, so the domain move (above) comes first.

- [x] All three products were set as not shippable (checkout would not ask for an address). Now shippable
- [x] Sunntella 350 g showed a placeholder image (`dummy.png`). Now the Sunntella jar
- [x] Decided 1 Dec: sales run in **Shopify** (store 9hf0uh-u7.myshopify.com). Webflow shows the products; the Webflow shop is not used, so the site plan can be CMS instead of Ecommerce
- [x] For sale: Mandelykke and Sunntella 230 / 350 / 700 g, Cashewdrøm 230 / 350 g. Everything else is a teaser ("Kommer snart" + "Si ifra når vi åpner"), now including Cashewdrøm med matcha and med jordbær. Teaser cards keep "Fra … kr"
- [x] Price ranges corrected to the sizes on sale: Mandelykke 119–329, Sunntella 149–409, Cashewdrøm 139–209 kr (staged, not yet published)
- [x] `webflow/site/handel.js`: size choice + "Kjøp" button on the three product pages, straight to Shopify checkout. Tested on staging with `?handel`. Off (`AKTIV = false`) until Shopify is ready
- [ ] 🔴 Pistasjel (100 g + 230 g) stays a teaser until it has a final ingredient list and nutrition values: its page still says "Planlagt, ikke endelig". Shopify has it as "Pistasjkrem", draft, in 85 g + 230 g
- [ ] 🔴 Shopify: every variant has stock 0 and "don't sell when out of stock", so nothing can be bought. Enter stock
- [ ] 🔴 Shopify: the products are not published to the "Nettbutikk" sales channel, which the checkout links need
- [ ] 🔴 Shopify: payments (Shopify Payments / Vipps / Klarna), shipping rates (PostNord 99 kr, free over 1 200 kr, pickup Nessetveien 75), store name ("Min butikk"), order emails in Norwegian
- [ ] Go-live: register `handel.js` with `AKTIV = true`, remove the "Nettbutikken åpner" bar (`nanprelaunch`), publish, one real test order
- [ ] 🟡 SKU weights are empty: fine for flat PostNord 99 kr, needed for weight-based shipping
- [ ] 🟡 The 350 g SKUs of Cashewdrøm and Mandelykke show the 230 g jar photo

- [ ] Ecommerce plan active; business details, VAT (MVA 15 % food), NOK prices checked against Kjøpsvilkår
- [ ] Payments: Stripe/Klarna/Vipps as promised in the footer logos and Kjøpsvilkår. Remove any logo you don't actually offer
- [ ] Shipping: PostNord 99 kr, free over 1 200 kr, free pickup at Nessetveien 75 (matches Kjøpsvilkår)
- [ ] Order emails in Norwegian; order confirmation page reviewed
- [ ] Checkout and PayPal checkout pages styled and translated (they still show "$0 · Place Order")
- [ ] Products: SKUs, stock, weights, images; Pistasjel stays "kommer snart"
- [ ] Switch off `nanprelaunch` (the "Nettbutikken åpner" bar and hidden buy buttons) at go-live
- [ ] Test orders: card, Vipps, pickup, refund, one real order end to end
- [ ] Brevo: "Si ifra når vi åpner" list gets the opening email on 1 Dec

## Om oss: the squirrel family (1 Dec)

- [x] Lego, Barbora and Jakob as squirrels stand on top of their label cards ("Tre på etiketten"), with subtle GSAP life: breathing and sway; Lego's nutcracker "knekk", Barbora's notes and camera flash, Jakob's bounce on the ball. Tap or hover makes them react. Off for "reduce motion", paused off screen
- [x] Script `nanekorn` 1.0.0 on the Om oss page only (`webflow/om-oss/ekorn.js`, images in `webflow/om-oss/ekorn/`, ~90 KB each)
- [ ] Barbora approves her character before the site goes live on nottanrop.no
- [ ] Later: video loops
