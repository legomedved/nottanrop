# Roten: he saves the nut by leaving it

**Why:** *Skyggen* tested his outline, *Stormen* his emblem and face. *Roten* tests paws, claws and spine: a real squirrel's grip, no human muscles.

**What:** about 8 s, 1080 x 1920, 12 drawings a second, silent, looping. Under a hazel, in the dark between the roots.
1. Dark earth, thick hazel roots, one small warm light far down.
2. He comes down headfirst, paw by paw. Claws grip, the hind feet are turned backwards, the cape hangs towards his ears (never over his face). His siren is off.
3. He stops. The light reaches his face: a hazelnut, shell split, a first white root out.
4. He reaches out, waits, and pushes earth over it with one paw. The light goes under.
5. It runs up through the roots, past him and out at the top. Dark; a small light wakes again.

**Approaches:** (A) two or three new climbing drawings, the rest cut paper: true grip, reusable poses, 65 to 80 credits a try. (B) only what we have:
free, teaches little about paws and spine. (C) AI video: face and crest may drift. **Picked by Lego, 30 December 2026: A, with this ending.**

**Rules:** the studio gate. Chest, crest and cape as in the approved heroes; the real mark is composited, never generated. The nut is the only lamp.
Hazel has several stems and a pale tip on the nut. Everything has a reason: he comes in through the gap between the stems.

**Order:** the underground first (free), then the price again, then one climbing drawing alone through the gate, then the rest.
**Not to be done without a word from Lego:** spending credits, publishing.

**Rebuild the place:** `python3 art/roten/roten.py OUT [drawing ...]`

**The place, version 1:** APPROVED by Lego, 30 December 2026. Not published anywhere. The root he climbs is the thick one on the right; the dark space to its left is his.
The first root comes out of the pointed tip of the nut, as in nature. The light runs in the grain of the bark (drawings 64 to 90), never as a tube.
**Next:** a word on credits, then one climbing drawing: headfirst, hind feet turned backwards, claws in the bark.

**The first climbing drawing, ready to order (nothing ordered yet):** Nano Banana 3, 9:16, 2k, one picture, 65 credits when priced on 30 December. Price it again first.
References: Library character `helt-notta` (2626001), Library product `helt-notta-brystmerke` (2628855).
> 1960s Scandinavian printed comic illustration, brush ink outlines in dark brown, halftone dot shading, risograph print grain, flat colour fills, grown-up, not childish.
> @helt-notta, a real red squirrel with a squirrel's body, bare fur and bare paws, climbs headfirst straight down a thick vertical root on the right side of the picture. Seen from the side, belly
> against the root, head lowest, looking down, calm. Hind feet turned backwards at the ankle, long claws hooked into the bark above him, carrying his weight. One front paw grips the bark, the other
> reaches down for the next hold. Spine long and gently curved. Bushy tail up along the root. The short red and orange cape hangs down past his shoulders towards his ears and never covers his face.
> Brown straps on a cream chest. Plain pale background, whole body in the picture. No clothes, no human muscles, no text.

**The gate for it:** same face as the heroes; hind feet really turned; claws in the bark; cape obeys gravity; chest strap and crest place right. The real mark is composited afterwards.

**Free test, 30 December 2026:** Lego asked whether we can do without Magnific. `art/roten/klatre.py` builds the climbing pose from the approved flying picture (`art/roten/kilder/flyr-mot-venstre.png`), 0 credits. The pose: APPROVED by Lego, 30 December 2026, with wishes for the film (below).
What made it a climb and not a dive: four paws on the bark with claws out, a bent elbow, the belly's shadow on the root, the cape falling from the shoulder, ink lines kept dark and whiskers lit.
Two hanging root tips in the place were shortened, because they read as part of his cape. The Magnific order above is no longer needed.

**The film, version 1, 30 December 2026:** `art/roten/film.py`, 164 drawings, 13.7 s instead of about 8: he needs time to stop, hesitate and touch. 0 credits, not published. Waiting for Lego's eye.
Rebuild: `python3 art/roten/film.py OUTDIR [drawing ...]`, then ffmpeg at 12 drawings a second. Videos are not kept in git.
- **Lego's wishes:** the roots at the top grow out of the stem instead of looking cut; the emblem is a worn, domed clasp after the Chillimangaro shirt (`clasp()`, mark in `kilder/merke.png`);
  the cape turns to Sunntella colours when he touches the hazelnut (`sunn()`), and stays so until the dark. The ordinary cape keeps the logo's colours.
- **How he moves:** two diagonal pairs of paws; a planted paw does not move at all. The light runs from the buried nut up his root, past him and out at the top.

**Version 2, 30 December 2026.** Lego on version 1: the emblem still not natural enough; the burying (how the paw moves, how the earth rises). 179 drawings, 14.9 s. Not published. Waiting for Lego's eye.
- **The emblem:** what made it look glued on was the drawing, not the texture: too round (it read as an eye), black ink, dots of its own, hairs like eyelashes. Now it is in the same hand as him:
  the real slim nut, whole, his brown line, his cream, held by straps that reach it, one plain edge, a shadow in the fur, and less colour slip just there.
- **The burying:** three pushes and two pats. The earth piles up in front of the paw, closes over the fingers, slides on over the nut; clods roll; his shoulders sink into each push and lift when the light passes.
- **After two cold reviews:** the emblem's line swells and thins, short strokes shade it, fur grows over the rim; his back and head go into every push; he leaves a scraped hollow where he digs;
  pebbles stay where they land; one pat on each side; the light passes evenly into the root; the hind feet step at the creep instead of flipping.

## v3: hands and feet (30 Dec 2026)

Lego on v2: "his feet are not good, hands and feet look in motion very not finished."

- **Cause:** one front paw stood in for all four, and the legs were stretched to reach. The method was changed, not polished.
- **`lemmer.py`:** every limb is a chain of joints with bones that keep their length. His own fur is laid along it. The hind feet are the ones in his approved flying drawing.
- **Gait:** a bound. Each paw has a list of holds on the bark (`HOLD`). `shifts()` finds how close he sits and how his thighs turn so that all four reach. In the air a hind leg swings in one arc (`arcs()`).
- **At the nut:** hips stay on the root, the shoulder slides, and the far arm comes out from behind the chest fur.
- **Checks:** `angles` and slips measured for every drawing, paws enlarged, one cold review, then its faults fixed.

**Approved by Lego, 31 December 2026 (v3).** `lemmer.py` (jointed limbs, his own hind feet) is the approved way to move him from here on.
