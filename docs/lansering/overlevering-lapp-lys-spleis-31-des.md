# Handover: six changes on staging, 31 Dec 2026

**Live since 15:33 UTC 31 Dec 2026** (Lego: "Publish to live"): everything below, except the price tag/light and the redrawn jar, which stay off on live until `window.NAN_LAPP_LYS=true` / `window.NAN_UT_GLASS=true`.


| Change | Where in Webflow | File |
|---|---|---|
| Price tag on the jar pages, light behind the label and on the homepage shelf | page script `nanlapplys` 1.0.0, footer of Hjem and Produkter Template (site-wide slots are full, 15 of 15) | `webflow/site/lapp-og-lys.js` |
| Spleis below the shelf, as a thank-you | Hjem: `#spleis` moved after `product_feed-section`; mount `data-nan-spleis="takk"`, `data-nan-spleis-vis="3"`; page script `nanspleisspeil` 1.1.0 | `webflow/spleis/spleis.js` |
| Pistasjel label | Produkter › Pistasjel › `etikett`. Lego, 31 Dec: «Use mørkt rørsukker» (was jaggery) | `art/etikett-pistasjel/` |
| Homepage loops at rest | Hjem: inline page script `nanrolighjem` 1.0.0, header | in Webflow |
| Kontakt keeps still while loading | Kontakt: inline page script `nankontaktplass` 1.0.0, header | in Webflow |
| Jar in «Ut av glasset» | Produkter: page script `nanutglass` 1.0.0, footer | `webflow/site/ut-glass.js` |
| Om oss photos in riso | Om oss head code: `NAN_FOTO` and one filter rule | `webflow/site/foto.js` (unchanged) |

## Going live
Two scripts stay silent on www until switched on: set `window.NAN_LAPP_LYS = true` (Hjem and Produkter Template)
and `window.NAN_UT_GLASS = true` (Produkter) before them. Everything else goes live with the next full publish, whoever runs it.

## Undo
- Spleis: move `#spleis` before `home-shop_section`, set `data-nan-spleis="seksjon"` and `data-nan-spleis-vis="6"`.
- Label: the old asset `6b07bcc1e42fcdfc81a0b470` is still in the library.
- The rest: remove the page script, or the added lines in the Om oss head code.

## Jaggery
Lego: no jaggery, two cane sugars. Print label source changed 31 Dec (`art/etiketter-v8/produkter.js`, branch `ramen-and-pho/magical-bardeen-1caxgy`).
Corrected, live since 15:33 UTC 31 Dec: the Pistasjel answer on /faq (CMS text, summary and the page's structured data) and the shelf card (`webflow/site/hyllekort.js` 0.5.5, script `nanhyllekort` on Hjem and Produkter; undo = apply 0.5.4).
The shelf-card source is now on this branch too; `ramen-and-pho/magical-bardeen-1caxgy` still has the old copy, so bring this change along before the next version.

## Tests
`node tools/lapp-lys-test.js <out-dir> --publisert` checks the tag and the light on staging.

## Gift boxes redrawn (31 Dec 2026, evening)

**Live since 20:38 UTC 31 Dec**: both gift pack heroes show the box as a lit object (`art/gavepakke/boks3d/README.md`). The Produkter Template head pins `assets/gavepakke` to `762fcd0e` (ribbon in one vibrant orange, on top of the card); `b0d7bd49` is the version before, `2992eaff` the flat box. `tools/gavepakke-test.js` passes at five widths, plus reduced motion.
`nanlivebryter` (the light and the redrawn jar on every domain) is live too, since the same publish.

## Shipping (31 Dec 2026, evening)

Lego: «lets just keep shipping 99 flat and shipping free after 1200 nok». This replaces the 75 kr decided earlier the same day.

- **Checkout reads the Norge market, not the delivery profile.** Shopify admin: Markets > Norge > shipping. Standard was 75 kr and free from **730 kr**; now 99 kr and free from 1200 kr. Ekspress is switched off there (Lego: «then remove express, lets keep just regular»); it can be switched on again in the same place.
- The delivery profile's Standard rate is also 99 kr, but it has no effect while the shop uses market shipping.
- On the site: both shipping lines on Kjøpsvilkår, `nanshopcfg` 1.2.4 (`frakt:99`, top bar «Fri frakt over 1 200 kr · ellers 99 kr») and the FAQ answer `hva-koster-frakten`. Published to every domain on Lego's yes. Undo: apply 1.2.3, set the FAQ item to draft.
- The top bar is hidden at 820 px and narrower.
- `NAN_SHOP` overrides the date switch in `webflow/butikk/handlekurv.js`, so nothing changes at midnight.
- To check checkout, create a Storefront cart with a Norwegian address and read `deliveryGroups`; don't trust the delivery profile.
