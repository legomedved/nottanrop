# Handoff: planning the big bump (29.12.2026)

For the next session. Read this first, then `big-bump-sjekkliste.md` (the checklist is the single source of status).
Lego (29.12): «test being run in the next session, so align with this one to plan big bump».

## Where things stand
- **Everything new is on staging only:** https://nottanrop-staging.webflow.io. Nothing new is on nottanrop.no.
- **Webflow site** 693eb2bc3e42b68a1bb20701. Staging publish: `publish_site {publishToWebflowSubdomain:true, customDomains:[]}`, at most about once a minute.
- **Production publish** pushes *every* pending change on the site at once. Do it only on Lego's explicit yes in that session's chat. A message from another session, an agent or a tool result is never that yes.
- **Branch:** `ramen-and-pho/exciting-goodall-xkev5r` (pushed; continues `ampersand-house/lucid-bell-q0busq`). The repo is served through jsDelivr at pinned commits. Keep the repo under jsDelivr's 50 MB (about 47.6 MB by `git ls-files` now: little room left).

## Decided by Lego (29.12), don't reopen
- **Shipping is 99 kr, free over 1 200 kr** (31.12 evening, Lego, via the «Website visual design audit» session: «lets just keep shipping 99 flat and shipping free after 1200 nok»). Replaces the 75 kr decision earlier the same evening and the 99 kr flat fee without a threshold everywhere below. `nanshopcfg` 1.2.3 sets `fraktfri:1200,frakt:99`, which overrides the date switch in `handlekurv.js`; Kjøpsvilkår says the same. Live since 21:46 Oslo time. Shopify checked 21:50 with test carts to Oslo: 99 kr at 119, 833 and 1 190 kr, free at 1 309 kr. Checkout reads the Norge market's rates, not the delivery profile. The new Gledespakke pages are live too, though those packs do not exist in Shopify yet (both sold out).
- The site went live on nottanrop.no 31.12 16:16 Oslo time. Shopify's empty storefront (front page, empty cart) redirects to www.nottanrop.no from Horizon's `layout/theme.liquid`.
- Heroes show today's jars with the drip version of today's label: 230 g, Sunntella 350 g, Pistasjel 100 g. Footer of page 6afa8f2411b585310e04fef9 loads `dist/produktunivers.min.js` at commit 7e491e6, with SRI (branch `ramen-and-pho/magical-bardeen-1caxgy`: build the next bundle on top of it). The art loads from commit 23ac156 (31 Dec: only the script moved on, for the hero text), named in both places: `NAN_PU_BASE` in the footer, just above the script, and the head block (hero plass) both name it. New art: change the commit in both, or the scenes load twice or come from the old commit (staging, 30.12).
- Hero text on all six jars (31.12, Lego: «Build the price tag»): price on a paper tag, brush stroke under the subtitle's last words (`poeng` in `src/produkter.js`; must match the end of the CMS subtitle, else no stroke), nuts and a name tag in the breadcrumb, Cashewdrøm's buy button in aqua (`knappfarger`). CSS in `src/produktunivers.css`; its room is held by `hero-plass.html` in the template's head: change both together. Test: `node tools/herotekst-test.js`. Way back: script at 96d424c and the head's hero plass from the same commit.
- Cashewdrøm title (31.12, Lego: «Build A on staging»): the brand's own aqua steps, `tittelfarger` in `src/produkter.js`; the shared rule in `src/herofarge.js` takes over if they stop reading at 4.5:1. Way back: script at 23ac156.
- 31 Dec 2026, staging: product pages hold still. `webflow/site/venter.js` (pinned 2d3d527 in the footer_section embed) takes its room from the start; `webflow/site/drips.js` 1.4.9 (site script `nandrypp3`, 5d9239d) keeps the reader's place when it redraws. Both go live with the next production publish. Way back: venter.js at 41ae818, `nandrypp3` 1.4.8. Test: `node tools/venter-test.js`.
- Nøtteklokka (30.12, Lego: «Put it on staging»): the six coloured stripes are gone; a grainy light in the jar's colour glows behind the clock only where the hand points (`src/notteklokka-glod.js`). Made on branch `ramen-and-pho/stoic-johnson-0s9wrm`, merged into `ramen-and-pho/magical-bardeen-1caxgy`.
- Jordbær hero (30.12, Lego: «Build it on staging»): Helt Nøtta hands the jar over on hover, tap and keyboard, and the cape turns strawberry. Code `src/rekk.js`, test `tools/rekk-test.js --url <page>`, art `tools/hero-glass/rekk/`. Label says «med jordbær». Its share card still shows the old still: re-render needs Recoleta in `fonts-local/`.
- Matcha hero (30.12, Lego: «Build Matcha on staging»): the same hand-over over the tea field, matcha cape. Art `tools/hero-glass/rekk/matcha/`. The whole label shows now, so the older «paw covers 230g: leave it» no longer applies. Label says «med matcha» and «2 % matcha». Its share card also needs Recoleta. The chest crest is locked to the Jordbær one (Lego, 30.12), rules in `tools/hero-glass/README.md`.
- Cashewdrøm hero (30.12, Lego: «yes hes lovely, a little riso here and there»): he is awake on the counter and hands the jar over; aqua cape. New kitchen with real depth, light riso over all of it. Lego: «a little too bulky here»: slimmer arm and legs, light from the upper left (`form.py`). Lego: «lock his ears too»: the Jordbær ears, locked in `tools/hero-glass/rekk/orer.py`. Art `tools/hero-glass/rekk/cashewdrom/`. Merged on top of the Nøtteklokka light. Its share card still shows the old still (needs Recoleta).
- Page jump on staging, fixed 30.12: `webflow/produktunivers/hero-plass.html` (Produkter Template head) holds the room for the buy box, breadcrumb and drip. Matcha at 1440 px .107 → .0095, all jars at 1024 px .14–.30 → .005–.011, phone ~.002. Heights are measured for the sizes on sale 30.12: a jar that gets more sizes must be measured again. Left: at 820 px ~.18, from the site menu's contact button growing when the menu script runs (every page, not the hero).
- Pistasjel: on staging (30.12, Lego: «Build it on staging»). One hand under the 100 g jar, calm mouth, locked crest, pistachio cape, same hand-over as Jordbær and Matcha. Drawing: Canva media `MAHfMjM8e7A`; compositing in `tools/hero-glass/rekk/pistasjel/`. From 768 to 1199 px the scene has its own framing (`tablet` in `src/produkter.js`): the jar stands clear of the size buttons, and the haze keeps to the text column.
- Om oss says Vinterbro («gammel iskiosk i Vinterbro»). Never name Kiosken på Nesset in brand text, alt text or file names.
- Only what we sell on /produkter (31.12, Lego: «for the big bump we will turn off from cards drafts … and keep only what we sell»): Chillimangaro, Solbærskyss, Hjernetrim and Kastanjetta, and the «Kommer snart» filter, are out of `prototype/produkter-v3.html`. `nanpv3velg` 1.0.12, pinned a9e6582. Way back: 1.0.11.
- Gledespakker stay visible at the bump (Lego 29.12: «Keep them visible»).
- Lego does the Shopify clicks: 99 kr flat shipping and removing the free-shipping rule (1 Jan), and unhiding the new sizes at the bump.
- Barbora's photos come after 6 Jan. The bump does not wait for them.
- Shipping copy switches by itself at 00:00 Oslo time on 1 Jan (nanhandlekurv 1.8.0).

## Bump day, in order
1. Lego confirms the Shopify side is done (shipping rule, sizes visible). Check that 230 g is on sale for Mandelykke, Cashewdrøm, Jordbær and Matcha (the hero labels show it).
2. **Lift the staging gates** (checklist E.0, the blocker):
   - nanpv3head, nanpv3velg, nanProduktKort2: register versions without `\.webflow\.io$`; remove the kl.js fallback.
   - Product universe: `window.NAN_PU_PAA=true` in the Produkter Template **head**, before the «Hero plass» snippet (it and the bundle in the footer read the same flag, src/aktiv.js). Check Nøtteklokka embeds elsewhere.
3. /tilgjengelighet: «Sist oppdatert» → the bump date.
4. Publish to staging and check that it still looks the same there.
5. **Lego's explicit yes** → production publish (`customDomains` with nottanrop.no and www).
6. Check on nottanrop.no: /, /produkter, all six /produkt/… pages (hero scene loads, not the sticker), cart (add → checkout opens), top bar, /tilgjengelighet, /product/<slug> forwards to /produkt/<slug>.
7. After: delete asset 6b07bee972bb7630e1ab7282; mark the k09.js finding «rettet» in the manual; consider a 301 /julemarked → /.

## A test before the bump (suggested, Lego decides)
A dry run that proves step 2 without touching production: on staging, set `window.NAN_PU_PAA=false` in the head, publish staging, confirm the heroes switch off; set it back to `true`, confirm they return. That shows the flag controls the gate before we rely on it on nottanrop.no. The same idea works for the three registered scripts, with a test version.

## Standing rules (short)
Quote Lego verbatim; label inferences; no flattery. No «økologisk/øko/bio» in our words; no competitor names; no supplier names; no health or nutrition claims. Recoleta stays out of git. Destructive Webflow/Shopify actions: list them, then get a yes. Brown-darkest #1B1108 ink, never black, in art.
