# Produktuniverset: product pages as small worlds

Design, 2 December 2026. Pilot: **Mandelykke**.

Labels: **[Lego]** said or decided by Lego · **[proposal]** Claude's proposal, not yet seen in pictures · **[verify]** a fact that needs a source before it goes on a page.

## 1. Intent and why

The site is live. The product cards are good, but all eight share one template in different colours, and a product page would expose that. Lego wants the products to reach the level of care that went into the homepage hero: real places, printed comic style, a scene that stitches together from layers of reality as it loads. **[Lego]**

The universe is not about a spread. It is about how much has to go right for one breakfast slice to exist: soil, rain, sun, the creature that pollinates or hoards, the trade route, the history and politics, then the kitchen at Vinterbro, then the table. The jar is local, the nuts travel, and Nøtteverden (the globe, `src/notter.json`) is the spine. Behind it sits a transition, from dairy to plants and from rushed to slow, done "bread slice at a time". **[Lego]**

## 2. Rules of the universe

- **Cast.** Helt Nøtta is Lego, the persistence behind the business. He is the only *character*: the one who acts, flies and carries. **[Lego]** All other creatures are drawn as **plates from a 1965 field guide**: honest, grown-up, no faces or personalities. **[proposal, not objected to]** This overrides the earlier codex proposal that kept Helt Nøtta off product pages: he may appear on product pages, sparingly (see 5.2). **[Lego]**
- **Each jar owns an hour.** Together they make a day. **[proposal]**

  | Jar | Hour | Light |
  |---|---|---|
  | Sunntella | Sunday morning | morning |
  | Cashewdrøm med matcha | early-morning mist | soft, grey-green |
  | Cashewdrøm med jordbær | midsummer noon | high sun |
  | Pistasjel | golden hour, late afternoon | warm, saturated |
  | Mandelykke | a Tuesday visit at dusk | homepage dusk |
  | Cashewdrøm | 2 a.m. | moonlight |

- **Honesty.** Every fact on a product page uses the Nøtteverden rule: sourced or not shown. Origins come from `vaare` in `src/notter.json`. If an origin is marked *antatt* (assumed), the page says so or leaves it out. No health or nutrition claims beyond the label; specifically no "kilde til protein". No "økologisk" (organic) until certified. Compare only with our own numbers, never name a competitor. **[Lego agreed]**
- **Shadow slot.** An honest page may name the hard side of an ingredient, and what Nøttanrop does about it. **[proposal, Lego did not object; wording per jar to be approved by Lego]**

## 3. Approaches considered

- **A. One template, story as content only.** Every page has the same sections and the same opening; only the CMS text and art change. Rejected: it repeats the card grid's sameness. Mandelykke could not be quieter than Sunntella.
- **B. Six handcrafted pages.** Rejected by Lego: too much to keep on top of, and it fights Webflow's single product template.
- **C. One shared spine, a signature for each jar.** **Chosen [Lego].** One template with fixed section slots. A script config for each jar decides which slots it shows, its opening animation, its light and how strong its print is. Text lives in the CMS; art and choreography live in the script. This extends what already exists: `webflow/produkt-hero/produkt-hero.js` already holds a config for each jar, matched by slug. (The product pages are `/produkt/<slug>`, from the "Produkter" CMS collection; `/product/<slug>` is the old ecommerce template, checked 3 Dec 2026.)

## 4. The spine (slots)

Order from top to bottom. A jar shows a subset.

1. **Hero:** a layered scene (see 6), the jar sticker, name, line, buy button, and the jar's opening animation.
2. **Hour:** a small clock or day strip marking the jar's hour among the six, which links to the other jars.
3. **Field:** where the main ingredient grows, drawn from the real region; a Nøtteverden route to Nesodden.
4. **Creature:** one field-guide plate with one sourced fact.
5. **Ingredients and why:** each ingredient's illustration (`assets/nan-ill-*`), and one line on why it is there.
6. **Process:** how it's made, told as a thing you can see (the stone, the hours, the roasting), not a list of bullets.
7. **Shadow:** optional, see 2.
8. **Recipe:** one everyday use.
9. **Gift / next:** gift line if offered, then the other hours.

Existing template bits (nutrition table, reviews, FAQ) stay below the spine, unchanged, apart from the known bugs in `webflow/site/RESPONSIV.md`. Those include the duplicate "Ingredienser" card, which this work should resolve because slot 5 replaces it.

## 5. Pilot: Mandelykke

Lego's story, in his words: the first truly tasty nut butter in their lives; "almost fruity and smoky", from one ingredient and a little salt. Barbora "fills the blender a little more" so there is a jar to give away, instead of "some boring chocolate from the kiosk". It is about "simplicity that always beats super complex solutions that hold on thin threads", and about human connection. **[Lego]**

### 5.1 Character of the page
**The quietest page on the site.** It shows the fewest slots and has the most air, and it has a single ingredient. The page's own restraint is the statement. **[proposal]**

Slots: Hero · Hour · Field · Creature · Ingredients and why (almond and salt only) · Process · Shadow · Recipe · Gift/next.

### 5.2 Hero
- **Scene:** a friend's kitchen table on an ordinary Tuesday at dusk. One jar with a hand-tied tag, one knife, one slice, and the fjord in the window. **[proposal]**
- **Double exposure:** the fjord in the window is printed over the almond landscape where the jar's almonds grow: **California, Central Valley**, confirmed by Lego on 2 Dec 2026. The almonds now come from a new supplier, not Eldorado, and are organic. **[Lego]** Lego wants "a timeless landscape with traces of cultures". **[Lego]**
- **The jar is drawn into the scene**, standing on the table in perspective, not the flat sticker. The hero becomes a full scene; the name, line and buy button sit in the dusk sky. **The Webflow hero layout is rebuilt for this.** **[Lego]** The drip sticker keeps its role on the product cards.
- **Helt Nøtta:** at most a small cameo, for example a cape corner at the window, or him delivering the gift jar in the distance over the fjord. Never the subject. **[proposal]**
- **Opening animation:** roasted almonds tumble into the frame. Their skins and chaff lift off as printed plates and drift up and away, then the double exposure registers (plates slide into register, as in Nøtteverden), and the jar remains. It replaces Mandelykke's current "thrown pieces" config. No blur: ink speed lines and offset plates, per the codex. With `prefers-reduced-motion`, the final frame only. **[proposal]**

### 5.3 Other slots
- **Hour:** Tuesday, dusk.
- **Field:** the almond orchard in bloom, at the confirmed origin. Optional fact: wild almonds are poisonous, and the sweet one probably came from a single mutation (`notter.json`, `mandel.fakta`). Its `kilder` list is empty, so it is **not shown until a source is added**. **[verify]**
- **Creature:** the honeybee. Fact to source: how far almond orchards depend on bee pollination. **[verify]**
- **Ingredients and why:** almond ("the whole taste"), salt ("so you can taste it"). The copy is placeholder and needs Lego's voice.
- **Process:** roast, separate the chaff, grind. The "extra jar" belongs here: Barbora's overfilled blender.
- **Shadow:** California's almond orchards and water, honestly and briefly, with a source. **[verify]** Lego approves the wording. The organic almonds can be part of the answer, but see the next point.
- **The word "organic" [verify before use]:** the product isn't certified. Whether an uncertified product may say "økologiske mandler" anywhere, even in the ingredient list, must be checked against Mattilsynet's / Debio's rules first. Until then, the page doesn't say it.
- **Recipe:** "En helt vanlig tirsdag" (a perfectly ordinary Tuesday), an everyday lunch.
- **Gift:** gift wrapping isn't offered today, so "Ta med et glass" (bring a jar) is a **line of text, no button**, for the pilot. Later the gift wrapping becomes the mycelium tube: one design for one jar or three, reusable (the packaging project). Then the line becomes an add-to-cart option. **[Lego]**

### 5.4 Copy
All copy in Norwegian. The hero tagline is a placeholder until Lego writes it. Alt text: one sentence that describes the scene.

## 6. Art production

- **Source:** Magnific, project "& nan - Nøttanrop", with the style block, subject block and negative block from the `nottanrop-art-direction` skill (section 11). Helt Nøtta cameos use the character sheet `vQGX7Vca47` and face `s7myK7Ql8e` as references.
- **Layers for the hero, back to front:** sky (CSS gradient plus grain where possible), almond landscape, fjord-window plate, room and table, jar sticker (existing CMS drip sticker), chaff particles (separate small assets). Two crops: desktop and mobile, as in the codex section 10.
- **Field-guide plates** (honeybee and the landscape): full print stack, same light from the upper left.
- **Weight:** hero under ~350 KB on mobile; export per the codex section 12; naming `nan-<type>-<subject>-<variant>-<size>.<ext>`.
- QA: the codex checklist (section 13).

## 7. Goals, non-goals, anti-goals

- **Goals:** Mandelykke's page feels like its own world, yet clearly part of one system. The system is proven on one jar and ready to copy to the other five.
- **Non-goals (this round):** the other five jars (after the pilot); the upcoming jars (Chillimangaro, Solbær, Kastanjetta, Pekanpai, Paradoks), which wait for new batches; the gift-pack pages; the mycelium packaging (its own project later); the product cards in the grid.
- **Anti-goals:** a children's cartoon; Helt Nøtta crowding the jar out; any claim we can't source; a page Barbora can't update; slower than the current product page on a phone.

## 8. Captured for later (not this round)

- **Sunntella:** the statement page. Hero: the jar built from layers sized by share (88 % hazelnut, then cocoa, then sugar), beside a nameless ghost "typical spread". Two tables: a rare festive jar in the post-Soviet years, and a Norwegian Sunday today. Creature: nøttekråke (spotted nutcracker). "24 timer på steinen" (24 hours on the stone). Possible shadow: the Turkish hazelnut harvest's labour. **[verify]**
- **Cashewdrøm:** permission, not a statement ("not so guilty pleasure"). Blind-emboss print, white on cream, with aqua as the only colour. 2 a.m. in Oslo is 8 a.m. in Vietnam (winter time). The cashew origin changes to Vietnam in `notter.json` only once the new importer's cashews are in the jars.
- **Jordbær:** midsummer noon, the strawberry Norway loves; the berries are grown in Slovakia (`notter.json`), Lego's own bridge. Never imply Norwegian berries.
- **Matcha:** shade and patience (shade-grown tea **[verify]**), long grinding, umami like stock.
- **Pistasjel:** the conversion (the nut Lego refused), the most saturated green print. The shell splits like *khandan*, "laughing" **[verify]**. The creature is the wind (wind-pollinated, male and female trees **[verify]**). Show our own pistachio percentage. No dairy. Iran or Turkey, to confirm.
- **Gift packs:** the bigger story of handmade, small-batch, real hands, ingredients from many places. Each pack shows its jars' hours side by side. Later: a mycelium tube with a seed-paper sleeve **[verify with suppliers]**. Concept renders stay internal until the tube is real.

## 9. Calls made after the builder check (Claude's, correctable)

- **Order of work:** sketches before production. The hero scene and opening are shown to Lego as rough mockups (a local prototype) before any expensive Magnific production. The final art follows only after he approves.
- **Staged launch:** the pilot can go live when the hero, hour, ingredients, process and recipe are ready. A slot whose facts aren't sourced yet (creature fact, shadow, field fact) is hidden, not filled with guesses.
- **Fact research:** Claude researches and cites sources; Lego approves the wording.
- **Hour strip:** shows the six jars in section 2. Links go to their current pages, even if those still use the old template. Products outside the six (gift packs, upcoming jars, Hjernetrim in `produkt-hero.js`) don't appear in the strip this round.

## 10. Left to the builder

- Read the live Webflow product template (via the Webflow MCP) and map slots 1–9 onto it. Add CMS fields or embeds where needed, keeping Barbora's edits in the CMS.
- How the jar config grows from `produkt-hero.js`: shape, file layout, loading of the layered art.
- Exact motion timings, within the codex rules.
- The build is tested on a local test page (`prototype/`) first, then a Webflow staging publish.
