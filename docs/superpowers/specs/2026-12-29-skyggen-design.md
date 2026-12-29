# Skyggen: Helt Nøtta as a shadow

**Why:** build up accuracy in his depiction. A shadow has no emblem, face or colour to hide behind: he must read as a squirrel first, and only the cape makes him a hero.

**What:** 6.9 s, 1080 x 1920, 12 drawings a second, silent. Branch shadow; he bounds in along the branch from outside the frame (it is too thin to hide him); on jointed legs; one bound, one landing (front paws, hind feet under, rump down while the paws hold the branch, then the chest lifts, tail last); a rest of about a second; ear twitch; leap, the cape unfolding; empty wall; he leans back in from the right edge for a last look, then is gone. It ends on the empty wall it began with, so it can loop.

**Approaches:** (A) paper theatre: approved poses cut out and moved by hand, no credits, he stays himself. (B) AI video: freer movement, costs credits, may redraw him. (C) a mix by scene. Picked: A for Skyggen.

**Rules:** no digital blur; ink speed lines and a slipped colour plate; ink #1b1108; low sun from the upper left; no nutcracker in the shadow, so the outline is his alone.

**Rebuild:** `python3 art/skyggen/skyggen.py OUT`, then `python3 art/skyggen/ark.py OUT sheet.png`, then
`ffmpeg -framerate 12 -i OUT/%03d.png -r 24 -c:v libx264 -crf 25 -tune grain -pix_fmt yuv420p -movflags +faststart skyggen.mp4`

**Open:** sound (one drum hit on the leap).

**Decided:** the long ears stay.

**Dropped:** the corner of real cape at the end. He had already gone, so it belonged to no one.

**Learned:** his height may go down once and up once when he arrives. A second hop made him go four, two, stand, sit, and read as wanting to run on.

**Status:** approved 29 December 2026 (version 6, 6.9 s, silent). Not published anywhere.
