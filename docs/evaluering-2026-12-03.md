# Website evaluation, 3 Dec 2026

Technical audit of nottanrop.no and nottanrop-staging.webflow.io. The business side (revenue model, investment) lives in a private sheet, not in this public repo.

**Score: 77 / 100 today, 93 reachable by March 2027** (about 120–180 hours of work).

| Area | Weight | Today | Target |
|---|---|---|---|
| Functional correctness | 20 % | 92 | 97 |
| Brand and content craft | 15 % | 95 | 97 |
| Commerce path | 15 % | 70 | 90 |
| Accessibility | 15 % | 78 | 95 |
| Mobile performance | 15 % | 62 | 85 |
| Search and index hygiene | 10 % | 72 | 95 |
| Code and deploy resilience | 10 % | 55 | 90 |

## How it was measured

- Playwright crawl of all 99 sitemap URLs on both hosts, axe-core (WCAG 2.1 AA) on every page: `tools/audit/crawl.js`, summary with `tools/audit/summarize.js`.
- Lighthouse mobile and desktop on home, /produkter, /produkt/mandelykke, /notteverden, /forhandlere, /om-oss.
- Scripted purchase: /produkt/mandelykke → Legg i kurven → kurv → Til kassen → Shopify checkout (Shop Pay, nb-no). Works.
- Not tested: payment itself, forms (Cloudflare Turnstile was blocked from the test machine), the behold.so Instagram widget.

## What is good

- 99/99 pages return 200 on live and staging; no JavaScript errors from our code once jQuery loads.
- Every page has a unique meta description, canonical, `lang="no-NO"`; 83 pages carry JSON-LD; no images without `alt`.
- No horizontal overflow on a 390 px phone on any page.
- Lighthouse SEO 100 on 5 of 6 key pages, accessibility 92–96, best practices 96.

## Fix list (ranked)

**Fix now**
1. **Live pages load 17 pinned commits; 11 exist only on `claude/*` side branches, not on `main`:** 044b868, 1a5a07e, 1d577d3, 3a92619, 9edabc9, a3b4930, a8774b2, fa2d976, 144be89, b851a34, 720627b. Merge them into `main` (or cherry-pick the files) so what is live can be rebuilt. Longer term: one release commit per deploy.
2. **Mobile LCP 3.9–9.8 s** (home 8.4 s, Nøtteverden 9.8 s, /produkter 5.8 s, /forhandlere 6.1 s). Size and preload the hero image, defer the globe and map scripts until near the viewport. About 455–541 KiB of unused JS per page (mostly Webflow/GSAP).
3. **Product pages split in two.** `/produkt/*` (the rich CMS pages the site links to) carry `noindex, follow`; only `/product/cashewdrom|mandelykke|sunntella` (Webflow Ecommerce) are indexable, and they duplicate titles. Matcha, jordbær, Pistasjel and both Gledespakker have no indexable page. Pick one system and add Product schema with price and availability.

**Fix soon**
4. Template leftovers: `/category/chocolate|frosted|glazed|powdered|special|sprinkled` are public and in the sitemap. They and `/kategorier/*` link to 21 dead URLs (`/homepages/home-0x`, `/about-us/*`, `/contact-us/*`, `/subscribe-save/*`, `/why-donutland/*`, `/old-home`, `/om-oss-gammel`), all 404.
5. Layout shift on product pages: CLS 0.197 (mobile) / 0.259 (desktop), from `section-produkt-smak` getting its padding (`--nan-drip-h`) after load.
6. Accessibility: `.footer-logo_link` has no accessible name (96 pages, one fix); contrast fails on 20 pages: `.nan-sp__mono` #c49a6c on #fffcfb (2.5:1), shop-map `.bk-row-km` #cc6121 on cream (3.7:1), the `/product/*` showcase card (1.9–2.65:1), legal pages; no `<main>` landmark; heading order. `/om-oss` cover text measured 1.05:1, probably mid-fade (verify).
7. Spleis mirror: cron `*/10` but GitHub ran the scheduled job once in about 30 hours (runs: 1 Dec 20:30, 20:49 manual; 2 Dec 16:24 scheduled). GitHub throttles frequent crons on quiet repos; use an external trigger (e.g. a scheduled `workflow_dispatch` call) if freshness matters.

**Polish**
8. Webflow's own `/checkout`, `/paypal-checkout`, `/order-confirmation` are public with English template text; payment runs through Shopify. Hide or noindex.
9. Shopify store name is still "Min butikk"; check receipts and Shop Pay.
10. Shop map: jar filter not built (CMS *Produkter i hylla* empty); new shops need the hidden `fh-stop_koord` / `fh-stop_status` fields in the Designer.
11. `og:image` missing on 10 pages (`/kategorier/*`, checkout pages); 120 links with `href="#"` across the site (check which are JS buttons that should be `<button>`); the Fager Bakst sentence in the /forhandlere JSON-LD ("blir" → "ble").

## Re-run in three months

```bash
npm i --no-save axe-core jquery@3.5.1
node tools/audit/crawl.js https://www.nottanrop.no live.json
node tools/audit/summarize.js live.json
```
