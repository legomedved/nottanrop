# Merch, part 1: the T-shirts

Status: **draft, waiting for Lego's approval.** Sketches: `docs/merch/`. Nothing here is a print file.

## Why

Take the brand voice off the screen and into everyday life. The merch is *utrykningsutstyr*: equipment for an emergency
service for nut cravings that takes itself slightly too seriously. The shirts come first. Kitchen items, parcel inserts, partner gifts, the
10-jar pack and the competition are separate designs that follow.

**Goals:** shirts people wear because they like them, not because they like us. Each works for someone who has never heard of Nøttanrop.
**Not in this part:** choosing a supplier, prices, the shop page.
**Failure looks like:** a logo billboard, a childish cartoon, or a joke that needs explaining.

## The collection

| # | Text | Cloth | Print | Art |
|---|---|---|---|---|
| 1 | Ved nøtt-nød – ring oss. | cream | large back, mark on chest | Helt Nøtta on the phone |
| 2 | **The series:** 100% ___, 0% tull. | orange, cream, almond, brown | large front, type only | none |
| 3 | Ikke nøtt. | almond | front | almond as a school poster, red verdict stamp, "Frøet i en steinfrukt" |
| 4 | Uten drama. | red | front | howling beacon in the printed-comic style, calm type |
| 5 | Helt Nøtta. | brown | large back, mark on chest | in flight with the nutcracker |

### The 0% tull series

Direction from Lego: keep the simplicity of "100% something, 0% tull", several messages to choose from, fun and bold, praising humanity.

Three lines, left-aligned, one type size for every message. The word that changes carries the colour. No illustration, no logo on the front.

First six (proposed):

- **menneske**: the flagship.
- **håndlaget**: our own word for the jars, now about the person wearing it.
- **uperfekt**: a hundred per cent imperfect.
- **innflytter**: for everyone who came from somewhere else, the founders included.
- **til stede**: fully here.
- **sulten**: the honest one.

On the bench: mamma, pappa, bestemor, nabo, snill, dugnad.

People choose from a fixed list. No free text: it would let anyone put any word above our name.

## Rules

- Colours come from the brand tokens. Real shirts come in fixed shades, so the nearest one is chosen from physical samples.
- Orange cloth belongs to the line from Mandelykke, red cloth to the line from Sunntella.
- Helt Nøtta keeps his capital N, his approved face and his cape colours.
- Display type is Recoleta. The sketches use Fraunces as a stand-in.
- No AI lettering. All type is set, and the mark comes from the original vector.
- On dark cloth the mark gets a cream edge, otherwise its lower half disappears (proposed).
- Shirt 3's claim is sourced in `src/notter.json` (mandel).

## Approaches

- **Pre-order in one batch:** screen print with real spot inks, packed by us with inserts. People wait, and there is a minimum.
- **Print-on-demand:** simplest, no stock. Usually digital print, probably no inserts.
- **Own stock:** best control, cost upfront.

**Decision (Lego, 28 Dec):** design first, choose production later. So every design has to work both ways.

## Making the final artwork

- Each design is delivered as a transparent PNG in sRGB at final print size, 300 dpi, with hard edges and halftone instead of
  half-transparent areas. The type-only shirts and the mark are also delivered as vector.
- Largest print is 30 × 40 cm. Printful gives 12 × 16 inches as its general maximum; check the chosen shirt.
- Enlarge or redraw the art for 1, 3, 4 and 5: today's files are 768 to 2048 px wide, and 367 px for the almond.
- For screen print, 2 separates easily. 1, 3, 4 and 5 need reducing to at most 4 inks plus cloth.
- Test: print each at 100 % on paper, look from two metres, then order one physical sample before anything is sold.

## Needed from Lego

1. Recoleta font file, and a check that its licence covers merchandise.
2. The mark and the wordmark as vector.

## Art sources (Magnific)

Phone `fHntpOSCDY`, flying `rgBFrO9xtc`, beacon `P3sA2Q542C`, blank shirts `lJb4OCngv9` (front) and `LwHy7fvswO` (back).
