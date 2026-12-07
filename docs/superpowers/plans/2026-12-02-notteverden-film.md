# Nøtteverden film Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A ~11 s brand film on `/notteverden` (bee in an almond blossom → bread → kitchen → Helt Nøtta → high sky) that hands off without a jump to the live hero, where Helt Nøtta then lives for good.

**Architecture:** One new esbuild IIFE bundle, `dist/notteverdenfilm.min.js`. A guard decides before first paint whether the film plays. An overlay engine plays a data-driven shot list made of layered print plates, using GSAP (already on the site). The last frame is computed from the live hero image's rendered crop. A small resident module puts Helt Nøtta into the hero's route SVG. The plate sizing from the Mandelykke hero is extracted into a shared module rather than copied.

**Tech Stack:** Vanilla JS (ES2019), esbuild, GSAP 3 (+ MotionPathPlugin, DrawSVGPlugin from the Webflow page), Playwright checks, Magnific for art, PIL for exports.

**Spec:** `docs/superpowers/specs/2026-12-02-notteverden-film-design.md` (read it first; this plan argues from it).

## Global Constraints

- Print look per the codex (`nottanrop-art-direction` skill): grain, halftone, plate offset; no blur, no morphing, no AI lettering; light from the upper left; brown, not black.
- About 11 s in total (10–12 s); five shots in this order: bee, bread, kitchen, Helt Nøtta, high sky.
- Nothing is zoomed more than about 2× its drawn size.
- A "Hopp over" button from the first frame: keyboard-focusable, min 44 px. Escape, scroll or swipe also skip.
- Plays once per browser session (sessionStorage). Never with reduced motion or data saver.
- The Webflow hero embed (`webflow/heroes-nv/embed-nv-art.html`) is not edited; the script hides, reveals and adds things at runtime.
- Each still ≤200 KB. Weight is a target: about 600–800 KB on mobile without the wing video. The wing video only on wide screens with a good connection.
- Files in `assets/notteverden-film/`, named `nan-film-<subject>-<variant>-<size>.<ext>`.
- No text in the film. Staging only until Lego says yes.

## Review Focus

1. Keyboard users: the first Tab press must land on "Hopp over", and Enter must skip. (Test in Task 1.)
2. Rotating or resizing mid-film: skip straight to the hand-off, with the final frame computed for the new size. (Test in Task 2.)
3. Reload or back-navigation after skipping must not replay the film: mark it as seen when it starts, not when it ends. (Test in Task 1.)
4. The live hero is missing or renamed (`.nh-nv` not found) or storage is blocked: no film, the cover lifts, no errors. (Test in Task 1.)
5. The tab is hidden mid-film: on return, jump to the hand-off instead of fast-forwarding a stale timeline. (Test in Task 2.)

---

### Task 1: Guard, cover, overlay and skip (placeholder art)

**Files:**
- Create: `src/film/vakt.js`, `src/notteverdenfilm.js`, `src/film/film.css`, `webflow/notteverden-film/head.html`, `prototype/notteverden.html`, `prototype/nv/` (fixture copy of the live hero image `nan-hero-notteverden-stratosfaere-2000.webp`, fetched from the URL in the live page), `tools/film-test.js`
- Modify: `package.json` (add `build:film`; add it to `build`; add `test:film`)

**Interfaces:**
- Produces: `skalSpille(win: Window): boolean` in `vakt.js`. It returns false when `?film=0` is set, when `prefers-reduced-motion: reduce` matches, when `navigator.connection.saveData` is on, when `sessionStorage` throws, or when the key `"nan-nvfilm-sett"` is set. `?film=1` forces true.
- Produces: `merkSett(win: Window): void` in `vakt.js`.
- Produces: `window.NanFilm = { boot(): FilmApi | null, versjon: string }`. `FilmApi = { hopp(): void, ferdig: Promise<"slutt" | "hoppet"> }`.
- Produces: DOM. `#nvf` (fixed overlay, z-index above the nav) contains `.nvf-scene[aria-hidden="true"]` and, as a sibling outside the hidden part, `button.nvf-hopp` with the text "Hopp over". `html.nvf-venter` is the pre-paint cover.
- The head snippet inlines the same guard (minus `?film`), adds `nvf-venter` to `<html>`, and removes it after 3500 ms if `window.NanFilm` hasn't mounted.

- [ ] **Step 1: Write the failing checks in `tools/film-test.js`.** Use the same pattern as `tools/produkt-test.js`: a local server, `check(name, ok, detail)`, and exit 1 on failure. Each check runs in a fresh context on `prototype/notteverden.html`:
  - `first visit: overlay mounted at 300 ms` (`#nvf` exists and covers the viewport)
  - `skip button: ≥44 px tall, text "Hopp over"`
  - `first Tab focuses the skip button`
  - `Enter on skip: #nvf gone within 700 ms`
  - `Escape skips`
  - `wheel skips`
  - `reload in same session: no overlay` (also after a skip at 500 ms)
  - `reduced motion: no overlay, no html.nvf-venter after 100 ms`
  - `?film=0: no overlay`
  - `no .nh-nv on page (?uten-hero): no overlay, no page errors, nvf-venter gone by 3600 ms`
  - `script blocked (route abort dist/notteverdenfilm): nvf-venter gone by 3600 ms`
  - `sessionStorage throws (init script): no overlay`
  - `scene hidden from screen readers; skip button is not`
  - `no page errors` (every context)
- [ ] **Step 2: Run** `npm run build:film; node tools/film-test.js $SCRATCH/film`. Expected: FAIL (bundle missing).
- [ ] **Step 3: Implement.**
  - `vakt.js`, `notteverdenfilm.js` and `film.css` (injected as a `<style id="nvf-css">`, like produktunivers). Placeholder engine: one flat dusk-coloured plate for 11 s, then the overlay fades and is removed.
  - The head snippet.
  - The prototype imitates the live hero DOM exactly as captured: `section.nh-hero.nh-nv` > `.nh-nv__art` > `img.nh-nv__img` + `.w-embed` holding the SVG from `webflow/heroes-nv/embed-nv-art.html`, then `.nh-wrap .nh-nv__copy` with the kicker, the h1 "Nøtteverden" and four `.nh-nv__item`. It includes the head snippet and loads `node_modules/gsap` and its MotionPath/DrawSVG plugins if present (otherwise the engine must not need them).
  - `merkSett` is called when the film starts.
- [ ] **Step 4: Run the checks.** Expected: all pass.
- [ ] **Step 5: Commit** "Nøtteverden film: guard, cover, overlay, skip".

### Task 2: Shot engine, shared plates, hand-off and route reveal

**Files:**
- Create: `src/plate.js`, `src/film/skudd.js`, `src/film/motor.js`, `src/film/overlevering.js`
- Modify: `src/produktunivers.js` (use `plate.js`; behaviour unchanged), `src/notteverdenfilm.js`, `tools/film-test.js`

**Interfaces:**
- Produces (in `plate.js`; moved, not copied, from `produktunivers.js`):
  - `legg(stage: HTMLElement, plate: HTMLElement, format: number, fokus: [number, number]): void`
  - `byggLag(plate: HTMLElement, lag: Layer[], base: string): { layers: Record<string, HTMLElement>, loaded: Promise<void> }`
  - `Layer` is the existing shape (`id, src, z, box, fit, blend`) plus an optional `dybde: number` (the parallax factor, 0–1).
- Produces: `SKUDD: Shot[]` in `skudd.js`.
  - `Shot = { id: "bie"|"brod"|"kjokken"|"heltnotta"|"himmel", varighet: number, format: {desktop: number, mobil: number}, fokus: {desktop: [x,y], mobil: [x,y]}, lag: {desktop: Layer[], mobil: Layer[]}, punkt?: [x%, y%], video?: { webm: string, mp4: string, box: [x,y,w,h] } }`.
  - `punkt` is the match point the cut flies into or out of (the blossom's centre, the butter swirl's centre, the window).
  - The `himmel` shot's single layer has `src: "@hero"`, meaning the live hero image's `currentSrc`.
  - Durations: bie 2.5, brod 1.8, kjokken 1.5, heltnotta 2.0, himmel 2.5.
- Produces: `spillFilm(rot: HTMLElement, skudd: Shot[], opts: { base: string, heroImg: HTMLImageElement, svg: SVGSVGElement | null }): FilmApi` in `motor.js`.
- Produces in `overlevering.js`:
  - `sluttRamme(img: HTMLImageElement): { left: number, top: number, width: number, height: number }`. The viewport rect of the picture as drawn, from `naturalWidth/Height`, the rendered box, `object-fit` and `object-position`.
  - `skjulRuter(svg: SVGSVGElement): void`, which hides `.route, .route-ink, .tag, .mover, .pulse`.
  - `tegnRuter(svg: SVGSVGElement): Promise<void>`, which draws routes with DrawSVG if present, else fades them; `#nh-r1` (California) first; tags fade in after.

- [ ] **Step 1: Add failing checks.**
  - `film runs 10–12.5 s then #nvf removed`
  - `shots appear in order bie→brod→kjokken→heltnotta→himmel` (read `data-skudd` on the active scene at 0.5 s, 3.2 s, 5.2 s, 7 s, 9.5 s, ±0.4 s tolerance)
  - `last frame: himmel plate rect equals sluttRamme(heroImg) ±1 px` (desktop 1440×900 and mobile 390×844)
  - `routes hidden during film, visible 1.5 s after the hand-off`
  - `skip at 2 s: routes visible within 2 s`
  - `shot 3 art blocked (route abort): film still ends, overlay gone before 12.5 s`
  - `resize at 4 s: overlay gone within 700 ms, routes visible`
  - `tab hidden at 3 s for 1.5 s (override document.hidden + dispatch visibilitychange): on return overlay gone within 700 ms`
  - `nothing scaled over 2.1×` (sample the computed transform scale of every `.nan-pu-plate` / `.nvf-plate` every 100 ms)
  - Also: `node tools/produkt-test.js $SCRATCH/pu` still passes after the `plate.js` extraction.
- [ ] **Step 2: Run both test files.** Expected: the new film checks FAIL; the produkt checks pass.
- [ ] **Step 3: Implement.**
  - Extract `plate.js` and switch `produktunivers.js` to it.
  - `skudd.js` with placeholder plates: flat colour boxes per shot, a different colour each, so order checks work before art exists.
  - The engine:
    - Shot n+1's images are requested while shot n plays.
    - If shot n+1 hasn't loaded at its cue, `hopp()`.
    - Cut types follow the spec's table: shape-match into `punkt`, pull back, push through the window, cloud wipe, final.
    - Each incoming plate starts about 10 px off register and settles with `back.out`, like `aapninger.js`.
    - Layers drift by `dybde` during a shot.
    - Resize and visibility return call `hopp()`.
    - `hopp()` and the natural end both show the `himmel` frame at `sluttRamme`, fade the overlay out over 0.6 s, remove it and call `tegnRuter`.
  - When the film doesn't run, never call `skjulRuter`.
- [ ] **Step 4: Run both test files.** Expected: all pass.
- [ ] **Step 5: Commit** "Nøtteverden film: shot engine, hand-off, route reveal; plate.js shared with produktunivers".

### Task 3: Helt Nøtta lives in the hero

**Files:**
- Create: `src/film/heltnotta.js`
- Modify: `src/notteverdenfilm.js`, `tools/film-test.js`

**Interfaces:**
- Consumes: the SVG (viewBox `0 0 2048 1024`) and its route paths `#nh-r1, #nh-r3, #nh-r5, #nh-r6, #nh-r7`; the existing art `assets/nan-ill-heltnotta-flyr-tom-360.webp`.
- Produces: `bosettHeltNotta(svg: SVGSVGElement, opts: { base: string, reduce: boolean, lek: "rolig" | "leken" }): { node: SVGImageElement, stopp(): void }`.
  - He rests near Vinterbro (the routes' meeting point, 868 812).
  - Every 18–30 s (`rolig`) or 9–16 s (`leken`), he flies out along a random route, follows its nut a little way, and comes back.
  - With `reduce` he rests and never moves.
  - `?lek=` picks the variant in the prototype; the default is `rolig` until Lego picks.
- [ ] **Step 1: Add failing checks.** For each case, one `image.nvf-heltnotta` is inside the SVG by 1 s after the overlay is gone:
  - after the film
  - after a skip
  - with `?film=0`
  - with reduced motion
  
  Also:
  - `reduced motion: his transform unchanged over 3 s`
  - `leken: he leaves the rest point within 17 s`
  - `the film's himmel shot has a Helt Nøtta layer whose final rect matches the resident's rect ±2 px`
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** with GSAP MotionPathPlugin when present (otherwise he just rests). Add the matching Helt Nøtta layer to the `himmel` shot in `skudd.js`.
- [ ] **Step 4: Run.** Expected: all pass.
- [ ] **Step 5: Commit** "Nøtteverden: Helt Nøtta lives in the hero".

### Task 4: Sketches of the new shots — STOP for Lego (gate 1)

**Files:**
- Create: `assets/notteverden-film/skisse/nan-film-{bie,brod,heltnotta}-{desktop,mobil}.webp`, `assets/notteverden-film/skisse/nan-film-sky-band.webp`, `assets/notteverden-film/nan-film-kjokken-{desktop,mobil}.webp`, `art/notteverden-film/manifest.json`, `tools/film-kjokken.js`
- Modify: `src/film/skudd.js` (placeholders → sketches)

- [ ] **Step 1: Generate in Magnific.** Project "& nan - Nøttanrop", model `gpt-2-6`, the codex prompt stack, references as below. Use 16:9 for desktop and 9:16 for mobile. Separate layers where the depth shift needs them: subject plus background, and for Helt Nøtta, him plus the orchard.
  - Bee macro from `tCGBUdhmZJ` (the field-guide bee) and `8a2dgeWIrU` (orchard): blossom centre at `punkt`, flat halftone dusk background.
  - Bread close-up from the Mandelykke room `s7vrcQal8e`: a round, centred golden-brown swirl.
  - Helt Nøtta large and on-model from `UPaLbD3wny`, with the orchard below.
  - Cloud band from the stratosphere hero's cloud forms, cut out.
- [ ] **Step 2: Flatten the kitchen.** `tools/film-kjokken.js` renders `prototype/produktunivers.html?p=mandelykke` with reduced motion at the plate's native size and saves the stage as one webp per crop. Must be ≤200 KB each.
- [ ] **Step 3: Wire the sketches** into `skudd.js`. Run `node tools/film-test.js` and `node tools/produkt-test.js`; expect all pass.
- [ ] **Step 4: Prepare the review.** Make a contact sheet of the shots, plus 3 s screen recordings of Helt Nøtta `rolig` vs `leken` in the hero. Send them to Lego. Commit "Nøtteverden film: sketches".
- [ ] **STOP:** Lego judges the shots and picks the Helt Nøtta variant. Record his verdict in the ledger.

### Task 5: Rough cut — STOP for Lego (gate 2)

**Files:** Modify `src/film/skudd.js` (timings, `punkt`, `dybde`), `tools/film-test.js` (only if the timings change the order checks).

- [ ] **Step 1: Tune the cuts** with the sketch art until each match point lands. Total 10–12 s.
- [ ] **Step 2: Record the film.** Use Playwright video, desktop and mobile, 1×, to the scratchpad, plus a frame strip every 0.5 s.
- [ ] **Step 3: Run both test files**; expect all pass. Commit "Nøtteverden film: rough cut". Send the videos to Lego.
- [ ] **STOP:** Lego judges pace and cuts.

### Task 6: Final art and the wing loop

**Files:**
- Create: `assets/notteverden-film/nan-film-*.webp`, `assets/notteverden-film/nan-film-bie-vinger-loop.{webm,mp4}`
- Modify: `src/film/skudd.js`, `art/notteverden-film/manifest.json`, `tools/film-test.js`

- [ ] **Step 1: Make the final art** from the approved sketches (upscale where under 2× the display size) and export within the weight rules.
- [ ] **Step 2: Make the wing loop.** Use Magnific video from the final bee still, wings only, ~1.5 s, seamless. If the lines wobble or the body moves, drop the video and note it in the manifest.
- [ ] **Step 3: Add failing checks.**
  - `mobile 390×844: no .webm/.mp4 requested`
  - `desktop 1440×900: a video element plays in shot bie`
  - `mobile film bytes (sum of requests under assets/notteverden-film/) printed; FAIL above 1.2 MB`
  - `every file under assets/notteverden-film/ (not skisse/) ≤200 KB except the video`
- [ ] **Step 4: Implement the video rule.** Only with `innerWidth ≥ 1024`, no saveData, and `effectiveType` "4g" or unknown. The still is underneath and the video fades in when it can play.
- [ ] **Step 5: Run both test files**; expect all pass. Run the codex QA (section 13) and note the result in the manifest. Commit "Nøtteverden film: final art and wing loop".

### Task 7: Staging — STOP for Lego (go-live)

**Files:**
- Create: `webflow/notteverden-film/README.md` (what goes where, how to roll back)
- Modify (Webflow via MCP, staging only): Nøtteverden page custom code. Head: `webflow/notteverden-film/head.html`. Before `</body>`: `<script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/dist/notteverdenfilm.min.js" defer></script>`, set `NAN_FILM_BASE` to the same commit.

- [ ] **Step 1: Read the guide.** Call `webflow_guide_tool` with no arguments, then the categories for page custom code.
- [ ] **Step 2: Add the code** to the staging page only.
- [ ] **Step 3: Run the checks against staging.** Add `--url` support to `tools/film-test.js`, like produkt-test, then run `node tools/film-test.js $SCRATCH/film --url https://nottanrop-staging.webflow.io/notteverden` and expect a pass.
- [ ] **Step 4: Recommend the eager hero image to Lego.** The live hero `img.nh-nv__img` has `loading="lazy"`. Recommend `eager`: it's the first picture on the page and the film's last frame. Change it only on his yes.
- [ ] **Step 5: Commit** "Nøtteverden film: staging".
- [ ] **STOP:** Lego watches it on staging; publish only on his yes.

### Task 8: Lessons back into the system

- [ ] **Step 1: Update the docs.** Add a "Film" section to `README.md` (files, how to retime a shot, how to add a shot). Add any codex lessons to the art-direction notes in the spec. Commit.
