# Handover: from the nut globe to a shop map of Norway

Written 2 Dec 2026 at the end of the session "Nøttanrop interactive world map". It's for the next session that builds the **Norwegian shop map**: read this first, then `README.md`.

---

## 1. What we built (and what you can reuse)

### The globe ("Nøttekart")
- **Where it runs:** the Nøtteverden page on nottanrop-staging.webflow.io (staging). nottanrop.no has not been published yet.
- **What it is:** one script (`dist/nottekart.min.js`, about 50 KB gzipped, map included). It's built from `src/nottekart.js`, `src/nottekart.css` and `src/notter.json` with esbuild (`npm run build`).
- **Stack:**
  - d3-geo orthographic projection;
  - world-atlas 110m (globe) and 10m (Oslofjord inset, built by `tools/inset.js`);
  - no framework, plain SVG.
- **Print stack** (art direction, `nottanrop-art-direction` skill §2), the part to reuse:
  1. cream paper;
  2. grainy light on water only;
  3. flat land plate misregistered +2.2/+1.6;
  4. key ink `#1b1108` (never black);
  5. 45° halftone on the shadow side;
  6. risograph grain **tiled at native size** (stretched grain looked cloudy, fixed 26 Nov).
- **Signature moves:**
  - **Utrykning (call-out):** Helt Nøtta flies the ingredient home along a dashed great-circle route, and the siren on Vinterbro blinks on landing. Things we don't sell get a dotted "distance only" line and no hero.
  - **Rubber stamps** per entry: *Ekte nøtt*, *Ikke nøtt*, *Omstridt*, *Ingrediens*.
  - **Specimen plate:** the ingredient's drawing on a cream plate with a hard accent shadow.
  - **"The print registers itself":** on each pick, the colour plates slide from about 10 px off into register.
  - **Atlas furniture:**
    - a cartouche, "Skoleatlas for nøtt-nød · Målestokk 1 : ∞";
    - an Oslofjord inset (real coastline);
    - on phones, the title strip beside the site's menu button.
  - **Dusk glow** on the sunlit edge only (upper left).
  - **Nøttemånen:** a hazelnut on a tilted, classroom-tellurium orbit. It passes behind the globe, and clicking it opens the hazelnut. *"Den eneste ekte nøtta i glassene våre får gå i bane."*
- **Behaviour:**
  - GSAP ScrollTrigger entrance;
  - drag to turn;
  - the globe stays pinned while you read the card on mobile;
  - opacity-only reveals so keyboard focus works;
  - honours `prefers-reduced-motion`;
  - animations pause off-screen;
  - CSS shield `.nk :where(...)` against Webflow's global styles.
- **Data model** (`src/notter.json`): one entry per nut or ingredient, with:
  - `id`, `navn`, `latin`, `farge`, `opphav` (origin), `stempel` (stamp), `botanikk`, `historie`, `vits` (joke), `fakta[]`;
  - `produkter[]`: which jars it's in;
  - `vaare` (where **our** batch comes from, never guessed);
  - `kommer` ("Snart i et glass", coming soon);
  - `kilder[]`: sources that were actually opened;
  - `verifisert`;
  - `side`: link to the CMS page.

### Hosting and deploy (works, keep it)
1. Push to GitHub (`legomedved/nottanrop`, public).
2. jsDelivr serves `cdn.jsdelivr.net/gh/legomedved/nottanrop@<full commit SHA>/dist/...`. Pin the **full SHA**: tag pushes are blocked, and `@main` changes under you.
3. The Webflow page footer code loads the pinned script. Change the hash, then publish **to the webflow.io subdomain only** (at most 1 publish per minute).
4. **The jsDelivr limit is 50 MB per version.** The repo is at about 14 MB tracked since the carousel PNGs left git. Keep big media out of git.

### ⚠ Several sessions share this repo and this Webflow site
On 30 Nov another session published its globe branch over a newer one, and the moon vanished. **Rule:** build on `main`, merge `origin/main` before you repin any footer, and check what the page loads before and after you publish:

```
curl -sL https://nottanrop-staging.webflow.io/<page> | grep -o 'nottanrop@[0-9a-f]*'
```

### Instagram carousels
- `npm run carousel` (part 1, "Nøtt eller bedrager?") and `npm run carousel:del2` (part 2, "Alt som er i glassene").
- Playwright renders 1080×1440 PNGs. Add `SLIDE_H=1350` for 4:5 (Meta Business Suite).
- The PNGs are not in git; regenerate them.
- The licensed fonts live in git-ignored `fonts-local/`: Recoleta SemiBold, DM Sans, DM Mono.

### Honesty rules (the brand's spine, built into the code)
- Never guess an origin. A pin is an assumed point in a country, so distances are rounded: "≈ 8 400 km i luftlinje".
- Every fact needs an opened source in `kilder`. An unverified card says "Utkast".
- Products we're developing appear as "Snart i et glass", never as available.

---

## 2. The range as of 2 Dec 2026

| Product | Base | Colour token |
|---|---|---|
| Mandelykke | almonds (California), salt | orange `#FF7A2A` |
| Sunntella | hazelnuts (Turkey), cocoa (Brazil), cane sugar, salt | red `#E23C2E` |
| Cashewdrøm (+ med matcha, + med jordbær) | cashew (India), coconut (Sri Lanka); matcha (Japan); strawberry (grown in Slovakia, packed in Czech Republic) | aqua / matcha / jordbaer |
| Pistasjkrem | pistachio (Turkey, first batches), cocoa butter (Peru), olive oil (Greece), cane sugar, salt (Italy) | pistasj `#B8BE6E` |
| Kastanjetta, Chillimangaro, Solbær | in development (another session owns these) | — |
| **Pekanpai** (new, named 1 Dec) | roasted pecan + **coconut sugar** (less humidity) | **`pekanpai` `#A9642F`** "roasted amber": light world, dark ink |
| **Paradoks** (new, named 1 Dec) | Brazil nuts + dates, a paste | **`paradoks` `#84302A`** "date mahogany": deep world, cream ink |

- **Ramps** were built with the brand maths:
  - white = 97 % white, lightest = 89 %, lighter = 79 %, light = 30 % white;
  - dark ×0.8, darker ×0.4, darkest ×0.3.
- **The two new ramps, white → darkest:**
  - pekanpai: `#fcfaf9 #f6eee8 #edded3 #c3926d #a9642f #875026 #442813 #331e0e`
  - paradoks: `#fbf9f9 #f1e8e8 #e5d4d2 #a96e6a #84302a #6a2622 #351311 #280e0d`
- **Not yet in Webflow:** neither ramp has been added. Follow the 4 steps in the `nottanrop-brand` skill.

**Paradoks, verified facts** (Wikipedia "Brazil nut", 2024 data):
- They're seeds, not nuts.
- Brazil + Bolivia harvest 87 % of world production. Bolivia had 54 % of the world's **export value**, and Bolivia and Peru export most of the shelled kernels.
- The tree bears fruit almost only in pristine rainforest, pollinated by large wild bees, and agoutis bury the seeds that become new trees.
- Almost all of it is harvested wild.

**Safe tagline:** *"Ikke en nøtt. Ofte ikke fra Brasil. Helt nydelig."* Our own Brazil-nut and date origins: **ask the supplier**.

---

## 3. The new brief: a shop map of Norway

**The goal, in Lego's words:** a map as close to the real Norway as it gets, with the shops on it, so people don't have to scroll through a list. They see where to buy on a live map, in a witty, funny way.

### Proposed approach (to discuss and decide in the next session)

**Geography: Kartverket open data**, the official Norwegian mapping authority, licensed CC BY 4.0. It gives the real coastline with every fjord and island, plus county and municipality borders. Simplify it at build time (mapshaper) to a small TopoJSON. *To verify:* the exact dataset (e.g. N250 or N1000 for the national view, finer data for city zooms) and the file size after simplification.

**Projection:** UTM zone 33 (EPSG:25833), the projection Norwegians know from official maps. Norway looks "right" in it, not stretched as in web Mercator.

**Rendering:** the same print stack as the globe, so the shop map and the globe are siblings.
- One-colour land plate, ink coastline, halftone;
- the fjord in the aqua ramp;
- d3-zoom for smooth zoom;
- one script on jsDelivr, the same deploy routine as the globe.

**The choice to make: "live map" vs. "printed map".**
- (a) **Fully custom print-style map** with zoom: on brand, light and fast, but street-level detail stops at what we draw.
- (b) **Real map tiles** for street level, e.g. Kartverket's free cache tiles or MapLibre, tinted towards cream and brown: true "live map" detail, but heavier and harder to keep in the risograph look.
- (c) **Hybrid (my recommendation):** our printed Norway for the overview and region zoom. Each shop card gets "Vis vei", which opens Apple or Google Maps for the last metre. People already trust those apps for directions, and our map stays art.

**Shop data:** a Webflow CMS collection "Forhandlere" (retailers), so Barbora can add a shop without code. Fields:
- name, address, postcode, place;
- type: butikk / kafé / marked / REKO;
- which jars it stocks;
- "last confirmed" date;
- link.

A build script turns addresses into coordinates with Kartverket's address API (Geonorge; *to verify*: endpoint and terms). It runs once per update, not per visitor.

**Interaction ideas, in the same voice as the globe:**
- **"Nærmeste utrykning"** (nearest call-out): the visitor shares their location (opt-in only) or types a postcode. Helt Nøtta flies from Vinterbro to the nearest shop, reusing the globe's flight code, and the card says how far away the shop is.
  - **Witty units:** *"≈ 2 400 skjeer unna"* (about 2,400 spoons away) or *"en kort sykkeltur med nøtt-nød"* (a short bike ride with nut emergency). Keep the real km too.
- **Clusters** where shops are dense, Oslofjord first: a siren badge with a count, *"17 glass i Oslo-området"*. Clicking it zooms in.
- **Product filter chips:** "Hvor får jeg Paradoks?" filters the map to shops stocking that jar.
- **Stamps per shop:** *Fast stasjon* (always stocked), *Torgdag* (market days), *REKO-ring*, *Snart her* (coming soon).
- **Empty regions:** *"Ingen glass i Finnmark ennå. Kjenner du en butikk? Tips oss →"* This doubles as lead generation.
- **Accessibility:** the same shops as a plain list (searchable, keyboard-friendly) next to or under the map. The map is the fun; the list is the guarantee.
- **Helt Nøtta at signature moments only:** the nearest-shop flight and the empty-region tip. Not on every pin.

### Questions to answer in the next session
1. How many shops now, and how many expected in a year? That decides clusters vs. plain pins.
2. Who keeps the list up to date: Barbora in the CMS, or an import from a spreadsheet?
3. Which page does it go on: its own "Finn oss" page, the shop page, or both?
4. Live tiles or printed map (option a, b or c above)?
5. Opening hours and stock per shop: worth the upkeep, or just a link to the shop?
6. Markets and REKO rings with dates: show only upcoming dates?

### Open items carried over from this session
- Publish the globe to nottanrop.no when ready. So far only staging.
- Two JavaScript errors from Webflow's own site code (on the homepage too): clean up in the Designer.
- Make Helt Nøtta's flying pose less steep (an illustration round).
- Get the origins of the Brazil nuts and dates (Paradoks), and of the pecan (Pekanpai), from the suppliers.
- Add the `pekanpai` and `paradoks` colour families to Webflow and put both on the globe under "Snart i et glass". Coordinate with the session that owns Kastanjetta, Chillimangaro and Solbær.
- The Norganic draft email (pistachio, cocoa butter, olive oil origins) is still unsent in Gmail. Pistachio is now settled as Turkey.

---

## 4. Update 2 Dec: decisions and first sketches

- **Decided:** a hybrid map (our printed Norway, plus "Vis vei" to Apple or Google Maps). All the fun suggestions are in.
- **Shops:** the Webflow CMS collection "Forhandlere" (`6af990b3f772377c64c0ca2b`) has 14 items, and each has `koordinater` ("lat, lon") already filled in. Hokholt Gård is "prøvedrift" (on trial).
- **Two sketch directions** in `docs/butikkart/`, built on real geography (Natural Earth 1:10m, transverse Mercator centred on 15°E; swap for Kartverket in production) and the real 14 shops. Scripts are in `tools/butikkart-skisse/`.
  - **A, Skoleatlas:** a sibling of the globe.
    - Cream paper, aqua sea with halftone, olive Norway plate, neighbours in almond.
    - An **Oslofjord loupe** for the dense cluster: "9 glass på én fjord".
    - Helt Nøtta flying to Jæren.
    - A "Nærmeste utrykning" card: "≈ 69 000 skjeer lagt etter hverandre".
    - A dashed "Tips oss" box for the empty north.
  - **B, Utrykningssentralen:** a 1960s dispatch room after dark.
    - Brown-black board, cream coastline with an orange glow.
    - Radar rings at 100/250/400 km from the kitchen, and a sweep searching north.
    - Shops as glowing siren lights, and a dispatch log sorted by distance.
    - "14 stasjoner i drift."
- **Unresolved and important:** the CMS text for Fager Bakst says Nøttanrop is **produced at Fager Bakst on Fagerstrand** (the bakery kitchen, at night). The globe says "Laget på Vinterbro" and puts the siren on Vinterbro. Settle which is true before either map ships.

### Decided 2 Dec (later)
- **Website shop map: direction A, Skoleatlas.**
- **Dashboard: direction B, Utrykningssentralen.**
- **The big build:** both, aligned with the website, scheduled for **3 Dec 2026, 12:00 Oslo time**, when the weekly usage limit resets.

---

## 5. Built 2 Dec 2026: shop map and postcard hero (live on staging)

**Page:** `/forhandlere` on nottanrop-staging.webflow.io (page id `693eb2bc3e42b68a1bb206e7`). Not on nottanrop.no yet.

**One script does both:** `dist/butikkart.min.js` (about 62 KB gzipped, map of Norway included), built from `src/butikkart.js` + `src/fh-hero.js` with `npm run build:butikkart`. It is applied to the page as the **registered hosted script `nanbutikkart`** (Webflow site scripts), not in the page's freeform code. To update:
1. Build, commit, push to `main`.
2. Register a new version with the new commit hash and its SRI hash: `echo "sha384-$(openssl dgst -sha384 -binary dist/butikkart.min.js | openssl base64 -A)"`.
3. Apply that version to the page, then publish to the webflow.io subdomain.

**Shop map (direction A, Skoleatlas):**
- Inserts itself before `#fh-rute`. Reads the shops from the page's own CMS list (`.fh-stop`), so a new shop in the CMS shows up without code.
- Coordinates come from, in order: a `.fh-stop_koord` element in the card (not on the page yet), the page's JSON-LD, then the snapshot `src/butikker.json`. **To do in the Designer:** add a hidden text element bound to the CMS field *Koordinater* with class `fh-stop_koord` inside the collection item, and one bound to *Status* with class `fh-stop_status`. Until then a brand-new shop is listed but gets no pin unless the JSON-LD is updated too.
- Geography: Natural Earth 1:10m via `tools/norge.js` → `src/norge.json`, transverse Mercator on 15°E. Kartverket data would give a finer coast (the fjords are coarse when zoomed far in).
- Features: zoom and pan, clusters with counts, the Oslofjord loupe (wide screens), category chips, a distance list, a card per shop with stamp, hours, address, "Vis vei" and "Les mer" (scrolls to the shop in the page list and opens it).
- "Nærmeste utrykning": postcode lookup through Kartverket's open address API (`ws.geonorge.no`, CORS open, no key), or the browser's position (opt-in). Helt Nøtta flies from the kitchen to the nearest shop. Distances are straight-line and rounded; the spoon count assumes 15 cm per spoon.
- Product filter ("Hvor får jeg Paradoks?") is **not built**: the CMS fields *Produkter i hylla* / *i hylla* are empty for all shops.
- Tests: `node tools/butikkart-test.js <out-dir>` and `node tools/fh-hero-test.js <out-dir>` load the staging page with the local build.

**Hero v2, "Postkort fra hyllene":** three shops as printed postcards (Fredheim, Haneborg, Schrader) fanned over a halftone dusk sun; each opens its shop on the map. Images in `assets/forhandlere/` (1200 × 800 webp). The Haneborg and Schrader drawings were generated in Magnific from the shops' CMS descriptions in the Fredheim hero's style: **they are not drawn from photos of the real places**. Redraw from real photos when available, keeping the file names. Without the script, the old hero shows.

**Postmark sun (3 Dec 2026, nanbutikkart 0.5.1, commit afbf175):** the plain peach disc is now a postmark drawn in `sol()` in `src/fh-hero.js`. It has an orange-light disc with halftone on its shadow side, a red double ring printed slightly out of register, «HILSEN FRA HYLLA» (wording approved by Lego, 5 Dec) on the arc the cards leave open, and wavy cancellation lines on desktop. It sits inside `.pk` (a size container) and is placed in `cqw`, so it follows the cards, not the hero height (the drips change that). The bundle was built on top of the delivery scene from the handverk branch (merged). **Whoever rebuilds `dist/butikkart.min.js` next must build from a tree that has both `fh-levering` and this sun,** or one of them disappears.

**Still open:**
- Dashboard in direction B (Utrykningssentralen): not started. Which dashboard, and where does it live?
- Kitchen location: the map uses Vinterbro (as the globe does); the CMS text for Fager Bakst says production happens there.

### Settled 2 Dec (later): the kitchen
- **Nessetveien 75, 1407 Vinterbro** (59.7296, 10.7335, from Kartverket's address register). Set in `src/notter.json` (`hjem`), `src/butikkart.js` (`HJEM`) and `tools/inset.js`; both maps rebuilt and live on staging (commit 6340ab0).
- The Fager Bakst CMS text now says Nøttanrop *started* in the bakery's kitchen at night and is made on Vinterbro today (matches the Om oss page).
- **Left to fix by hand:** the Forhandlere page's JSON-LD (page settings → schema markup) still has the old Fager Bakst sentence, "kjøkkenet der Nøttanrop blir til". Change "blir" to "ble".
- **Dashboard (direction B):** not started. Lego means the dashboard that covers Ramen & Pho, Nøttanrop and the other projects; it has not been located from this session.

### Built 2 Dec (later): direction B in the intranet
- **"nan intranett"** (claude.ai/artifact/Ne6NRoUGusw9LaRK3zpdiP, a migrated Claude Design project), page *Nøttanrop Intranett*, screen **Salg**: a dark "Utrykningssentralen" board sits above "Topp forhandlere". Real coast, radar rings at 100/250/400 km from the kitchen, a slow sweep, the 14 shops as lights, and a log sorted by distance with status (I drift / Ny / Prøvedrift).
- The board is static markup generated by `node tools/utrykningssentral.js` from `src/butikker.json`. A new shop: update the snapshot, run the script, replace the block between the `UTRYKNINGSSENTRALEN` comment and `TOP DEALERS` in the page.
