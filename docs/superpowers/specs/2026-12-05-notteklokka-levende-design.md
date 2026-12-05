# Nøtteklokka, alive: the kitchen clock you can turn (design, 5 Dec 2026)

Follows `2026-12-05-dagklokka-design.md` (the static clock, on staging @8e044cd9). Everything there still holds unless
this document changes it. Lego's words are quoted; everything marked **[call]** is mine and open to his correction.

## 1. Intent

Lego, 5 Dec: "it's time to bring it to some more life form, like we did with the Nøtteverden, where you can engage with
the globe." And: "a tiny little feature on the website, showing the real time, nut o clock — which would show by real
time and this representation, what nut o clock it is now."

So the clock becomes a small living object. At rest it tells the real time at the fjord and which nut's hour it is.
Pick up its hand and you can travel through the day: the light follows your hand, and so does the jar it belongs to.
It must feel like a ceramic object in a Norwegian kitchen, not like a widget.

## 2. What it is

### 2.1 The dial is turned round: night at the top

Lego: "naturally it would make sense to have the moon up with the night, like around 12 … flipping it around."

- A 24-hour dial with midnight at the top, running clockwise: 06 on the right (east), 12 at the bottom, 18 on the left
  (west). Angle from the top = hours / 24 × 360°. This replaces today's mapping (midday at the top).
- The six lights keep their hours (`dial` in `src/timer.js`), so their places turn with the dial. Natt is up and a
  little right; morgentåke is on the right; morgen is lower right; midt på dagen is at the bottom; gyllen time is lower
  left; skumring is upper left. The six names move with them.

### 2.2 The face is repainted

- It shows the same fjord, with the horizon level across the middle and the same blend of colour round the dial. Lego:
  "I love the blend of the coloring." The light is turned round: night sky at the top, bright day water at the bottom,
  morning mist on the right, dusk on the left.
- No sun and no moon are painted into it. Lego: "we don't need to show the sun … just the bright sky, or bright water
  of the day." The light sources come as separate pieces (2.4).
- No numerals. Lego: "probably just don't put numbers there, but just make the dots … polished … as it is, sort of
  like sticking on the background."
- The face is painted in the codex style, like the current one (Magnific, then corrected).

### 2.3 Centre, rim, dots: made exact

Lego: "it's not centered with the center of the center circle … it still looks … easy, just calculated, very not
polished … the border of the inner clock has some sort of like white."

- **Measured, 5 Dec (corrected in the build).** The case's transparent window, its dark rim band and its pale ring
  are concentric at (0.4839, 0.5026) of the case image, r 0.313. An earlier hand reading of (0.4905, 0.5010) was wrong.
  From now on the window's centre and radius are measured from the case art by the build script and written into the
  code. They are never typed by hand. The off-centre look Lego saw is therefore not the case's fault: the face picture,
  its printed dots and the hand must all be laid on that one measured centre (next point).
- **One centre.** Face, dots, hand and hub share one centre: the measured window centre. Test: the face box's centre and
  the hand's pivot lie within 0.5 px of the window centre at every size.
- **Rim.** The pale ring along the inner rim (brightest upper left and lower right) is repainted, so the rim meets the
  face with no light seam.
- **Cashew leaf.** The leaf by the cashew apple no longer reaches over the window's edge. The other plant reliefs may be
  refined, but they are not required to change. Lego: "it already looks very well polished."
- **Dots [call].** 24 hour dots drawn by code (SVG), so they are exactly centred. They are styled as small glazed studs
  set into the face: a cream glaze, a brown-darkest edge and a tiny shadow to the lower right. The dots at 00, 06, 12
  and 18 are larger. The six light hours get no special dot, because their names do that work.

### 2.4 The light rides the hand

Lego: "the face rests in black and white, and color comes alive only where the hand points … blending through
opacity"; "by moving it forward or backwards, the sun would be swifting through the horizon … from east to west, and
going down … going up would actually take the moon up … changing from night back to the day … the reflection of the
sun on the water." Confirmed by Lego as played back: "majestic".

- **At rest the face is black and white.** **[call]** It is a warm duotone between brown-darkest and cream, the same two
  inks as the print style, not a digital grey. It is computed from the colour face at run time, so the two always
  match and nothing extra is downloaded.
- **Colour comes alive where the hand points.** The colour face shows through a soft light map: full colour along the
  hand, thinning to grey on either side over about 30° each way. There is no hard edge.
- **[call] The colour lingers.** Where the hand has just been, colour stays a moment and fades back to grey over about
  1.5 s, "like light leaving the water."
- **Above the horizon (18 → 00 → 06): the moon.** A painted moon travels with the hand, about 0.62 of the way out from
  the centre, climbing as the hand rises and standing at the top at midnight.
- **Below the horizon (06 → 12 → 18): the sun's glitter on the water.** A painted road of glitter lies along the hand,
  brightest at midday at the bottom.
- **At the horizon, 06 and 18: sunrise and sunset.** As the hand crosses the horizon line on the right (east, 06) or
  on the left (west, 18), a low sun sits on the horizon. Around each crossing the moon fades out and the glitter fades
  in, or the other way round. Dragging from morning to evening carries the sun from east to west and down into the
  fjord, and the moon rises after it.
- **[call]** The moon has no real phase. It is always the same moon, because a true phase would be a fact to keep
  correct.

### 2.5 Turning the hand

- **Grab the hand.** Pointer and touch work on the hand and a generous invisible grip around it, at least 44 px. Only
  the grip blocks page scrolling (`touch-action: none`), so a thumb scrolling past the clock is never caught.
- **It clicks into the dots.** Lego: "it would also like click with the dots." The hand snaps to the 24 hour dots with
  a small visible settle. **[call]** Where `navigator.vibrate` exists (most Android phones; not iOS Safari, as far as I
  know), it gives a 6–10 ms tick per dot. No sound.
- **Keyboard.** The hand is a focusable slider (`role="slider"`, 0–23). Arrow keys move one hour and Home returns it to
  now. `aria-valuetext` reads, for example, «21:00, skumring, Mandelykke».
- **Letting go [call, Lego can still choose].** After about 2.5 s untouched, the hand swings slowly back to the real
  time the short way round (about 1.2 s, eased), so the clock is never wrong. While it points elsewhere, the line under
  the clock speaks of that hour, and the jar whose light it is lights up and links.
- **At rest.** The hand shows the real Oslo time and moves once a minute, as now. The light, the colour and the moon or
  glitter sit at the real time.

### 2.6 The names around the clock

Lego: "it looks kind of wacky with the text. It has like several styles, it's not well aligned … a lot messy."

- **One typographic system.** Each name is the light on top (Space Mono, small capitals) and the jar below (Recoleta
  Bold), in one size and one colour. Each block is aligned with the side facing the clock: right-aligned on the left of
  the case, left-aligned on the right, centred at the top and bottom. All names sit at one even distance from the case.
- **Two states, no more [call].**
  - "The light the hand is in": an orange underline under the jar name. At rest that is the real now. During a peek
    the underline follows the hand, because the light does. There is never a third mark.
  - "This page": a small filled dot before the jar name, with `aria-current`.
  - The offset print-shadow goes.
- **Phones:** the two-column list under the clock stays, restyled to the same system, and its order follows the flipped
  dial.

### 2.7 The words

Lego: "let's work a little more on the poetry of the words … you know the language, you know the wit … we created a
well elaborated copy for it. So let's stick to that, and just let's make it alive."

- The line under the clock keeps the real time («Klokka er 23:45 ved Oslofjorden.») and then gives each light a
  sentence of its own, drawn from that jar's approved copy (`docs/produktunivers/*-tekst.md`). It is wit, not cliché,
  and makes no new claims.
- Two lights have no approved copy yet: Cashewdrøm med matcha (morgentåke) and Cashewdrøm med jordbær (midt på dagen).
  Their sentences are new writing, with no facts.
- **[call] Six sentences, one per light, used in both voices.**
  - Now: «Klokka er 23:45 ved Oslofjorden.» + the light's sentence.
  - Peek, while the hand is held or swinging home: «Klokka 06 ved Oslofjorden.» (whole hours, from the snap) + the same
    sentence.
  - The jar's name is the link.
  - The rule that the line never links to the page it is on stays in both voices. When the light is this page's own
    jar, the sentence names it without a link and points on to the next light's jar, as «Neste: …» does today. Lego
    approves the words, not this structure; he can ask for more.
- The «nut o'clock» idea gets a Norwegian form in the same pass (a proposal for Lego; the template heading «Hvert glass
  har sin time» stays until he chooses).
- Drafts go in `docs/produktunivers/notteklokka-tekst.md`, which Lego approves before anything reaches the page.

### 2.8 One piece, many places

**[call] Possible now, placed later.** No page gets the embed in this work; Lego names a place when he wants one. Off a
product page there is no "this page" jar, so no `aria-current` and no dot, and the line links every light. The embed is
gated by `aktiv()` like the rest. `src/dagklokka.js` stays self-contained (it imports only `src/timer.js`) and gets its own build entry,
`dist/notteklokka.min.js`, with a `<div data-nan-klokke>` embed like the globe's `data-nottekart`. The product pages keep
using it through the Produktunivers bundle, so the clock can later sit anywhere on the site without new code.

## 3. Approaches considered (how the living face is drawn)

1. **Canvas 2D (chosen).** The grey face, then the colour face drawn through an off-screen light map: the beam plus a
   fading trail, then the moon, glitter or sun sprites. It does the soft fade and the lingering trail, works in every
   browser, and is light on phones.
2. **CSS masks only.** Two stacked images, the colour one cut by a turning conic-gradient wedge. It is the least code,
   but it has no lingering trail and its edges are cruder. Dropped: the trail is half of what Lego asked for.
3. **WebGL shader.** Per-pixel shimmer on the water. It is the richest, but it is heavy, breaks on some phones and needs
   a fallback anyway. Dropped as too much for a small feature.

Lego handed over the how ("I bet you know how to figure this out"). Approach 1 is my pick.

## 4. Goals, non-goals, anti-goals

- **Goals:**
  - the real time and the nut whose hour it is, at a glance
  - a hand that is a joy to turn
  - colour and light that follow the hand
  - exact centring
  - one calm type system
  - copy with life in it
  - every jar reachable in one tap
  - works on a phone and with a keyboard
- **Non-goals:**
  - numerals
  - sound
  - a second hand
  - real moon phases or real sunrise times
  - an intro animation on load
  - the gift packs or upcoming jars (still the six)
- **Anti-goals:**
  - a wrong time at rest (time zone bugs, a hand left stranded)
  - catching the page's scroll
  - anything that looks like a stock widget, a game or an app icon
  - childish proportions
  - lettering, or a maker's name on the case
  - any caption dating the clock to a decade
  - colliding with the cards session's section below

## 5. Constraints

- **Brand:** the codex (`nottanrop-art-direction`). Inks only, brown-darkest never black, paper never white. Accent
  colours appear only where their jar is named.
- **Weight:** colour face ≤ 150 KB, case ≤ 120 KB, moon + glitter + low sun ≤ 40 KB together. The grey face is computed
  in the browser, never downloaded.
- **Performance:**
  - The canvas is the displayed size × devicePixelRatio, capped at 2.
  - It redraws only while the hand moves, swings or the trail fades. At rest it redraws once a minute.
  - Nothing runs while the clock is off screen (IntersectionObserver) or the tab is hidden.
- **Fallback (no JavaScript, no canvas, or an error):** the static colour face with the hand at the real time, the same
  as today but with the dial turned round.
- **Reduced motion:** dragging still works, since it is the reader's own motion. With reduced motion on:
  - the hand jumps back to now instead of swinging
  - the colour trail does not linger
  - the water does not shimmer
- **Time:** `Intl.DateTimeFormat`, `timeZone: "Europe/Oslo"`, as now. The DST, foreign-time-zone and hidden-tab tests
  stay.
- **Staging only** until Lego's yes (`aktiv()`). The live publish waits for this version.
- **Coordination:** the clock stays a `nan-pu-seksjon`, never a "section-produkt" class, and keeps its place above
  `section.nan-relatert`. Tell the cards session before any change near their section.
- **[call] Its own switch.** The living clock has a gate of its own, on top of `aktiv()`:
  - On staging it shows only with `?klokke=levende` (or `window.NAN_KLOKKE_LEVENDE = true`) until Lego approves the art
    proof. Then it becomes the default on staging.
  - The static clock's code path stays until then.
  - So the static clock can go live first if Lego wants, and work in progress never leaks to the live site.
  - Interaction work goes on staging behind the flag with placeholder art (the current face turned in code: a pure
    rotation, upside-down fjord and all, used only to test the mechanics).
- **Art and copy are stop points.** The repainted face, the moon, the glitter and the case retouch are shown to Lego as
  a proof before they go on staging. The words are shown to him before they go on the page.

## 6. Tests (in `tools/dagklokka.test.mjs` and `tools/produkt-test.js`)

- **Angle:** 00:00 → 0°, 06:00 → 90°, 12:00 → 180°, 18:00 → 270°. Each light's name sits on its side of the flipped
  dial.
- **Centring:** face box centre, dot ring centre and hand pivot all lie within 0.5 px of the measured window centre, at
  1440, 390 and 320 px.
- **Light:**
  - At rest, a canvas pixel along the hand is in colour (saturation above a threshold), and a pixel 120° away is grey
    (saturation near 0).
  - After a drag, the old spot keeps its colour for a short time, then turns grey.
  - The moon shows only on the night half, the glitter only on the day half.
- **Turning:**
  - A drag snaps to a dot.
  - The slider's value and `aria-valuetext` follow the hand.
  - Arrow keys move it one hour; Home returns it to now.
  - Released, it is back at the real time within 5 s; with reduced motion, at once.
- **Gate:** without the flag on staging, the static clock shows; with it, the living one.
- **Scroll:** a vertical swipe that starts on the face, away from the hand, scrolls the page.
- **Names:**
  - one font pair, one size each
  - exactly one name underlined (the light the hand is in; at rest, now)
  - exactly one `aria-current`
  - no name over the case
  - every name on screen at 1100, 1280 and 1440
  - tap targets ≥ 44 px on phones; no sideways scroll at 320 px
- **The clock's place:** the existing checks stay (above the cards, same paper, waits where the cards will land).

## 7. Left to the builder

- **The paintings:**
  - prompts and references for the face, moon, glitter and low sun
  - how the case is retouched (inpainting, or a masked repaint of the rim and the leaf)
- **Light tuning:**
  - the duotone's exact curve
  - the beam's width and falloff
  - the trail's decay
  - the snap's settle
  - the swing-back's easing, within the numbers above
- **Code layout:**
  - how the canvas, sprites and slider are split across modules
  - how the build script measures the window

## 8. Status of the static clock

The static clock stays on staging until this one replaces it. Lego's "you can publish live" (relayed, 5 Dec) covered
the static clock. Whether the live launch waits for this version is his decision. Until he says otherwise, nothing
goes live.
