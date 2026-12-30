# Stormen: the siren is the only lamp

**Why:** *Skyggen* tested his outline. *Stormen* tests the two things that go wrong most often: the emblem and the face.

**What:** 8.3 s, 1080 x 1920, 12 drawings a second, silent, no credits. Night, storm, a small house with one lit window.
A red glow far off; he comes from tree to tree, each pulse nearer; one full pulse close up (drawing 62),
one slow blink; he leaps on, shrinking down to the house; the door opens, he stands against the light with the jar, goes in,
the door closes. It ends on the night it began with and the snow travels whole turns, so it loops.

**Approaches:** relight an approved picture by hand (chosen: face and emblem stay exactly his) / generate new frames in
Magnific (costs credits, face and emblem drift).

**Rules:** a squirrel first, only the cape makes him a hero. The emblem is the real mark in its own colours; only its
brightness follows the pulse. The light comes from his chest, which breaks the house rule of low sun from upper left on
purpose, because it is night. No flakes over his eyes, the emblem or the jar label.

**Source:** the hanging hero with the repaired emblem (v2), `art/stormen/kilder/henger.webp`.

**Rebuild the still:** `python3 art/stormen/stormen.py OUT 62`; the clip: same without the number, then ffmpeg as for *Skyggen*

**Version 2, after review:** the emblem is worn, not pasted (`merke.py`: bent around his chest, turned with it, set in
stitched leather on the straps, fur over the rim, the red glass is the lamp). The night is classic dark blue, not plum:
`#0b1830`, `#17305a`, `#4f7893`, `#bfdbe2` are new night inks outside the brand palette, asked for by Lego. Behind him is the
Oslofjord from our homepage (`kilder/oslofjord.webp`, window lights in `kilder/lys.png`). He hangs further back (scale .60, was .88).
**Keep:** the rhythm of the cut, the slow blink close up, the house and the open door.

**Version 3, first piece through the studio gate:** the second emblem tip under the jar's ribbon is gone, and with it the white
scissor edges (`glass.py`). The label carries the real mark, wordmark with a clear ø, MANDELYKKE and 230 g; tagline, web address and
seal are left out on purpose, they cannot be read at this size. Lettering is printed solid, never through dots, and fades as one.
The leap shrinks in even steps, he stays the same drawn figure with cape and jar down to the roof, lands in his knees, sits up,
goes in. The gate itself is `.claude/skills/studio-gate/`.


**v3, final landing:** he swings out whole inside the frame, lands on the open snow to the right of the house (side view, ears, tail, cape, emblem and jar readable), gets up, takes two hops to the door and goes in through half light. His lamp makes snow lighter, never darker. Snow lies on the branches again.

**Version 4, the clasp:** Lego sent v3's strapped badge back ("no no, look at that"). Badge, stitching, strap and buckle are gone and his chest
has its fur again. The mark is now the clasp of the cape, as on the shirts (`spenne.py`, which replaces `merke.py`): wide folds fan out from it over
both shoulders and join the cape behind him. Snow lies on the dark lid, so the jar is clearly shut. The snow he lands in is solid.

**Version 5, the chest from the heroes:** Lego sent the clasp back too: crest and cape must match the hero pictures, above all the chest. `spenne.py` now
follows them: cape behind the shoulders, two red tabs with rivets, straps in a V, a strap round the ribs, the crest in the middle of the cream chest.
**Approved by Lego and not to be touched:** the jump down into the snow and how he disappears into the hytta.

**Status:** version 5 APPROVED by Lego, 30 December 2026. Not published anywhere.
