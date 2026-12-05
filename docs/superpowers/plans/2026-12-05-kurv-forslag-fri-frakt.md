# Kurven: «Passer godt med» and the free-shipping bar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The cart drawer shows how far the cart is from free shipping and suggests up to two paired products that can be added with one tap; Shopify gives free Standard shipping from 1 000 kr until Christmas.

**Architecture:** Pure decision logic (threshold schedule, slug lookup, suggestion choice) lives at the top of `webflow/butikk/handlekurv.js`, before the token guard, as `window.NanKurvLogikk`, so Node can test it without a browser. The drawer UI uses it; product data comes from one aliased Storefront query. Shopify's side is one automatic free-shipping discount that expires by itself.

**Tech Stack:** Plain ES5-style browser JS (no build step for `webflow/butikk/*`), Shopify Storefront API 2025-10, Node `node:test` + `vm` for logic tests, Playwright against nottanrop-staging.webflow.io for the drawer, Shopify Admin GraphQL (MCP) for the discount, Webflow MCP for script versions.

**Spec:** `docs/superpowers/specs/2026-12-05-kurv-forslag-fri-frakt-design.md`

## Global Constraints

- Threshold schedule default: 1 000 kr until `2026-12-25T00:00:00+01:00`, then 1 200 kr. Override: `NAN_SHOP.fraktfri` (number, or `[{ til: ISO, belop: n }, …, { belop: n }]`). Fee: `NAN_SHOP.frakt`, default 75.
- `PAR` (Webflow slugs) moves into `handlekurv.js`; override `NAN_SHOP.par`. Exposed as `NanKurv.PAR` and `NanKurvLogikk.PAR`.
- Suggestions only from `storrelser` sizes (never `gamle`), at most 2, never a product already in the cart.
- Exact copy (Norwegian, Claude's wording, approved with the design):
  - gap: `«{n} kr unna fri frakt»` (n via `toLocaleString('nb-NO')`, e.g. «362 kr unna fri frakt»)
  - reached: `«Fri frakt. Helt Nøtta bærer pakka.»`
  - note: `«Frakt 75 kr · fri over 1 000 kr (Norge). Du betaler trygt hos Shopify.»` (numbers from config)
  - heading `«Passer godt med»`, tag `«→ fri frakt»`, preorder tag `«forhåndsbestill»`
  - button `aria-label`: `«Legg {produkt} {størrelse} i kurven»`; live region after add: `«{produkt} {størrelse} lagt i kurven.»`
- Event: `document.dispatchEvent(new CustomEvent('nankurv:add', { detail: { kilde, handle, variant, antall } }))`, `kilde` ∈ `'kurv-forslag' | 'produktside'`.
- No timers, no scarcity copy. Reduced motion: the bar does not animate.
- Releases: `nanhandlekurv` 1.5.0, `nanproduktside` 1.1.0, jsDelivr pinned to the commit, SRI `sha384`. Publish to the webflow.io subdomain only; nottanrop.no only after Lego approves.

## Review Focus

1. **Cart holds only old-label sizes or a product missing from `PRODUKTER`** → no crash; that line just contributes no pairings. (Task 1 test `ukjent handle gir ingen forslag`.)
2. **Every paired product sold out** → no «Passer godt med» heading at all, not an empty box. (Task 3 e2e: sections hidden when `velgForslag` returns `[]`, Task 1 test `alt utsolgt gir tom liste`.)
3. **Storefront query for suggestions fails** (network, token scope) → the cart still renders and checkout still works; suggestions silently absent. (Task 3 e2e with the suggestion request aborted.)
4. **Phone 390 px with three lines in the cart** → «Til kassen» stays visible without scrolling the footer away; suggestions scroll with the list. (Task 3 screenshot check at 390×844.)
5. **Clock exactly at the switch** (24 Dec 23:59 vs 25 Dec 00:00 Oslo) → 1 000 then 1 200. (Task 1 tests.)

---

### Task 1: Decision logic `NanKurvLogikk`

**Files:**
- Modify: `webflow/butikk/handlekurv.js` (insert after `var PRODUKTER = …;` block, move it above `if (!TOKEN)`; `PRODUKTER` and `CFG` must be defined before the guard)
- Create: `tools/kurv-logikk-test.js`

**Interfaces:**
- Produces on `window.NanKurvLogikk`:
  - `PAR: { [slug]: string[] }` (copied from `produktside.js`, overridable by `CFG.par`)
  - `fraktfriBelop(now: Date, fraktfri?: number | Array<{til?: string, belop: number}>) -> number`
  - `slugFraHandle(handle: string, produkter) -> string | null`
  - `velgForslag({ cartSlugs: string[], par, kandidater: { [slug]: { handle, tittel, bilde, varianter: Array<{ id, tittel, pris: number, tilgjengelig: boolean, forhand: boolean }> } }, subtotal: number, terskel: number }) -> Array<{ slug, handle, tittel, bilde, variant, tilFriFrakt: boolean }>` (max 2)

- [ ] **Step 1: Write the failing tests** in `tools/kurv-logikk-test.js` (`node:test`, `assert/strict`). Load the file in a `vm` context `{ window: {}, document: {}, location: { search: '' }, sessionStorage: { getItem(){return null}, setItem(){}, removeItem(){} }, console }` and read `ctx.window.NanKurvLogikk`. Tests:
  - `fraktfriBelop(new Date('2026-12-24T22:59:00Z'))` → `1000`; `(new Date('2026-12-24T23:00:00Z'))` → `1200`; `(any, 899)` → `899`.
  - `slugFraHandle('pistasjkrem', P)` → `'pistasjel'`; `('finnes-ikke', P)` → `null`.
  - cart `['sunntella']`, subtotal 159, terskel 1000, Mandelykke 89/129/199/329 and jordbær 119/179 available → `[mandelykke 100 g (tilFriFrakt false), cashewdrom-med-jordbaer 100 g (false)]`.
  - cart `['gledespakke']`, subtotal 479, terskel 1000, gledespakke-cashew 529 → first is gledespakke-cashew with `tilFriFrakt: true`; second pistasjel 189.
  - cart `['sunntella', 'mandelykke']` → mandelykke never suggested.
  - `alt utsolgt gir tom liste`: every candidate's variants `tilgjengelig: false` → `[]`.
  - `ukjent handle gir ingen forslag`: `cartSlugs: []` → `[]`.
  - subtotal ≥ terskel → cheapest size, `tilFriFrakt: false`.
  - a `forhand: true, tilgjengelig: true` variant is chosen and passed through.
- [ ] **Step 2:** `node --test tools/kurv-logikk-test.js` → FAIL (`NanKurvLogikk` undefined).
- [ ] **Step 3: Implement.** Candidate order: for each cart slug in order, each `par[slug]` entry not in the cart and not already listed. Per candidate: available variants sorted by price; `gap = terskel − subtotal`; if `gap > 0` pick the cheapest variant with `pris ≥ gap` (`tilFriFrakt: true`), else the cheapest (`false`); skip candidates with none available; stop at 2. `fraktfriBelop` with an array: first entry whose `til` is after `now`, else the last entry's `belop`.
- [ ] **Step 4:** `node --test tools/kurv-logikk-test.js` → all PASS.
- [ ] **Step 5: Commit** `git add webflow/butikk/handlekurv.js tools/kurv-logikk-test.js && git commit -m "Kurven: decision logic for suggestions and the free-shipping threshold, with tests"`

### Task 2: Free-shipping bar, honest fee line, `nankurv:add` event

**Files:**
- Modify: `webflow/butikk/handlekurv.js` (drawer markup ~L258-270, CSS block ~L200-230, `render(c)` ~L311, product-page add ~L429, `window.NanKurv` L453)
- Create: `tools/kurv-test.js` (Playwright, pattern of `tools/fh-hero-test.js`: open `https://nottanrop-staging.webflow.io/produkt/sunntella?butikk`, abort the published `handlekurv.js`, inject the local file, run checks, screenshots to `<out-dir>`)

**Interfaces:**
- Consumes: `NanKurvLogikk.fraktfriBelop`
- Produces: drawer elements `.nan-kurv_frakt` (container, `hidden` when cart empty), `.nan-kurv_bar` (`role="progressbar"`, `aria-valuemin=0`, `aria-valuemax=terskel`, `aria-valuenow=min(subtotal, terskel)`, `aria-label="Mot fri frakt"`), `.nan-kurv_frakttekst`; `NanKurv.PAR`; event `nankurv:add`.

- [ ] **Step 1: Write the failing e2e** in `tools/kurv-test.js`: add Sunntella 100 g via `NanKurv.add(<variant id read from the buy box>)`, open the drawer, assert `.nan-kurv_frakttekst` text matches `/kr unna fri frakt$/`, `.nan-kurv_note` contains `fri over 1 000 kr (Norge)`, a `nankurv:add` listener saw `{ kilde: 'produktside' }` when the buy-box button is clicked; then set quantity to reach ≥ 1 000 kr and assert the text `Fri frakt. Helt Nøtta bærer pakka.`. Screenshots `kurv-desk.png`, `kurv-mob.png` (390×844).
- [ ] **Step 2:** `node tools/kurv-test.js <scratch>` → FAIL (no `.nan-kurv_frakt`).
- [ ] **Step 3: Implement.** Bar between the list and «Sum» in the footer, in the drawer's print language (ink border, orange fill, `--k-*` vars already in the CSS); width transition off under `prefers-reduced-motion`. `NAN_SHOP.frakt` default 75. Dispatch `nankurv:add` from the buy-box add (`kilde: 'produktside'`).
- [ ] **Step 4:** run `node tools/kurv-test.js <scratch>` → PASS; look at both screenshots.
- [ ] **Step 5: Commit** `"Kurven: free-shipping bar and the shipping price in the drawer; nankurv:add event"`

### Task 3: «Passer godt med» rows in the drawer

**Files:**
- Modify: `webflow/butikk/handlekurv.js`
- Modify: `tools/kurv-test.js`

**Interfaces:**
- Consumes: `NanKurvLogikk.velgForslag`, `slugFraHandle`, `PRODUKTER`, `kr()`, `add()`, `render()`, `say()`, `busy()`
- Produces: `.nan-kurv_forslag` section (after `.nan-kurv_list`, inside the scrolling part; `hidden` when no suggestions), rows `.nan-kurv_forslag-rad` with `img`, title, size, price, optional `.nan-kurv_tag`, and a `button.nan-kurv_pluss`.

- [ ] **Step 1: Extend the e2e:** with Sunntella in the cart, assert two rows, the first titled Mandelykke, none titled Sunntella; click the first [+] → cart has Mandelykke, a `nankurv:add` with `kilde: 'kurv-forslag'` fired, the live region says `Mandelykke 100 g lagt i kurven.`, and a different suggestion now fills the rows. Second run with `p.route` aborting requests whose body contains `forslag` → drawer still shows lines, «Til kassen» has an href, no `.nan-kurv_forslag` visible. At 390×844 with three lines: `.nan-kurv_kasse` bounding box inside the viewport.
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3: Implement** `hentKandidater(slugs: string[]) -> Promise<kandidater>`: one Storefront query named `forslag` with aliases `p0: product(handle: …) { … }` per candidate handle (title, `featuredImage { url(transform:{maxWidth:160}) }`, variants with `title availableForSale currentlyNotInStock price` and the `custom.forhandsbestilling` metafield), filtered to `storrelser`; cache per handle for the page view; on error resolve `{}`. Call it from `render(c)` after the lines, then `velgForslag`. `forhand` = metafield true or (`availableForSale` and `currentlyNotInStock`). [+] calls `add`, `render`, `say`, dispatches the event.
- [ ] **Step 4:** run → PASS; check `kurv-mob.png`.
- [ ] **Step 5: Commit** `"Kurven: «Passer godt med» in the drawer, one tap to add"`

### Task 4: Product pages read the shared `PAR`

**Files:** Modify `webflow/butikk/produktside.js` (L11-20, L128)

- [ ] **Step 1:** In `tools/kurv-test.js`, on `/produkt/mandelykke?butikk`, set `window.NAN_SHOP.par = { mandelykke: ['pistasjel','sunntella','gledespakke'] }` before injecting both scripts; assert the first «Passer godt med» card on the page links to `/produkt/pistasjel`.
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3:** `var PAR = (window.NanKurv && window.NanKurv.PAR) || { …existing… };`, read when the section is built (not at load), so script order doesn't matter.
- [ ] **Step 4:** run → PASS.
- [ ] **Step 5: Commit** `"Produktside: pairings come from the cart's shared PAR"`

### Task 5: Shopify free-shipping discount until Christmas

**Files:** none (Shopify admin via MCP); note in `webflow/butikk/BUTIKK.md`

- [ ] **Step 1:** Read the admin-graphql skill's `references/discounts.md`; look up `discountAutomaticFreeShippingCreate` with `graphql_schema`.
- [ ] **Step 2:** Create «Fri frakt over 1 000 kr til jul»: `startsAt` now, `endsAt "2026-12-24T23:00:00Z"`, minimum subtotal 1000, destination Norway only, `maximumShippingPrice "75"`, combines with product and order discounts (so HELTNOTTA10 still works). The 1 200 kr rate is not touched.
- [ ] **Step 3:** Verify with a query: status ACTIVE, endsAt, minimum, destination, max price as above. Report `userErrors` if any.
- [ ] **Step 4:** Note it in `BUTIKK.md` (what, until when, that the site schedule ends at the same moment).

### Task 6: Docs, versions, staging

**Files:** Modify `webflow/butikk/BUTIKK.md`

- [ ] **Step 1:** BUTIKK.md: new section «Fri frakt og Passer godt med (5 Dec 2026)»: config keys, the schedule, where `PAR` lives now, the event, how to change the threshold in both places.
- [ ] **Step 2:** `node --test tools/kurv-logikk-test.js && node tools/kurv-test.js <scratch>` → all pass.
- [ ] **Step 3:** Commit, push to `claude/admiring-lamport-z966r6`.
- [ ] **Step 4:** Register `nanhandlekurv` 1.5.0 and `nanproduktside` 1.1.0 (jsDelivr URL at the pushed commit, `sha384` via `openssl dgst -sha384 -binary <file> | openssl base64 -A`), apply to the site, publish to the webflow.io subdomain only.
- [ ] **Step 5:** Re-run `tools/kurv-test.js` against staging without injection (published scripts), screenshots to Lego, wait for approval before publishing to nottanrop.no.
