---
name: monika-hodasova-design
description: Design system and working rules for Monika Hodásová's Webflow site (monikahodasova.sk). Use before suggesting, sketching or changing anything visual on her site: colours, type, class names, components, copy rules, the seminar funnel, sketch-and-measure workflow. Use it also when writing to Monika about design.
---

# Monika Hodásová — design system (working copy)

Site: **monikahodasova.sk**. Webflow site ID `61643d21afdb5dfe05263cdf`. Slovak only.
Monika is a therapist (TRE, trauma release, womanhood, Ayurveda). The site sells one flagship: the weekend seminar **Prebudenie vedomej ženy**. Every design call is judged by one question: *does it bring a woman closer to signing up, calmly and with trust?*

Confidence labels used below. Keep using them in every suggestion:
- **[obs]**: read from Webflow (styles, IDs, CMS) or measured on real pixels.
- **[inf]**: inferred from screenshots; confirm before you rely on it.
- **[rec]**: a recommendation that needs a human decision.

---

## 1. Hard rules (never break)

1. **Never publish** the site without the owner's explicit go-ahead. Stage only.
2. **Never invent facts:** dates, prices, capacity, vouchers, durations, testimonials. If a number is missing, leave a slot and ask.
3. **Monika's copy is hers.** Fix typos; don't reword without being told to. New copy (button labels, captions) is a *proposal*, marked as such, until she approves it.
4. **Asset compression and replacement are irreversible.** Confirm first.
5. **Label every point** [obs] / [inf] / [rec].
6. Client-facing text goes to Monika in **Slovak, informal (tykanie)**, short headings, no jargon.

---

## 2. Tokens

### Colour

**[obs] Exact values come from the published CSS (8. 12. 2026),** which has the variable names `--colours--*`. Always bind the **variable ID [obs]** in Webflow and never hard-code the hex.

The exact colours: beige `#f6f4ef` · green/teal `#0a6173` (also the default text colour) · pink `#b22467` · yellow `#ffb327` · grey `#5b6769` · lemon `#fff7bf`. Alpha variants also exist (pink-90/60/20, green-95/50/20, beige-70/50, yellow-60, white-50).

| Role | Hex | Webflow variable [obs] | Use |
|---|---|---|---|
| Magenta / pink (primary brand) | `#b22467` [obs] | `variable-c5346c56` | headings on light, text-shadow of circle titles, strong bands |
| Teal / green (deep, body text) | `#0a6173` [obs] | — (ID not yet read) | dark sections, availability block, overlays |
| Yellow / saffron | `#ffb327` [obs] | `variable-2b9d51f5` | labels on dark, accent borders, play buttons; buttons run a yellow→cream gradient |
| Beige / cream | `#f6f4ef` [obs] | `variable-1dff803c` | page background, text on dark |
| White | `#FFFFFF` | — | cards |

Pairings measured on real pixels (WCAG, [obs] 7. 12. 2026):
- Magenta on beige: **5.5:1**. Safe for all text.
- Beige on a solid magenta band: **5.5:1**.
- Beige on a teal gradient veil (≥ .86 opacity under the text): **4.4–5.4:1** across all three course photos.
- Beige text straight on a photo (the current course circles): **1.0–1.8:1**. Fails, even with the magenta offset shadow.

Exact pairs [obs]:
- green on beige 6.43 · pink on beige 5.72 · grey on beige 5.32;
- **green on yellow 3.95** (button labels fail 4.5) · **yellow on green 3.95** · **yellow on pink 3.51** · **yellow on beige 1.63**.

**Yellow is never small text.** It's only for large text (24 px and up) on green or pink, or for accents.

Rule: **text never sits on a raw photo.** Give it a solid colour, a veil of at least 0.85 opacity, or a place outside the image.

Colour swatch IDs seen in styles [obs] (8. 12. 2026). Hex values are still unread:
- `@swatch_033c4f70`: default text colour on `body`, `p` and `label`. [inf] Dark teal/ink.
- `@swatch_c5346c56`: magenta (h1–h3).
- `@swatch_1dff803c`: beige (`body` background).
- `@swatch_2b9d51f5`: yellow (blockquote border).
- `variable-f90757fa`: button text and the circle border. [inf] White.
- `variable-d4aec137-6b3b-e9f9-01ff-3e0a7d92d9a6`: button background.

### Typography (variable IDs [obs]; family names [obs] in legacy styles, 8. 12. 2026)

**[obs] The families are Adobe Fonts:**
- `adorn-condensed-sans` (also `adorn-smooth-condensed-sans`): the hand-drawn display face.
- `halcom`: the humanist sans.

[inf] The display variable `4b12be94…` maps to Adorn Condensed Sans, and the body/label variable `33096a1d…` maps to Halcom. Confirm both in Site settings → Fonts.

| Role | Look [inf] | Variable |
|---|---|---|
| Display / headings | hand-drawn, condensed, uppercase | `variable-4b12be94-d143-f7b6-03b8-759a0e83bcdd` |
| Labels / eyebrows | uppercase, tracked | font `variable-33096a1d-1cb6-e94b-dfa8-272823992b14`, size `variable-d0b366a9-72dd-5059-5b79-7235fca395cb`, weight `variable-015027b7-f06f-9d02-195c-8f7c1cdee61a`, letter-spacing `variable-7d754c13-5174-c0cc-7c5e-f637ca7d6a23` |
| Body | humanist sans (Halcom [inf]) | same font variable as labels (`33096a1d…`); `p` weight `variable-f62b4be0-e43f-d774-c214-6201aa154d88` |

Stand-ins for sketches only: **Amatic SC 700** (display) and **Nunito** (body), both from Google Fonts. Say so on every sketch. The real faces are on Adobe Fonts, which needs her kit, so stand-ins stay until the kit can load.

---

## 3. Class naming [obs]

The site uses a Client-First-like convention:
- **Pattern:** `block_element` (for example `category-feed_card`, `category-feed_heading`, `news-card_empty-state`, `availability-statement_label`), plus `*-section` / `*_section` wrappers.
- **Combo modifiers:** `is-*` for state or layout (`button_wrapper.is-wrap`). Content-named combos also exist, such as `category-feed_component.awakening`, `.trauma-release` and `.ayurveda`, which carry the background photos.
- **Creating combos:** `create_style` with `parent_style_names`.
- **`set_style` replaces all classes.** Always pass the full list.
- **Components:** most sections are components with props (`courses-intro`, `courses-benefits`, `courses-program`, `testimonials-component`, `availability-section`, `heading-and-label-component`, `pink-section`, …).
  - Edit a component *definition* with `scope_component_id`.
  - Edit an *instance* through `data_component_props_tool → set_component_instance_prop_values`.
  - Check how many pages use a component before changing its definition.

Classes added on 7. 12. 2026:
- `news-card_empty-state`: transparent, no padding, centred.
- `button_wrapper.is-wrap`: `flex-wrap: wrap`.
- `availability-statement`: 3 px yellow left border, `rgba(255,255,255,.08)` background, 20/24 padding, max-width 560 px.
- `availability-statement_label`: label variables, yellow.
- `availability-statement_text`: beige, margin-bottom 0.

### Type scale reality [obs] (audit 8. 12. 2026; full report in the day's scratchpad `typografia-audit-2026-12-08.md`)

- **Root:** `--body-text--body-text-size` is **screen-width based**:
  - `.9vw` at 1440 px and up;
  - `1.2vw` at 992–1439 px;
  - `1.4vw` on tablet;
  - `2vw` on Mobile L;
  - `3vw` on Mobile.
- **Everything else is `em` multiples of the root,** on the golden ratio: paragraph 1.125 · big paragraph 1.309 · h5 1.382 · h4 2 · h3 2.618 · h2 4.236 · h1 6.854. Spacing (`gaps-golden-ratio--*`) is in `em` too.
- **Consequences:**
  - phone body text is 10.8–13.2 px;
  - 110–125 % zoom does nothing;
  - 200 % zoom gives 1.67×;
  - the browser text-size setting is ignored;
  - text shrinks when the screen goes from 1439 to 1440 px.
- **Weights:** body is 300 (light); extra-light is 200. Line height: body 1.382, headings 1.125. Heading letter-spacing −.04em.
- **Loaded fonts:**
  - Adobe kit `gce6hcl`: Adorn Condensed, Smooth, Expanded and Roman; Halcom 200–700.
  - Google Montserrat in 9 weights: **unused, remove**.
- **Direction (pending approval):**
  - re-anchor the root in `rem` with `clamp()`;
  - give headings their own clamped sizes;
  - Halcom 400 for reading text;
  - Adorn at 24 px and up only;
  - yellow off small text.

### Type scale: approved 8. 12. 2026, **staged in Webflow, NOT published**

**Phase 3 staged state (8. 12. 2026)** [obs]. All of this is in the Designer; nothing is published.
- **Variable collection `Base`** (`collection-675dcb01-…`):
  - Modes: base (992–1439), `1440+` (`mode-c21f26e0…`), Tablet (`mode-7fa29b5c…`, ≤991), Landscape (`mode-b95b676b…`, ≤767), Portrait (`mode-479767ea…`, ≤479).
  - The modes are applied to `body` per breakpoint.
  - API gotcha: update the base mode *without* `mode_id`. Sending `mode_id: "base"` fails with an internal error.
- **Type tokens now:**
  - `body-text-size` = the clamp below, in every mode;
  - h1–h5 = the clamps below, in every mode;
  - `body-text-weight` 400;
  - `body-line-height` 1.5; the `p` tag has 1.55.
  - Old values: body 1.2/0.9/1.4/2/3 vw; weight 300; line-height 1.382; headings in em (h1 6.854em…). A full JSON dump is in the day's scratchpad, `mh/vars-raw.txt`.
- **New tokens:**
  - `body-text/label-text-size` (`variable-ee8fe048…`)
  - `body-text/button-text-size` = 1rem (`variable-c97df6a4…`)
  - `body-text/label-letter-spacing` = .1em (`variable-d6aaea3c…`)
  - `body-text/medium-text-weight` = 500 (`variable-95270030…`)
  - `colours/ink` = #06404b (`variable-b987e9e9…`)
- **Layout pinned to today's pixels.** These tokens are now `calc(N * Xvw)` per mode, where X = the old body vw of that mode:
  - gap-xlarge, xxlarge, huge, xhuge, xxhuge, giga, top-size, beyond-size;
  - every `minus-gap-*`;
  - `logo-symbol-size`.
  - Small gaps (0 to large) stay `em` and follow the text, which keeps the gap between two-colour heading words.
- **Class bindings:**
  - `.label`, `.small-label`, `.feed-card_label`, `.sg_label`, `.availability-statement_label` and the `h6` tag use label size, weight 500 and .1em tracking.
  - `.availability-statement_label` is lemon.
  - `.button`, `.page-calendar_button` and `.cta` use 1rem at 500.
  - `.big-paragraph` is 300.
  - `.button.yellow-button`, `.button.lemon-button`, `.button.lemon-pink-colour` and `.fs-consent_prefs_submit` are set in ink.
- **Fix needed by the bigger text:**
  - `.main-section.cta-banner` used a fixed `height: gap-giga`; it is now `min-height`.
  - `.cta-banner-section_wrapper` changed from `height: 100%` to `auto`, and got top and bottom padding of gap-xlarge.
  - Desktop is unchanged; on phone the section grows instead of clipping its button.
- **Phone fixes after the owner's iPhone review (8. 12. 2026, staged and published to webflow.io only)** [obs]:
  - `big-paragraph-text-size`: Landscape and Portrait modes changed 1.309em → **1.2em** (18 px). Long intros were heavy walls of light text.
  - Tag clouds (roles, teachers, O mne qualifications): `.certificates-list_item-wrapper` changed inline → **inline-block + text-align left**, so a name never splits ("E- / MOTION"). `.certificates-list_yellow-dot` is now a fixed 0.875rem (it was gap-small in em, which grew with the h4 wrapper). **Never use nowrap there**: O mne items are long sentences and would overflow.
  - Stats row (16+ / 170+ / 8000+), small breakpoint:
    - `.social-proof_card`, `-is-middle` and `-is-last` padding is 4 px;
    - the grid is `minmax(0,1fr)` ×3;
    - labels use the paragraph size;
    - numbers are `min(2.5rem, 10.5vw)`.
  - Blog card meta: `.feed-card_category-wrapper` and `-name` use flex-wrap with a .5em row gap.
  - Footer `.small-label.terms` (medium) font-size changed from the paragraph size to the label size ("STANOVY OZ" was bigger than the other links).
  - `.category-feed_heading-wrapper` has 10 % side padding, so circle titles no longer touch the circle edge.
  - `.testimonial_slider` (small) has padding-bottom 4rem, so the arrows and dots no longer cover the author name.
  - New combo `button_wrapper.is-fit` (width max-content, max-width calc(100vw − 3rem)) is set on the button wrapper in the `visual-cta_section` component (Srí Lanka). The wrapper's grid cell spans only 3 of 6 columns on phone (a w-node ID rule), so a style class cannot widen the cell.
  - Typos fixed:
    - "telom.Zažijete" and "spôsobom.Všetko" (missing spaces) in the `trauma-release_cta-section` component;
    - "sexualiita" → "sexualita" in the Kvalifikácie CMS item (the slug is unchanged).
  - Pre-existing issues, then handled in round 2 (below): the floating cookie button, the oversized phone gaps, the testimonial slider's empty space. Still open: the Srí Lanka text on the photo (three sketches are waiting for a decision).
- **Round 2 phone fixes (8. 12. 2026, published to webflow.io only)** [obs]:
  - **Cookie settings live in the footer.** The footer component (`ff5a3615-…`) has a TextLink "Nastavenia cookies" (classes `small-label terms`, `href="#"`, attribute `fs-consent-element=open-preferences`) after Stanovy OZ. `.fs-consent_open-prefs` (the floating button) is `visibility:hidden`. Use visibility, not display, because Finsweet sets inline `display:block` after consent.
  - **Phone spacing tokens, flatter scale.** Only the Landscape and Portrait modes changed, each with its `minus-gap-*` twin:

    | Token | Was | Now | At 390 px |
    |---|---|---|---|
    | gap-xlarge | 4.236 | 3.601 (×0.85) | 50 → 42 px |
    | gap-xxlarge | 6.854 | 4.798 (×0.7) | 80 → 56 px |
    | gap-huge | 11.089 | 6.986 (×0.63) | 130 → 82 px |

    - Values are written `calc(N * 3vw)` (Portrait) and `calc(N * 2vw)` (Landscape).
    - The homepage is 857 px shorter on phone; the seminar page 611 px.
    - xhuge, xxhuge and giga are **not** touched: they are mostly widths and heights of images and decorations, not padding.
    - Rollback: put back the old N.
  - **Testimonial slider auto-height.**
    - Registered inline site script `testimonialautoheight` v1.0.0, applied in the site footer. It is the site's only registered script. `add_site_script` returned 404 because no custom-code block existed yet; `set_site_scripts` worked.
    - What it does: it sets `.testimonial_slider .w-slider-mask` to the height of the active slide (the one without `aria-hidden=true`), with a 0.5 s height transition. A MutationObserver on `aria-hidden` handles slide changes, and it refits on resize.
    - Why it is needed: without it the mask is as tall as the longest slide. On the homepage that was 800 px, for a 304 px first quote.
  - **Homepage testimonials component** (`testimonials-homepage`, `a0ecb13d-…7c1e`): removed 2 slides whose CMS lists returned no items (`cb2e7e0f-…dfb9`, `e0a0f319-…bbb3`). They rendered as blank teal boxes. 3 slides remain.
  - **Srí Lanka CTA (`visual-cta_section`): three sketches**, board `srilanka-cta-navrhy.png` in the day's scratchpad (`mh/cta/`). Same copy, same photo, real fonts.
    - A, "Oblúk": teal ground with the photo in an arch and a yellow outline.
    - B, "Pohľadnica" **(rec)**: a cream card with a magenta inner frame and a yellow sun ring, over the full-bleed photo; on phone the card overlaps the photo by 64 px. It reuses the voucher pattern. Every text measures ≥ 5.7:1.
    - C, "Závoj": the full photo with a ≥ .93 teal veil from the left.
    - Today, on phone: the label measures 2.28:1 over the sunset.
- **Round 3 (8. 12. 2026, published to webflow.io only)** [obs]:
  - **Head crop.** New combo `image.is-focus-top` sets `object-position: 50% 8%`. It is on the first "Oslobodte sa!" photo (hvar-250), in component `home-intro_section` (`e7cbe440-…`). **Use this combo for any portrait cropped into a landscape frame.** Never edit the global `.image` class; it is used site-wide.
  - **Services gap.** The bottom padding of `.main-section.categories` changed from gap-xhuge to gap-xxlarge on desktop: 232 → 89 px at 1440 px. It was sized for a 3-circle layout that is now 2 circles.
  - **Testimonial line length.** `.testimonial_wrap` has `max-width: 36em` (about 75 characters per line on desktop).
  - **Testimonial script v1.1.0** (`testimonialautoheight`, site footer). Quotes longer than 8 lines are clamped and get a "Čítať viac" / "Čítať menej" button (the owner approved the label).
    - The button is lemon, label-styled, with `aria-expanded` set.
    - The panel height refits on toggle.
    - Inline scripts are limited to 2000 characters; v1.1.0 is about 1.9k.
    - Note: `font:500 .875rem inherit` is invalid CSS; set `font-family: inherit` on its own.
  - **The Individuálna terapia block on /sluzby is the same `cta-banner` pattern as Srí Lanka** (a CMS collection item with its photo in `.banner-section_bg-wrapper`), so one design decision covers both.
    - Its photo [inf] looks like stock or AI and is not Monika.
    - Sketches: A (teal with Monika in an arch, **rec** for /sluzby, because the pink Rozhovor section sits right above it), B (card on today's photo), and B+ (card with Monika's photo).
    - Board: `terapia-cta-a-paticka-navrhy.png`.
  - **Footer** (component `ff5a3615-…`):
    - The Facebook button links to `#` [obs]: the URL is unknown. The Instagram and YouTube URLs are on the Kontakt page.
    - The newsletter is a native Webflow form (`wf-form-Newsletter`), so submissions only land in Webflow.
    - Proposal: logo on the left; 5 link columns, with O mne and Kontakt in one column plus social icons; the e-mail field and button in one pill row; a bottom bar with ©, Stanovy, Nastavenia cookies and made by.
- **Round 4: new footer as a separate component (8. 12. 2026, staging only)** [obs]:
  - Component **`footer-section-v2`** (`a1c2adb9-1adb-d5e5-5d1b-a3ffca552e33`, group `footers`). It is a duplicate of `footer-section`, restructured, and every element uses new `footer2_*` classes, so it shares no styles with the old footer.
  - **The old `footer-section` (`ff5a3615-…`) is untouched and still on every page.** v2 is placed only on the test page **`/paticka-navrh`** (page `6b182b84284fdc273ba5d600`, set to draft 9. 12. 2026 before the live publish; undraft it to test footer v2 again).
    - That page would go live with a full live publish: set it to draft or delete it first.
    - The plan does not support sitemap exclusion (403).
  - **Structure:**
    - `footer2_container` > `footer2_grid`, which holds:
      - `footer2_brand`: the logotype image in a fresh link to `/`, plus `footer2_oz` "OZ Vedomá cesta za zdravím" (**Návrh**);
      - 5 × `footer2_col`: Služby · Kurzy a semináre · Knihy · Blog (the CMS category list, `footer2_cms-list`) · O mne + Kontakt (`footer2_heading.is-spaced`) + `footer2_social` (Instagram and YouTube SVG circles).
    - Then `footer2_newsletter`: a white card holding the native form `Newsletter`, field `e-mail` (placeholder and aria-label E-mail), styled as the `footer2_form-row` pill with a `footer2_input` and a pink `footer2_button` "Odoslať".
    - Then `footer2_bar`: ©, Stanovy, Nastavenia cookies (`fs-consent-element=open-preferences`), made by.
    - The old `footer_texture-component` stays at the end.
  - **Grid:**
    - 6 columns `1.3fr + 5×1fr` at 1280 and up (`large`);
    - 5 columns, with the brand row on top, at 992–1279;
    - 3 columns on tablet;
    - 2 columns on phone.
  - **Gotcha:** duplicated elements keep their **`#w-node-…` grid-area / place-self rules** (ID selectors, so a class can't override them). After duplicating, put the content into *fresh* wrappers and delete the copied wrappers. The NavbarBrand also had no link: replace it.
  - **Gotcha:** `move_element` can fail transiently ("Failed to fetch page"). Check before you remove the old parent: one link (Prebudenie) was lost that way and had to be rebuilt.
  - **Facebook is left out:** the URL is unknown (old href `#`). Add a third `footer2_social-link` when Monika sends it.
  - **To switch:**
    - on each page, swap the `footer-section` instance for `footer-section-v2`;
    - never have both on one page: they share the ids `#footer`, `#e-mail`, `#wf-form-Newsletter` and `#recaptcha-footer`;
    - then draft or delete `/paticka-navrh`.
- **Round 5: O mne shortened (9. 12. 2026, Monika's own text). Published live 9. 12. 2026 on the user's explicit "publish live" (all 6 custom domains + subdomain); verified on www.monikahodasova.sk, /paticka-navrh returns 404.**
  - Mapping: intro = her ¶1 + ¶2; content1 H2 "Aká som *bola*?" + ¶3 (photo kept); content2 (heading hidden, parallax photos kept) = ¶4 + ¶5; content4 (heading hidden, illustration kept) = ¶6 + ¶7; content6 H2 "A aká som *dnes*?" + ¶8; book h3 line kept.
  - Hidden, not deleted: content3 and content5 sections, heading wrappers of content2 and content4. Old story text is gone from the paragraphs (overwritten); a copy is in the session scratchpad `mh/omne.html` and in Webflow backups.
  - Lost with the old ¶ in content6: inline link "práca so ženami na seminároch" → Prebudenie. Re-add only if Monika agrees.
  - Typos fixed: sprievodkyňa, vraciať, jedna z vás, "mi mi" → mi, "práci na sebe" → práce, hyphen → en dash.
  - A first staging publish this round was denied; the user approved it later. Always ask before publishing.
  - Monika asked for a smiling photo under "A aká som dnes?": hvar-423.jpg (asset `6b12d1ac98bdac6e4eee1ed0`, big laugh, red dress) prepended inside content6 `paragraph_wrapper` (so it inherits the grid slot, no w-node work). Classes: `about-page_smile-wrapper` (3:2, frame-border radius var, gap-large bottom margin) + `cover-image is-smile` (object-position 50% 12%). hvar-426 (also laughing) is already used on the homepage.
  - Phone (tiny): the two overlapping photos in content2 fought each other. Combo `is-about` added on O mne only: `.about-page_parallax-1.is-about` display:none on tiny (back photo hidden), `.scroll-parallax_2nd-image.is-about` margin-top 0 on tiny (front, eyes-closed photo stays; still in grid columns 3/7 from its w-node rule). Base classes untouched, so the homepage is unaffected.
- **Verify without publishing:**
  - Run `STAGED=1 node typeaudit/audit.js`. It injects `typeaudit/staged.css`, a mirror of the staged state, as a `<style>` tag.
  - **Never append to Webflow's CSS file through a route.** The `<link>` has an SRI integrity hash, so the browser drops the whole stylesheet.

**Original proposal (phase 2), now applied as above:**

Sizes are fluid between 360 and 1440 px and anchored in `rem`:

| Token | Value | Phone 390 → desktop 1440 |
|---|---|---|
| base | `clamp(0.9375rem, 0.9167rem + 0.0926vw, 1rem)` | 15 → 16 px |
| paragraph (1.125em) | | 16.9 → 18 px, Halcom **400**, line height 1.55, max 38em wide |
| big paragraph (1.309em) | | 19.7 → 20.9 px, Halcom 300 |
| h1 | `clamp(3.25rem, 2.333rem + 4.074vw, 6rem)` | 52 → 96 |
| h2 | `clamp(2.5rem, 2rem + 2.222vw, 4rem)` | 40 → 64 |
| h3 | `clamp(2rem, 1.75rem + 1.111vw, 2.75rem)` | 32 → 44 |
| h4 | `clamp(1.625rem, 1.5rem + 0.5556vw, 2rem)` | 26 → 32 |
| h5 | `1.5rem` | 24, the Adorn floor |
| label | `clamp(0.875rem, 0.854rem + 0.0926vw, 0.9375rem)` | 14 → 15 px, Halcom 500, uppercase, `.1em` tracking |
| button | 1em | 15 → 16 px, Halcom 500, uppercase |

- **Colours:**
  - **ink `#06404b`** for labels on yellow (6.37:1);
  - **lemon `#fff7bf`** for small text on green (6.50);
  - the pink button with a white label already passes (6.29).
- **Testimonials:** a short Adorn pull-quote (h4) above the full text in Halcom 400, not italic.
- **Certificate cards:** title in Halcom 500 lemon, issuer as a label.
- **Spacing:**
  - The `gaps-golden-ratio--*` values are `em`, so they scale with the base.
  - `em`→`rem` does **not** keep today's layout: phone spacing would grow even more.
  - To change type only, keep gaps at today's values per breakpoint (`calc(X * 3vw)` on phone, and so on).
  - The small gaps are relative to *their element's* font size. Example: the space between two-coloured heading words is a heading `margin-right` in `em`. Re-check those headings, or the words run together ("VEDOMEJŽENY").
- **[obs] Before phase 3, labels shared the paragraph size variable** (`variable-d0b366a9…`). They now have their own label token. `.big-label` still shares `big-paragraph-text-size`.
- **Still open after staging (8. 12. 2026, audit of the mirror):**
  - `label beige-text` at 14 px on the pink/teal cards measures 3.8–3.9:1 (fails 4.5). It also failed at 17 px before. Lemon would fix it; that needs a decision.
  - Yellow Adorn prices and headings ("380,- Eur", "Najbližšie") on phone measure 2.5–2.9:1 (fails 3:1 for large text). This predates phase 3.
  - The circles (`category-feed_heading`): variant B is still pending. `about-section_button-text` "Môj" measures 2.8:1.
  - Homepage hero on phone: the bottom-anchored text box now rises higher over the photo. The face stays clear. This is a judgment call.
- **Phone preview (8. 12. 2026):** the live seminar page with the proposed sizes. Paragraph median goes 13.2 → 16.9 px; the page is 21 % longer. Board: `mobil-typografia-dnes-vs-navrh.png`; renderer: `typeaudit/phone/phone.js`.
- **Zoom at 1280:** 200 % now gives 1.93× (today 1.67×), and 110 % gives 1.09× (today 1.00×).
- **Specimen board:** `typografia-navrh-mierky.png` in the day's scratchpad. The renderer is in the scratchpad, `typeaudit/spec/`: it serves the page under her domain so the Adobe kit loads.

### Breakpoints [obs]

| Name | ID | Range |
|---|---|---|
| Desktop (base) | `main` | 992 px and up |
| Large | `large` | 1280 px and up |
| XL | `xl` | 1440 px and up |
| XXL | `xxl` | 1920 px and up |
| Tablet | `medium` | up to 991 px |
| Mobile L | `small` | up to 767 px |
| Mobile | `tiny` | up to 479 px |

### Style debt [obs] (don't build on it)

- **Old template leftovers:**
  - `BRIX - …`, `Our Template Card`, `checkout-*`, `shopping-cart_*`, `quantity-qa`;
  - hard-coded `Montserrat` / `system-ui`;
  - misspelled names (`Social Heaeding`, `big-paragraphzz`, `Subtitle Copy Copy`).
- **About 15 text styles sized in `vw`.** Some have no override below 991 px, so they would shrink to unreadable sizes on phones:
  - `.awakening-heading` 2.7vw (about 10 px at 390 px);
  - `.big-label.no-margin` 1.2vw (about 5 px);
  - `.subtitle-copy-copy` 0.7em with line-height 1.
- None of these was found on the homepage, the seminar page or Kurzy. They may be unused. Check before cleaning up, because "Clean up unused styles" is a site-wide action that needs a yes.
- **New work:**
  - size text only with the type variables, never with `vw`;
  - never hard-code a font family.

---

## 4. Key pages and components [obs]

| What | ID |
|---|---|
| Homepage | page `6512c236067a12db128e656f` |
| Seminar page (Prebudenie) | page `6512c236067a12db128e6617`, dates anchor `#najblizsie-terminy`, testimonials anchor `#seminar-testimonials` |
| Kurzy a semináre | page `6512c236067a12db128e65f4` |
| News grid (homepage) | component `76c1eaef-2a75-dc84-301e-ff8d29a3efb6` |
| Availability / dates | component `ccdbcf80-fa5e-2bb8-0e65-6ba8a476c289` (1 page) |
| Benefits | component `c37eff3d-5565-93fe-a702-be1fa64afb20` |

Course circles (Kurzy):
- **Structure:** `category-feed_card` > link `category-feed_link-wrapper` > `category-feed_component` + photo combo > `category-feed_content-wrapper` > `category-feed_heading-wrapper` > h2 `category-feed_heading courses`.
- **Hidden:** a `button service-categories` (display:none).
- **Hidden cards:** Prednáškové utorky and Cesta ženskej duše.

Video thumbnails:
- The YouTube thumbnail image is a component prop. The play button is a separate prop: asset `680652eb20eed3d48421dde6`, a teal circle.
- **[obs] The "fog" on `mh prebudenie thumbnail 2.png` is baked into the PNG** (teal veil plus mandala). It is not CSS, so fix the file, not the styles.

---

## 5. Funnel principles (the seminar comes first)

1. Every CTA on the seminar page points to **`#najblizsie-terminy`**. Contact links are secondary and never the most prominent button in a section.
2. The **next date** is visible wherever the seminar is named (homepage card first in "Nenechajte si ujsť").
3. The current facts, used verbatim: **22.–24. 1. 2027 · Stará Bystrica · piatok 17:00 – nedeľa 14:00 · 380 € s DPH vrátane ubytovania a plnej penzie.** Re-check the CMS before reusing them; they go stale.
4. **Real photos beat stock.** Flag any image that looks like stock or AI [inf] and ask for real ones; never swap in stock yourself.
5. **Empty states speak Slovak and stay calm:** "Aktuálne nie je vypísaný žiadny termín."
6. **Proof gets contrast.** Faces of women in testimonials must never sit under a fog or veil.

---

## 6. Visual principles

- **Warm, grounded, feminine; not spa-generic.** Beige space, magenta voice, teal depth, saffron for the one thing to click.
- **One accent per view.** Yellow is for the action: the play button, the primary CTA, the label on dark.
- **Circles are a signature motif** (courses). Keep them, but titles go *below* or on a solid or veiled ground.
- **Readable first.** Body ≥ 16 px; large display text ≥ 3:1; everything else ≥ 4.5:1. Check the longest title ("Večery uvoľňovania traumy") on the narrowest breakpoint.
- **Don't let buttons wrap mid-label.** Use `is-wrap` on the wrapper so buttons stack instead.

---

## 7. Workflow for a design suggestion

1. **Read the current state.**
   - Use `element_snapshot_tool` (switch the Designer to the page first; it renders desktop only) or `query_styles`.
   - If the Designer bridge is down, say so. Work from assets: the S3 asset URLs in `assets.csv` are reachable.
2. **Sketch before touching Webflow.** Build an HTML board with the *real* photos and Monika's real copy, render it with Playwright at `deviceScaleFactor: 2`, and show current vs. 2–3 variants with a recommendation.
   - Use `tools/render-and-measure.js` in this skill folder.
   - It measures the worst-case WCAG contrast of every `.t[data-c]` against the pixels behind it.
3. **Measure, don't eyeball.** Print the contrast ratio under each variant.
4. **Name the change in Webflow terms:**
   - the classes to add, using the naming above;
   - the variables to bind;
   - the components touched, and on how many pages.
5. **Stage, screenshot, report.** Never publish. Then add a line to the day's report and, if Monika must decide, a question in the Slovak email.

---

## 8. Proposed section patterns (mockups 8. 12. 2026; none built yet)

- **Dates + proof:** on teal, a cream date card (status pill, date in display type, facts table, yellow CTA) beside 1–3 real testimonial lines.
  - The quotes are verbatim from the Referencie CMS.
  - No stars or ratings: the site has none, so they would be invented.
- **Gift voucher:** a voucher visual (cream card, magenta inner frame, yellow "sun" ring, rotated −2.5°) plus 3 numbered steps.
  - Price, validity and payment stay as dashed slots until Monika decides.
- **Waitlist:** a white card with a circle photo inside a dashed yellow ring. Her empty-state line sits above a proposed heading, one email field, and a yellow button.
- **Visible FAQ:** accordion with a teal +/− ring. The questions and answers must match the FAQ schema on the page.
- **Shared rules:**
  - sections are 96 px apart on desktop and 64 px on mobile;
  - card radius is 14 px;
  - CTAs are full width under 768 px;
  - every new copy line carries a "Návrh" tag until approved.

---

## 9. Open questions (update when answered)

- The hex values behind the swatch and variable IDs, and the type-scale values per breakpoint. The Data API returned 404 for variables. The Designer can read styles but not variable values.
- [obs] Whether type variables have mobile modes. The heading classes have no breakpoint overrides, so any scaling on phones must come from the variables.
- Mobile and tablet rendering of the course circles and the dates block (not yet checked).
- Sketches waiting for a decision (7. 12. 2026):
  - course circles: A teal veil / **B title below (rec)** / C magenta band;
  - video thumbnail: A without the fog / **B without the fog plus a caption (rec)** / C one face.
