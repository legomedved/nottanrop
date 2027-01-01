# The lighthouse menu (fyrmenyen): design

Date: 1 January 2027. Status: waiting for Lego's approval. Nothing is built.

The approved look is the sketch in `art/meny-skisser/` (run `node fagerstrand.js`), commit "Menu sketch: jay moved up to the right edge, molo in the open". Where this text and the sketch disagree, ask; do not guess.

## Intent

The big fullscreen menu on nottanrop.no works, but it is plain. Lego wants it to be a place: the Torodden lantern on the molo at Fagerstrand, on the Oslofjord where the spreads are made, with a beam of light that points at whatever the visitor is about to choose. The brand's line is "Ved nøtt-nød, ring oss"; a light that finds your jar is that line made visible.

## Goals

- All six jars are in the menu, each one click away.
- Hovering or focusing an item swings the beam to it and lights it in that product's colour. An info card shows what the item is.
- The scene looks printed, like a 1960s risograph: four inks on paper, halftone, overprint, slightly off register.
- The scene is the real one: the skyline seen from Fagerstrand beach and the real Torodden lantern.
- The menu stays as easy to use as today, with keyboard and screen reader.

## Non-goals

- No change to what the menu links to, or to the basket. (Whether the basket should show inside the menu is an open question below.)
- No Helt Nøtta. He has a proposed rule of signature moments only, and the menu is not on that list.
- No new generated pictures. The scene is computed and drawn in code; the jay and jars are existing art.

## Anti-goals

- A menu that is slower to open or harder to read than today's.
- Light that makes any text fail 4.5:1 contrast, at rest or mid-sweep.
- Motion for people who asked for reduced motion.
- Anything that looks rendered instead of printed, or childish.
- Typed prices that can go stale.

## Constraints

- Nothing goes into Webflow or is published, staging included, without Lego's yes in the chat. A publish to nottanrop.no sends every waiting change live at once.
- Work on branch `ramen-and-pho/big-menu-notteskrikeren` only. No pull request unless asked.
- Text contrast 4.5:1; keyboard and Escape; `prefers-reduced-motion`; no sideways scroll on a phone.
- Light pictures: the repo is served by jsDelivr (50 MB limit). Budget for this menu: the scene pictures together under 350 KB on a phone.
- Brand text in Norwegian. Never "økologisk/øko/bio", supplier or competitor names, or health claims. Origin is Oslofjorden, not Nesodden. No Recoleta font files in git. No AI lettering in pictures.
- Colours only from the brand ramps. Ink is `#1B1108`/`#24170B`, never black; paper is cream, never white.
- Keep menu styles in `webflow/meny/`. Leave `webflow/site/responsiv.css` and `webflow/kort/kort.css` alone.

## Approaches considered

1. **Ropet:** the jay shouts, rays in the jar's colour. Lively, but no place and no link to the logo's light.
2. **Sirenen:** night fjord with a beam. Strong, but dark; the menu text has to fight the picture.
3. **Skriket:** a Munch sky. A joke that wears off, and not ours.
4. **Fyret (chosen):** daylight, land low at the bottom, mild sky that the menu spreads over, a lantern whose beam points at the item. Lego chose it and then asked for the real scene at Fagerstrand, the real lantern, and a printed look.

For the drawing itself two methods were tried. Outlined SVG shapes read as a colouring book. Print plates (each ink a separate layer, halftoned and overprinted) gave the look Lego approved.

## The design

### Layout, computer (1440 wide is the checked size)

- Top: logo, KURV, LUKK, as today.
- Left column "Glassene": six jars in two columns (Mandelykke, Cashewdrøm, Sunntella, Jordbær, Matcha, Pistasjel), each with a small jar picture, name and "fra … kr", then the button "Alle glass og gledespakker".
- Middle column "Utforsk": Nøtteverden, Nøttekjøkkenet, Fjordnotater with their icons and one line each; below them the small links (Nøttanrop, Praktisk).
- Right: the info card. It shows the hovered or focused item: picture, name, one line, price for jars.
- Bottom: the scene across the full width, about the lowest third. The "Ved nøtt-nød, ring oss" ticket and the legal links lie on the water.
- The lantern stands bottom right, clear of the ticket. The molo runs from it to the right edge. The jay leans in from the right edge above the lantern, under the info card, cropped by the screen edge so its branch has no visible cut end.

### Layout, phone (390 wide)

- One column: jars in a two-column grid, the button, then "Utforsk" and the links. The menu scrolls.
- The scene is fixed to the bottom of the screen, lower and smaller; the lantern bottom right.
- No jay and no info card on the phone.

### The scene

- **Landscape:** the skyline from Fagerstrand beach (59.73243 N, 10.59198 E, eye 4 m, bearings 183–263°), computed from Kartverket height data, heights stretched 1.5×, in four distance bands. Near land is forest green with brush ticks and darker slopes away from the light; far land is aqua. The forest is mirrored in broken bands on the water. Boathouses are decoration, not surveyed.
- **Lantern:** the Torodden fyrlykt as in Redningsselskapet's film: wide white concrete base, eight-sided white body with a door, a band of glass leaning outward, red tent roof, red chimney with a cap. It stands on a raised gravel bed with a kerb and one chain on black ball-topped posts, on a round dark stone pier head with a second fence of two chains, a bench and a sign.
- **Molo:** a broad gravel pavement with a chain and bushes on the far side and rubble down to the water, running from the pier head back towards the shore.
- **Inks:** aqua `#BEE6DB`, forest `#668229`, red `#E23C2E`, key `#24170B`, on cream `#FBF7F3`. Light from the upper left. Each plate sits slightly off the others; grain and small dropouts in every plate.
- **Sky:** no picture; the menu's own background with a field of soft dots, so text stays on a calm ground.

### The light

- The beam starts at the lantern's glass band. At rest it points up and to the left, faint.
- On hover or focus it swings to the item (about a third of a second), thin and pale along its length, turning into the item's own colour near the end.
- The item gets a soft halftone pool in its product colour behind it, with a warm outer ring. Non-product items get the warm lantern colour.
- The beam must never make text it crosses unreadable; it is drawn behind the text and kept pale ("Make it calmer" was Lego's correction).
- On a phone there is no hover: the beam rests on the first jar when the menu opens and moves to an item when it is pressed. Whether it should also make one sweep on opening is open.
- With `prefers-reduced-motion`: no sweep. The beam and pool simply appear on the focused item.

### Behaviour that must not change

- The menu stays a dialog: focus moves in on open, is trapped, Escape and LUKK close it, focus returns to the menu button.
- Every item is a real link, reachable by Tab in reading order. The info card repeats what the link already says, so it is hidden from screen readers.
- The scene, the light and the jay are decoration: empty alt text, no focus.

## How it is built (my calls, open to the builder's correction)

- Start from the current menu source, `webflow/meny/` and `tools/meny-bygg.js` at commit c625710 on `origin/claude/zen-darwin-km3f3e`; bring it to this branch first.
- The landscape and the lantern are two raster pictures made by `art/meny-skisser/riso.py`, exported small (see weight below). The lantern keeps a marked point for the beam's origin.
- The light is drawn on a canvas behind the text, as in the sketch's `tegn` and `mal` functions.
- Prices come from the shop at run time, as the current product cards do. No typed prices.
- One line per item for the info card is content: written in Norwegian in the menu source, approved by Lego.

## Left to the builder

- Tablet and in-between widths (only 1440 and 390 are drawn). In particular the gap between the info card and the jay narrows on smaller computer screens.
- Getting the pictures under budget. Today the sketch's two pictures weigh about 1.5 MB and 0.8 MB; the grain makes them compress badly. Likely route: smaller pixel size, grain added in the browser instead of baked in.
- Measuring contrast for every text that the beam or a pool can sit behind. None of this has been measured since the light was redrawn; it was judged by eye.
- Slow devices: the canvas must not make the menu stutter.

## Open questions for Lego

1. Should the basket's contents show in the menu, or stay as the KURV button only?
2. On the phone: one beam sweep when the menu opens, or still?
3. The jay is painted softer than the print around it. Leave it, or give it the same print treatment?
4. The molo's rubble is tidy pale blocks. Good enough, or rougher?
5. The alarm lamp from the logo is no longer in the picture since the real chimney went on. Is that fine?
