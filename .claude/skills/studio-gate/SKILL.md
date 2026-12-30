---
name: studio-gate
description: Use whenever character work is made or changed - illustrations, poses, stickers, animation, film clips, character sheets, above all Helt Nøtta and the Nøttanrop family - and before ANY such picture or clip is shown to the user. Sets how the work starts, the quality check it must pass, and how it is presented. Also use when the user asks for a quality check, a studio review, or says something is not polished enough.
---

# Studio gate

Decided by Lego, 29 December 2026: *anything not polished enough to be presented in its latest state of the art is not done.*
Unfinished work costs the whole team attention. So the user never does our quality control. They see finished work and decide on taste.

Use with `nottanrop-art-direction` and `nottanrop-brand` for Nøttanrop work. The user's own words always win over this file.

**The one rule: if you can name a flaw, it is not done.** Fix it. Never send it along as "where I'd look".

## 1. A solid beginning

Before drawing, settle these for yourself (three lines, no meeting):
- **The idea in one sentence.** What should someone feel, and what happens?
- **What it stands on.** Open the approved poses, places and logo files. Build from them. Never from memory, never new when an approved one exists.
- **The hardest thing.** Name the one part most likely to fail (face, emblem, a landing, a hand). Make that first, at final finish, and take it through the gate alone. If it fails, the rest is not worth building yet.

Show an early picture only when a real choice belongs to the user, and then at final finish. A sketch is ours, not theirs.

## 2. The gate

Do all four, in order.

**A. Maker's check.** Look at the real output at full size, never only at thumbnails. Go through the list below and write pass or fail for each line, with what you saw.

**B. Evidence.** For clips run `python3 scripts/evidence.py CLIP OUTDIR` (needs ffmpeg, numpy, pillow). It writes:
`phone.png` (as small and dim as on a phone outdoors), `strip-*.png` (every drawing in order), `grey.png` (does he separate from the ground without colour?),
`seam.png` (last and first drawing) and prints every sudden jump. Look at all of them. Each jump is either meant (a leap, a flash) or a fault.
For stills: view at 100 %, at 25 %, in grey, and the emblem and face enlarged.

**C. Cold eyes.** Give ONE fresh reviewer (a subagent) the pictures, the one-sentence idea, and this list. Not your explanations, not what you suspect.
Ask: what is happening, second by second? what looks glued on, broken, unclear, unfinished? would you present this to a client today?
If the reviewer misreads the story, the work is unclear. Do not argue. Judge each finding against the pictures yourself.

**D. Fix and repeat from A** until no fault is left that a client would notice; matters of taste are weighed, not obeyed. What you change, you check again, including what stood next to it.
After three rounds with the same fault, change the method instead of polishing. If it still cannot pass, do not show it:
say in words what stops it and what you suggest.

## 3. The list

Every line comes from something that once got through.

**Character (Helt Nøtta)**
- A squirrel first, recognisable by outline at a distance: long ears, curled tail. Paws, not hands. No clothes, ever. Only the cape makes him a hero.
- Calm, grown-up, heavy lids. Same face as the approved reference. No supermasculine body.
- Same proportions, same props in the same hand, from first drawing to last.

**Emblem and gear**
- **Before drawing his chest, open the approved heroes** (home page, djembe, stretching down, `assets/produktunivers/*heltnotta*`) and lay the new chest beside them. They decide, not a shirt, not your own idea. (Two versions of *Stormen* were sent back for inventing gear: a leather badge, then a cape clasp.)
- How he wears it there: the real mark, never redrawn, in the middle of his open cream chest, thin brown outline, no white rim. The cape hangs BEHIND his shoulders; two red tabs with a rivet end in straps that meet the crest in a V; one narrow strap goes round his ribs. It is bent to his chest, turns with him and throws a shadow. The chest stays bare fur, never covered in cloth.
- Ask of every piece of gear: what does it do, and what holds it? No answer, no gear.
- Cloth round his neck or over his chest reads as a scarf or clothing.
- A raised arm runs into a shoulder. No straight edge, no row of fringe across it, or it looks like a cut-off sleeve.
- Nothing looks pasted. Test: cover the emblem. Does the body say where it was?
- All lettering is the real lettering, with ø, and still reads right after dots, grain and scaling (once "Nøttanrop" turned into "Rottanrop": rat). Enlarge the ø: the stroke must be visible.
- In the dark, all words on a label fade together. Never one readable and one gone.

**Brand symbols, everywhere they occur**
- Make a list of every place a symbol or word sits: chest, jar label, seal, lid, ribbon, sign, parcel, vehicle. Enlarge each one. Not just the one you worked on.
- Each symbol appears once and whole. Nothing sticks out from behind a label, stripe or ribbon (a second emblem tip once did).
- One label, one lid, one edge. No leftovers from an earlier version underneath, no white scissor edges.
- The jar is clearly shut. A bright lid top, or a ring on it, reads as an open jar, and then he seems to drink from it. At night: a heap of snow on a dark lid.
- Product, size and text match what is really sold. What is too small to read is left out, not turned to mush.
- A fault found in a source picture is searched for in every picture made from it.

**Story and logic**
- Everything has a reason: where does he come from, what holds him, where does he go? Nothing appears from behind something too thin to hide it. Nothing is left behind by someone who has gone.
- Someone who has not read the idea can retell it.

**Movement**
- One landing goes down once and up once. Weight stops where he stops. No pose points onward unless he moves on.
- Take-off and arrival are eased. Swapping one drawing for another never shows as a pop.
- He is the same drawn figure from near to far. When he gets small he is simplified, not swapped for another animal, and the cape stays on.
- Real legs that carry him. Cloth, tail and ears follow late.
- Hands and feet are finished in EVERY drawing, not only in the pose. Hind feet are hind feet, never a borrowed front paw. Bones keep their length, joints bend the right way, each paw does something: grips, lets go, swings, reaches, digs. Enlarge all four paws through the whole movement.
- He is framed with air around him. Close is not the same as strong.
- A loop closes without a jump.

**Seen**
- Small and orange on dark reads as fire. Where he lands or stops, give him open ground, side view, ears and tail clear, for at least three drawings.
- He separates from the background in every drawing that carries the story, also small, also in grey, also in daylight on a phone.
- Light only ever makes snow lighter: no dark or red dots on it, they look like a scorch mark.
- Night has colour. Dark is a mood, not a lack of light.

**Finish**
- Printed, not rendered: ink, dots, grain, slipped plate. Light from one source.
- No stray lines, cut paper edges, letters in the grain, holes, stepped edges, lights through walls.
- The place is a real place, from our own approved pictures when we have them.

## 4. Presenting

- **One version, finished.** Not three half ones.
- Say what it is in a few lines. No list of suspected weaknesses, no homework for the user.
- Stay honest: name what you could NOT check in one plain line (for example that you see drawings, not motion). A limit is not a flaw. A flaw you know about means you are not at this step yet.
- Ask only what is taste or direction, at most one question.
- When the user catches something that got through: fix it, then add the line that would have caught it to this list and offer to save it, so it never has to be said twice.
