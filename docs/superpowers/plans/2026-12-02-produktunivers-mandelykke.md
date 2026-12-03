# Produktuniverset: Mandelykke pilot, implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Mandelykke product page becomes its own world: a drawn dusk scene with the jar on a friend's table, an opening where the almond chaff lifts away, and the shared set of sections (the "spine"), showing only the sections Mandelykke uses. The system is built so the other five jars become a new config entry each, not new pages.

**Architecture:** This is a new bundle, `src/produktunivers.js` with `.css`, built by esbuild to `dist/produktunivers.min.js`, the same pattern as `nottekart` and `butikkart`. It holds one config per jar. Webflow renders the sections, each marked `data-nan-slot`, and the CMS holds the text. The script builds the layered hero scene, plays the jar's opening, hides the sections the jar doesn't use or that lack a source, and draws the strip of the day's hours. Mandelykke leaves the old `webflow/produkt-hero/produkt-hero.js`; the other jars keep it until their turn.

**Tech Stack:** Plain JS (ES2019 target), GSAP 3 (already site-wide in Webflow), esbuild, Playwright checks in `tools/` (headless Chromium, run with node), Magnific for the art, and the Webflow MCP for the template.

**Spec:** `docs/superpowers/specs/2026-12-02-produktunivers-design.md`

## Global constraints

- Art follows the `nottanrop-art-direction` skill: print stack, at most 4 spot inks plus paper, ink `#1B1108` never `#000`, paper `#FBF7F3`/`#F5E0C6` never white, light from the upper left, no blur in motion (ink speed lines and offset plates instead).
- Mandelykke accent: orange `#FF7A2A`; ramp from `nottanrop-brand`.
- Type: Recoleta Bold display (Fraunces fallback in prototypes), DM Sans body, Space Mono labels.
- Hero weight on mobile under ~350 KB; each illustration asset ≤200 KB, WebP, 2× density.
- Asset naming: `nan-<type>-<subject>-<variant>-<size>.<ext>`.
- `prefers-reduced-motion`: show the final frame only, nothing moves.
- Copy is in Norwegian. No fact goes on the page without a source. No "kilde til protein". No "økologisk" until certified. Never name a competitor.
- Alt text: one Norwegian sentence describing the scene.
- **Gate:** no final Magnific production (Task 4) until Lego approves the sketch (end of Task 2).

## Review focus

1. **Art fails to load or loads slowly:** the hero still shows the name, line and buy button on the dusk sky gradient within 2.5 s; nothing waits forever. Covered in Task 1.
2. **Phone at 390 px:** the portrait crop puts the text on calm sky, never on busy art; there's no sideways scroll; the buy button is at least 44 px tall. Covered in Task 1.
3. **Reduced motion:** the final frame shows at once, with every layer in place and no chaff left floating. Covered in Task 3.
4. **Resize or rotation mid-animation:** the scene snaps to its final frame for the new size, with no stray pieces. Covered in Task 3.
5. **A slug with no config, or the script fails:** the Webflow template still shows a usable hero, with the sticker image as fallback. Covered in Task 1 and Task 6.

---

### Task 1: Module skeleton, layered hero and test harness

**Files:**
- Create: `src/produktunivers.js`, `src/produktunivers.css`, `src/produkter.js` (jar configs)
- Create: `prototype/produktunivers.html` (imitates the rebuilt Webflow product template)
- Create: `tools/produkt-test.js` (Playwright checks, exits non-zero on failure)
- Modify: `package.json`: add `"build:produkt": "esbuild src/produktunivers.js --bundle --minify --format=iife --loader:.css=text --target=es2019 --outfile=dist/produktunivers.min.js"` and add it to `build`

**Interfaces:**
- Produces, in `src/produkter.js`: `export const PRODUKTER: Record<slug, JarConfig>` where
  `JarConfig = { slug, navn, time: "tirsdag-skumring" | ..., lys: "skumring" | ..., aksent: "#FF7A2A", slots: string[], aapning: "agner" | null, lag: { desktop: Layer[], mobil: Layer[] }, alt: string }`
  and `Layer = { id: string, src: string, z: number, plate?: boolean }`.
- Produces, in `src/produktunivers.js`: `mountHero(section: HTMLElement, cfg: JarConfig, opts: { reduce: boolean }) -> { stage: HTMLElement, layers: Record<id, HTMLElement>, ready: Promise<void> }`. `ready` resolves when all layers are loaded or after 2500 ms, whichever comes first. Also `boot()`, which reads the slug from `data-nan-produkt` on `.section-produkt-hero` or the last path segment.
- The DOM contract the Webflow template must match (Task 6 builds it): `.section-produkt-hero[data-nan-produkt]` > `.section-produkt-hero_text` (name, line, buy button) + `.section-produkt-hero_media img` (sticker, the fallback); sections below are `[data-nan-slot="<name>"]`, with optional `[data-nan-kilde]`.

- [ ] **Step 1: Write the failing checks** in `tools/produkt-test.js`. Load `prototype/produktunivers.html?p=mandelykke` at 1440×900 and 390×844. Assert:
  - `.nan-pu-stage` exists and has one child for each layer in `PRODUKTER.mandelykke.lag.<crop>`.
  - The sticker `img` is hidden when the stage is mounted.
  - `scrollWidth <= innerWidth`.
  - The buy button is ≥44 px tall.
  - At 390 px, the text box's bounding rect doesn't overlap the jar layer's rect.
  - With every request to `*.webp` aborted, the name and buy button are visible and the hero background is the sky gradient (computed `background-image` contains `gradient`) by 2600 ms.
  - With `?p=finnesikke` (no config), no stage is created and the sticker `img` is visible.
- [ ] **Step 2: Run** `node tools/produkt-test.js scratch/` and expect it to fail, because the module doesn't exist yet.
- [ ] **Step 3: Implement** `PRODUKTER.mandelykke`, `mountHero` and `boot`. Use placeholder layers for now: flat colour PNG/WebP blocks at the right z-order (sky, almond landscape, window/fjord, room and table, jar, chaff). The prototype page imitates the rebuilt hero: a full-bleed scene, text in the sky at upper left on desktop and at the top on mobile.
- [ ] **Step 4: Run** `npm run build:produkt && node tools/produkt-test.js scratch/` and expect it to pass, with screenshots in `scratch/`.
- [ ] **Step 5: Commit** with the message "Produktunivers: module skeleton, layered hero, checks".

### Task 2: Sketch of the scene for Lego (gate)

**Files:**
- Create: `art/produktunivers/mandelykke/skisse/` (rough Magnific drafts and the cut-up layers)
- Create: `art/produktunivers/manifest.json` (Magnific IDs, prompt, layer → file)
- Modify: `src/produkter.js`: point `mandelykke.lag` at the sketch layers

**Interfaces:**
- Consumes: `JarConfig.lag` from Task 1.

- [ ] **Step 1:** Generate rough drafts in Magnific, using the codex style block plus this subject block: *a friend's kitchen table on an ordinary Tuesday at dusk, one almond-butter jar (drawn, the real Mandelykke label shape and orange accent) with a hand-tied paper tag, one knife, one slice of bread; a window showing the Oslofjord at dusk, double-exposed with almond orchards of California's Central Valley in bloom; low dusk sun from the upper left*, plus the codex negative block.
  - One desktop draft (wide) and one mobile draft (portrait).
  - Keep the sky calm in the upper left (desktop) or at the top (mobile) for the text.
  - Optionally add a tiny Helt Nøtta cameo far over the fjord. Use references `vQGX7Vca47` and `s7myK7Ql8e`.
- [ ] **Step 2:** Cut each draft into the six layers by hand (cut-out plus masks) and export them as WebP into `skisse/`. Record the IDs in `manifest.json`.
- [ ] **Step 3: Run** `npm run build:produkt && node tools/produkt-test.js scratch/` and expect a pass. Screenshots of desktop and phone go to the scratchpad.
- [ ] **Step 4:** Publish the prototype as a private artifact or send the screenshots to Lego. Ask only what the sketch decides:
  - the scene and composition
  - whether the cameo stays or goes
  - whether the window double exposure reads clearly
- [ ] **Step 5: STOP.** Wait for Lego's verdict. Fold the changes into `manifest.json` notes and commit "Produktunivers: Mandelykke sketch".

### Task 3: The opening, «agner» (the chaff lifts away)

**Files:**
- Create: `src/aapninger.js`
- Modify: `src/produktunivers.js` (call the opening after `ready`)
- Test: `tools/produkt-test.js`

**Interfaces:**
- Produces: `export const AAPNINGER: Record<name, (stage: HTMLElement, layers: Record<id, HTMLElement>, cfg: JarConfig) => gsap.core.Timeline>`, with `AAPNINGER.agner` defined. Also `finalFrame(layers, cfg): void`, which places every layer at rest (used for reduced motion, for resize and as the timeline's end state).

**The choreography** (exact timings are the builder's call; total length ≤3.2 s):
1. Roasted almonds (`nan-ill-mandel`) tumble in from the upper left with ink speed lines.
2. Their skins and chaff (the chaff layer, split into 8–14 small pieces) lift up and away to the upper right, fading out. Each piece's colour plate trails 2 px off.
3. The window's two plates (the fjord and the almond landscape) slide from ~10 px apart into register, as in Nøtteverden.
4. The jar remains; its orange plate settles at +2/+1.5 px.

- [ ] **Step 1: Write the failing checks:**
  - Under `reducedMotion: "reduce"`, at 100 ms every layer's transform equals its `finalFrame` transform and there are 0 chaff nodes.
  - Without reduced motion, at 4000 ms the window plates are within 3 px of their rest offsets and the chaff count is 0.
  - Resize from 1440 to 390 at 800 ms: at 1200 ms, `finalFrame` applies for the mobile crop and no element lies outside the stage.
- [ ] **Step 2: Run** the checks and expect them to fail.
- [ ] **Step 3: Implement** `AAPNINGER.agner` and `finalFrame`.
- [ ] **Step 4: Run** `npm run build:produkt && node tools/produkt-test.js scratch/` and expect a pass. Record a 3 s frame strip to the scratchpad and look at it.
- [ ] **Step 5: Commit** "Produktunivers: Mandelykke opening (agner)".

### Task 4: Final art: hero, field and creature (only after the Task 2 gate)

**Files:**
- Create: `assets/produktunivers/mandelykke/nan-hero-mandelykke-<lag>-<desktop|mobil>.webp`
- Modify: `art/produktunivers/manifest.json`, `src/produkter.js` (`lag` → final files)

- [ ] **Step 1:** Generate the final art in Magnific from the approved sketch (attach it as a reference), then upscale, cut out each layer and replace any AI lettering on the jar with the real label art.
- [ ] **Step 1b:** Generate the two field-guide plates the same way: the almond orchard in bloom in the Central Valley (`nan-ill-mandelhage-felt-<size>.webp`) and the honeybee (`nan-ill-honningbie-<size>.webp`). Use the full print stack and light from the upper left, with no product accent.
- [ ] **Step 2:** Pull the colours back to the brand inks and check the art against the codex QA checklist (section 13). Note the result in `manifest.json`.
- [ ] **Step 3:** Export the files. Run `ls -l assets/produktunivers/mandelykke/` and confirm each file is ≤200 KB and the mobile crop's layers total <350 KB.
- [ ] **Step 4: Run** `node tools/produkt-test.js scratch/` and expect a pass. Compare the new screenshots with the sketch.
- [ ] **Step 5: Commit** "Produktunivers: Mandelykke hero art".

### Task 5: The spine sections: day strip, which sections show, and sources

**Files:**
- Modify: `src/produktunivers.js`, `src/produktunivers.css`, `src/produkter.js`
- Create: `src/timer.js` (the six hours)
- Modify: `prototype/produktunivers.html` (add the slot sections with sample CMS text)
- Test: `tools/produkt-test.js`

**Interfaces:**
- Produces: `export const TIMER = [{ slug, navn, time, etikett }]`, six entries in this order: sunntella "Søndag morgen", cashewdrom-med-matcha "Morgentåke", cashewdrom-med-jordbaer "Midtsommer, middag", pistasjel "Gyllen time", mandelykke "Tirsdag i skumringen", cashewdrom "Klokka to om natta". The product slugs must be checked against the live Webflow CMS slugs. The labels are placeholders for Lego's voice.
- Produces: `applySlots(root: Document, cfg: JarConfig): { shown: string[], hidden: string[] }`. It hides `[data-nan-slot]` elements whose name isn't in `cfg.slots`, or that have a `data-nan-kilde` attribute with an empty value. Hidden means removed from layout and from the accessibility tree (the `hidden` attribute), not just made transparent.
- Produces: `renderTimer(el: HTMLElement, currentSlug: string): void`. It draws a horizontal strip of the six hours; the current jar is marked with `aria-current="page"`, and the others are links to `/produkt/<slug>`.
- Mandelykke's `slots`: `["hero","time","felt","skapning","ingredienser","prosess","skygge","oppskrift","gave"]`.

- [ ] **Step 1: Write the failing checks:**
  - A slot named outside the list → `hidden`.
  - `skapning` with `data-nan-kilde=""` → hidden; with a URL → shown.
  - The day strip has 6 items; exactly 1 has `aria-current="page"`, and it is Mandelykke.
  - At 390 px the strip scrolls inside itself and the page has no sideways scroll.
- [ ] **Step 2: Run** the checks and expect them to fail.
- [ ] **Step 3: Implement.** The sections' look follows the codex: illustrations from `assets/nan-ill-*` (`mandel`, `salt`), and the field and creature plates as placeholders until their art exists. The "Gave" (gift) slot is text only: "Ta med et glass", with no button.
- [ ] **Step 4: Run** the checks and expect a pass.
- [ ] **Step 5: Commit** "Produktunivers: spine slots, timer strip, source gate".

### Task 6: Facts and copy (non-code, needs Lego)

**Files:**
- Create: `docs/produktunivers/mandelykke-tekst.md`: every line of page copy with its slot and its source

- [ ] **Step 1: Research and cite sources (open and read each one):**
  - how far almond orchards depend on honeybee pollination
  - California almonds and water use, briefly and fairly
  - optionally, the sweet-almond mutation (and add the source to `kilder` in `src/notter.json`)
  - whether an uncertified product may write "økologiske mandler" (Mattilsynet / Debio)
- [ ] **Step 2:** Draft the copy in Norwegian, in Lego's voice: the hero line, the "why" line for each ingredient, the process (including Barbora's extra jar), the shadow, the recipe "En helt vanlig tirsdag" and the gift line. Mark every line as **utkast** (draft).
- [ ] **Step 3: STOP.** Send the file to Lego. Anything he doesn't approve stays out; its slot hides itself through `data-nan-kilde=""`.
- [ ] **Step 4: Commit** the approved copy with the message "Produktunivers: Mandelykke copy and sources".

### Task 7: Webflow: rebuild the product template, wire up, staging

**Files:**
- Modify (Webflow, via MCP): the product template `/produkt/<slug>` (the "Produkter" CMS collection; the site links there, not to the old ecommerce template `/product/<slug>`), CMS fields
- Modify: `webflow/produkt-hero/produkt-hero.js`: remove the `mandelykke` entry
- Create: `webflow/produktunivers/README.md`: how to add a jar (config entry, art, slots), embed snippet

- [ ] **Step 1:** Read the live template via the Webflow MCP: call `webflow_guide_tool` first, then the categories it lists. Map slots 1–9 onto the existing sections. Note which existing section becomes which slot, and which CMS fields are missing. Show the mapping to Lego before changing anything.
- [ ] **Step 2: Rebuild the hero section to match the DOM contract in Task 1.** That means a full-bleed scene with the text in the sky. The sticker `img` stays as the fallback. Add `data-nan-slot` and `data-nan-kilde` attributes, bound to CMS fields where the text lives. Replace the duplicate "Ingredienser" card with the `ingredienser` slot.
- [ ] **Step 3:** Load the bundle site-wide after GSAP, through jsDelivr at a pinned commit, as with `nottekart`. Other jars have no config, so they keep the old hero and the old script. Publish to **staging** only.
- [ ] **Step 4: Run** `node tools/produkt-test.js scratch/ --url https://nottanrop-staging.webflow.io/produkt/mandelykke` (add a `--url` flag to the checks) and expect a pass. Also check the Sunntella page on staging still looks unchanged.
- [ ] **Step 5: STOP.** Send Lego the staging link. Publish to production only on his yes. Commit "Produktunivers: Mandelykke live on the rebuilt template".

### Task 8: Lessons back into the system

- [ ] **Step 1:** Update `docs/superpowers/specs/2026-12-02-produktunivers-design.md` with what the pilot taught: which slots earned their place, real timings, art costs, and anything Lego changed.
- [ ] **Step 2:** Add the Mandelykke Magnific IDs to the art-direction codex's pose library (tell Lego, since it's a skill file outside the repo) and to `art/produktunivers/manifest.json`.
- [ ] **Step 3: Commit** "Produktunivers: pilot notes for the next jars".
