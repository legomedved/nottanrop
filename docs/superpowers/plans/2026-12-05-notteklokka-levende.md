# Nøtteklokka, alive: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static Dagklokka with a living clock. Night is at the top. The face rests in two inks and colour
comes alive where the hand points. A moon rides the hand above the horizon and the sun's glitter below it. The hand
can be dragged, snaps to the dots and swings home to the real Oslo time.

**Architecture:**
- **New modules beside the static clock**, which stays untouched until the switch:
  - `src/notteklokka-tid.js`: pure time and geometry
  - `src/notteklokka-lys.js`: the canvas light
  - `src/notteklokka.js`: the mount and the interaction
  - `src/klokke-tekst.js`: the line's words
- **Its own gate** (`levendeKlokke`) chooses the living or the static clock in `boot()`.
- **Its own build entry** lets the clock be embedded anywhere later.
- **The art** comes from one script, which also measures the case window and writes it into the code.

**Tech Stack:**
- vanilla ES modules bundled by esbuild (IIFE)
- Canvas 2D
- SVG for the dots and the hand
- Python + PIL for the art
- Playwright and `node --test` for the tests
- Magnific for the paintings
- Webflow MCP for the staging pin

**Spec:** `docs/superpowers/specs/2026-12-05-notteklokka-levende-design.md` (approved by Lego, 5 Dec: «lovely»). It builds
on `docs/superpowers/specs/2026-12-05-dagklokka-design.md`.

## Global Constraints

- **Dial:** midnight at the top, clockwise; angle = hours / 24 × 360°. 06 right (east), 12 bottom, 18 left (west).
- **Time:** `Intl.DateTimeFormat` with `timeZone: "Europe/Oslo"`, via `osloTid` in `src/dagklokka.js` (reuse it, don't
  copy it).
- **Colour:**
  - The rest state is a duotone between brown-darkest `#1b1108` and cream `#fbf7f3`, computed in the browser.
  - The beam is full colour along the hand and fades to grey about 30° each way.
  - The trail fades in about 1.5 s.
- **Moon and sun:**
  - The moon is above the horizon (18 → 00 → 06), about 0.62 of the radius out.
  - The glitter is below it (06 → 12 → 18).
  - A low sun sits at the 06 and 18 crossings.
  - No moon phases, no numerals, no sound.
- **Hand:**
  - It snaps to the 24 hour dots (15°) and gives a 6–10 ms `navigator.vibrate` tick where supported.
  - After about 2.5 s untouched it swings home the short way, in about 1.2 s.
  - It is a focusable `role="slider"` (0–23): arrows move ±1 h, Home goes to now.
  - Only the grip (≥ 44 px) has `touch-action: none`.
- **Reduced motion:** dragging still works. The hand jumps home, the trail doesn't linger and there is no shimmer.
- **Names:**
  - light in Space Mono small caps, jar in Recoleta Bold, one size and one colour
  - aligned to the side facing the case, all at one distance from it
  - two marks only: an orange underline on the light the hand is in (at rest, now), and a small filled dot plus
    `aria-current` on this page's jar
  - no offset shadow
- **Line:**
  - Now: «Klokka er HH:MM ved Oslofjorden.» + the light's sentence.
  - Peek: «Klokka HH ved Oslofjorden.» + the same sentence.
  - It never links to the page it is on; on the own jar's light it points on to the next jar.
- **Weight:** colour face ≤ 150 KB, case ≤ 120 KB, moon + glitter + sun ≤ 40 KB together; the grey face is never
  downloaded.
- **Performance:**
  - The canvas is the displayed size × devicePixelRatio, capped at 2.
  - It redraws only while moving or fading, and once a minute at rest.
  - It is paused while off screen or while the tab is hidden.
- **Fallback (no canvas, a tainted canvas or an error):** the static colour face, with the hand at the real time.
- **Gate:**
  - Inside `aktiv()` (staging only), the living clock shows only with `?klokke=levende` or
    `window.NAN_KLOKKE_LEVENDE = true`, until Lego approves the art proof.
  - After that, `LEVENDE_STANDARD = true` makes it the default on staging.
- **Brand:**
  - codex inks only; brown-darkest, never `#000`; paper never white
  - no lettering on the art
  - no caption dating the clock
  - every sentence free of new claims
  - no "økologisk"/"øko"/"bio"
  - no competitors
- **Coordination:**
  - The clock stays a `nan-pu-seksjon` (never a "section-produkt" class), above `section.nan-relatert`.
  - It doesn't restyle `.produkt-kort`.
  - Tell the cards session (session_01GhPPTXy1J4dFfmbB6x9SUr) before staging.
- **Stops:** the art proof and the words are shown to Lego and approved before they reach staging (Task 6).
  Production publish and CMS publish happen only on Lego's own yes.
- **Commits:**
  - branch `claude/gifted-cori-i45i0c`, no model names
  - footer:
    ```
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01GhPPTXW6o6YW7BgApUfD8r
    ```

## Review Focus

1. **A drag that ends badly** (pointer released outside the page, `pointercancel`, the window loses focus mid-drag).
   The hand must not stay "held"; it swings home as usual. Pinned in Task 5.
2. **A minute tick while the hand is held or swinging home.** The tick must not pull the hand from under the reader.
   The real time updates quietly and the swing lands on the new minute. Pinned in Task 5.
3. **A canvas that can't read its picture** (tainted by a missing CORS header, or `getImageData` throwing). The clock
   falls back to the static colour face with a working hand, and there is no page error. Pinned in Task 3. On staging,
   jsDelivr sends `access-control-allow-origin: *` (checked 5 Dec), so images load with `crossOrigin = "anonymous"`.
4. **The phone turned or the window resized mid-use** (size and DPR change). The canvas re-sizes, and face, dots and
   pivot stay on one centre. Pinned in Task 4.
5. **The face image failing to load** (404 or blocked). There's no blank disc and no error: hand, dots, names and line
   still work over the case's own paper. Pinned in Task 4.

---

### Task 1: Time and geometry for the turned dial

**Files:**
- Create: `src/notteklokka-tid.js`, `src/aktiv.js`
- Modify: `src/produktunivers.js` (import `aktiv` from `./aktiv.js` instead of defining it; re-export it)
- Test: `tools/notteklokka.test.mjs` (new)

**Interfaces:**
- Consumes: `osloTid(d) → {t, hhmm}`, `lysVed(t)`, `nesteLys(slug)` from `src/dagklokka.js`; `TIMER` from `src/timer.js`.
- Produces:
  - `vinkelNatt(t: number) → number` (degrees, 0–360, midnight 0)
  - `timeFraVinkel(a: number) → number` (whole hour 0–23, nearest dot)
  - `himmellegeme(t: number) → {maane: number, glitter: number, sol: number}` (weights 0–1)
  - `levendeKlokke(loc: Location, w: Window) → boolean`
  - `LEVENDE_STANDARD: boolean` (false)
  - `aktiv(loc, w) → boolean`, moved unchanged to `src/aktiv.js`

- [ ] **Step 1: Write the failing tests** in `tools/notteklokka.test.mjs`:
```js
test("vinkelNatt: midnight top, clockwise", () => {
  assert.equal(vinkelNatt(0), 0); assert.equal(vinkelNatt(6), 90); assert.equal(vinkelNatt(12), 180); assert.equal(vinkelNatt(18), 270);
  assert.ok(Math.abs(vinkelNatt(23 + 45 / 60) - 356.25) < 1e-9);
});
test("timeFraVinkel: nearest dot, wrapping", () => {
  assert.equal(timeFraVinkel(0), 0); assert.equal(timeFraVinkel(97), 6); assert.equal(timeFraVinkel(353), 0); assert.equal(timeFraVinkel(-15), 23);
});
test("himmellegeme: moon by night, glitter by day, sun at the crossings", () => {
  assert.deepEqual(himmellegeme(0), { maane: 1, glitter: 0, sol: 0 });
  assert.deepEqual(himmellegeme(12), { maane: 0, glitter: 1, sol: 0 });
  assert.deepEqual(himmellegeme(6), { maane: 0.5, glitter: 0.5, sol: 1 });
  assert.deepEqual(himmellegeme(5.5), { maane: 0.75, glitter: 0.25, sol: 0.5 });
  assert.deepEqual(himmellegeme(18.5), { maane: 0.75, glitter: 0.25, sol: 0.5 });
  assert.deepEqual(himmellegeme(17.5), { maane: 0.25, glitter: 0.75, sol: 0.5 });
});
test("levendeKlokke: flag, URL, default off", () => {
  const L = (s) => ({ hostname: "nottanrop-staging.webflow.io", protocol: "https:", search: s });
  assert.equal(levendeKlokke(L(""), {}), false);
  assert.equal(levendeKlokke(L("?klokke=levende"), {}), true);
  assert.equal(levendeKlokke(L(""), { NAN_KLOKKE_LEVENDE: true }), true);
  assert.equal(levendeKlokke(L("?klokke=levende"), { NAN_KLOKKE_LEVENDE: false }), false);
});
```

- [ ] **Step 2: Run** `node --test tools/notteklokka.test.mjs`. Expected: FAIL (module not found).

- [ ] **Step 3: Implement the functions in `src/notteklokka-tid.js` and move `aktiv` to `src/aktiv.js`.**
  - `himmellegeme` is linear inside ±1 h of 06 and 18, using circular hour distance:
    - within 1 h of 06, `glitter = (d + 1) / 2`, where `d = t − 6`
    - within 1 h of 18, `glitter = (1 − d) / 2`, where `d = t − 18`
    - in both windows `maane = 1 − glitter` and `sol = 1 − |d|`
    - outside them, night `{1, 0, 0}` and day `{0, 1, 0}`
  - `levendeKlokke`:
    - `w.NAN_KLOKKE_LEVENDE` if it is a boolean
    - else `new URLSearchParams(loc.search).get("klokke") === "levende"`
    - else `LEVENDE_STANDARD`

- [ ] **Step 4: Run** `node --test tools/notteklokka.test.mjs tools/dagklokka.test.mjs` and
  `TZ=Asia/Tokyo node --test tools/notteklokka.test.mjs`. Expected: all pass.

- [ ] **Step 5: Commit**
  - add `src/notteklokka-tid.js src/aktiv.js src/produktunivers.js tools/notteklokka.test.mjs`
  - message: «Nøtteklokka: time and geometry for the turned dial»

### Task 2: The window, measured from the art

**Files:**
- Create: `tools/notteklokka-kunst.py` (subcommand `maal` now; `bygg` in Task 6)
- Create: `src/notteklokka-vindu.json` (written by the script)
- Test: `tools/notteklokka.test.mjs`

**Interfaces:**
- Produces: `src/notteklokka-vindu.json` = `{"x": number, "y": number, "r": number}`, as fractions of the case image.
  - x and y are the centre of the case's fully transparent window.
  - r is half its mean width and height.
  - Imported by `src/notteklokka.js` (esbuild bundles JSON).
- `KUNST` in `src/notteklokka.js` (Task 4) names the case file the measurement belongs to.

- [ ] **Step 1: Write the failing test**, «art: the window in the code is the window in the case».
  - Run `python3 -I tools/notteklokka-kunst.py maal <case.webp>` and parse its JSON.
  - Assert that each of x, y and r equals `src/notteklokka-vindu.json` within 0.0005.
  - Assert x within 0.0005 of 0.4905 for today's case (the 5 Dec measurement).
- [ ] **Step 2: Run** `node --test tools/notteklokka.test.mjs`. Expected: FAIL (script missing).
- [ ] **Step 3: Implement `maal`.**
  - Alpha == 0 pixels inside the case's central 60 % are the window.
  - Print `{"x","y","r"}` to 4 decimals.
  - `--skriv` writes `src/notteklokka-vindu.json`.
  - Run it with `--skriv` on `assets/produktunivers/klokke/nan-ill-dagklokka-kasse-960.webp`.
- [ ] **Step 4: Run** the test. Expected: PASS.
- [ ] **Step 5: Commit** «Nøtteklokka: the case window is measured, not typed».

### Task 3: The light on canvas

**Files:**
- Create: `src/notteklokka-lys.js`
- Test: `tools/notteklokka.test.mjs` (duotone), `tools/produkt-test.js` (pixels in a browser)

**Interfaces:**
- Consumes: `himmellegeme` (Task 1).
- Produces:
  - `duotone(src: ImageData) → ImageData`
    - luminance `L = 0.2126 R + 0.7152 G + 0.0722 B` (0–1)
    - output = `#1b1108 × (1 − L) + #fbf7f3 × L`
    - alpha kept
  - `lagLys(canvas: HTMLCanvasElement, farge: HTMLImageElement, sprites: {maane?: HTMLImageElement, glitter?: HTMLImageElement, sol?: HTMLImageElement}, opts: {reduce: boolean, snu?: boolean}) → {tegn(a: number, t: number, ms: number): boolean, storrelse(): void, ok: boolean}`
    - `tegn` paints at hand angle `a`, hour `t` and timestamp `ms`. It returns true while the trail still fades.
    - `ok` is false when the picture can't be read (tainted). The caller then shows the fallback.
    - `snu: true` rotates the placeholder face 180°, until Task 7's art arrives.
  - Missing sprites are drawn as plain ink placeholders: a cream disc for the moon, cream streaks for the glitter and
    an orange half-disc for the sun.
  - The beam is full colour within ±8° of `a` and falls smoothly to 0 at ±30°, over the whole radius.
  - The trail keeps the light map and multiplies it by `exp(−dt / 0.4 s)` each frame. With `reduce`, it clears each
    frame instead.
  - The moon and glitter centres lie on the hand's line at 0.62 of the face radius, drawn with their `himmellegeme`
    weights as alpha. The sun is drawn on the horizon line at the 06 or 18 edge.

- [ ] **Step 1: Write the failing tests.**
  - Unit: «duotone: black → ink, white → cream, mid grey between, alpha kept». Use a 3-pixel ImageData stub `{data,
    width, height}` and check exact bytes.
  - Browser test, on the prototype with `&klokke=levende`, desktop, clock pinned at 2026-12-05T22:45:00Z (23:45 Oslo):
    - the canvas pixel on the hand line at 0.5 radius has saturation > 0.25
    - the pixel at 120° from the hand has saturation < 0.06
    - after `settTime(12)` and 300 ms, the 23:45 spot still has saturation > 0.1
    - after a further 2 s, it is below 0.06
    - with reduced motion, the old spot is below 0.06 at once
  - Tainted canvas test: route the face image to a cross-origin URL without CORS. Expect `ok === false`, the
    `.nan-nkl_reserve` image visible, and no page error.
  - Saturation is `(max − min) / max` of the RGB.
- [ ] **Step 2: Run** `node --test tools/notteklokka.test.mjs`. Expected: FAIL. (The browser checks fail in Task 4's run,
  because the mount doesn't exist yet: write them now, and expect them to fail until Task 4.)
- [ ] **Step 3: Implement `duotone` and `lagLys`.**
  - Draw order: the duotone face, then the colour face through the light map (`destination-in` on an off-screen
    canvas), then the sprites.
  - Run the duotone once per size, and cache it.
- [ ] **Step 4: Run** the unit tests. Expected: PASS.
- [ ] **Step 5: Commit** «Nøtteklokka: the light — duotone at rest, colour where the hand points, a fading trail».

### Task 4: The mount: face, dots, hand, names, line, gate, embed

**Files:**
- Create: `src/notteklokka.js`, `src/notteklokka.css`, `src/klokke-tekst.js`, `src/notteklokka-embed.js`
- Modify:
  - `src/produktunivers.js` boot: `levendeKlokke(location, window) ? monterNotteklokka : monterKlokke`, same arguments
  - `package.json`: `build:klokke` = esbuild `src/notteklokka-embed.js` → `dist/notteklokka.min.js`; add it to `build`
  - `prototype/produktunivers.html`: nothing needed, because the gate reads `?klokke=levende`
- Test: `tools/produkt-test.js`, `tools/notteklokka.test.mjs`

**Interfaces:**
- Consumes: Tasks 1–3; `osloTid`, `lysVed`, `nesteLys`, `genitiv` from `src/dagklokka.js`.
- Produces:
  - `monterNotteklokka(mount: Element, egenSlug: string|null, base: string, opts?: {naa?: () => Date}) → {oppdater(): void, stopp(): void, settTime(h: number): void, slipp(): void, tilstand(): {modus: "hvile"|"holdt"|"hjem", time: number}}`
    - The return value is stored on `mount.__nanKlokke`.
    - `settTime` behaves like a drag to hour `h`.
    - `slipp` behaves like releasing the hand.
  - `klokkeLinje(t: number, hhmm: string, egenSlug: string|null, modus: "naa"|"titt") → {tid: string, tekst: string, lenke: {navn: string, slug: string}|null}`
    - in `src/klokke-tekst.js`
    - `SETNING: {[slug]: string}` holds placeholders: today's lys phrasing («Nå er det skumring: »)
    - the approved words come in Task 7
  - `KUNST = {skive, kasse, maane?, glitter?, sol?, snu}` (paths under `assets/produktunivers/klokke/`)
    - until Task 7: today's face with `snu: true`, today's case, no sprites
  - DOM: `.nan-nkl` > `.nan-nkl_scene` > `.nan-nkl_ur[role=img]` holding:
    - `canvas.nan-nkl_lerret`
    - `img.nan-nkl_reserve`
    - `svg.nan-nkl_prikker` (24 studs)
    - `img.nan-nkl_kasse`
    - `svg.nan-nkl_viser`
    - `.nan-nkl_grep[role=slider][tabindex=0]`
  - Then `ol.nan-nkl_navn > li.nan-nkl_glass[data-side] > a`, with `.is-lys-naa` (underline) and `.is-egen` (dot) on
    the li, `aria-current="page"` on the own jar's a.
  - Then `p.nan-nkl_linje`, built once, its text nodes and link updated in place.
  - Embed: `src/notteklokka-embed.js` mounts on every `[data-nan-klokke]` when `aktiv()`, with `egenSlug = null`.

- [ ] **Step 1: Write the failing browser tests** in `tools/produkt-test.js`. Add a `levende` block: desktop 1440, phone
  390 and 320, Tokyo time zone, clock pinned at 2026-12-05T22:45:00Z. Checks:
  - «nøtteklokka: the hand at Oslo 23:45 points at 356.25°» (`data-vinkel` on the `svg.nan-nkl_viser`)
  - «nøtteklokka: one centre» — the centres of the canvas box, the dot ring's bounding box and the pivot `circle`
    are within 0.5 px of the case window centre, computed from `notteklokka-vindu.json` × case box, at 1440, 390 and
    320 px. Then again after `setViewportSize` from 1440 to 1100 (Review Focus 4).
  - «nøtteklokka: names on the turned dial»:
    - Cashewdrøm's li has data-side "o" (top) or "h"
    - Cashewdrøm med jordbær's li has "n" (bottom)
    - Mandelykke's li has "v" (left)
  - «nøtteklokka: two marks only»:
    - exactly one `.is-lys-naa` (Cashewdrøm at 23:45)
    - exactly one `[aria-current=page]` (this jar)
    - computed `text-shadow` is "none" on every jar name
  - «nøtteklokka: one type system»: every light label has the same font-family and font-size; every jar name has the
    same font-family and font-size.
  - «nøtteklokka: names on screen, none on the case, taps ≥ 44 px, no sideways scroll at 320».
  - «nøtteklokka: names at one distance» (desktop 1440): every name box's nearest edge is the same distance from the
    case's circle, ± 4 px.
  - «nøtteklokka: the line» starts «Klokka er 23:45 ved Oslofjorden.», and its link isn't this page.
  - «nøtteklokka: the face fails, the clock still works»: route the face to abort. Expect no page error, the hand and
    24 dots and 6 links present, and the line filled (Review Focus 5).
  - «nøtteklokka: gate»: without `klokke=levende`, `.nan-klokke` shows and `.nan-nkl` doesn't.
  - Task 3's pixel checks.
  - The existing place checks also run in the `levende` block (above the cards, same paper).
  - Unit test «klokkeLinje: now and peek voices, never this page»:
    - now: «Klokka er 23:45 ved Oslofjorden.»
    - peek: «Klokka 06 ved Oslofjorden.»
    - on the own jar's light, the link is `nesteLys(egen)`
    - with `egenSlug = null`, the link is the light's own jar
- [ ] **Step 2: Run**
  `NAN_JQUERY=$S/jq/package/dist/jquery.min.js node tools/produkt-test.js $S/nk4` and
  `node --test tools/notteklokka.test.mjs`. Expected: the new checks FAIL; the existing ones pass.
- [ ] **Step 3: Implement.**
  - Studs:
    - radius 0.86 of the face radius
    - large at 00, 06, 12 and 18
    - cream fill, `#1b1108` edge, a 2 px down-right ink plate
  - The face circle is the window radius × 1.04, so it tucks under the rim.
  - The names keep `plass()`'s logic on the turned angle (`vinkelNatt`).
  - Phone list order follows the dial clockwise from midnight.
  - The CSS lives in `src/notteklokka.css` (imported as text and injected once, like `nottekart`), with the
    `.nan-nkl` prefix only.
  - Canvas size: the displayed size × DPR, capped at 2.
  - A ResizeObserver handles re-sizing. An IntersectionObserver and `visibilitychange` pause the drawing loop.
- [ ] **Step 3b: Build** with `npm run -s build:produkt && npm run -s build:klokke`.
- [ ] **Step 4: Run** both commands from Step 2 for mandelykke and `--slug sunntella`. Expected: all checks pass.
- [ ] **Step 5: Commit** «Nøtteklokka: the mount — one centre, studs, the turned names, the line, behind its own switch».

### Task 5: Turning the hand

**Files:**
- Modify: `src/notteklokka.js`
- Test: `tools/produkt-test.js`

**Interfaces:**
- Consumes: Task 4's mount and `tilstand()`.
- Produces: the modes `hvile` → `holdt` (pointer down or key) → `hjem` (2.5 s after release or last key) → `hvile`.
  - `hjem` animates the short way round over 1.2 s (ease-in-out). With reduced motion it jumps.
  - Constants: `GREP_MIN_PX = 44`, `SNAP_GRADER = 15`, `HVILE_MS = 2500`, `HJEM_MS = 1200`, `TIKK_MS = 8`.

- [ ] **Step 1: Write the failing browser tests** (desktop and 390 phone, clock pinned at 22:45Z):
  - «nøtteklokka: drag snaps to a dot».
    - Drag the grip with `page.mouse` from the hand to the point at 100° on the face.
    - Expect `tilstand()` `{modus: "holdt", time: 7}` and `data-vinkel` 105.
    - Expect `aria-valuenow` 7 and `aria-valuetext` to contain «morgen» and «Sunntella».
    - Expect the line to start «Klokka 07 ved Oslofjorden.» and `.is-lys-naa` to be on Sunntella.
  - «nøtteklokka: swings home». After mouse up and `clock.fastForward(2600)`, then `fastForward(1300)`: expect
    `tilstand().modus` "hvile" and the angle at the real time.
  - «nøtteklokka: keyboard». Focus the grip, press ArrowRight twice: expect time 1. Press Home: the real time.
  - «nøtteklokka: a drag that ends badly comes home» (Review Focus 1). Dispatch `pointercancel` mid-drag, then
    fastForward 4 s: expect "hvile" at the real time. Repeat with a `blur` on window.
  - «nøtteklokka: the minute ticks under a held hand» (Review Focus 2). Hold at 07, fastForward 60 s while held: the
    angle stays at 105. Release and fastForward 4 s: the angle is the new real time (23:46 → 356.5).
  - «nøtteklokka: reduced motion jumps home» (`reducedMotion: "reduce"` context). After release and 2.6 s, the angle
    is at the real time with no intermediate value seen 100 ms earlier.
  - «nøtteklokka: the page still scrolls past». On the 390 phone, a touch swipe (CDP `Input.dispatchTouchEvent`)
    starting on the face 30 % away from the hand moves `scrollY` by > 100. The grip's computed `touch-action` is
    "none", and the face's isn't.
  - «nøtteklokka: vibrate tick». Stub `navigator.vibrate` and record its calls. A drag across 3 dots gives 3 calls of
    6–10 ms.
- [ ] **Step 2: Run** the browser tests. Expected: the new checks FAIL.
- [ ] **Step 3: Implement.**
  - Use Pointer Events with `setPointerCapture` on the grip.
  - The grip is an absolutely placed element over the hand's length, rotated with it, at least 44 px wide.
  - Get the angle with `atan2` from the pivot, snapped with `timeFraVinkel`.
  - While `holdt` or `hjem`, the minute tick updates the stored real time but doesn't move the hand.
  - `lostpointercapture`, `pointercancel` and window `blur` all count as release.
- [ ] **Step 4: Run** the browser tests (mandelykke and sunntella) and the unit tests. Expected: all pass.
- [ ] **Step 5: Commit** «Nøtteklokka: a hand to turn — snap, tick, keys, and home again».
- [ ] **Step 6: Staging behind the flag.** Follow the routine in Task 7 Step 4; the static clock stays the default.
  - Send the cards session one line: the living clock is on staging behind `?klokke=levende`, in the same place, with
    no change near their section.
  - Expected: all staging checks pass with and without the flag.

### Task 6: Proofs for Lego: the paintings and the words (STOP)

**Files:**
- Modify: `tools/notteklokka-kunst.py` (subcommand `bygg DIR OUT`)
- Create:
  - `docs/produktunivers/notteklokka-tekst.md`
  - `docs/produktunivers/notteklokka-proof-*.jpg` (gitignored, sent to Lego)
- Test: `tools/notteklokka.test.mjs` (weights and window)

**Interfaces:**
- Produces, in `assets/produktunivers/klokke/`:
  - `nan-ill-notteklokka-skive-960.webp` (≤ 150 KB, 960²)
  - `nan-ill-notteklokka-kasse-960.webp` (≤ 120 KB, alpha)
  - `nan-ill-notteklokka-maane-160.webp`, `-glitter-320.webp`, `-sol-160.webp` (≤ 40 KB together, alpha)
  - a fresh `src/notteklokka-vindu.json` (via `maal --skriv` on the new case)

- [ ] **Step 1: Write the failing tests.**
  - «art (alive): budgets», using each file's size.
  - «art (alive): the face has no painted sun, moon or numerals». No more than 0.2 % of pixels in the top half are
    brighter than L 0.92 (the painted sun was the brightest blob).
  - «art (alive): night above, day below». The mean luminance of the top 20 % of the face is less than 0.6 × that of
    the bottom 20 %.
  - The Task 2 window test, on the new case.
- [ ] **Step 2: Run** the tests. Expected: FAIL (files missing).
- [ ] **Step 3: Paint in Magnific.**
  - **The face.** Use the codex style block. References: the current face `SyEqxfVUb8` and the turned-lights brief
    (spec §2.2). The prompt asks for:
    - the same fjord, horizon level
    - night sky at the top, bright day water at the bottom
    - mist on the right, dusk on the left
    - no sun, no moon, no numerals or dots
  - **The moon, the glitter road and the low sun.** Separate subjects on a flat key colour, then cut out.
  - **The case.** Retouch `huYVBc9vqL`:
    - repaint the inner rim with no pale ring
    - trim the cashew leaf off the window edge
  - Record every Magnific id in the header of `tools/notteklokka-kunst.py`.
- [ ] **Step 4: Build.** Run `python3 -I tools/notteklokka-kunst.py bygg DIR assets/produktunivers/klokke`, then
  `maal --skriv` on the new case.
- [ ] **Step 5: Run** the tests. Expected: PASS.
- [ ] **Step 6: Draft the words** in `docs/produktunivers/notteklokka-tekst.md`.
  - Six sentences, one per light:
    - each drawn from that jar's approved `*-tekst.md`, naming its source line
    - matcha and jordbær are new, with no facts
    - each checked against the brand rules
  - Two or three Norwegian forms of «nut o'clock».
  - The two voices shown at three example times.
- [ ] **Step 7: Proof.**
  - Render the prototype with the new art (`KUNST` pointed at the new files locally, not committed): desktop and
    phone, at 23:45, 06:00, 12:00 and 18:00, and one drag mid-trail.
  - Send the proofs and the words to Lego.
  - **STOP until Lego approves the art and the words.** Record his words verbatim in the ledger.
- [ ] **Step 8: Commit** the art, the script and the text doc: «Nøtteklokka: the turned face, moon, glitter and sun;
  the retouched case; the words (proof)».

### Task 7: The approved clock on staging

**Files:**
- Modify:
  - `src/notteklokka.js` (`KUNST` → the new files, `snu: false`)
  - `src/klokke-tekst.js` (`SETNING` → Lego's approved words, verbatim)
  - `src/notteklokka-tid.js` (`LEVENDE_STANDARD = true`)
- Test: `tools/produkt-test.js`, `tools/notteklokka.test.mjs`

- [ ] **Step 1: Write the failing tests.**
  - «nøtteklokka: the approved words» — `klokkeLinje` at 23:45 for mandelykke equals the approved sentence, exactly.
  - «gate: the living clock is the default on staging; NAN_KLOKKE_LEVENDE=false still shows the static one».
- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Make the three changes**, then build with `npm run -s build`.
- [ ] **Step 4: Run** all local tests (mandelykke and sunntella), then the staging routine:
  1. push, and check jsDelivr with `curl` + `cmp` on `dist/produktunivers.min.js`
  2. `openssl dgst -sha384 -binary dist/produktunivers.min.js | openssl base64 -A`
  3. on the product template (page 6afa8f2411b585310e04fef9, footer): `get_page_freeform_code`, then
     `set_page_freeform_code`, changing only the produktunivers hash and integrity
  4. `publish_site` with `customDomains: []` and `publishToWebflowSubdomain: true`
  5. wait for the hash on `/produkt/mandelykke`
  6. run `produkt-test.js --url …` for mandelykke, cashewdrom and sunntella

  Expected: all pass.
- [ ] **Step 5: Commit**, then show Lego the staging link and screenshots.
  - Ping the cards session that the living clock is now the default on staging.
  - Nothing goes live without Lego's own yes in this session.
