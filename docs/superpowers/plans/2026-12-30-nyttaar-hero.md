# New Year hero: implementation plan

**Goal:** at midnight-by-press, the live homepage hero turns to night, a printed firework parade runs Asker → Oslo → Nordstrand, and Helt Nøtta arrives with a postcard.
**Spec:** `docs/superpowers/specs/2026-12-30-nyttaar-hero-design.md`. Executed natively in one session (Lego: "do the best we can do").
**Architecture:** one script, `webflow/nyttaar/nyttaar.js` (+ `nyttaar.css`, `img/`), dresses the hero that `hjem-hero.js` builds. It waits for `.nt-ferdig`, adds its own layers, and edits nothing in Webflow. Outside the dates it does nothing.

## Global constraints
Shown 2026-12-31T12:00+01:00 to 2027-01-03T00:00+01:00; `?nyttaar=1` forces it, `?nyttaar=0` stops it. No sound. Burst starts at least 340 ms apart. Brand inks only. Added weight at most 350 KB on phones.

## Tasks
- [x] 1. `tools/nyttaar-kunst.py`: bakes the midnight land (desktop 1600/2880, phone 1200), the water mask and the flying Helt Nøtta from existing art.
- [x] 2. `nyttaar.js` + `nyttaar.css`: dates, layers, copy, fireworks (canvas, drawn at 12 fps like print frames), choreography (WAAPI), pause button, reduced motion.
- [x] 3. `tools/nyttaar-test.js` on the staging page with the local build: dates on/off, burst spacing, copy, reduced motion still, pause stops drawing, card text not mirrored and at least 12 px, no sideways scroll, phone weight, no errors; with screenshots.
- [x] 4. Preview films for Lego (`tools/nyttaar-opptak.js`), README, commit, push the branch.

## Review focus (each has a check in task 3)
1. Repeat visit in the same session: the press is skipped, the show must still start.
2. Hero scrolled away or tab hidden: nothing keeps drawing.
3. Window resized or phone turned mid-show: Helt Nøtta ends in the right place.
4. The hero script missing or failed: the normal hero stays untouched.
5. A long session that passes noon 31 Dec or midnight 2 Jan: the next page load decides; no half state.
