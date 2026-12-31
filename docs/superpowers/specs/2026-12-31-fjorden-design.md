# Fjorden: the fjord holds him

**Why:** *Skyggen* tested his outline, *Stormen* emblem and face, *Roten* paws and spine. *Fjorden* tests weightlessness: cloth, tail and a body at rest.

**Idea:** he who always saves lets himself be carried. The first film where he saves no one.

**What:** about 12 s, 1080 x 1920, 12 drawings a second, silent, looping. Under water in the Oslofjord, evening light from above.
1. Green-blue going down into deep blue. A few jellyfish. Still.
2. The surface breaks. He comes down like an arrow in a column of bubbles, the cape tight behind him.
3. He slows, and the cape opens like a bell. One jellyfish among the others.
4. He hangs there: paws loose, tail floating, eyes closed. The siren glows once, slowly, like a heartbeat.
5. One bubble rises. He opens his eyes, kicks and is gone. The rings settle. Still again.

**Approaches:** (A) this. (B) he dives after a sinking jar: clear, close to an advert and to *Stormen*. (C) he and his reflection on a calm morning: simplest, teaches least. **Picked by Lego, 31 December 2026: A.**

**How:** no credits. The dive from the approved flying drawing, the floating pose from the one where he stretches down, the joints from *Roten* (`art/roten/lemmer.py`). Seen from the side.
**Order:** the floating pose with the open cape first, at full finish and through the gate, then the place around him, then the film.
**Rules:** the studio gate. Chest, crest and cape as in the approved heroes. Not to be done without a word from Lego: spending credits, publishing.

**The key drawing, version 1:** shown to Lego 31 December 2026, taken on to film the same day. Afloat, eyes closed, arms let go, the cape as a bell gathered at the collar. Rebuild: `python3 art/fjorden/fjord.py OUT.png`
The cape is drawn, not generated: `Bell` in `art/fjorden/figur.py` has width, height, pulse and phase, so the same cloth can open and breathe in the film.
**The film:** `python3 art/fjorden/film.py OUTDIR [drawing ...]`, 150 drawings, 12.5 s, about 4 minutes on four cores. Two bodies: *Roten*'s jointed one for the dive, the floating one from drawing 31 to the end. The change is hidden whole: when he brakes, the column he dragged down catches up and is white water round all of him for two drawings (`cloud`, `cover`). Loose bubbles over part of him were not enough, two reviewers saw the pop.
**The way out:** first a swap to the flying body, which showed as a pop. Now the cape carries him: two strokes like a jellyfish, a kick with each, and out through the surface. Same animal all the way, and closer to the idea.
His eye when he wakes is the one in the approved flying picture. The floating drawing has a frown, and he is calm.
**Version 1 of the film:** approved by Lego 31 December 2026. Three cold reviews: no, no, yes. After the yes the bubbles were given six drawings to gather and the paws more drift.
**Learned:** when one body becomes another, hide him whole or do not change body at all. Covering part of him showed as a pop every time.
