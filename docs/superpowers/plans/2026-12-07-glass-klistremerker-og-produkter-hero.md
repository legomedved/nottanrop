# Jar stickers without drips + bolder Produkter hero: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every jar picture becomes a clean die-cut sticker with a mild, warm riso print feel and no drips, and the Produkter
hero puts the three jars first and biggest.

**Architecture:** One Python tool lifts each jar out of today's drip sticker (the only source we have for all ten
jars) and prints it as the new sticker. The hero module («klipp og lim», `webflow/produkt-collage`) comes onto this
branch, takes the new stickers and is re-scaled and re-ordered in CSS, with the jars as links. The CMS swap is a
separate, gated step.

**Tech Stack:** Python 3 (Pillow, numpy, scipy), pytest; vanilla JS and CSS served from jsDelivr, pinned with SRI; Playwright for
the page checks; Webflow MCP for page scripts, CMS and staging publish.

**Spec:** `docs/superpowers/specs/2026-12-07-glass-klistremerker-og-produkter-hero-design.md`

## Global Constraints

- The look is test column A: "mild riso, warm colors" (Lego, 7 Dec). Strength `0.45` on the test scale (`docs/produktunivers/klistremerke-test-mandelykke.jpg`).
- Ink is brown-darkest `#1B1108`, never black. Paper is cream `#FBF7F3`. The sticker border is `#FFFCF6`, never pure white.
- Label white → warm paper white `(250, 244, 232)` by white balance; nothing is redrawn; label lettering is never generated or altered.
- No drips anywhere on a jar sticker. Section drip masks (`nan-drip-mask-*`) and the labels' own printed drips stay.
- File names unchanged: `nan-<slug>-klistremerke-820.webp` (820 px wide); hero: `glass-<slug>.{avif,webp}`.
- Staging only: Webflow publish with `customDomains: []`, `publishToWebflowSubdomain: true`. Production and CMS item publish only on Lego's own yes in this session.
- Tell the session that built the hero (`session_01GhPPTULzHPgVe5mCwe1CwE`) before staging a change to it.
- Commits end with the session's Co-Authored-By/Claude-Session lines; no model names in code or commits.

| Jar | slug | accent |
|---|---|---|
| Mandelykke | mandelykke | #FF7A2A |
| Sunntella | sunntella | #E23C2E |
| Cashewdrøm | cashewdrom | #98B8AF |
| Cashewdrøm med matcha | cashewdrom-med-matcha | #7FA233 |
| Cashewdrøm med jordbær | cashewdrom-med-jordbaer | #E2506E |
| Pistasjel | pistasjel | #B8BE6E |
| Chillimangaro (new) | chillimangaro | #FFB02E |
| Hjernetrim (new) | hjernetrim | #2F4C6D |
| Kastanjetta (new) | kastanjetta | #994A2C |
| Solbær (new) | solbaer | #7A2F68 |

(New jars' accents measured from their current stickers in `art/nye-glass/out`.)

## Review Focus

1. A jar whose silhouette touches the sticker's white border with label white (a side-lit label edge): the lift must keep the whole jar, not eat into the label. Test: the lifted jar's width is within 2 % of the drip sticker's inner white-ring width minus 2 × border, for all ten.
2. A dark-lidded jar on a dark accent (Hjernetrim #2F4C6D): the ink outline and off-register plate must still separate from the lid. Test: the plate is visible (≥ 400 accent pixels in the border) for every jar.
3. Phone at 320 px wide: three jars side by side must not overflow sideways. Test in the page check at 320 and 390.
4. Reduced motion and no-JS: the board shows finished, the jars visible; with JS off Webflow's own section still shows (kl.css gated on `html.kl-js`). Test: reduced-motion run asserts all three jars have opacity 1.
5. Keyboard: the three jar links are reachable and visibly focused, and the board no longer hides them inside `role="img"`. Test: Tab reaches three links named after the jars.

---

### Task 1: The sticker tool and ten stickers (contact sheet: STOP for Lego)

**Files:**
- Create: `tools/glass_klistremerke.py`, `tools/test_glass_klistremerke.py`
- Create: `art/glass/drypp/nan-<slug>-klistremerke-820.webp` ×10 (sources: six downloaded from the CMS images on www.nottanrop.no, four copied from `art/nye-glass/out`)
- Create: `art/glass/klistremerke/nan-<slug>-klistremerke-820.webp` ×10 (outputs)
- Modify: `docs/codex/nottanrop-art-direction-SKILL.md` §8 (the drip line) and the §3 accent note

**Interfaces:**
- Produces: `loft_glass(sticker: PIL.Image) -> PIL.Image` (RGBA jar, cropped to its bbox); `klistremerke(jar: PIL.Image, aksent: str, styrke: float = 0.45) -> PIL.Image` (RGBA, 820 px wide, cropped); `GLASS: dict[str, str]` (slug → accent, the table above); CLI `python3 tools/glass_klistremerke.py --alle` writes all ten outputs and `docs/produktunivers/klistremerker-ark.jpg`.

- [ ] **Step 1: Write the failing tests** (`tools/test_glass_klistremerke.py`, parametrised over `GLASS`)

```python
def test_loft_keeps_the_whole_jar(slug): # Review Focus 1
    jar = loft_glass(Image.open(f"art/glass/drypp/nan-{slug}-klistremerke-820.webp"))
    ring_w = inner_white_ring_width(slug)            # helper: widest row of the drip sticker's white component, minus 2*30*scale
    assert abs(jar.width - ring_w) / ring_w < 0.02
    assert not accent_pixels(jar, GLASS[slug], tol=40, edge_px=3)   # no accent left round its edge

def test_no_drips(slug):
    s = klistremerke(loft_glass(src(slug)), GLASS[slug])
    jar_bottom = bottom_of_jar_in_sticker(s)        # helper from the alpha of the jar layer
    assert s.height - jar_bottom <= 60              # border 30 + plate 6 + shadow 8 + outline 3 + margin (at 600 px jar)

def test_no_pure_black_or_white(slug):
    a = np.array(klistremerke(loft_glass(src(slug)), GLASS[slug]))
    opaque = a[..., 3] == 255
    assert a[opaque][:, :3].max(axis=1).min() >= 12
    assert not ((a[opaque][:, :3] == 255).all(axis=1)).any()

def test_label_white_is_warm(slug):
    jar = np.array(klistremerke(loft_glass(src(slug)), GLASS[slug]))[jar_mask(slug)]  # helper: the jar layer's pixels
    L = jar[:, :3] @ [0.2126, 0.7152, 0.0722]
    top = jar[L >= np.percentile(L, 95), :3].mean(0)
    assert top[0] >= top[2] + 8                     # red at least 8 above blue

def test_plate_peeks_out(slug):  # Review Focus 2
    assert count_accent_in_border(klistremerke(loft_glass(src(slug)), GLASS[slug]), GLASS[slug]) >= 400

def test_width_and_determinism(slug):
    a, b = (klistremerke(loft_glass(src(slug)), GLASS[slug]) for _ in range(2))
    assert a.width == 820 and a.tobytes() == b.tobytes()
```

- [ ] **Step 2: Run, expect FAIL** — `python3 -m pytest tools/test_glass_klistremerke.py -q` → `ModuleNotFoundError: glass_klistremerke`.
- [ ] **Step 3: Download the six sources and copy the four.** The six URLs are the `nan-<slug>-klistremerke-820.webp` images in the HTML of https://www.nottanrop.no/produkter. Check each with `python3 -c` that it is RGBA 821×1288-ish.
- [ ] **Step 4: Implement `loft_glass` and `klistremerke`.** Port the approved spike `…/scratchpad/stk/riso.py` (lift: the largest white component (min channel ≥ 244) is the border; the jar is its filled interior. Sticker: steps 0–6 of the spike). Jar width is 600 px before the border, so the output is 820 wide after the border and padding are cropped and resized to exactly 820. Seed the grain RNG with a fixed `3`.
- [ ] **Step 5: Run, expect PASS** — the same command → `60 passed`.
- [ ] **Step 6: Run `--alle`**, then look at `docs/produktunivers/klistremerker-ark.jpg` (ten stickers on the hero's kraft `#E9CFAE`). Every label must read as on the shelf.
- [ ] **Step 7: Rewrite codex §8 line 1:** "Product jars as stickers: a warm-white die-cut border (#FFFCF6), a thin brown-darkest outline, the jar's accent as an off-register plate peeking out, a small print shadow, and a mild, warm riso print on the photo. No drips. [decided 7 Dec 2026, replaces the drip sticker]". Remove "a drip" from the §3 accent note.
- [ ] **Step 8: Commit** `tools/glass_klistremerke.py tools/test_glass_klistremerke.py art/glass docs/codex/nottanrop-art-direction-SKILL.md`.
- [ ] **Step 9: STOP.** Send the contact sheet to Lego. Continue to Task 2 only on his yes.

### Task 2: The bolder hero on staging (screenshots: STOP for Lego)

**Files:**
- Bring over: `git checkout origin/claude/zealous-cannon-tk7d26 -- webflow/produkt-collage tools/produkt-collage.py prototype/produkt-collage.html`
- Modify: `webflow/produkt-collage/kl.css`, `webflow/produkt-collage/kl.js` (board markup lines 18–33), `webflow/produkt-collage/README.md`
- Replace: `webflow/produkt-collage/img/glass-{sunntella,mandelykke,cashewdrom}.{avif,webp}`
- Create: `tools/kl-test.js` (Playwright page check)

**Interfaces:**
- Consumes: `art/glass/klistremerke/nan-<slug>-klistremerke-820.webp` (Task 1).
- Produces: a `kl.js`/`kl.css` pair at a pushed commit H, pinned on the Webflow page «Produkter» (header script `nanklipphead`, footer script `nanklipp`).

- [ ] **Step 1: Write `tools/kl-test.js`.** It loads `https://nottanrop-staging.webflow.io/produkter`. With `--lokal` it routes every request matching `/webflow/produkt-collage/` to the local files. It runs at 320×700, 390×844 and 1440×900, each with and without `reducedMotion: "reduce"`, and asserts:
  - phone (≤ 430): every `.kl-glass` top < every story clipping's top (`.kl-bit:not(.kl-glass):not(.kl-tittel)`); each jar ≥ 0.27 × viewport wide; `.kl-avis` (the newspaper column) not displayed; `document.documentElement.scrollWidth <= innerWidth`.
  - desktop: each jar's rendered height ≥ 1.6 × 170 px (today's, measured on www.nottanrop.no at 1440); the board ≤ 1680 px wide.
  - all: exactly three `a.kl-glass[href="/produkt/<slug>"]` with accessible names "Sunntella", "Mandelykke", "Cashewdrøm"; Tab from the button reaches all three; no jar is inside `[role="img"]`; with reduced motion every jar has computed opacity 1.
- [ ] **Step 2: Run against staging as it is, expect FAIL:** `node tools/kl-test.js --lokal` after the bring-over → order, size and link assertions fail.
- [ ] **Step 3: Hero images.** From each new sticker, write `glass-<slug>.webp` (q 86) and `.avif` (q 60) at 560 px wide (2× the desktop display width).
- [ ] **Step 4: kl.js.** The jars become `<a class="kl-bit kl-glass kl-g<n>" href="/produkt/<slug>">` wrapping the picture (alt = jar name). The `role="img"` + `aria-label` move off the board: decorative clippings get `aria-hidden="true"`, the board gets no role. The caption «Tre glass. Uten palmeolje.» moves to the jar group. Give the newspaper column the class `kl-avis` if it has none.
- [ ] **Step 5: kl.css.** Grid `max-width: 1680px`. Jars at about 1.6× and story clippings at about 0.85×. Phone (`max-width: 767px`): order headline → jars (a 3-column row, slight overlap, full width) → caption → story at two per row; `.kl-avis { display: none }`. Jar links have the focus ring `outline: 3px solid var(--kl-orange); outline-offset: 4px`.
- [ ] **Step 6: Run, expect PASS** — `node tools/kl-test.js --lokal` → every assertion green at all six runs.
- [ ] **Step 7: Commit and push** the module and test. Check that jsDelivr serves the commit (`curl` + `cmp`), then compute SRI for `kl.js` (`openssl dgst -sha384 -binary … | openssl base64 -A`).
- [ ] **Step 8: Tell the hero's session** (`send_message` to `session_01GhPPTULzHPgVe5mCwe1CwE`) what changes and the commit, before staging.
- [ ] **Step 9: Pin on Webflow.** Read the «Produkter» page's scripts, change only the commit hash (and the integrity) of `nanklipphead` and `nanklipp`, then publish staging only. Poll staging for the hash, then run `node tools/kl-test.js` (no `--lokal`) → green.
- [ ] **Step 10: STOP.** Send Lego staging screenshots: desktop 1440 and phone 390, with reduced motion so the board is finished.

### Task 3: The CMS jar images and the old PNGs (gated: Lego's explicit yes)

**Files:** none in the repo beyond `webflow/produkt-collage/README.md` notes; Webflow CMS and assets.

- [ ] **Step 1: Find the fields.** In the «Produkter» collection, find which image fields hold `nan-<slug>-klistremerke-820.webp` and which hold the old `nan-<slug>-klistremerke.png`. Search the site's pages and scripts for any other place that loads the PNGs.
- [ ] **Step 2: Report to Lego** what will change in each item and field. Wait for his explicit yes to publish CMS items.
- [ ] **Step 3: On the yes:** upload the six new stickers as assets, set them in the found fields (both fields, if both carry a drip sticker), publish the items, and publish staging only.
- [ ] **Step 4: Verify.** On staging /, /produkter and /produkt/mandelykke, no image URL containing `klistremerke` resolves to a drip asset id from the old list. Screenshot the product cards for Lego.
- [ ] **Step 5:** The four new jars' stickers wait in `art/glass/klistremerke` for their CMS items. Note this in `art/nye-glass/klistremerke.py`'s docstring, which now points to the new tool.

Production for all of this goes with the rest, on Lego's go.
