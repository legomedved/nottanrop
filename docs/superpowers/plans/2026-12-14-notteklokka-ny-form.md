# Nøtteklokka, new form: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the living clock into its approved new form. Sun and moon travel their own arcs behind the treeline. One rolling nut replaces the six names. A ring of six accent arcs links to the jars. One still text block sits beside the clock on desktop and under it on phones.

**Architecture:** Three new pure modules, all plain maths with no DOM, tested in node:
- zones: `notteklokka-soner.js`
- sky: `notteklokka-himmel.js`, with the traced treeline in `notteklokka-horisont.json`
- track: `notteklokka-bane.js`

The canvas light (`notteklokka-lys.js`) swaps its old sky for the new one. The mount (`notteklokka.js`) drops the six names and their placement code, and adds the ring, the nut and the text block. The block's words change only when the hand is parked. Everything else in the mount stays: hand, drag, keys, swing home, fallbacks.

**Tech Stack:** ES modules bundled by esbuild (`npm run build:klokke`, `build:produkt`), node `--test` for the units, Playwright (`tools/produkt-test.js`) against local builds on the staging page.

**Spec:** `docs/superpowers/specs/2026-12-07-notteklokka-ny-form-design.md`. Approved by Lego on 14 Dec 2026, building on `2026-12-05-notteklokka-levende-design.md`. The approved proof is `.superpowers/spike/klokke-proof.html` (gitignored scratch); its constants are copied into this plan where they're needed.

## Global Constraints

- Staging only. Go-live is on HOLD. Publish staging with `customDomains: [], publishToWebflowSubdomain: true`. Never publish to production.
- Type: DM Mono, the Webflow font `Dmmono`, weight ≤ 500, stack `Dmmono, "DM Mono", ui-monospace, monospace`. Jar names in `Recoleta`. Never Space Mono.
- Lego's words are verbatim: `SETNING` in `src/klokke-tekst.js` and the own-hour sentence. No new words beyond the zone labels and the jar names.
- The clock section is full-bleed. Never give it a class containing `section-produkt`. No `nan-drips`.
- Colours are brand tokens only. The ink is `#1b1108`, never black. The paper is `#fbf7f3`.
- Zones are what `lysVed(t)` returns. At an exact edge the earlier zone wins (18:00 is gyllen time), so a zone runs from `fra` (exclusive) to `til` (inclusive).
- Reduced motion: the nut does not roll and swaps instantly. There's no swing home (as now) and no trail (as now).
- Before staging anything near the related cards (`relatert`), message the cards session (session_01GhPPTXy1J4dFfmbB6x9SUr).
- Commits end with the session footer. No model names in commits or code.
- After every build, restore `dist/butikkart.min.js` with `git checkout`. Commit only the dist files this work changed.

## Review Focus

1. **Hour exactly on a zone edge (07:00, 18:00):** the label, nut, arc highlight and `aria-valuetext` all name the same zone, the one `lysVed` names. Tested in Task 1 (`soner agree with lysVed at every quarter hour and at the edges`).
2. **Dragging across an edge and back within one frame:** at most one nut is visible once the swap settles, and no leftover "tipping out" nuts pile up in the DOM. Tested in Task 4 (`nut swap leaves one nut`).
3. **Keyboard user tabbing the arcs:** each arc is a focusable link with the jar's name as its accessible name, and its tooltip shows on focus. This page's own arc carries `aria-current="page"`. Hit area ≥ 24 px. Tested in Task 4.
4. **Phone at 320 px:** the ring and nut sit outside the case without sideways scroll, and the block sits under the clock. Tested in Task 5.
5. **The face never loads, or the canvas is tainted:** the reserve face, ring, nut and block still work, and there are no page errors. Tested in Task 5 (the existing fallback check, kept).

---

### Task 1: Zones, with accent colour and nut

**Files:**
- Modify: `src/timer.js`. Add `aksent` and `nott` to each TIMER entry:
  - sunntella `#E23C2E`, `hasselnott`
  - cashewdrom-med-matcha `#7FA233`, `matcha`
  - cashewdrom-med-jordbaer `#E2506E`, `jordbaer`
  - pistasjel `#B8BE6E`, `pistasj`
  - mandelykke `#FF7A2A`, `mandel`
  - cashewdrom `#98B8AF`, `cashew`

  These are the colours in Lego's approved proof. Mandelykke, Sunntella and Cashewdrøm match `aksent` in `src/produkter.js`.
- Create: `src/notteklokka-soner.js`
- Test: `tools/notteklokka.test.mjs`

**Interfaces:**
- Produces: `SONER: Array<{slug, navn, lys, fra, til, aksent, nott}>`, ordered clockwise from midnight (cashewdrom first). `fra` and `til` are hours derived from the TIMER dial midpoints: 22.5/3.5, 3.5/7, 7/10.5, 10.5/14.5, 14.5/18, 18/22.5.
- Produces: `soneVed(t: number) → sone`, which is the SONER entry whose slug equals `lysVed(t).slug`.
- Produces: `etikett(sone) → string`, lower case, for example `"skumring · 18–22.30"` or `"natt · 22.30–03.30"`. CSS sets the capitals.
- Produces: `NOTT_SRC(nott) → "assets/nan-ill-<nott>-160.webp"`, relative to the base.

- [ ] **Step 1: Write the failing tests** in `tools/notteklokka.test.mjs`:
  ```js
  test("soner: six, clockwise from midnight, edges from the dial midpoints", () => {
    assert.deepEqual(SONER.map((s) => [s.slug, s.fra, s.til]), [["cashewdrom", 22.5, 3.5], ["cashewdrom-med-matcha", 3.5, 7], ["sunntella", 7, 10.5],
      ["cashewdrom-med-jordbaer", 10.5, 14.5], ["pistasjel", 14.5, 18], ["mandelykke", 18, 22.5]]);
  });
  test("soner agree with lysVed at every quarter hour and at the edges", () => {
    for (let t = 0; t < 24; t += 0.25) assert.equal(soneVed(t).slug, lysVed(t).slug, "t=" + t);
    assert.equal(soneVed(18).slug, "pistasjel"); assert.equal(soneVed(7).slug, "cashewdrom-med-matcha");
  });
  test("etikett: Norwegian zone hours", () => {
    const e = (s) => etikett(SONER.find((z) => z.slug === s));
    assert.equal(e("mandelykke"), "skumring · 18–22.30"); assert.equal(e("cashewdrom"), "natt · 22.30–03.30"); assert.equal(e("sunntella"), "morgen · 07–10.30");
  });
  test("every zone has a brand accent and a nut sprite on disk", () => {
    for (const s of SONER) { assert.match(s.aksent, /^#[0-9A-F]{6}$/); assert.ok(existsSync(NOTT_SRC(s.nott)), s.nott); }
  });
  ```
- [ ] **Step 2: Run** `node --test tools/notteklokka.test.mjs`. Expected: FAIL, because `notteklokka-soner.js` doesn't exist yet.
- [ ] **Step 3: Implement** `src/notteklokka-soner.js`. Derive `fra` and `til` by sorting the TIMER dials and taking the midpoints. Never hard-code the hours. Format each hour as `HH` or `HH.MM`.
- [ ] **Step 4: Run** `node --test tools/notteklokka.test.mjs`. Expected: all pass.
- [ ] **Step 5: Commit** `src/timer.js src/notteklokka-soner.js tools/notteklokka.test.mjs`, with the message "Nøtteklokka: six zones with accent and nut".

### Task 2: Sky on arcs (sun drawn in code, moon sprite, behind the treeline)

**Files:**
- Create: `src/notteklokka-horisont.json`. It holds the proof's 25 RIDGE points divided by 960, as `[[x, y], …]`, fractions of the face box:
  `[0,432],[40,436],[80,445],[120,446],[160,455],[200,449],[240,444],[280,446],[320,448],[360,440],[400,435],[440,437],[480,446],[520,441],[560,444],[600,451],[640,440],[680,427],[720,430],[760,435],[800,412],[840,402],[880,395],[920,390],[960,386]`
- Create: `src/notteklokka-himmel.js`
- Modify: `src/notteklokka-lys.js`. Replace `himmel(a, t, r)`. Drop `sp.sol`.
- Modify: `src/notteklokka-tid.js`. Remove `himmellegeme`, which is now unused.
- Modify: `src/notteklokka.js`. Drop `sol` from `KUNST` and from the sprite loop.
- Test: `tools/notteklokka.test.mjs`. Replace the `himmellegeme` test.

**Interfaces:**
- Produces, in face-box fractions (centre 0.5, radius 0.5):
  - `ryggY(x) → y`, linear between the horizon points.
  - `solVed(t) → {x, y, h} | null`. Visible for 5 ≤ t ≤ 19, with θ = π(t−6)/12. x = 0.5 + 0.40·cos θ (that is 0.80 r), y = ryggY(x) − 0.20·sin θ (0.40 r), h = sin θ.
  - `maaneVed(t) → {x, y} | null`. Let u = t < 12 ? t + 24 : t. Visible for 17 ≤ u ≤ 31, with θ = π(u−18)/12. x = 0.5 + 0.36·cos θ (0.72 r), y = ryggY(x) − 0.31·sin θ (0.62 r).
  - `glitterVed(t) → {x, y, alfa} | null`. Present only while the sun's h > 0: x = the sun's x, y = 0.5 + 0.18 (0.36 r), alfa = min(1, 2.5·h).
- Consumes: `lagLys(canvas, farge, sprites, opts)` keeps its signature. `sprites` is now `{maane, glitter}`. `tegn(a, t, ms)` is unchanged, where `t` = the hour the hand shows.

- [ ] **Step 1: Write the failing tests:**
  - `solVed: up in the east at 06, half up exactly at its edge hour, highest at 12, gone at night`. Check:
    - at t=6: x ≈ 0.9 and y ≈ ryggY(0.9)
    - at t=12: x ≈ 0.5 and y ≈ ryggY(0.5) − 0.20
    - at t=18: x ≈ 0.1
    - at t=0: null
  - `maaneVed: rises at 18 in the east, top at midnight, sets at 06 in the west, gone at noon`.
  - `glitterVed follows the sun's x and is absent at night`.
  - `the treeline: 25 points, x from 0 to 1, y between 0.40 and 0.48`.
- [ ] **Step 2: Run** `node --test tools/notteklokka.test.mjs`. Expected: FAIL, because the module is missing.
- [ ] **Step 3: Implement** `notteklokka-himmel.js`. Then rewrite `himmel()` in `notteklokka-lys.js`:
  - Clip to the sky above the treeline (moveTo 0,0 → the horizon points × side → side,0).
  - Draw the printed sun with the proof's `sol(x, y, 0.075 r)`: glow `rgba(255,161,105,.55)`, twelve rays in `#ff7a2a`, a flat disc `#ff7a2a`, a lighter plate `#ffa169` offset by (−0.18 rr, −0.18 rr), and an ink contour `#1b1108` offset by (+0.06 rr, +0.05 rr).
  - Draw the moon sprite at 0.2 r wide. Its fallback is the existing cream disc with an ink ring.
  - After restoring the clip, draw the glitter sprite at 0.3 r wide with `alfa`. Its fallback is the existing streaks, centred on the glitter point.
- [ ] **Step 4: Run** `node --test tools/notteklokka.test.mjs`. Expected: all pass. The `lagLys` tests in the same file still pass.
- [ ] **Step 5: Commit**, with the message "Nøtteklokka: sun and moon on arcs behind the treeline".

### Task 3: The track (rounded square outside the case)

**Files:**
- Create: `src/notteklokka-bane.js`
- Test: `tools/notteklokka.test.mjs`

**Interfaces:**
- Produces: `bane(S, g, V) → Array<{x, y, s, a}>`.
  - The input is a rounded square `g` px outside the case box S×S, with corner radius `0.075·S + g`, sampled with 200 points per side and 60 per corner, clockwise from the top-left straight.
  - `s` is the arc length.
  - `a` is the angle in degrees clockwise from the top, seen from the window centre `(V.x·S, V.y·S)`.
- Produces: `ved(bane, a) → punkt`, the sample whose angle is nearest `a`, wrapping at 360.
- Produces: `rull(punkt, storrelse) → radians`, equal to `punkt.s / (storrelse / 2)`.

- [ ] **Step 1: Write the failing tests:**
  - `bane: every point at least g outside the case box, and the arc length grows`.
  - `ved(…, 0) is on the top edge above the window centre; ved(…, 90) on the right edge`.
  - `rull: one full turn per 2π·(size/2) of track`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement**, porting the proof's `bane()` and `ved()`.
- [ ] **Step 4: Run.** Expected: all pass.
- [ ] **Step 5: Commit**, with the message "Nøtteklokka: the track outside the case".

### Task 4: The mount: ring, nut, one text block

**Files:**
- Modify: `src/notteklokka.js`
- Modify: `src/notteklokka.css`
- Test: `tools/produkt-test.js`. Clock section, lines ≈ 485–640.

**Interfaces:**
- Consumes: `SONER`, `soneVed`, `etikett`, `NOTT_SRC` (Task 1); `bane`, `ved`, `rull` (Task 3); `klokkeLinje` (unchanged).
- Produces, as DOM. This replaces `ol.nan-nkl_navn` and the old `p.nan-nkl_linje` directly under `.nan-nkl`:
  - `.nan-nkl > .nan-nkl_scene > .nan-nkl_ur` (unchanged inside), plus:
    - `svg.nan-nkl_buer > a.nan-nkl_bue[href="/produkt/<slug>"][data-slug][aria-label="<navn>"]`. There are six. Each holds a visible path (stroke = aksent, 4 px desktop / 3 px phone, round caps, 3° gap each end) and a transparent hit path at least 24 px wide. The own jar's arc gets `aria-current="page"`. The zone the hand is in gets the class `is-naa`.
    - `.nan-nkl_tips`, one tooltip with the jar's name, shown at the arc's midpoint on `pointerenter` and `focus` and hidden on leave and blur.
    - `.nan-nkl_nott > img`: the zone's nut sprite, `alt=""`, size `clamp(24px, 0.06·S, 40px)`, sitting on `bane(S, ring + stroke/2 + 6 + size/2)` at the hand's angle, rotated by `rull`.
  - `.nan-nkl > .nan-nkl_blokk`, which contains:
    - `p.nan-nkl_etikett` (the etikett, DM Mono 500, capitals)
    - `p.nan-nkl_glassnavn` (the zone's jar name, Recoleta, large)
    - `p.nan-nkl_linje` (span `.nan-nkl_tid` + the sentence + `a.nan-nkl_linjelenke` + "."), built once and changed in place.
- Produces, as API: `slipp()` now also parks the block, as pointerup does. Add `parker()`, which brings the block up to date with the hand now. Everything else is unchanged.

Behaviour (the spec's §2b–d and §3):
- The block updates only in `parker()`. That is called on pointerup, lost capture and blur (via `slippGrep`), from `slipp()`, 250 ms after the last arrow, PageUp/PageDown or Home key, when a swing home lands (`hjem` → `hvile`), on the minute tick at rest, and once at mount.
- **Keys:** `keydown` calls `settTime` and starts the 2.5 s rest, as now. It doesn't call `parker()` directly; a 250 ms settle timer does.
- **The nut** follows the hand every frame in `vis()`. When `soneVed` changes, the nut swaps:
  - the old img gets `is-ut` (a tip-out rotation and fade, 220 ms) and is removed on `animationend`, or after 300 ms at the latest
  - the new img gets `is-inn` (a pop with 1.15 overshoot, 260 ms)
  - no more than one `is-ut` nut may exist: a new swap removes the old one at once
  - with reduced motion, the swap is instant and the roll is 0
- `aria-valuetext` stays live while dragging, as now. The arcs' `is-naa` follows the hand live, and so does the nut.
- **Removed:** `side()`, `plasser()`, `KANT`, `BRED`, `navn`, the `li` map and their ResizeObserver hooks. The ring and track are rebuilt in `maal()` when `ur.offsetWidth` changes.
- **CSS:**
  - Desktop (≥ 1100 px): `.nan-nkl_scene` and `.nan-nkl_blokk` side by side and centred together; the block is about 22em wide and left-aligned.
  - Below that: one column, the block under the clock, and the clock capped so the ring and nut fit, about 296 px at 390 wide.
  - The ur gets room for the ring and nut as padding, not overflow, so nothing scrolls sideways.
  - Fonts per the Global Constraints. Brand colours only.

- [ ] **Step 1: Rewrite the clock checks in `tools/produkt-test.js`** before touching the mount.
  - **Remove** the name checks:
    - names on the turned dial
    - names at one distance
    - every name on screen
    - no name on the case
    - the 44 px name tap targets
    - the list order
    - the air above the top name (`LUFT_NKL`, `navnUte`)
    - the old two-marks check (`.is-lys-naa` on a list item)
    - the old one-type-system check (`.nan-nkl_lys` / `.nan-nkl_glassnavn`), which the new type check replaces
  - **Add** (names verbatim):
    - `nøtteklokka ring: six arcs link to /produkt/<slug>, named, in their accents, own arc aria-current`
    - `nøtteklokka ring: one arc is-naa, the zone of 23:45 (cashewdrom)`
    - `nøtteklokka ring: each arc's hit area ≥ 24 px and its tooltip shows the jar's name on focus`
    - `nøtteklokka nut: one nut, the zone's sprite (cashew at 23:45), outside the case box`
    - `nøtteklokka nut swap leaves one nut`: call `settTime` across 03→04→03→04 within 50 ms, wait 400 ms, then count `.nan-nkl_nott img` === 1
    - `nøtteklokka block: label «NATT · 22.30–03.30» (rendered), name Cashewdrøm, line starts «Klokka er 23:45 ved Oslofjorden.»`
    - `nøtteklokka block: settTime(12) mid-drag leaves the block as it was; slipp() parks it at «Klokka 12 ved Oslofjorden.» and MIDT PÅ DAGEN`
    - `nøtteklokka block: arrow keys change it only 250 ms after the last key`
    - `nøtteklokka block: desktop beside the clock (block left ≥ ring right), phone under it`
    - `nøtteklokka type: label in Dmmono ≤ 500, name in Recoleta`
  - **Keep** all the hand, light, trail, swing, tick, centre, resize-centre, place, colour, reduced-motion and no-page-error checks. Point the `settTime(12)` check's line assertion at the block after `slipp()`.
- [ ] **Step 2: Run** `npm run build:produkt && git checkout dist/butikkart.min.js && npm run test:produkt`. Expected: FAIL on the new ring, nut and block checks; the kept checks pass.
- [ ] **Step 3: Implement** the mount and CSS as above.
- [ ] **Step 4: Run** `npm run build:produkt && npm run build:klokke && git checkout dist/butikkart.min.js && npm run test:produkt`. Expected: `all checks passed`. Also run `node --test tools/notteklokka.test.mjs`: all pass.
- [ ] **Step 5: Commit** `src/notteklokka.js src/notteklokka.css tools/produkt-test.js dist/produktunivers.min.js dist/notteklokka.min.js`, with the message "Nøtteklokka: ring of six, a rolling nut, one still text block".

### Task 5: Phone, fallbacks and staging proof (STOP for Lego)

**Files:**
- Test: `tools/produkt-test.js`
- Docs: `docs/produktunivers/` (screenshots, gitignored); the spec gets a "Built" note.

**Interfaces:**
- Consumes: everything above. Changes no interface.

- [ ] **Step 1: Add the failing checks:**
  - `nøtteklokka 320/390: no sideways scroll, ring and nut inside the viewport, block under the clock`.
  - `nøtteklokka fallback: face blocked (route aborts the skive) → reserve ring, arcs, nut and block still work, no page errors`. Abort `**/nan-ill-notteklokka-skive-960.webp`.
- [ ] **Step 2: Run** `npm run test:produkt`. Expected: the new checks fail where the layout or fallback is wrong. If they pass first time, record that in the ledger as a finding about the test.
- [ ] **Step 3: Fix** CSS or mount until they pass.
- [ ] **Step 4: Run** `npm run test:produkt`. Expected: `all checks passed`.
- [ ] **Step 5: Stage.**
  1. Message the cards session.
  2. Push.
  3. Re-register the product-page and clock scripts at the new commit with SRI, under the same display names, and pin them on the staging pages that carry them now.
  4. Publish staging only.
  5. Run `npm run test:produkt -- --url https://nottanrop-staging.webflow.io/produkt/mandelykke`. Expected: `all checks passed`.
- [ ] **Step 6: Screenshots** at deviceScaleFactor 2: desktop 1440 at 06, 12, 19.5 and 23.75, and phone 390 at 19.5. Send them to Lego. **STOP**: no production publish; that needs his yes.
- [ ] **Step 7: Commit** the spec note and any test changes, with the message "Nøtteklokka new form on staging".
