# Dagklokka: the day strip becomes a kitchen clock (design, 5 Dec 2026)

Status: design for Lego's approval. Nothing built yet. The throwaway mock is `docs/produktunivers/klokke-mock-teak-og-sol.jpg`
(not committed art; jpgs in docs/produktunivers are gitignored).

## 1. Intent

Today, straight under the hero, every jar page shows "Hvert glass har sin time": six cards, one fjord sky per jar
(`renderTimer` in `src/produktunivers.js`, data in `src/timer.js`). Lego (5 Dec):

- "this on top could be a lovely clock shape art, standing in a real 1960s clock frame in wood"
- "it does not need to be on top we can push it little down the page, like cta section inbetween inviting to taste other products"
- "they dont have to be particular hours but fit into the flow of the day and night, you can spread them, overlapping in
  gradients through each other in nice blend, maybe it can be this one picture of the beach in different colours of the day"
- On the frame, with a photo of a glazed ceramic kitchen wall clock (square, soft corners, amber-brown glaze, raised
  orange flowers with olive leaves in the four corners, black dial, white numerals, orange second hand): "something like this"
- On the period: "no caption about 60s, but its indisputably norwegian home"
- Approach: "your pick" (baked face, drawn case, live hand; §4).

Why: the strip is a list. The clock should be an object that **invites you to taste the other five jars**, and that is
a little different every time you come back, because it shows the real time at the Oslofjord.

## 2. What it is

- **The face:** one picture. The same svaberg view as the six skies (pine on the rock, islands, a sail; master view
  Magnific `lJaldzEgv9`), printed once round a 24-hour dial in the colours of a whole day and night. Midday at the top
  (the midday sky's sun lands there), golden hour and dusk down the right, night across the water at the bottom, fog and
  Sunday morning up the left. No hard seams: the lights blend through each other, and the transitions follow the
  landscape (fog lies in the low islands, night rises out of the water), not straight rays from the centre as in the mock.
- **The six lights**, spread through the day (not exact hours; Lego). Proposed places on the dial, in hours:
  Cashewdrøm med matcha (morgentåke) 5.5 · Sunntella (søndag morgen) 8.5 · Cashewdrøm med jordbær (midtsommer, middag)
  12.5 · Pistasjel (gyllen time) 16.5 · Mandelykke (tirsdag i skumringen) 19.5 · Cashewdrøm (klokka to om natta) 1.5.
  [proposal, the mock uses these]
- **The case:** a glazed ceramic kitchen wall clock of the kind Lego showed, drawn in the brand's print style (codex:
  ink contour in brown-darkest, flat glaze colours, halftone shading, grain, one plate slightly off-register). Square
  with soft corners, a raised rim, a domed glass with one soft highlight. The four corner reliefs are **our plants**:
  almond blossom, hazel (with its husk), cashew apple, pistachio cluster. Glaze in the brand's brown/camel, flowers in
  orange, leaves in olive. **No maker's name or any lettering** on dial or case. [frame type: Lego; plants: proposal]
- **The dial marks:** no numerals (a 24-hour flow under 1–12 would lie). A ring of small cream dots, a slightly larger
  one every three hours, so it still reads as a clock. [proposal]
- **The hand:** one orange hand (like the reference's second hand), brown-darkest contour, on a small brass hub,
  showing the real time in Europe/Oslo on the 24-hour dial (midday at the top, clockwise). No ticking second hand. [proposal]
- **Under the clock, live:** «Klokka er 21:40 ved Oslofjorden.» and the light the hand is in: the jar whose place is
  nearest, e.g. «Nå er det gyllen time: Pistasjel.» linking to that jar. [proposal; Lego's voice to confirm]
- **The six names:** real links to `/produkt/<slug>`. On wide screens they sit on the wall round the clock, each beside
  its light. On a phone they are a list under the clock. The page's own jar is marked as "this one" (aria-current),
  as in today's strip.

Text sketch, desktop:

```
              Cashewdrøm med jordbær
   Sunntella   ┌────────────────────┐   Pistasjel
               │ ❀              ❀   │
   Cashewdrøm  │    ( day → night ) │   Mandelykke
   med matcha  │ ❀    hand ↗    ❀   │
               └────────────────────┘
                     Cashewdrøm
          Klokka er 21:40 ved Oslofjorden.
          Nå er det gyllen time: Pistasjel →
```

## 3. Where it goes

- It leaves the top of the spine. The `time` slot (today second, straight under the hero) moves to **just above the
  "relatert" product cards**, near the bottom of the page, so the clock and the cards make one invitation. [Lego
  approved "low on the page, merged with relatert" as a proposal; the cards session was told it would be its own section
  above their cards]
- It stays the `time` slot from the Produktunivers CMS item (its heading and intro text). The current copy is about this
  jar's hour («Mandelykke er en helt vanlig tirsdag …»); as a cross-sell it needs new words. Proposed heading
  «Hvert glass har sin time» stays; proposed intro «Seks glass, ett døgn ved fjorden. Hvilken time er din?» —
  placeholder until Lego writes or approves it.
- Jars without a Produktunivers item (Sunntella, Cashewdrøm today) keep the template's own sections, as now: no clock.

## 4. Approaches considered

1. **Baked face, drawn case, live hand** — chosen (Lego: "your pick"). The blended day is one painted image, so the
   transitions can follow the landscape; the ceramic case is a separate drawn layer; only the hand is live (a small
   SVG). Best art, light page.
2. Face blended live in the browser from the six skies (as the mock). Flexible (a new jar needs no new art), but the
   transitions stay mechanical and the page carries six images.
3. One static picture, no live hand. Simplest, but loses the "akkurat nå" invitation.

## 5. Goals, non-goals, anti-goals

- Goals: one object that invites to the other five jars; true to the brand's print style; tells the real Oslo time;
  every jar reachable in one tap; works on a phone.
- Non-goals: exact hours per jar; numerals; a ticking second hand; sound; animation beyond the hand's position; gift
  packs or upcoming jars (not in the six, as today).
- Anti-goals: anything that looks like a stock UI widget or an app icon; childish proportions; a maker's name or
  AI-drawn lettering; a wrong time (timezone bugs, a frozen hand); colliding with the cards session's restyle of the
  relatert cards; any caption or copy dating the clock ("1960s" or any decade). Lego, 5 Dec: "no caption about
  60s, but its indisputably norwegian home". The clock is a Norwegian kitchen object, undated.

## 6. Constraints

- Brand: codex (`nottanrop-art-direction`), inks only, brown-darkest never black, paper never white; light from the
  upper left. Accent colours appear only where their jar is named.
- The case is drawn after the *type* of clock in Lego's photo, not after that model: no copied relief pattern, no name.
- Weight: face ≤ 150 KB, case ≤ 120 KB (WebP, alpha for the case), lazy-loaded (it sits low on the page).
- Accessibility: the clock is one image with Norwegian alt text («En keramikk-kjøkkenklokke med Oslofjorden i alle
  døgnets lys; viseren står på …» kept short); the names are a real list of links; text contrast per the brand pairs;
  the hand's position needs no motion, so prefers-reduced-motion needs nothing special.
- Time: `Intl.DateTimeFormat` with `timeZone: "Europe/Oslo"`; update once a minute while the page is visible.
- Staging only until Lego's yes (`aktiv()`), as all of Produktunivers.
- Coordination: tell the cards session (drips/cards, hyllekort) before any code touches the relatert section; the clock
  must not restyle or move `.produkt-kort`.
- Tests (`tools/produkt-test.js`): the day-strip checks (six hours, one current, five links, mobile scroll) become clock
  checks: six links, one current (this jar), the five others link to `/produkt/<slug>`, the hand's angle matches the
  Oslo time, the clock sits above the relatert cards, no sideways scroll on a phone.

## 7. Left to the builder

- How the face is painted: generated in Magnific from the master view and the mock as references, then corrected; or
  composited offline from the six skies with hand-drawn, landscape-following masks. Either, as long as it is one image
  and the seams follow the landscape.
- The case generation prompt and references (the codex style block; Lego's photo as a form reference only).
- Exact layout of the names on wide screens, dot sizes, hand length, caption type (the template's classes).
- Whether `renderTimer` is rewritten or replaced; `TIMER` in `src/timer.js` gains the dial position per jar.
