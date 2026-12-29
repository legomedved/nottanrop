# The big bump: checklist (29.12.2026)

Source: manual 13.12 «Før den store publiseringen». Status refers to staging (nottanrop-staging.webflow.io). Nothing is on nottanrop.no yet.

## A. Done on staging, goes live with the bump
- [x] Product pages v3 (/produkter and six product pages), new jar images (glass-v9), taglines aligned with the manual
- [x] Buttons brown (color-schemes base: button-grd-1/2, -inverse, text-inverse). Product buy buttons keep the product colour
- [x] Body text and lists in DM Sans; eight label styles from «Space Mono» (never loaded) to DM Mono
- [x] Top bar: «Gavekort på Spleis» removed (nanspleis 1.0.1; recipe-card styles kept)
- [x] Shipping from 1 Jan 2027: top bar, buy box and cart say «Frakt 99 kr per ordre»; the free-shipping bar is hidden. Switches automatically at 00:00 Oslo time on 1 Jan (nanhandlekurv 1.8.0, 38 tests)
- [x] Same new cards (v3 design, glass-v9) on the homepage («Nøtta i glasset») and on every product page («Passer godt med»): kort.js, generated from the prototype, loaded via nanProduktKort2 1.1.0
- [x] FAQ rewrites + JSON-LD, 120 g prices, accessibility fixes, opened-jar line, jordbær EU, 5 real reviews

- [x] Bug round 29.12, evening (staging): menu, wordmark and hero text pass contrast on all six jars; wordmark readable on every page; no page jump on product pages; lighter phone heroes (AVIF); right «fra» prices on Sunntella (219) and Matcha (99); broken review photo fixed; «Se spleisen» after the campaign ended; share images for six jars, two gift packs, /produkter, /klaer, /tilgjengelighet
- [ ] **Sunntella «fra» price:** CMS says 219 because 350 g is the smallest jar on sale. Set it to 129 when 120 g opens
- [ ] **Gledespakker in stock at launch (Lego 29.12: «In stock at launch»):** both packs are Shopify bundles of the NEW jars. Klassisk = Mandelykke + Sunntella + Cashewdrøm (3×250 g, 3×400 g), Cashew = Cashewdrøm + Jordbær + Matcha (3×250 g). All of those jars stood at 0 on 29.12. The pack has no stock of its own: put stock on the jars, then check both pages show «Legg i kurven»
- [ ] **Sunntella stock, 29.12:** 1 × 350 g and 2 × 700 g left, everything else 0
- [ ] **Allergen traces (Barbora):** /allergeninformasjon and the labels must agree. Also check rørsukker/kokossukker in Sunntella against the label
- [ ] **New wording from 29.12 awaits Lego's yes:** see the list at the end of this file

## B. Lego clicks (cannot be done via the API)
- [ ] **Shopify 1 Jan (Lego does this):** shipping 99 kr flat, remove the free-shipping rule
- [x] (checked 29.12 on staging: no Anton/Jakarta in HTML) **Site settings → Fonts:** remove Anton and Plus Jakarta Sans (Google fonts; no page uses them, checked across 85 pages)
- [x] (checked 29.12: 32/48/180/192/512 links point to nan-favicon) **Site settings → Favicon:** brand/logo/nan-favicon-32.png and -256.png (the alarm)
- [x] **Site settings → 301:** /product/(.*) → /produkt/%1. Lego saved it, but Webflow doesn't redirect paths where the old Ecommerce product pages still exist (already noindex, not in sitemap). Fixed 29.12 with a forwarding script at the top of the Products Template (element c794d400-87e3-09b9-5d72-71eecfb84aa5): known slugs → /produkt/<slug>, others → /produkter, query string kept. Tested on staging: mandelykke and sunntella forward. /julemarked → / works.
- [ ] **Shopify (Lego does this):** unhide the new sizes at the moment of the bump
- [ ] **Hero jars show today's jars (Lego, 29 Dec):** «two three months with the old glass», so the heroes show today's label in its drip version at 230 g (Sunntella 350 g, which is sold in 350/700 only; Pistasjel 100 g). Check that 230 g is still on sale for Mandelykke, Cashewdrøm, Jordbær and Matcha at the bump; when the new glass arrives, re-render the jars (tools/hero-glass/README.md)
- [x] (checked 29.12: 44 pages left, none of the 21; «Om oss (gammel)» is also gone, Style Guide stays) **Pages panel:** delete 21 template drafts (Lego 29.12: «Keep those two», so Style Guide and Om oss (gammel) stay). The API cannot delete pages. No live page links to them (checked across 85 pages). Drafts are never published, so this doesn't block the bump.
  Home 01, Home 02, Home 03, Home 05, Old Home · About Us 02, 03, 04, 05 · Why Donutland 02, 03, 04, 05 · Subscribe & Save 01, 04, 05 · Contact Us 02, 03, 04 · Kontakt-2 · Instructions

## C. Needs Lego's yes before I act
- [x] **Kjøpsvilkår:** «Kort fortalt» now reads «Frakt 99 kr per ordre.» and the «Fra 1 200 kr → Gratis» card is gone (Lego 29.12)
- [x] Template images deleted (Lego 29.12: «delete what you can yeah»): 291 Donutland assets, 115 MB. Webflow now holds 421. None were used on staging, production, CMS or repo; 0 broken images afterwards. Own 2026 files (214) kept, list in malbilder-til-sletting.md
- [x] **Nav wordmark:** cream SVG (nan-ordmerke-krem.svg, alt «Nøttanrop») in the nav component, all 26 pages (Lego 29.12: «Cream on dark nav»). Brown stays for light backgrounds
- [x] **/produkter hero:** re-uploaded 29.12 as nan-hero-produkter-fjord-vinter-2x.webp (same pixels, asset 6b330c5b7eca81d197dba08f); class kiosk-cover renamed to hero-cover; staging source has 0 «kiosk»
- [ ] **After the bump (Claude):** delete the old asset 6b07bee972bb7630e1ab7282 (nan-hero-produkter-kiosken-2x.webp). Production uses it until the publish. Then update the manual's finding in 9 (k09.js) to «rettet»

- [x] **Julemarked links gone** (Lego 29.12): nav, footer, fullscreen menu and the temporary menu embed (all marked data-midlertidig). The /julemarked page is a draft (Lego 29.12: «Move it to drafts»). On production it disappears at the bump; consider a 301 /julemarked → / in Site settings

## D. Waiting on content
- [ ] Barbora's photos of the new jars: after 6 Jan, when she is back in Norway (Lego 29.12). They come after the bump; the bump doesn't wait for them
- [x] **Om oss panel:** «Kiosken på Nesset» → Vinterbro (Lego 29.12: «change to vinterbro yes»): place line «Vinterbro, ved Oslofjorden», text «… i en gammel iskiosk i Vinterbro …», picture slot «Bilde kommer: iskiosken i Vinterbro». On staging
- [x] Accessibility statement: /tilgjengelighet on staging, footer link (Lego 29.12). Update «Sist oppdatert» to the bump date
- [x] «Sant på glasset» line on Om oss (B, Lego 29.12): on staging

## E. The publish itself
0. **BLOCKER, Claude does this right before the publish:** the new look only loads on *.webflow.io. nanpv3head, nanpv3velg and nanProduktKort2 check `\.webflow\.io$`; on nottanrop.no they serve the old collage and old cards. Register new versions without that gate, and remove the kl.js fallback
   Also (found 29.12): the product universe (heroes, Nøtteklokka) is gated by `aktiv()` in src/aktiv.js, same `\.webflow\.io$` test. Go-live without a rebuild: add `<script>window.NAN_PU_PAA=true</script>` in the Produkter Template **head** (page 6afa8f2411b585310e04fef9), right before the «Hero plass» snippet. Since 29.12 that snippet reads the same flag, so the footer is too late for it; one flag in the head covers both. Check whether notteklokka.min.js is embedded elsewhere and needs the same flag
1. A–D as far as Lego wants before the launch
2. Production publish = everything pending on the site goes live at once
3. Check afterwards: /, /produkter, one product page, the cart (add → checkout opens), the top bar

## Wording proposed 29.12 (on staging, Lego decides)
- Homepage H1: «Helt Nøtta redder dagen.» · market card: «…på marked rundt Oslofjorden.»
- Spleis button after the end date: «Se spleisen»
- «Mens Hasselhoff venter»: «på verkstedet ved Oslofjorden»
- /nottekjokkenet: «Kommer snart» · «De første oppskriftene er på vei. Meld deg på Nøttpost nederst på siden, så får du dem først.» · «Oppskriftene kommer snart.»
- /allergeninformasjon: Pistasjel's ingredient line, Sunntella «rørsukker», «…holder vi til i Vinterbro. Om natta kverner vi nøtter.»
- Texts on the new share images (art/og/)
