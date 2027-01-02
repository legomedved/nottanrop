# The pier on /samarbeid: decisions made along the way

Made while building, without stopping to ask. Each one can be undone. Plan: `2027-01-01-samarbeid-brygge.md`.

## Rulings I made

1. Five mistakes in the plan were corrected before the work began. If wrong: a small redo of one part.
2. The writing on the blackboard was painted out, the almond stays. If wrong: build the picture once more.
3. The loose rope end had to be made fast, because the picture must make sense. If wrong: one small drawn detail.
4. The menu word «Om oss» was hard to read at 1120-1199 px, so the hero is 80 px taller there. If wrong: a taller hero on that narrow range.
5. The page already moved a little while loading, because of the drips. The test only asks that the hero adds no more than 0.02. If wrong: nothing visitors notice.
6. The column of words follows the screen width from 1440 px, and the title is smaller between 992 and 1199 px. If wrong: two numbers in `hero.css`.
7. Three small faults were fixed at once instead of later: lost keyboard focus, a failed picture that stayed away, and the script loading twice. If wrong: a few lines.
8. One odd space on the front page, from other work, did not hold back a staging publish. If wrong: one line breaks differently.
9. The final review covered the pier only. The cards, menus, legal pages and basket were tested and shown before that. If wrong: a fault in those is not caught by this review.
10. The picture has no fixed size in the page code. If wrong: if jsDelivr is down, a phone shows a long blank space.
11. The fix round made the focus ring vanish on the chosen button in dark high contrast. It was corrected right away with one line and a test that failed first. If wrong: one line that only high-contrast users meet.

## Deferred minors (left as they are)

- A short broken dark line under the edge of the pier, seen only at 8x.
- Coarser dots on the shaded sides of the cargo, as in the approved sketch.
- The picture test reads a working copy, which can be older than the finished pictures.
- The picture compressor has no lowest allowed quality.
- `bygg.py` is long (587 lines); the drawing code could be a file of its own.
- On phones of about 460-480 px, 20 px of a shadow shows at the left edge.
- From about 485 to 560 px, a 10-15 px strip of the mooring cleat shows beside the card.
- On phones the phone number stands past the pine, 50 px from the button. It reads well.
- The title stops at 67 px on phones and does not grow with the reader's larger text.
- The test file has very long lines and one switch that is not described.
- The pictures at 1440 px on a sharp screen weigh 448.5 of the allowed 450 KB.
- On phones the cargo is also cut at the right edge for «I hylla» and «På stand».
- Nothing tests the case where a turned phone's picture never arrives and the cargo is made again.

Fixed in the last round: the turned phone, the small title at 1120-1199 px, the wrong comment in `hero.css`, and the doubled test code.
