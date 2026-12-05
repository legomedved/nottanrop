# Dagklokka Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the day strip under the hero with a glazed ceramic kitchen clock whose face is one Oslofjord view through a whole day. A live hand shows the real Oslo time. The clock sits just above the related-product cards as an invitation to taste the other five jars.

**Architecture:** The art is baked: one face image and one case image with a transparent window. Only the hand is live: a small SVG rotated from `Intl` Oslo time. The time maths are pure functions in a new `src/dagklokka.js`, unit-tested with `node --test`. The mount in the same file builds the clock, the six links and the live line. `src/produktunivers.js` swaps `renderTimer` for the mount and moves the `time` slot to directly before `section.nan-relatert`.

**Tech Stack:** Plain ES modules bundled by esbuild (`npm run -s build:produkt`), `node --test` (Node 22), Playwright 1.63 (`tools/produkt-test.js`, with `page.clock` to pin time), Magnific for the art, Python PIL for compositing and WebP export, Webflow MCP for staging.

**Spec:** `docs/superpowers/specs/2026-12-05-dagklokka-design.md` (approved by Lego, 5 Dec 2026)

## Global Constraints

- Branch `claude/gifted-cori-i45i0c`. jsDelivr serves `dist/` from the repo: every commit that changes `src/` also adds the rebuilt `dist/produktunivers.min.js`. Commit messages end with the session footer; no model names in commits.
- Staging only: everything stays behind `aktiv()`. Staging publishes use `customDomains: [], publishToWebflowSubdomain: true`. Never publish production. Never publish a CMS item without Lego's explicit yes.
- No caption or copy dating the clock ("1960s" or any decade). No maker's name and no lettering anywhere on the dial or case.
- No numerals on the dial: «a ring of small cream dots, a slightly larger one every three hours».
- Time: `Intl.DateTimeFormat` with `timeZone: "Europe/Oslo"`; 24-hour dial, midday at the top, clockwise; update once a minute while the page is visible.
- Dial places, in hours: Cashewdrøm med matcha 5.5 · Sunntella 8.5 · Cashewdrøm med jordbær 12.5 · Pistasjel 16.5 · Mandelykke 19.5 · Cashewdrøm 1.5.
- Light names (`lys`, time-neutral): morgentåke · morgen · midt på dagen · gyllen time · skumring · natt (matcha, Sunntella, jordbær, Pistasjel, Mandelykke, Cashewdrøm).
- Live line, exact copy: «Klokka er HH:MM ved Oslofjorden.» then «Nå er det <lys>: <navn>.» (the jar name links to it). On the page's own light: «Nå er det <lys>, <navn>s time. Neste: <lys>, <navn>.»
- Alt text (Norwegian, short): «En keramikk-kjøkkenklokke med Oslofjorden i alle døgnets lys; viseren står på <lys>.»
- Weight: face ≤ 150 KB, case ≤ 120 KB (WebP, alpha for the case), lazy-loaded.
- Brand inks only (brown-darkest `#1b1108`, never black; paper never white); light from the upper left; codex print style.
- Do not restyle or move `.produkt-kort`. Message the cards session (`session_01GhPPTXy1J4dFfmbB6x9SUr`) before any code that touches the relatert area reaches staging.
- Jars without a Produktunivers CMS item (Sunntella and Cashewdrøm today) get no clock; they keep the template's sections.

## Review Focus

1. **DST change days** (29 Mar 2026 01:00 UTC, 25 Oct 2026 01:00 UTC). The hand and «Klokka er» follow Oslo wall time, including the 02:00–03:00 hour that repeats in October. Pinned in Task 1.
2. **A visitor whose device is in another time zone** (a Tokyo phone, a New York laptop). The clock still shows Oslo time. Pinned in Task 1 (`TZ=` env) and Task 2 (Playwright `timezoneId`).
3. **A tab left in the background for hours, then reopened.** The hand jumps to now at once, not up to a minute later, and no timer runs while the tab is hidden. Pinned in Task 2.
4. **A page without `section.nan-relatert`** (a template change, or the cards session renames it). The clock still shows, at the end of the spine, with no error. Pinned in Task 3.
5. **A 320 px phone.** No sideways page scroll, and every name is a tap target of at least 44 px. Pinned in Task 2.

---

### Task 1: Oslo time on a 24-hour dial (pure functions)

**Files:**
- Modify: `src/timer.js`: add `dial` (hours) and `lys` to each `TIMER` entry, and update the header comment
- Create: `src/dagklokka.js` (pure part only)
- Test: `tools/dagklokka.test.mjs`

**Interfaces:**
- Produces:
  - `TIMER[i].dial: number` and `TIMER[i].lys: string`, with the values from Global Constraints.
  - `osloTid(d: Date) -> { t: number, hhmm: string }`. `t` is hours since Oslo midnight as a float in [0, 24); `hhmm` is zero-padded "HH:MM". Build it from `formatToParts` with `hourCycle: "h23"`.
  - `vinkel(t: number) -> number`: degrees clockwise from the top, in [0, 360). Formula: `((t - 12) / 24 * 360 + 360) % 360`.
  - `lysVed(t: number) -> TIMER entry`: the light nearest on the circular 24 h distance. On an exact tie, return the light the hand is leaving (the one counter-clockwise).
  - `nesteLys(slug: string) -> TIMER entry`: the next light clockwise by `dial`.
  - `genitiv(navn: string) -> string`: adds `s`, or `'` after s/x/z.
  - `linje(d: Date, egenSlug: string) -> { klokke: string, tekst: string, lenke: { navn, slug } | null }`. `lenke` is the jar to link (the current light, or the next one on its own page). `tekst` is the line without the trailing linked name, so the mount can wrap the name in an `<a>`.

- [ ] **Step 1: Write the failing tests** (`node:test` + `node:assert/strict`, importing `../src/dagklokka.js` and `../src/timer.js`)

```js
test("osloTid: winter and summer offsets", () => {
  assert.equal(osloTid(new Date("2026-12-05T20:40:00Z")).hhmm, "21:40");
  assert.equal(osloTid(new Date("2026-06-21T10:30:00Z")).hhmm, "12:30");
});
test("osloTid: DST days", () => {
  assert.equal(osloTid(new Date("2026-03-29T00:59:00Z")).hhmm, "01:59");
  assert.equal(osloTid(new Date("2026-03-29T01:00:00Z")).hhmm, "03:00");
  assert.equal(osloTid(new Date("2026-10-25T00:30:00Z")).hhmm, "02:30");
  assert.equal(osloTid(new Date("2026-10-25T01:30:00Z")).hhmm, "02:30");
});
test("vinkel: midday top, clockwise, midnight bottom", () => {
  assert.equal(vinkel(12), 0); assert.equal(vinkel(18), 90); assert.equal(vinkel(0), 180); assert.equal(vinkel(6), 270);
  assert.equal(vinkel(21 + 40 / 60), 145);
});
test("lysVed: places, midnight wrap, ties", () => {
  assert.equal(lysVed(21 + 40 / 60).slug, "mandelykke");
  assert.equal(lysVed(23.9).slug, "cashewdrom"); assert.equal(lysVed(0.1).slug, "cashewdrom");
  assert.equal(lysVed(22.5).slug, "mandelykke");            // tie: the light being left
  assert.equal(lysVed(3.5).slug, "cashewdrom");
  for (const t of TIMER) assert.equal(lysVed(t.dial).slug, t.slug);
});
test("linje: another jar's page", () => {
  const l = linje(new Date("2026-12-05T20:40:00Z"), "pistasjel");
  assert.equal(l.klokke, "Klokka er 21:40 ved Oslofjorden.");
  assert.equal(l.tekst + l.lenke.navn + ".", "Nå er det skumring: Mandelykke.");
});
test("linje: own light points on", () => {
  const l = linje(new Date("2026-12-05T20:40:00Z"), "mandelykke");
  assert.equal(l.tekst + l.lenke.navn + ".", "Nå er det skumring, Mandelykkes time. Neste: natt, Cashewdrøm.");
  assert.equal(l.lenke.slug, "cashewdrom");
});
test("TIMER: six lights, unique dials, neutral names", () => {
  assert.deepEqual(TIMER.map((t) => t.lys), ["morgen", "morgentåke", "midt på dagen", "gyllen time", "skumring", "natt"]);
  assert.equal(new Set(TIMER.map((t) => t.dial)).size, 6);
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `node --test tools/dagklokka.test.mjs`
Expected: FAIL. The module `../src/dagklokka.js` is not found.

- [ ] **Step 3: Implement the fields in `src/timer.js` and the six functions in `src/dagklokka.js`**

Keep the `TIMER` order as it is (the array order is not the dial order). Pass the time zone as the exact string `"Europe/Oslo"`. Do not compute offsets by hand.

- [ ] **Step 4: Run the tests, including under a foreign device zone**

Run: `node --test tools/dagklokka.test.mjs && TZ=Asia/Tokyo node --test tools/dagklokka.test.mjs && TZ=America/New_York node --test tools/dagklokka.test.mjs`
Expected: all pass, three times.

- [ ] **Step 5: Commit**

```bash
git add src/timer.js src/dagklokka.js tools/dagklokka.test.mjs
git commit -m "Dagklokka: Oslo time on a 24-hour dial, the six lights and the live line (pure, tested)"
```

---

### Task 2: The clock mount (face, case, hand, names, live line)

**Files:**
- Modify: `src/dagklokka.js`: add the mount
- Modify: `src/produktunivers.js`: boot calls the mount instead of `renderTimer`; delete `renderTimer` and its export
- Modify: `src/produktunivers.css`: replace the `.nan-pu-timer*` block (lines ~45–62) with `.nan-klokke*`
- Test: `tools/produkt-test.js`: replace the day-strip checks (~lines 196–317) with clock checks

**Interfaces:**
- Consumes: `osloTid`, `vinkel`, `lysVed`, `linje`, `TIMER` (Task 1).
- Produces:
  - `monterKlokke(mount: Element, egenSlug: string, base: string) -> { oppdater(): void, stopp(): void }`. It is idempotent per mount: a second call replaces the first one's DOM and its timer.
  - The DOM the tests and Task 3 rely on:
    - `.nan-klokke` on the mount.
    - `.nan-klokke_ur[role=img][aria-label]` holds `img.nan-klokke_skive`, `img.nan-klokke_kasse` and `svg.nan-klokke_viser`. The svg carries `data-vinkel` (a number) and is `aria-hidden`.
    - `ol.nan-klokke_navn > li > a[href="/produkt/<slug>"]` (six). The own jar gets `aria-current="page"`. Each link shows its `lys` and `navn`, and its `li` has `data-dial`.
    - `p.nan-klokke_linje` holds the `klokke` sentence, then `tekst`, then `a[href]` for `lenke`.
  - Asset paths (Task 4 delivers the files): `base + "assets/produktunivers/klokke/nan-ill-dagklokka-skive-960.webp"` and `…/nan-ill-dagklokka-kasse-960.webp`. Both imgs have `loading="lazy"`, `decoding="async"`, `width=960` and `height=960`. The face has `alt=""`, because the `role=img` wrapper carries the alt text. Until the art lands, the window's fallback is a CSS conic gradient over the six `himmel` colours.
  - `KLOKKE_VINDU = { x: 0.5, y: 0.5, r: 0.36 }`: the dial window as fractions of the case image. Task 4 replaces the values with the measured ones. Place the face and the hand's centre from it.

- [ ] **Step 1: Write the failing checks in `tools/produkt-test.js`**

For desktop 1440×900 and phones at 390×844 and 320×640, use a context with `timezoneId: "Asia/Tokyo"`. Before `goto`, call `await p.clock.install({ time: new Date("2026-12-05T20:40:00Z") })`.

```js
check("clock: six names, one current (this jar), five link to /produkt/<slug>", r.links === 6 && r.cur.length === 1 && r.cur[0].includes(SLUG) && r.others.every((h) => /^\/produkt\/[a-z-]+$/.test(h)) && !r.others.includes("/produkt/" + SLUG), r);
check("clock: hand shows Oslo 21:40 on a Tokyo device", Math.abs(r.vinkel - 145) < 0.01, r.vinkel);
check("clock: live line", r.linje.startsWith("Klokka er 21:40 ved Oslofjorden. Nå er det skumring") && r.linjeLenke.startsWith("/produkt/"), r.linje);
check("clock: alt names the light", /viseren står på skumring\.$/.test(r.alt), r.alt);
check("clock: no lettering in the DOM over the art, no numerals", r.tallPaaUr === 0, r.tallPaaUr);
// a minute later the hand moves a quarter degree
await p.clock.runFor(60000); check("clock: ticks once a minute", Math.abs((await vinkelNaa(p)) - 145.25) < 0.01);
// hidden for three hours: no update while hidden; on return it is right at once
await skjul(p, true); await p.clock.runFor(3 * 3600e3); check("clock: still while hidden", Math.abs((await vinkelNaa(p)) - 145.25) < 0.01);
await skjul(p, false); check("clock: jumps to now on return", Math.abs((await vinkelNaa(p)) - (145.25 + 45)) < 0.01);
// phones
check("mobil: no sideways page scroll (390 and 320)", r.sw <= r.iw, [r.sw, r.iw]);
check("mobil: every name is a 44 px tap target", r.minTap >= 44, r.minTap);
```

`skjul(p, on)` overrides `document.visibilityState` and `document.hidden` with `Object.defineProperty`, then dispatches `visibilitychange`. `vinkelNaa` reads `+svg.dataset.vinkel`. `tallPaaUr` counts the text nodes with a digit inside `.nan-klokke_ur`. Keep the screenshot as `pu-klokke-<crop>.png`, scrolled to the clock. On a non-mandelykke slug, the line's link must not be the page itself. Add that check to the `--slug cashewdrom-med-jordbaer` run, not to this one.

- [ ] **Step 2: Run them and see them fail**

Run: `npm run -s build:produkt && NAN_JQUERY=$S/jq/package/dist/jquery.min.js node tools/produkt-test.js /tmp/pu`
Expected: the clock checks FAIL (there is no `.nan-klokke`); the hero checks still pass.

- [ ] **Step 3: Implement `monterKlokke` and the CSS; replace the call in `boot()`**

- Update by `setTimeout` to the next whole Oslo minute, then re-arm.
- On `visibilitychange`: when hidden, clear the timer; when visible, `oppdater()` and re-arm.
- The hand is a 100×100 viewBox: an orange `#ff7a2a` blade with a `#1b1108` contour and a camel/brass hub. It rotates with `transform="rotate(a cx cy)"` round the window centre.
- Desktop (≥ 900 px): the clock is about 440 px wide, centred. The six names sit on a ring outside the case at their dial angle (`left/top` from `sin`/`cos`), aligned away from the clock.
- Below 900 px: the clock is `min(86vw, 420px)`, with a two-column list of names under it, each `a` at least 44 px tall.
- Type: names in Recoleta 700; `lys` in Space Mono uppercase 12 px `#4c240c`.
- The current light's name is underlined in orange. The own jar is marked as in the strip (orange offset shadow) and has no hover lift.

- [ ] **Step 4: Run the checks**

Run: the Step 2 command, then the same with `--slug cashewdrom-med-jordbaer` (the prototype's `?p=`).
Expected: all clock checks pass; the rest of the suite is unchanged. Look at `pu-klokke-*.png`.

- [ ] **Step 5: Commit**

```bash
git add src/dagklokka.js src/produktunivers.js src/produktunivers.css tools/produkt-test.js
git commit -m "Dagklokka: the clock replaces the day strip (live Oslo hand, six names, the live line)"
```

---

### Task 3: The clock moves down, above the related cards

**Files:**
- Modify: `src/produktunivers.js`: add `flyttKlokke` and call it in `boot()` after `ordne()`; update the header comment (line 10)
- Modify: `prototype/produktunivers.html`: wrap the sections in `div.page_wrapper`, and add after the spine `<section class="nan-relatert" aria-labelledby="nan-relatert-tittel">`, holding `<h2 id="nan-relatert-tittel">Passer godt med</h2>` and three `div.produkt-kort`
- Test: `tools/produkt-test.js`

**Interfaces:**
- Consumes: the `time` slot holding `[data-nan-timer]` (Task 2).
- Produces:
  - `RELATERT = "section.nan-relatert"`.
  - `flyttKlokke(root: Document) -> "relatert" | "slutt" | null`:
    - Moves `[data-nan-slot="time"]` to directly before `RELATERT` and returns `"relatert"`.
    - Without `RELATERT`, moves it after the last slot of the spine and returns `"slutt"`.
    - With no visible time slot, returns `null`.
    - It also sets the slot's `background-color` to the colour that actually paints `RELATERT`: the first ancestor-or-self with a non-transparent `backgroundColor`. That keeps no colour seam between them.
  - The spine now goes hero → felt.

- [ ] **Step 1: Tell the cards session first**

`send_message` to `session_01GhPPTXy1J4dFfmbB6x9SUr`:
- The clock section will be inserted as the previous sibling of `section.nan-relatert`, inside `div.page_wrapper`, painted with relatert's own colour.
- Nothing inside relatert and no `.produkt-kort` is touched.
- Ask: is `section.nan-relatert` the hook they keep; are they changing its background; does drips.js order its z-index by DOM order or by slot name (the `time` slot moves from second to last)?

Local work may go on. Do not stage Task 3 until they answer.

- [ ] **Step 2: Write the failing checks**

```js
check("place: the clock sits directly above the related cards", r.nesteErRelatert === true, r);
check("place: the spine goes hero → felt", r.etterHero === "felt", r.etterHero);
check("place: same colour as the cards, no seam between", r.farge === r.relatertFarge, [r.farge, r.relatertFarge]);
// without relatert: still shown, at the end of the spine, no error
check("place: no relatert section → end of the spine", r2.plass === "slutt" && r2.forrige === "gave" && r2.feil.length === 0, r2);
```

For `r2`, remove `section.nan-relatert` in a fresh page via `addInitScript` (a `DOMContentLoaded` handler that removes it before boot). Collect `pageerror` into `feil`. Keep the existing rhythm checks («at least four papers», «every colour change along the spine drips»): they must still pass with the slot moved.

- [ ] **Step 3: Run and see them fail**

Run: the Task 2 Step 2 command.
Expected: the `place:` checks FAIL; `etterHero` is "time".

- [ ] **Step 4: Implement `flyttKlokke` and the prototype markup**

- [ ] **Step 5: Run everything**

Run: `node --test tools/dagklokka.test.mjs && npm run -s build:produkt && NAN_JQUERY=$S/jq/package/dist/jquery.min.js node tools/produkt-test.js /tmp/pu`
Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add src/produktunivers.js src/produktunivers.css prototype/produktunivers.html tools/produkt-test.js
git commit -m "Dagklokka: the clock moves down to sit above the related cards, in their colour"
```

---

### Task 4: The art (face and case)

**Files:**
- Create: `assets/produktunivers/klokke/nan-ill-dagklokka-skive-960.webp` (face, 960×960, ≤ 150 KB)
- Create: `assets/produktunivers/klokke/nan-ill-dagklokka-kasse-960.webp` (case, 960×960, alpha, ≤ 120 KB)
- Modify: `src/dagklokka.js`: `KLOKKE_VINDU` with the measured window
- Test: `tools/dagklokka.test.mjs` (asset checks)

**Interfaces:**
- Consumes: the asset paths and `KLOKKE_VINDU` (Task 2).
- Produces: the two files, plus Magnific IDs recorded in `src/timer.js`'s header comment.

- [ ] **Step 1: Write the failing asset checks**

`fs.statSync(...).size` must be ≤ 150 × 1024 for the face and ≤ 120 × 1024 for the case. The case's centre pixel inside `KLOKKE_VINDU` must have alpha 0, and a pixel just outside the rim alpha 255. Read the pixels with `python3 -c` via `execFileSync`, using PIL.

- [ ] **Step 2: Run them and see them fail**

Run: `node --test tools/dagklokka.test.mjs`. Expected: FAIL, the files are missing.

- [ ] **Step 3: Generate the face**

- Magnific, folder `96de38a5-7454-4207-b690-cd3a36507731`. References: the master view `lJaldzEgv9` and the six sky creations in the same folder.
- Prompt: the codex style block (art-direction skill §11), then a subject block. One svaberg view (pine on the rock, islands, a sail) painted in a circle through a whole day and night:
  - midday light at the top
  - golden hour and dusk down the right
  - night rising out of the water at the bottom
  - morning fog in the low islands up the left
  - seams that follow the landscape, not rays from the centre
  - no numerals, no text
- Negative block from §11.
- Correct it by compositing in PIL if a light lands in the wrong place.
- Add the dial ring of cream `#fbf7f3` dots: 24 dots, larger every 3 h. Print them into the face, so the art and the marks share grain.
- Export a 960 WebP at ≤ 150 KB.

- [ ] **Step 4: Generate the case**

- A glazed ceramic kitchen wall clock in codex print style. Square with soft corners, a raised rim and a domed glass with one soft highlight from the upper left.
- Brand brown/camel glaze. Corner reliefs:
  - almond blossom
  - hazel with its husk
  - cashew apple
  - pistachio cluster
- Orange flowers, olive leaves, no lettering.
- Lego's photo is a form reference only.
- Remove the background (Magnific `images_remove_background`), punch the round window to alpha 0 in PIL, and measure the window's centre and radius into `KLOKKE_VINDU`.
- Export a 960 WebP with alpha at ≤ 120 KB.

- [ ] **Step 5: Show Lego a proof before wiring it in**

Composite the case, the face and the hand at 21:40 in PIL. Write `docs/produktunivers/dagklokka-proof.jpg` and send it with `SendUserFile`. Ask whether the face, the case and the plants are right. **Do not go on to Step 6 without his yes**; iterate on his words.

- [ ] **Step 6: Run the checks and the suite**

Run: `node --test tools/dagklokka.test.mjs && npm run -s build:produkt && NAN_JQUERY=$S/jq/package/dist/jquery.min.js node tools/produkt-test.js /tmp/pu`
Expected: all pass. The clock in `pu-klokke-*.png` shows the real art, and the hand's hub sits on the window centre.

- [ ] **Step 7: Commit**

```bash
git add assets/produktunivers/klokke src/dagklokka.js src/timer.js tools/dagklokka.test.mjs
git commit -m "Dagklokka: the face (one fjord view through a day) and the glazed ceramic case"
```

---

### Task 5: The invitation text, staging, and Lego's review

**Files:**
- Webflow: the produktunivers.min.js pin and SRI in the product template footer (page `6afa8f2411b585310e04fef9`); no repo file
- CMS (staged, not published): Mandelykke's Produktunivers item, `time` text field

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Stage the CMS text, unpublished**

Use `data_cms_tool` to update Mandelykke's Produktunivers item. Keep the `time` heading «Hvert glass har sin time»; set the text to «Seks glass, ett døgn ved fjorden. Hvilken time er din?». Write it as a draft change; do not call publish. The memory text it replaces is dropped (Lego: "clock replaces it").

- [ ] **Step 2: Wait for the cards session's answer (Task 3, Step 1)**

If their answer changes the hook or the z-order, fix it and re-run the Task 3 checks before staging.

- [ ] **Step 3: Stage**

Follow the staging routine:
1. Build, commit and push.
2. Wait for jsDelivr.
3. SRI with `openssl dgst -sha384`.
4. `set_page_freeform_code`: keep the whole footer, change only the hash and the integrity.
5. Publish to staging only.
6. Wait for the new hash on `/produkt/mandelykke`.

- [ ] **Step 4: Test on staging**

Run `tools/produkt-test.js` with `--url https://nottanrop-staging.webflow.io/produkt/<slug>?x=$RANDOM --slug <slug>`:
- `mandelykke`: the clock checks and the place checks pass.
- `cashewdrom` and `sunntella`: no `.nan-klokke`, no page errors.

Also check by eye that the drips seam above the clock renders. Check that the seam between the clock and the cards is gone (the page's own seam above the clock still drips).

- [ ] **Step 5: Show Lego**

Send desktop and phone screenshots of the clock on staging, and a staging link. Ask him to review:
- the art
- the placeholder line «Seks glass, ett døgn ved fjorden. Hvilken time er din?»
- the light names
- the live line's voice

Ask separately whether to publish Mandelykke's CMS item with the new text. Ask for nothing about production: that stays with the coordinated live publish (READY only after his production yes).
