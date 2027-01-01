# «Ut av glasset» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the scroll scene on `/produkter` so the real 3D Pistasjel opens, we dive into a whole workshop with Lego from behind, and the wall falls to show Nøtteverden.

**Architecture:** One new bundle, `dist/utavglasset.min.js`, finds the existing `section.pv3-ut`, builds the new scene off screen and takes over as soon as the jar's still picture is ready; the room loads during the first two beats. `src/glass3d.js` gets an opt-in opening jar. Pure functions decide the timeline and the wall's pieces, so they are tested without a browser; the browser part only draws what they say.

**Tech Stack:** vanilla JS (ES modules, esbuild IIFE), three.js 0.188 (already in the 3D jar), Canvas 2D for the wall, CSS for layers, `node --test`, Playwright, Pillow.

**Spec:** `docs/superpowers/specs/2027-01-01-ut-av-glasset-design.md`

## Global Constraints

- Work only on branch `ramen-and-pho/modest-bell-ziyxwd`. No pull request. Staging only (`publishToWebflowSubdomain: true`, `customDomains: []`).
- `webflow/produkter-v3/pv3.js` is not edited. The 3D jar on the product pages must draw exactly as today.
- Runs only on `*.webflow.io`, or when `window.NAN_UT_AV_GLASSET === true`; `false` turns it off everywhere.
- No blur of any kind: no CSS `blur()`, no motion blur, no soft shadow. Ink is `#1B1108`, paper `#FBF7F3`, never pure black or white.
- Card text is today's, word for word: «Fra verkstedet», «Ut av glasset», «Hvert glass blir fylt for hånd her ved benken. Bak veggen venter Nøtteverden.», «Gå inn i Nøtteverden →». Start text: «SCROLL FOR Å SKRU OPP ↓». The only new text is «Bank på veggen» (waiting for Lego's yes).
- All pictures of the scene on a phone: under 500 KB together. Repository under 50 MB.
- Class prefix `uag-`. Commit messages end with the two attribution lines this session uses. No model names in the repository.

## Review Focus

1. **A fast flick right through the scene.** The reader ends below it with no long freeze; scrolling back shows the open wall and the card, not a half-fallen one. (Task 4)
2. **Reload or Back with the reader already inside or below the section.** The page must not jump, so the new scene only takes over while the section is still below the screen; otherwise today's scene stays. (Task 4)
3. **Turning the phone or resizing in the middle.** The wall keeps its state, and nothing is stretched. (Task 4)
4. **Tabbing with the keyboard.** Focus never lands on something invisible: reaching the card's link opens the scene and shows it. (Task 4)
5. **The 3D drops out midway (lost graphics context).** The jar's still picture takes its place and the scroll still leads to the room. (Task 4)

## Files

| File | Responsibility |
|---|---|
| `src/glass3d.js` (modify) | opt-in opening: mouth, filling surface, moving lid, seal and ribbon, dive camera |
| `src/utavglasset/tid.js` | the timeline: what is where at scroll position `p`; when the wall opens and closes |
| `src/utavglasset/vegg.js` | the wall's pieces and where each one is at time `t` |
| `src/utavglasset/liv.js` | small living details drawn over the stills |
| `src/utavglasset/kunst.js` | the picture list and every coordinate, desktop and phone |
| `src/utavglasset.js`, `src/utavglasset.css` | takes over the section, loads, listens, draws |
| `tools/utavglasset.test.mjs` | unit tests for `tid`, `vegg`, `liv` |
| `tools/glass3d-aapning-test.js` | the closed jar is unchanged, the open one opens |
| `tools/utavglasset-test.js` | the scene in a browser, on the real staging page |
| `tools/utavglasset-kunst.py` | cuts, scales and packs the pictures |
| `prototype/ut-av-glasset.html` | the rough cut, and later the local preview |

---

### Task 1: The 3D Pistasjel can open

**Files:** Modify `src/glass3d.js`, `package.json`, `art/glass-3d/README.md` · Create `tools/glass3d-aapning-test.js` · Rebuilt: `dist/glass3d.min.js`, `dist/produktunivers.min.js`, `src/glass3d-sri.js`

**Interfaces:**
- Produces: `NanGlass3D.mount(canvas, { …, aapning: true })` → today's handle plus `apne({ segl, lokk, tipp, dykk })`, each 0..1 (missing keys keep their value), and `fyll(): string`, the CSS colour of the filling as printed.
  - `segl`: the green strip tears across the edge of the lid. `lokk`: 0–.5 two turns upwards, .5–1 lands beside the jar. `tipp`: the camera rises until it looks into the mouth. `dykk`: at 1 the filling covers every corner of the canvas.
- With `aapning`, the jar takes no mouse, touch or keyboard, and never draws above 1.5 pixels per CSS pixel.

- [ ] **Step 1:** `npm ci`. Expected: `node_modules/three` and `node_modules/esbuild` exist.
- [ ] **Step 2: Write the failing test** `tools/glass3d-aapning-test.js` (local server and SwiftShader flags as in `tools/glass3d-bilde.js`; 600×800 and 1440×900). `ulik(a, b)` is the mean difference per channel, 0–255.

```js
// 1. closed jars: old file = git show d7e8a43:dist/glass3d.min.js, new file = dist/glass3d.min.js
for (const slug of Object.keys(FARGER)) for (const v of [[0,.31,1,1.47],[0,1.08,.95,1.5],[Math.PI,.30,1,1.47]])
  sjekk(slug + " is unchanged", ulik(gammel(slug, v), ny(slug, v)) < .05);
// 2. the opening Pistasjel, closed, is the same jar
sjekk("closed it is the same jar", ulik(ny("pistasjel", FRONT), apen({ segl:0, lokk:0, tipp:0, dykk:0 })) < .5);
// 3. each movement shows
for (const k of ["segl","lokk","tipp"]) sjekk(k + " moves", ulik(apen({ [k]:0 }), apen({ [k]:1 })) > .5);
// 4. the dive ends in nothing but filling, wide and tall
for (const [w, h] of [[1440,900],[390,844]]) sjekk("no cream left at the end", hjorner(w, h, { segl:1, lokk:1, tipp:1, dykk:1 }).every(erGronn));
// 5. backwards is the same way
sjekk("same picture on the way back", ulik(apen({ lokk:.4 }), viaEn({ lokk:1 }, { lokk:.4 })) < .5);
```

- [ ] **Step 3:** Run `node tools/glass3d-aapning-test.js /tmp/uag`. Expected: part 1 passes (nothing changed yet), part 2 fails with `apne is not a function`.
- [ ] **Step 4: Implement.** With `o.aapning` only: lid meshes, lid label and the strip's upper half go in one group `Lo`; the strip's lower half stays on the glass; the closed top is replaced by a mouth (outer radius 1, inner .93, rim ink line) and a filling disc .12 below it with a spoon swirl, `kind` 9, coloured by the same `lys/mork/smule/korn`. The camera's near plane goes to .5. Without `aapning` no mesh, uniform or draw order changes.
- [ ] **Step 5:** `npm run build:produkt && node tools/glass3d-aapning-test.js /tmp/uag`. Expected: all `ok`. Look at the frames for `lokk` .25/.5/1, `tipp` 1 and `dykk` .5: printed, no holes in the lid, light from the upper left.
- [ ] **Step 6:** Add `"test:aapning"` to `package.json`, two lines on `aapning` in `art/glass-3d/README.md`, and commit «Pistasjel in 3D can open (opt-in)».

### Task 2: The timeline and the wall's will

**Files:** Create `src/utavglasset/tid.js`, `tools/utavglasset.test.mjs`

**Interfaces:**
- Produces:
  - `LENGDE = { bred: 420, mobil: 380 }` (section height in vh).
  - `SLAG = { segl:[.03,.12], lokk:[.08,.30], tipp:[.26,.44], dykk:[.38,.56], prikk:[.56,.68], aapne:.84, bygg:.60 }`, the one place to retune.
  - `scene(p: number) → { segl, lokk, tipp, dykk, prikk }`, each 0..1, smoothstep inside its span.
  - `lagVegg({ ned = 2.1, opp = .9 } = {}) → { t, aapen, bank(opphav), rull(p), steg(dt), straks(t) }`. `t` 0 = whole, 1 = open. `opphav` is `{x, y}` in wall units or `null`.

- [ ] **Step 1: Write the failing tests**

```js
test("the green covers everything before the dots open", () => { for (let p = 0; p <= 1; p += .001) { const s = scene(p); if (s.prikk > 0) assert.equal(s.dykk, 1); } });
test("every movement only goes forward", () => { /* each key of scene(p) never falls as p rises from 0 to 1 */ });
test("before and after the page's ends nothing breaks", () => { assert.deepEqual(scene(-3), scene(0)); assert.deepEqual(scene(9), scene(1)); });
test("a knock opens the wall in about two seconds", () => { const v = lagVegg(); v.rull(.7); v.bank({x:1,y:1}); v.steg(1); assert.ok(v.t > .3 && v.t < .7); v.steg(1.2); assert.equal(v.t, 1); });
test("knocking again does not restart it or move the crack", () => { const v = lagVegg(); v.rull(.7); v.bank({x:1,y:1}); v.steg(1); const t = v.t; v.bank({x:9,y:9}); assert.equal(v.t, t); assert.deepEqual(v.opphav, {x:1,y:1}); });
test("scroll alone opens it at .84 and not before", () => { const v = lagVegg(); v.rull(.83); v.steg(5); assert.equal(v.t, 0); v.rull(.84); v.steg(5); assert.equal(v.t, 1); });
test("scrolling back above .60 builds it again, faster", () => { const v = lagVegg(); v.rull(.9); v.steg(5); v.rull(.62); v.steg(5); assert.equal(v.t, 1); v.rull(.59); v.steg(.9); assert.equal(v.t, 0); });
test("straks() sets the state without playing", () => { const v = lagVegg(); v.straks(1); assert.equal(v.t, 1); });
test("no knock while the room is not there yet", () => { const v = lagVegg(); v.rull(.4); v.bank({x:1,y:1}); v.steg(5); assert.equal(v.t, 0); });
```

- [ ] **Step 2:** `node --test tools/utavglasset.test.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `tid.js`; expose `opphav` as a getter.
- [ ] **Step 4:** Run again. Expected: 9 pass. Commit «Ut av glasset: timeline and wall state».

### Task 3: The wall in pieces

**Files:** Create `src/utavglasset/vegg.js` · Modify `tools/utavglasset.test.mjs`

**Interfaces:**
- Produces:
  - `type Vegg = { w, h, flis: number, planker: [x,y,w,h][], hyller: [x,y,w,h][] }` in picture units. Everything that is not a plank or a shelf is tiles of side `flis`.
  - `del(vegg) → Bit[]`, `Bit = { id, slag: "flis"|"planke"|"hylle", x, y, w, h }`.
  - `stilling(bit, t, opphav, vegg) → { x, y, r, borte }`: offset in units, turn in radians, `t` 0..1. A fixed function: same input, same answer.
  - `tegn(ctx, bilde, biter, t, opphav, vegg)`: draws the pieces, an ink edge on pieces that have left the wall, and up to two ink speed lines behind each falling piece. At `t` 0 it draws the whole picture once.

- [ ] **Step 1: Write the failing tests** with `V = { w:2400, h:900, flis:100, planker:[[0,700,2400,100],[0,800,2400,100]], hyller:[[300,200,700,200]] }` and `O = { x:1700, y:350 }`.

```js
test("the pieces cover the wall exactly once", () => { /* sum of w*h === V.w*V.h and no two pieces overlap */ });
test("whole at 0", () => del(V).forEach((b) => assert.deepEqual(stilling(b, 0, O, V), { x:0, y:0, r:0, borte:false })));
test("gone at 1", () => del(V).forEach((b) => assert.ok(stilling(b, 1, O, V).borte)));
test("it starts where you knocked", () => { /* at t=.08 the tile under O has moved and the tile furthest from O has not */ });
test("tiles first, then planks, then the shelf", () => { /* median of the first t where a piece has moved: flis < planke < hylle */ });
test("down, never up", () => { /* for every piece, y never falls as t rises from .3 to 1 */ });
test("no crack point: it starts from the trembling tile", () => assert.deepEqual(stilling(del(V)[0], .5, null, V), stilling(del(V)[0], .5, SKJELV(V), V)));
```

- [ ] **Step 2:** Run. Expected: the seven new tests fail.
- [ ] **Step 3:** Implement. Start time of a tile = distance from `opphav` × constant + a small seeded offset; then a short lean out (under .1) and a free fall `½gt²` with a turn of at most 1.2 rad. `SKJELV(vegg) → {x, y}` is exported: the centre of the tile nearest 70 % across and 40 % down.
- [ ] **Step 4:** Run. Expected: 16 pass. Commit «Ut av glasset: the wall comes apart».

### Task 4: The scene, with stand-in art

**Files:** Create `src/utavglasset.js`, `src/utavglasset.css`, `src/utavglasset/kunst.js`, `tools/utavglasset-kunst.py`, `tools/utavglasset-test.js`, `prototype/ut-av-glasset.html`, stand-in pictures in `prototype/ut-av-glasset/` · Modify `package.json` (`build:utavglasset`, `test:utavglasset`, added to `build`)

**Interfaces:**
- Consumes: Task 1 `mount/apne/fyll`, Task 2 `scene/lagVegg/LENGDE`, Task 3 `del/tegn/SKJELV`.
- Produces:
  - `KUNST = { bred, mobil }`, each `{ w, h, rom, lego, vegg, verden, helt, skrike }`; each picture `{ src, x, y, w, h }` in the scene's units (`bred` 2400×1350, `mobil` 1080×1920); `vegg` also carries `flis, planker, hyller`.
  - Layer order, back to front: `verden`, `helt`, `skrike`, wall canvas, `rom`, `lego`, living details (Task 5), green dots, jar canvas, card. The wall always falls behind the counter and behind Lego.
  - `window.NanUtAvGlasset = { v, tilstand(): { p, t, tatt: boolean, gl: boolean } }` for the tests.

- [ ] **Step 1: Stand-in art.** `python3 tools/utavglasset-kunst.py --stedfortreder` cuts today's picture (`venter-desktop-2400.webp`, `venter-mobil-1080.webp` at commit `62239f7`) with hand-set polygons into `rom` and `lego`, and draws a plain aqua tile wall with two planks and a shelf. `verden` is the Nøtteverden hero. Under 500 KB in all. These files never reach `assets/`.
- [ ] **Step 2: Write the failing browser test** `tools/utavglasset-test.js <out> [--lokal]`, on the real staging page; `--lokal` serves this checkout's bundle in place of `webflow/site/ut-glass.js` (strip its `integrity`, as `tools/snu-test.js` does). Desktop 1440×900 and phone 390×844:

```js
sjekk("nothing of the scene loads with the page", !lastet(/glass3d|ut-av-glasset/));
sjekk("it takes over before the reader is there", tilstand().tatt);
sjekk("the card's words are today's", kort() === GAMMELT_KORT);
sjekk("the wall is whole in the room", (await rull(.72)).t === 0);
sjekk("a click on the wall opens it", (await klikkVegg()).t === 1);          // after 2.5 s
sjekk("scrolling up builds it, scroll alone opens it", …);                    // .5 → t 0, .9 → t 1
sjekk("Enter on «Bank på veggen» opens it", …);
sjekk("the button is at least 44 × 44", …);
sjekk("the card covers no part of Lego", !overlapp(kortBoks, legoBoks));
sjekk("no cream gap in the dive", …);   // at p .40–.68 step .02, under 2 % of the pixels are paper once dykk > .8
// Review Focus
sjekk("flick: from above to below in 200 ms, then back: open, card visible", …);
sjekk("reload below the section: no jump, today's scene stays", !tilstand().tatt && Math.abs(y1 - y0) < 2);
sjekk("turning the phone keeps the wall open and the picture unstretched", …);
sjekk("Tab to the card's link shows the card", …);
sjekk("lost graphics context: the still jar is there and the room still comes", …);
// quiet versions
sjekk("reduced motion: one still, wall open, text below, no 3D loaded", …);
sjekk("no WebGL: the still jar, then the room", …);
sjekk("a missing room picture: today's flat kitchen shows behind the dots, no wall button", …);
sjekk("a slow room (3 s): green until it is there, never cream or blank", …);
sjekk("off on other hosts and with NAN_UT_AV_GLASSET = false", …);
sjekk("no script errors, no horizontal scroll, CLS under .02", …);
```

- [ ] **Step 3:** Run with `--lokal`. Expected: fails at «it takes over».
- [ ] **Step 4: Implement.** Order that matters: (a) host guard; (b) `IntersectionObserver` with a 1.5-screen margin starts loading; (c) decode the jar's still; (d) take over only if the section's top is still below the screen, otherwise leave today's scene for this visit; (e) then load the 3D and the room side by side: the still jar stands in until the 3D has drawn, and the green stays whole until the room is decoded; (f) if the room fails, or takes over 4 s once the reader waits at the green, show today's flat kitchen picture behind the dots, with the card and no wall button. One rAF loop, running only while the section is on screen. The wall button is a real `<button class="uag-bank">Bank på veggen</button>` covering the wall area, label near `SKJELV`, hidden from focus until `prikk` is 1. The dots are two offset `radial-gradient` masks on a plate in `fyll()` colour, 45° screen. A `focusin` on the card's link scrolls to the section's end and calls `straks(1)`.
- [ ] **Step 5:** `npm run build:utavglasset && node tools/utavglasset-test.js /tmp/uag --lokal`. Expected: all `ok`. Look at 12 frames per size, from first scroll to open wall.
- [ ] **Step 6:** `node tools/snu-test.js /tmp/snu --lokal --glass=pistasjel,mandelykke`. Expected: all `ok` (the product pages are untouched). Commit «Ut av glasset: the whole scene with stand-in art».

### Task 5: Quiet life in the room

**Files:** Create `src/utavglasset/liv.js` · Modify `src/utavglasset.js`, `src/utavglasset/kunst.js`, `tools/utavglasset.test.mjs`, `tools/utavglasset-test.js`

**Interfaces:**
- Produces: `liv(ctx, kunst, sek, t)` draws, from the `liv` coordinates in `KUNST`: the pistachio stream from scoop to bowl, one loose strand of hair, and the trembling tile (only while `t` is 0, a 400 ms shiver every 5 s). `strom(sek) → {x,y,r}[]` is pure and loops seamlessly every 3 s.

- [ ] **Step 1: Failing tests:** `strom(0)` equals `strom(3)`; every grain stays between scoop and bowl; the browser test checks that two frames 500 ms apart differ inside the bowl area and are identical outside the four living areas, and that Lego keeps pouring while the wall falls.
- [ ] **Step 2:** Run, see them fail. Implement. Run. Expected: unit tests 18 pass, browser all `ok`. Commit «Ut av glasset: quiet life in the room».

### Task 6: Rough cut for Lego (gate 1, stop here)

- [ ] **Step 1:** Pack `prototype/ut-av-glasset.html` with the bundle, the 3D and the pictures into one private page, marked «rough cut, stand-in drawings». Check it at 1440×900 and 390×844.
- [ ] **Step 2:** Push the branch. Give Lego the link and ask about three things only: the speed of the lid and dive, how the wall falls, and «Bank på veggen».
- [ ] **Step 3:** Put the answers into `SLAG`, `lagVegg` and the spec. Do not draw final art before a yes.

### Task 7: The redrawing (gate 2, needs Magnific credits)

**Files:** Modify `art/glass-3d/README.md` or create `art/ut-av-glasset/README.md` with every Magnific id, prompt and choice.

- [ ] **Step 1:** Check the balance and run `simulate_cost`. Under 1,000 credits: stop and tell Lego. (Asked 1 Jan 2027: 65 credits for a 2K picture, 145 for 4K; the guess of 1,500 was too high, see `art/ut-av-glasset/README.md`, which also holds the prompts.)
- [ ] **Step 2: Draw in this order**, each from the codex's style block plus references, 2K (4K only if the dots come out muddy), two tries at most before showing Lego:
  1. **Lego from behind** on plain cream, full figure, feet included. References: sheet `bxaOKUg5Y2` (hair, clothes), `UPQPEljwny` (pose, scoop over bowl), `LwqiFHPswO` (line quality). Must have: fuller bun with black scrunchie, skin fade, copper headphones round the neck, plum sweater with sleeves pushed up, grey apron crossed at the back and tied in a bow, striped tea towel, brown trousers, white high-tops.
  2. **The room, wide**, no person, plain cream where the back wall is. References: `1lIbALOr4r`, `w4QlMO57EI`, `xSmKzsejfW`, `bxXQ31A5Y2`, `LwqiFHPswO`.
  3. **The room, tall**, from the approved wide one.
  4. **The back wall**, straight on: aqua tiles in an even grid, two planks at the foot, one shelf with jars. Blank labels.
  5. **The jay**, only if the approved one does not fit in flight.
- [ ] **Step 3:** Show Lego the stills side by side with the sheet. Continue on a yes.

### Task 8: Final art in

**Files:** Modify `tools/utavglasset-kunst.py`, `src/utavglasset/kunst.js` · Create `assets/ut-av-glasset/nan-ill-*.{avif,webp}` · Delete `prototype/ut-av-glasset/` stand-ins

- [ ] **Step 1:** Extend the browser test: phone pictures of the scene sum to under 500 KB; every `KUNST` picture has an `avif` and a `webp`; `git ls-files` sums to under 48 MB.
- [ ] **Step 2:** Cut out Lego and the room, lift specks, set ink and paper to the codex values, export, and set the coordinates, tile size, planks and shelf from the real wall drawing.
- [ ] **Step 3:** Run all tests from Tasks 1–5. Expected: all pass. Compare Lego in the scene with the sheet at 100 %. Commit «Ut av glasset: the redrawn workshop».

### Task 9: Staging (gate 3)

- [x] **Step 1:** Push. Check that jsDelivr serves `dist/utavglasset.min.js` at that commit, and take its fingerprint.
- [x] **Step 2:** On the Produkter page in Webflow, read the page's scripts right before writing; swap `nanutglass` 1.0.0 for the new script and keep every other script in its order. Publish to staging only.
- [x] **Step 3:** `node tools/utavglasset-test.js /tmp/uag` without `--lokal`, cold cache. Expected: all `ok`. Then `node tools/snu-test.js /tmp/snu --glass=pistasjel`.
- [ ] **Step 4:** Ask Lego to try it on a real phone. Update `webflow/produkter-v3/README.md` and the spec's status. Live only on Lego's yes.

---

## Status, 1 January 2027: tasks 1–6 done, gate 1 passed («Movement is right», with one change: the melanger stands still)

The rough cut is built, reviewed by a fresh reader and fixed (33 unit checks, 152 browser checks). Lego is asked about three things: the speed of the lid and the dive, how the wall falls, «Bank på veggen». Nothing is on staging.

**Task 7 took another road the same day.** Lego said no to buying credits yet, and that a better picture should already exist. It does (`s7aLevel8e`). Lego and the room are now built from existing drawings by `tools/utavglasset-kunst.py` and stand in the scene; sources and changes are in `art/ut-av-glasset/README.md`. Step 3: Lego said yes («Yes, that is me»), gate 2 passed.

**Task 8 done.** The final pictures are in `assets/ut-av-glasset/`.

**Task 9, steps 1–3 done: on staging since 20:23 UTC** («Put it on staging»). `nanutavglasset` 1.0.0 was added to the Produkter page's footer; the six scripts already there kept their order and versions, and the page's HTML differs from before by that one script. On the real page with a cold cache: 154 of 154 checks. nottanrop.no still shows its publish of 31 December and does not have the script.

- `tools/snu-test.js --glass=pistasjel`: 19 ok, 1 fail, «the gift packs are left alone». Not from this scene: the gift pages got their own 3D box from `7e48b4c` (branch `ramen-and-pho/magical-bardeen-1caxgy`), which also updates that check. The copy of the test on this branch is the older one.
- The two branches meet in `src/glass3d.js`, `src/glass3d-sri.js`, `dist/glass3d.min.js`, `dist/produktunivers.min.js` and `art/glass-3d/README.md`. Both changed the 3D engine, so the merge needs the jar checks and this scene's checks again. Merged size about 48.4 MB.
- Phone: Lego tried it on staging, 1 January 2027: «Feels right on my phone». Which phone is not noted. Still untested: Firefox, Safari on a Mac, VoiceOver.
- Left: live, only on Lego's yes to live. Two things to know:
  1. The scene is locked to `*.webflow.io`. The lock stays until the yes, so that another session's live publish cannot take the scene along.
  2. Webflow publishes the whole site (one page alone needs Enterprise). Compared 20:32 UTC, all 85 pages: same pages and same visible text, but staging also holds newer cart, card and font files, Instagram that waits for consent, the 3D jars and gift box on the product pages, and newer Produkter cards.

Preview page: `node tools/utavglasset-pakk.js <out.html>` packs `prototype/ut-av-glasset.html` into one file.

### Decisions made while building, and what each costs if it is wrong

- Task 1: baseline for «unchanged jars» is dist/glass3d.min.js at 221497f, not d7e8a43 — the other session changed the jars' shadow (f6f8928) after the plan was written and that is merged in — cost if wrong: none, the newer jar is the locked one.
- Task 1: segl 0-.66 first turns the jar so its back faces us, .74 tears; the front comes round again during lokk — the locked seal runs down the BACK of the jar, so a tear would be invisible from the front — cost if wrong: one line (BAK) to take the turn out.
- Task 1: the ribbon and bow stay on the jar (the plan's file list said «moving ribbon») — they sit below the lid and the spec's beat 1 does not move them — cost if wrong: small.
- Task 1: on a narrow screen the lid lands in front of the jar, slightly to the right — no room beside it — cost if wrong: one number.
- Task 2: scene() is linear inside each span, not smoothstep — the jar already eases its own movements and easing twice makes the ends crawl — cost if wrong: one line.
- Task 2: spans retuned (segl .02-.17 … prikk .60-.71, aapne .86) so the half-turn has room and the whole room stands for about half a screen — Lego judges the speed at gate 1 — cost if wrong: numbers in SLAG.
- Task 4: the shelves are their own cut-outs hanging in front of the tiles (the plan cut them out of the wall picture) — a shelf that is a slab of tile falls wrong, and the spec's order «last the shelf» reads best when it is left hanging alone — cost if wrong: small, one layer.
- Task 4: webflow/site/ut-glass.js stays on the page and the new script is added beside it (the spec said replace) — otherwise the fallback for reload/late visitors would be the older vector jar, not today's — cost if wrong: one 7 kB script too many.
- Task 4: under 500 kB holds for the phone only; the desktop stand-ins are ~710 kB — the limit in the spec is the phone's, and final art is measured again in task 8 — cost if wrong: none on the site.
- Task 4: the wall is built again at p .705, just before the dots close (plan: .60) — at .60 the green already covers the room and nobody would see it — cost if wrong: one number.
- Task 4: the card stands at the lower right on desktop (today: lower left) — lower left is where Lego stands — cost if wrong: CSS only.
- Task 4: reaching the scene in one leap (link, flick, Back) shows the wall as it would have stood; it does not play the fall — plan's Review Focus 1 — cost if wrong: one line.
- Task 4: the picture's description for screen readers is today's alt text, word for word; it says the wall opens «til høyre» — no new Norwegian text without Lego — to be rewritten with the final art — cost if wrong: one sentence.
- Task 5: three small canvases, one per living thing, and the trembling tile drawn into the wall's own canvas (plan: one liv(ctx, kunst, sek, t) over the room) — a full-room canvas would be uploaded to the screen twelve times a second — cost if wrong: one file.
- OVERRULED by Lego, 1 Jan 2027 (the melanger stands still, the marks are gone). Task 5: the melanger shows turning marks on the drum, not a turning stone — the stand-in picture has the stones painted in; a stone that turns needs its own layer from the redrawing — cost if wrong: stand-in only.
- Task 6: the preview is packed into one file by tools/utavglasset-pakk.js, pictures and 3D inside — a private page cannot load from the repo's address — cost if wrong: only the preview.
- Final: today's scene, when it stays, has an invisible link at its start that can hold focus — that is how the page is today, and the normal Tab route does not reach it — cost if wrong: today's flaw stays for reload visitors.
- Final: the card stays over the jar while its link has keyboard focus — focus must never sit on something invisible — cost if wrong: one class.
- Final: a screen reader's tap that arrives as a mouse click does not move focus to the card's link — moving it for every tap would pin the card over the scene for touch readers; test with VoiceOver before staging — cost if wrong: one line.
- Final: the card covers the legs in the flat fallback — it is today's picture with today's card, seen only if the new room fails — cost if wrong: small.
- Final: how Safari and Firefox draw the dots is untested here (only Chromium) — real devices before staging, plan task 9 step 4 — cost if wrong: a plain cut instead of dots.
- Final: the scene is 440 vh on desktop and 400 on phones (was 420/380), the jar's beats are a little tighter and the wall opens at p .74 — a steady reader now has the card for about as long as today or longer — cost if wrong: numbers in SLAG.
- Final: a reader who scrolls on makes the wall fall faster, at most 2.5 times (never under .84 s) — otherwise the scene leaves before it is open — cost if wrong: one number (rask).

- Task 7: the bow at the back is removed, since the sheet ties the apron in front (the plan says a bow at the back) — cost if wrong: one patch in `tools/utavglasset-lego.py`.
- Task 7: the full beard in the original becomes stubble and the red clogs become cream high-tops, as on the sheet — cost if wrong: the same file.
- Task 7: the shelf with containers and utensils stays (the sheet's room has label rolls there) — the empty wall is needed for the fall, and labels would need lettering — cost if wrong: one cut-out.
- Task 7: the floorboards are flat colour, with dots only in the shadows — the art codex asks for it, and it keeps the phone under 500 kB — cost if wrong: one line.
- Task 7: Helt Nøtta is 7 % smaller and a little higher on wide screens, and the jay a little higher on phones, so neither touches the mill — cost if wrong: numbers in `kunst.js`.

- Task 8: WebP only, no `avif` (the plan wanted both) — the repository is 49.2 MB and jsDelivr stops at 50 for the whole site; the phone's pictures are 491 kB as they are — cost if wrong: one more export. The same number is why the plan's own limit of 48 MB became a test at 50.
- Task 8: the picture's description for screen readers is rewritten, since the old one says the wall opens «til høyre» and names an almond — shown to Lego before staging — cost if wrong: one sentence (`ALT` in `src/utavglasset.js`).

### Small things left for later

- The wall blinks out while a desktop window is being resized in height.
- The 3D's memory is held for the whole visit (estimate 70 MB on a phone, 300-400 MB on a large screen; calculated, not measured). Look at it before staging.
- The start line's fade lags a little at the very top.
- With reduced motion on a phone, a reload below the scene may move the page, since the still is taller than today's (read from the numbers, not reproduced).

### Before staging, on real devices

- An iPhone and an Android phone: smoothness, the toolbar, turning the phone.
- Safari and Firefox: the print dots.
- VoiceOver: the order things are read in, and a tap on the wall.
