# Menu sketches (1 Jan 2027)

Throwaway scripts that draw menu ideas on top of the real open menu on staging, in a local browser. Nothing here is loaded by the site.

- `tre-retninger.js`: A Ropet (jay, rays in the jar's colour), B Sirenen (night fjord, beam), C Skriket (Munch sky).
- `fyret.js` + `b3.css`: the lead sketch after Lego's notes: daylight, landscape low, a lighthouse with the logo nut as lamp, a beam that points at the item, six jars, an info panel. `node fyret.js` draws stills, `node fyret.js film` a film.

The scripts expect the art next to them (names as in the code): the shouting jay and jars from `webflow/produkter-v3/`, the fjord `webflow/hjem-hero/img/d-land-1600.avif`
(commit b6214084), `art/nye-glass/src/logo-mark.png` as `mark.png`; `mini-*` are the jars at a third of the size, `p-*` are crops of the pages' share pictures without their text card.

Prices, taglines and page lines were read from staging on 1 Jan 2027 and are typed into the sketch. The real menu must not carry typed prices that can go stale.

## Fagerstrand (sketch E)

`fagerstrand.js` + `b4.css` + `land.svg`: the lighthouse sketch redrawn on the real view from the beach at Fagerstrand.
`land.svg` is computed, not drawn by hand: `pano.py` reads Kartverket's height data (ws.geonorge.no) along sight lines
from the beach (59.73243 N, 10.59198 E, eye 4 m, bearings 183–263°), `svg.py` turns the skyline into four distance bands.
Heights are stretched 1.5×. The lantern's look is a guess; its size (about 3.5 m on a 12 m round head) is from the same data.

The sketch is now built for real in `webflow/meny/` (lighthouse menu, menu script 2.2.0); `riso.py` writes the
pictures it uses. The files above are kept as the record of the idea.
