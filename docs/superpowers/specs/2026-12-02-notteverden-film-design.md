# Nøtteverden film: from one blossom to the whole world (design)

Date: 2026-12-02 · Status: approved by Lego (2026-12-02) · Related: `docs/superpowers/specs/2026-12-02-produktunivers-design.md` (print language, Mandelykke kitchen)

## Intent

A short brand film that plays when someone opens the Nøtteverden page (`/notteverden`), before the page's own hero.
It was Lego's idea: start inside a single almond blossom, where a bee is feeding, and pull back step by step to the whole world, where the routes of our ingredients converge on Vinterbro.
It is about the complexity of something as small and fragrant as an almond: the blossom, the bee, the bread on a Tuesday, the hero flying the parcel, the planet.
It should feel serene, not like a trailer. People who come to Nøtteverden have come to stay for a while, so 10–12 seconds is acceptable if every second is worth watching.

## Goals

- Five shots in Lego's order, about 11 s in total, ending exactly on the live Nøtteverden hero (no visible jump).
- 1960s printed-comic look, the same as the rest of the site: grain, halftone, colour plates slightly off register. Every cut ends with the plates sliding into register.
- Sharp on every screen: each shot is drawn at its own scale; nothing is zoomed more than about 2×.
- A "Hopp over" (skip) link from the first frame. Plays once per visit. Never plays with reduced motion.
- Light: the film's art streams in behind a first frame that is already sharp, and never holds the page hostage. Weight is a target, not a hard limit (see Files and weight).

## Non-goals

- Not on the product pages. Mandelykke keeps its own opening (the almonds falling into the jar).
- Not on the homepage (decided: Nøtteverden is where the film ends on its own hero).
- No sound. A soft drum pulse could come later as an opt-in; autoplaying sound is out.
- No text claims in the film, so no facts to source. (If a caption is ever added, the usual rule applies: every fact needs a source.)

## Anti-goals (what would make it a failure even if it works)

- Blur, morphing or wobbling lines: it must read as print, not as AI video or a 3D camera.
- A loader feel: a spinner, a progress bar or a blank screen while it waits.
- Anyone stuck: no way to skip, a film that replays on every visit, or a page that cannot be scrolled or read with a screen reader.
- A jump at the end where the film's last frame and the real hero don't line up.

## The shots (Lego's order; transitions are my proposal)

| # | Shot | ~s | Art | Into the next shot |
|---|---|---|---|---|
| 1 | **The bee.** Macro: a honeybee inside an almond blossom in the Central Valley, feeding. Flat halftone background, no soft focus. Wings move. | 2.5 | NEW still plate + NEW short wing loop (video) | Slow push into the blossom's round centre… |
| 2 | **The bread.** …which becomes the round swirl of golden-brown Mandelykke on a slice of bread (match cut on the shape). Close, warm, the orange kitchen. | 1.8 | NEW still plate | Pull back… |
| 2b | **The kitchen.** …to the Mandelykke kitchen: table, jar, the window with California and Helt Nøtta in the sky. | 1.5 | EXISTS: the Mandelykke hero art (room, California, Nesodden plate, Helt Nøtta, jar) | Push through the window towards Helt Nøtta… |
| 3 | **Helt Nøtta.** He fills the frame, flying with the parcel, the almond orchard far below him. | 2.0 | NEW still plate (Helt Nøtta and orchard as separate layers for depth) | He climbs; a band of printed cloud wipes across… |
| 4 | **The high sky.** …and we come out above the clouds: the bare stratosphere view of the Nøtteverden hero. Helt Nøtta glides down over the routes and stays: he is part of the Nøtteverden hero from now on. | 2.5 | EXISTS: `nan-hero-notteverden-stratosfaere-2000.webp`; NEW: one transparent cloud-band plate | The film fades out over the live hero; then the live routes draw in (California first) and the tags appear. |

Shot 2b is my addition: the kitchen window is the door from the bread to Helt Nøtta, and it reuses the Mandelykke art we already have. Shots 4 and 5 of the earlier sketch are one shot, because the Nøtteverden hero already is the high-sky view.

Timings are a starting point and are set in one place (the shot list), so they can be retuned in minutes.

## Approaches (decided: C)

- **A. Drawn stills, moved in code.** Each shot is a printed scene in 2–3 layers; code pushes in slowly, shifts layers against each other for depth, and cuts on matching shapes with the plates snapping into register. Sharp, light, retimed in minutes, true to the codex. It is a living print, not a real camera flight.
- **B. AI video made from the stills.** The most cinematic (real camera flight, fluttering wings), but drawn lines wobble frame to frame and Helt Nøtta can drift off-model; 12 s is about 2–4 MB, and every timing change means rendering again.
- **C. A, plus one short video loop (chosen by Lego).** Only the bee's wings in shot 1 are video (about 1.5 s, looped, roughly 300 KB). The video risk stays in the one shot where movement pays off most.

## How it works (the parts decided)

- **Where:** a new script, `src/notteverdenfilm.js` → `dist/notteverdenfilm.min.js` (same esbuild IIFE pattern as the other bundles), loaded on the Nøtteverden page only. GSAP is already on the site.
- **Shot list:** one data structure lists the shots, their layers, their timings and their transitions. The engine plays whatever the list says. (Same idea as `src/produkter.js` for the product heroes.)
- **Overlay:** the film plays in a full-screen layer above the page. The real page loads and renders underneath; the film never replaces or rebuilds the Webflow hero.
- **No flash of the hero before the film:** a tiny snippet in the page's head decides before the first paint whether the film will play (not seen this visit, no reduced motion, no data saver) and, if so, covers the page until the film has mounted. If the film script never arrives, the cover lifts by itself after a short timeout.
- **Hand-off:** the last frame is the bare stratosphere picture (no routes, no tags, no Helt Nøtta), positioned from the live hero image's actual rendered size and crop (read at runtime), so the fade-out has nothing to jump. *(My call after the builder check.)*
  - While the film plays, the script hides the live hero's route layer (the SVG from `webflow/heroes-nv/embed-nv-art.html`) with a class. After the fade, it draws the routes in (California first, with GSAP's DrawSVG, which the site already loads) and fades the tags in. The embed itself is not edited. At rest, and for anyone who skips or doesn't get the film, the hero is exactly as today.
  - Helt Nøtta lives in the Nøtteverden hero for good (Lego: he serves the world). Now and then he flies along a route, following a nut, and comes back; it is playful, never busy. The script adds him to the live hero (the embed is still not edited), so he is there whether the film played, was skipped or never ran. With reduced motion he rests in one place. The film's last frame shows him where the live hero's Helt Nøtta starts, so the hand-off still has nothing to jump.
  - How playful, and on which routes: tried out in the sketches (gate 1) with two or three variants for Lego to pick from.
  - The hero fills the screen under a see-through nav, so the film is full-screen too. The nav, the hero text and the drips at the bottom appear during the fade; no extra camera move.
- **Preloading:** the film starts only when shot 1 is ready (picture, plus video if it loads in time; the still alone is fine). The wing video is only fetched on wide screens on a good connection (not on save-data or slow `navigator.connection`); everyone else gets the still bee. *(My call.)* Later shots load while earlier ones play. If a shot isn't ready when it's due, the film skips ahead to the end and hands off; it never waits on screen.
- **Skip:** a visible "Hopp over" button (keyboard-focusable, min 44 px) from the first frame. Escape, a scroll or a swipe also skip. Skipping jumps to the hand-off at once.
- **Once per visit:** remembered for the browser session (sessionStorage), so coming back to the page in the same visit goes straight to the hero.
- **Reduced motion / data saver:** no film; the page is exactly as it is today.
- **Accessibility:** the film layer is hidden from screen readers (it is decorative and has no text); the page underneath stays readable. Focus is not trapped.
- **Mobile:** every new plate has a desktop (wide) and a mobile (tall) version, like the Mandelykke hero.

## Art direction

- The codex (`nottanrop-art-direction` skill): grain, halftone, plate offset, brand inks, brown not black, light from the upper left, grown-up proportions, no AI lettering, no blur.
- The bee macro: the same bee and blossom as the field-guide plate (`nan-ill-honningbie`), redrawn very close and large. Background is a flat dusk field of halftone, not soft focus.
- The wing loop: generated from the bee still, wings only; the body and the blossom must not move. If the lines wobble, use the still alone (the film works without the loop).
- The bread close-up: the same bread, plate and almond butter as in the Mandelykke kitchen, seen from close; the butter's swirl is round and centred so the cut from the blossom lands.
- Helt Nøtta: on-model with the existing Helt Nøtta art (`UPaLbD3wny` in Magnific), large; the orchard below him is the Central Valley orchard of the field plate (`nan-ill-mandelhage-felt`), seen from above.
- The cloud band: the cloud forms of the Nøtteverden hero art, so the wipe belongs to the picture it opens.

## Files and weight (estimates)

New art: bee macro (2 crops), bread close-up (2), Helt Nøtta in the sky (2), cloud band (1), wing loop (1 short video). Reused: the Nøtteverden hero image (the page loads it anyway) and the Mandelykke kitchen, as one flattened film export per crop (room, window, Helt Nøtta and jar in one picture), not the five separate hero layers. *(My call: the shot only needs the finished picture, and one file is much lighter.)*

Weight target, corrected after the builder check: about 600–800 KB on mobile without the wing video (3 new stills, the kitchen export, the cloud band), about 1–1.2 MB on desktop with it. This is my estimate; the plan measures the real total. Each still ≤200 KB. Because the film streams behind shot 1 and skips ahead when something is late, the weight costs a slow phone a shorter film, never a wait.
Files live in `assets/notteverden-film/`, named `nan-<type>-<subject>-<variant>-<size>.<ext>`.

## Calls I made after the builder check (check these)

1. The film ends on the bare stratosphere picture; the live routes then draw in and the tags appear. The script hides and reveals them; the embed is not edited.
2. Helt Nøtta stays in the live hero for good (decided by Lego), added by the script.
3. Nav, hero text and drips appear during the fade; the film is full-screen like the hero.
4. Weight is a target: about 600–800 KB on mobile, the wing video only on wide screens with a good connection, the kitchen as one flattened export.

## Open for the builder

- Exact easing and the length of each cut within the ~11 s.
- The exact head snippet and timeout values.
- How many layers each new plate needs for the depth shift (2–3 is the guide).
- Video format and fallback order (for example WebM, then MP4, then the still).
- Whether the skip button sits top right or bottom right, as long as it is visible and clear of the nav.

### Lessons from the pilot (3 Dec 2026)

- **Upscale the approved sketch, don't regenerate it.** The finals are the gate-approved sketches upscaled 2× (Magnific
  ultra-sublime, grain 0). The motion approved at gate 2 then stays the motion that ships; the scale cap stays at the
  1× sizes.
- **Wing loops don't survive video generation.** The body shifted, the head was redrawn and the wings blurred, which
  broke "no blur". The still alone carries the shot. Try again only with a tool that can freeze everything but the wings.
- **Background removal keeps the ground.** A cut-out figure over landscape needs the ground removed per column, the
  largest connected piece kept and the holes filled (`tools/film-finale.py`).
- **Halftone and grain are heavy.** WebP at 1600 px came out at 250–425 KB. AVIF at q50–64 fits ≤200 KB; below ~50 the
  halftone smears.
- **Ink count drifts.** Orchard shots carry more than 4 inks after upscaling (codex QA "partial", in the manifest);
  quantising would cost the shading. Accepted for the film; check again for still art.
- **Test on the real host with a cold cache.** A one-shot lookahead was enough locally and too little on a phone over
  jsDelivr. Request pictures two shots ahead.

## Gates (Lego decides)

1. Sketches of the three new shots and the cloud band, as stills, before final art.
2. A first rough cut of the film with sketch art, before the final art goes in.
3. Staging only; live only on Lego's yes.
