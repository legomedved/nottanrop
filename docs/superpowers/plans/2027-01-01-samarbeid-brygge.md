# Samarbeid hero, the pier: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hero on `/samarbeid` with the approved pier scene, where three buttons change what the aqua boat carries.

**Architecture:** The art is built once to still pictures: one scene in three cuts, plus three see-through cargo pictures that lie on top. The words are ordinary Webflow elements Lego can edit; only the pictures sit in an embed. One stylesheet and one small script, loaded on this page only, pinned to a commit.

**Tech Stack:** Python 3 + Pillow 13 (WebP, AVIF) for the art; plain CSS and JS, no build step; Playwright scripts for tests; Webflow Data API; jsDelivr.

**Spec:** `docs/superpowers/specs/2027-01-01-samarbeid-brygge-design.md` (read it first; its sketches show the target).

## Global Constraints

- Ink `#1B1108`, halftone, grain, light from the upper left. Recoleta for the title, DM Sans for body, DM Mono for label, question and phone number (never bolder than 500).
- No lettering in the drawing except the real labels and the gift box band. No name tags on the boats.
- All text at least 4.5:1 against the picture behind it.
- First picture including cargo: under 200 KB on a phone, under 450 KB on a sharp computer screen (AVIF). The WebP fallback may be up to 30 % heavier.
- Keep `section.nh-hero.nh-sa`. Do not edit `heroes.css`, `responsiv.css` or `drips.js`; override from the page's own stylesheet with `html .nh-sa.nh-sa`.
- Nothing below the hero changes. Nothing on other pages changes.
- Staging only. The live site only after Lego's explicit yes in chat, and only once the gift box size (spec, section 10) is settled.
- Never spend picture credits. Work only on branch `ramen-and-pho/pensive-knuth-8zxq02`; no pull request.

## Review Focus

1. **Someone presses a button before its picture has arrived, or two buttons quickly:** the last choice wins; the boat never goes blank or shows two cargoes. (Task 2, `quick presses`)
2. **The pictures never arrive:** title, lead, buttons and links still read and work on a plain background, with no broken-picture icon. (Task 2, `pictures fail`)
3. **A small laptop, 1366 × 768:** title, "Ta kontakt" and all three buttons are on the first screen. (Task 2, `small laptop`)
4. **Text set to 200 %, or a 320 px wide phone:** the card grows, nothing is cut or covered, nothing lands in the drips. (Task 2, `large text`)
5. **Arriving at `/samarbeid#gaver` from another page:** the page still lands on that section and does not jump afterwards. (Task 2, `deep link`)

## Files

| File | Responsibility |
|---|---|
| `art/samarbeid-brygge/kilde/` | Sources: `brygge.webp` and `last-{vaar,hylla,stand,gaver}.webp` |
| `art/samarbeid-brygge/bygg.py` | Builds every picture from the sources |
| `art/samarbeid-brygge/maal.json` | The measurements art and page share |
| `assets/samarbeid/` | The finished pictures |
| `webflow/samarbeid/hero.html`, `hero.css`, `hero.js` | The hero. `hero.html` is the source for what goes into Webflow |
| `webflow/samarbeid/hero-for.html` | The old hero's markup, kept as a way back |
| `tools/samarbeid-bilder-test.py`, `tools/samarbeid-test.js` | Tests for the pictures and for the page |

## Shared measurements

All positions are in **drawing px**: the original is 1536 × 768 with its top at y = 0. The finished canvas is 1536 × 1828: 560 px of sky added above (y from −560), 500 px of pier below (to y = 1268). The lowest 80 px fade to plain `#B98D55`, the colour behind the picture, so a hero that grows taller than the picture shows no edge. The **rail line** is y = 540.

| Cut | Box x0, y0, x1, y1 | Exported widths (px) | Used at |
|---|---|---|---|
| `pc` | 136, −272, 1536, 920 | 1440, 2560 | ≥ 1200 px |
| `brett` | 460, −376, 1536, 1268 | 1076, 1640 | 481–1199 px |
| `mobil` | 620, −376, 1352, 1268 | 966 | ≤ 480 px |
| `last` (all three cargoes) | 880, 352, 1336, 512 | 684, 912 | everywhere |

`brett` is the phone composition cut wider, for tablets. It is a third file so phones don't download what they can't show.

On the page the whole canvas is a frame **F** wide, placed so the rail line sits at a fixed height **R** from the hero's top (`top: R − 0.7161·F`, since (540 + 560) / 1536 = 0.7161):

| Width | F | R | Sideways | Layout |
|---|---|---|---|---|
| ≥ 1200 | 110vw | 686px | right edge at 0 | text column left, no card |
| 768–1199 | max(1184px, 148vw) | 680px | left = 50% − 0.642·F | text in the sky, card below |
| ≤ 767 | max(1014px, 148vw) | 600px | left = 50% − 0.642·F | text in the sky, card below |

R = 600 on the phone is the sketch minus the 70 px of sky the spec takes out.

---

### Task 1: The pictures

**Files:** Create `art/samarbeid-brygge/*`, `assets/samarbeid/*`. Test: `tools/samarbeid-bilder-test.py`.

**Interfaces:**
- Consumes: the original drawing, Magnific creation `fH0rfUsCDY` (already downloaded to the session scratchpad as `brygge/orig.png`; 1536 × 768 is the largest that exists), and the four finished cargo renders `trykk3d/last-*.png` with their placement in `docs/superpowers/specs/2027-01-01-samarbeid-brygge/skisse/` (`plass.json`, `flytt.json`, masks in `komp.py`).
- Produces: `assets/samarbeid/nan-hero-samarbeid-{pc|brett|mobil}-{w}.{avif|webp}`, `assets/samarbeid/nan-hero-samarbeid-last-{hylla|stand|gaver}-{w}.{avif|webp}`, and `maal.json`: `{"lerret":[0,-560,1536,1268],"rekke":540,"snitt":{"pc":[…],"brett":[…],"mobil":[…],"last":[…]}}`.

- [ ] **Step 1: Save the sources** and add `art/samarbeid-brygge/ut/` to `.gitignore`. `brygge.webp` at quality 96 (about 680 KB); the four renders at quality 92 with transparency (about 1.3 MB together). The 3D engine does not enter this branch.
- [ ] **Step 2: Write the failing test** `tools/samarbeid-bilder-test.py`, one line per check, exit 1 on any failure:

```python
# every file in the table exists in avif and webp, at exactly the exported width and the box's proportions (±1 px)
assert kb("mobil-966.avif") + kb("last-hylla-684.avif") <= 200
assert kb("pc-2560.avif") + kb("last-hylla-912.avif") <= 450
assert webp_kb <= 1.3 * the_same_limits
# The next three are measured on the uncompressed scene, which bygg.py saves as art/samarbeid-brygge/ut/scene.png (git-ignored).
# print, not blur: mean |Laplacian| in drawing box (1000,330,1230,470), against a plain Lanczos enlargement
assert skarphet(scene) >= 1.8 * skarphet(lanczos)          # the trial reached 2.37
# the added sky is drawn, not copied: 12 patches of 96 drawing px, best band-passed match in the original,
# also flipped up-down and left-right (the sketch's copied sky scores about 0.95, real drawing about 0.6)
assert sum(kopi(p) > 0.85 for p in lapper) <= 2
# cargo: the outermost pixel row and column are fully transparent on all four sides, so nothing is cut by the box
# nothing in the scene is darker than ink: at most 0.1 % of pixels are below (27,17,8) minus 6 in all three channels
```

- [ ] **Step 3: Run it.** `python3 -I tools/samarbeid-bilder-test.py` → FAIL, files missing.
- [ ] **Step 4: Write `bygg.py`**, one function per layer:
  - `forstorr(im) -> Image`: ×2 Lanczos, then unsharp mask radius 2.4, 170 %, threshold 2. Tested on this drawing: lines and dots come out crisp.
  - `himmel(scene) -> Image`: 560 px of new sky. Continue the drawing's own colours upward through the dusk ramp (`#FFA169` → `#EA766C` → a little `#A26D95` in the top fifth), printed with the drawing's own dot screen (measure pitch and angle from its sky), three to five long flat cloud strokes lit from the left, and the pine tops that the old edge cuts off finished with brush-like points.
  - `planker(scene) -> Image`: 500 px of new pier. Each plank seam carries on along its own line; new ink seams, a few grain strokes and nail heads, darker toward the lower right; the water's edge continues the way it runs.
  - `last(scene, k) -> Image`: places a cargo with `plass.json`/`flytt.json` and cuts it with the two rail masks, so the near rail, the orange boat and its jars stay in front. The orange boat's own cargo (`vaar`) and the soft dark inside of both hulls go into the scene; the shade where a cargo goes down behind the rail belongs to the cargo picture.
  - `eksport()`: cuts, sizes and compresses; picks the highest quality that stays within the limits.
- [ ] **Step 5: Run the test** → all pass.
- [ ] **Step 6: Look at it.** All three cuts with each cargo at full size. Check the joins at y = 0 and y = 768, that the planks do not visibly repeat (the test cannot see that), light from the upper left, and the spec's logic rule: nothing floats or stands on a rail. Fix, then send Lego one picture of the scene. Carry on meanwhile: a change to the art does not touch the code, because they only share `maal.json`.
- [ ] **Step 7: Commit** "Samarbeid hero: the pier scene and its three cargoes".

### Task 2: The hero, working locally

**Files:** Create `webflow/samarbeid/hero.html`, `hero.css`, `hero.js`. Test: `tools/samarbeid-test.js`.

**Interfaces:**
- Consumes: Task 1's files and measurements.
- Produces: the markup below, used as it is in Task 3; and `node tools/samarbeid-test.js [--staging]`. Without the flag it opens the staging page, swaps in `hero.html` and serves CSS, JS and pictures from the repo (pattern: `swap()` in `tools/kort-test.js`). With it, it tests what staging really serves.

**Markup** (inside `section.nh-hero.nh-sa`, in this order, which is also the phone's order):

```html
<div class="nh-sa__scene"><!-- embed: scene <picture> (class nh-sa__bilde, described), cargo <picture> (class nh-sa__last, data-last="hylla", alt="") --></div>
<div class="nh-sa__inn">
  <h1 class="nh-sa__title"><span class="nh-sa__merke">Samarbeid</span> Legg til hos oss.</h1>
  <div class="nh-sa__ctas"><!-- the two links as today --></div>
  <div class="nh-sa__ark">
    <div class="nh-sa__velg">
      <p class="nh-sa__sporsmaal" id="nh-sa-sporsmaal">Hvor skal glassene?</p>
      <div class="nh-sa__valgene">
        <a class="nh-sa__valg" data-last="hylla" href="#i-hylla">I hylla</a>
        <a class="nh-sa__valg" data-last="stand" href="#pa-stand">På stand</a>
        <a class="nh-sa__valg" data-last="gaver" href="#gaver">I gaveesken</a>
      </div>
    </div>
    <p class="nh-sa__lede"><!-- unchanged --></p>
  </div>
</div>
```

On the computer `.nh-sa__ark` is `display: contents`, and `order` puts the lead text above the buttons. Picture addresses are written in full, `https://cdn.jsdelivr.net/gh/legomedved/nottanrop@COMMIT/assets/samarbeid/…`, with the word `COMMIT` left in the file; Task 3 fills it in, and the test serves the local files for it. The scene picture has width, height, `fetchpriority="high"` and sources for 480, 1199 and up.

**Behaviour of `hero.js`:**
- Turns the three links into `<button type="button" aria-pressed>` with the same words and class, in a `role="group"` labelled by the question. "I hylla" starts pressed.
- Adds `a.nh-sa__videre` after the buttons: the text is the target section's own `h2` plus " ↓", the address is the section. If the section is missing, the link is hidden.
- After page load, or as soon as a button is pointed at or focused, makes the other two cargo pictures by copying the first and replacing `-last-hylla-` in its addresses.
- A press changes button and link at once. The cargo fades over 250 ms (0 with reduced motion) once the new picture is decoded; an older press never overrides a newer one. If a picture fails, the last good cargo stays, and so does its description.
- The scene's `alt` is the spec's sentence for the cargo on show.
- Nothing scrolls, moves by itself or writes to the address bar.

- [ ] **Step 1: Write the failing test.** Widths 390, 820, 1024, 1440, 1920, all three choices at each. Run the widths side by side, three at a time, so the whole test takes about a minute:

```js
check("words", h1Text === "Samarbeid Legg til hos oss." && lede === LEDE && ctaHref === "/kontakt-oss?emne=samarbeid#skjema" && phoneHref === "tel:+4792970305");
check("no sideways scroll", scrollWidth <= innerWidth);
check("contrast", worst >= 4.5);              // label, title, lead, phone number, question, link, buttons, menu. Text hidden, picture behind it in 6 px blocks, 5th percentile
check("cargo sits in the boat", maxDrift <= 0.5); // cargo box against scene box, from maal.json, in px
check("choice", pressed.length === 1 && linkText === sectionH2 + " ↓" && linkHref === "#" + sectionId && alt === ALT[k] && visibleCargo === k);
check("keyboard", tabOrder is [Ta kontakt, phone, I hylla, På stand, I gaveesken, link] && Space and Enter choose && focus ring ≥ 3:1);
check("touch size", every button ≥ 44 px high);
check("reduced motion", transitionDuration === "0s");
check("without script", three links go to #i-hylla, #pa-stand, #gaver && no dead controls);
check("quick presses", press På stand then I gaveesken with pictures held back 800 ms → only gaver shows; at no frame is the boat empty);
check("pictures fail", all of assets/samarbeid blocked → contrast ≥ 4.5 still, no broken-picture box, choices still work);
check("small laptop", at 1366×768: bottom of title, Ta kontakt and all three buttons ≤ 768);
check("large text", 320 px wide, and root font size 200 % at 390 and 1440: no overlap between text boxes, none below hero height − drip height − 16);
check("deep link", /samarbeid#gaver → section top within 200 px of the screen's top after 3 s; layout shift ≤ 0.02);
check("below the hero", screenshot of everything after the hero identical to the untouched page at the same width, hero height aside);
```

The untouched page is photographed once with `node tools/samarbeid-test.js --for`, before anything changes on staging, into `.superpowers/sdd/2027-01-01-samarbeid-brygge/for/` (git-ignored): the part below the hero at all five widths, and Om oss, Kontakt oss and Presse at 390 and 1440. Every later run compares with those.

- [ ] **Step 2: Photograph the untouched pages, then run the test.** `node tools/samarbeid-test.js` → FAIL, `hero.html` missing.
- [ ] **Step 3: Write `hero.html` and `hero.css`.** Type and looks from the sketch (`skisse/side.js`): title Recoleta 600, 108 px on a computer, 67 px on a phone, `clamp` between, line height .92, shadow `#FBE6C4` (4 px, phone 3 px); label with the red dot; text column 330 px wide from `left: 5vw`; buttons cream `#FFFAF3` with ink edge and shadow, the chosen one ink with an orange `#FF7A2A` shadow; card cream, ink edge, tilted −0.8°. Hero height on a computer: 860 px plus the drip height. Below 1200 px the height follows the content: the card starts at `R + 0.081·F`, and the drip height is added under it. Sizes in `rem`, so large text works. Background colour behind the scene: `#B98D55`, which carries ink at 6.2:1.
- [ ] **Step 4: Write `hero.js`** as described.
- [ ] **Step 5: Run the test** → all pass. Fix contrast by moving text or calming the sky in `bygg.py`, never with a box behind the title.
- [ ] **Step 6: Look at it** next to `skisse-pc.webp` and `skisse-mobil.webp`, at all five widths.
- [ ] **Step 7: Commit** "Samarbeid hero: markup, styles, choices and tests" and push.

### Task 3: Into Webflow, on staging

**Files:** Create `webflow/samarbeid/hero-for.html`. Modify: `README.md` (a short section: what it is, how to rebuild the art, how to run the tests), the spec's status line, and the Webflow page Samarbeid, id `69b81de22de7011e9282ed6b`.

**Interfaces:** Consumes Task 2's `hero.html`, the pushed commit's full hash, and `--staging`.

- [ ] **Step 1: Save the way back.** Write today's hero markup to `hero-for.html`, and check that the page's own head and footer code is still empty (it was on 1 January). If it is not, add to it instead of replacing it.
- [ ] **Step 2: Check what else is waiting** on staging and in the Designer, so the staging publish does not carry someone else's half-finished work. If something is, stop and ask.
- [ ] **Step 3: Replace the contents of the hero section** (element `90464575-6de3-53ee-04bf-7d5d9598fdda`; the section itself stays) with `hero.html`. This removes the three photos and their tags from this hero. The photos stay in the library and on Om oss.
- [ ] **Step 4: Page code.** Head: the stylesheet. Footer: the script, `defer`, with integrity hash. Both pinned to the commit on jsDelivr, as are the picture addresses in the embed.
- [ ] **Step 5: Publish to staging only** (`customDomains: []`). The coordinating session makes this call itself; a subagent stops here, reports, and is resumed for Step 6.
- [ ] **Step 6: Run** `node tools/samarbeid-test.js --staging` → all pass. Also run `BASE=https://nottanrop-staging.webflow.io node tools/kort-test.js --live` → all pass. Open Om oss, Kontakt oss and Presse at 390 and 1440 and compare them with before: identical.
- [ ] **Step 7: Check live is untouched:** www.nottanrop.no/samarbeid still has the old hero.
- [ ] **Step 8: Commit** README, `hero-for.html` and the spec status ("Built, on staging"), push, and show Lego the staging page on computer and phone.

**Going live** is not part of this plan. It needs the gift box answer and Lego's yes, because a live publish sends everything that is waiting on staging.
