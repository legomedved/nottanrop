/*
  Produktuniverset: one entry per jar. Webflow holds the text (CMS); this holds the world:
  which sections the jar shows, its hour of the day, its light, its opening and the layers of its hero scene.
  Spec: docs/superpowers/specs/2026-12-02-produktunivers-design.md

  format: the art's width/height per crop. The art sits on a plate of that format that covers the hero
  (like object-fit: cover), anchored at fokus [x%, y%].
  himmel (optional): the hero's CSS background, so the text has its world's colour before (or without) the art.
  Layer: { id, src (relative to the repo root), z, box: [x, y, w, h] in % of the plate, fit: "contain" | "cover", blend?: CSS mix-blend-mode for an overprinted ink plate }
  id "glass" is the jar: the jar sold today with today's label in its drip version (Lego, 29 Dec: «two three months with
  the old glass … 230g real versions»; «bottom row»): 230 g, Sunntella 350 g (sold in 350/700 only), Pistasjel 100 g.
  Drawn by art/etiketter-v8/gamle-etiketter.js + glassbilde.py --stil drypp --lokk svart, given the scenes' print (tools/hero-glass/). Where Helt Nøtta holds it, jar and paws are baked into the scene.
  avif: the same picture lighter, for phones (offered first; src is the fallback). The template head preloads the room (webflow/produktunivers/hero-plass.html).
  meny: the site menu on top of the desktop scene: blekk "mork" (brown) | "lys" (cream), dis "r,g,b,a": a haze behind it in the scene's
  own light, so the links read across window frames and branches. On a phone the menu stands on the jar's own colour, in brown.
  dis (optional): a haze over the art on desktop, in the scene's own light, so the text reads on it.
  x2: a 2× copy (plate.js), desktop only; the mobile plates are already about 2× on a phone. Text sits on calm sky: upper left on desktop, top on mobile; keep layers out of it.
*/
const H = "assets/produktunivers/mandelykke/nan-hero-mandelykke-";
const S = "assets/produktunivers/sunntella/nan-hero-sunntella-";
const C = "assets/produktunivers/cashewdrom/nan-hero-cashewdrom-";
const P = "assets/produktunivers/pistasjel/nan-hero-pistasjel-";
const M = "assets/produktunivers/cashewdrom-med-matcha/nan-hero-matcha-";
const J = "assets/produktunivers/cashewdrom-med-jordbaer/nan-hero-jordbaer-";

export const PRODUKTER = {
  mandelykke: {
    slug: "mandelykke",
    meny: { blekk: "mork", dis: "255,190,120,0.88" },
    navn: "Mandelykke",
    time: "tirsdag-skumring",
    lys: "skumring",
    aksent: "#FF7A2A",
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: "agner",
    // Helt Nøtta mid-leap (Lego picked a separate jump pose, 15 Dec; Magnific LwEJwYtswO, cut out N2LGnh36D9): the opening
    // loads it and jumps him in from the right, the way he faces, onto the branch. w/h: the picture's pixels, drawn at
    // the same scale as the standing figure (640 px canvas)
    hopp: { src: H + "hopp.webp", w: 615, h: 347 },
    // plates that stay a little out of register at rest (px), like every printed asset
    hvile: { fjordplate: [2, 1.5] },
    alt: "Et glass Mandelykke på et kjøkkenbord i skumringen, med Oslofjorden og blomstrende mandeltrær i vinduet, der Helt Nøtta holder utkikk fra en mandelgrein.",
    // the room with an empty window; behind it California, the Nesodden line plate overprinted in one aqua ink (multiply),
    // and Helt Nøtta small in the sky. The knife leans on the plate rim. The jar is today's 230 g jar with the drip label (29 Dec),
    // 1.3x the area of the old painted 400 g jar, standing on the same line (Lego: «free standing products can be bigger»).
    // Weight: the mobile crop's layers total about 349 KB (budget 350; 5 Dec, with the tree, alpha planes at quality 50).
    format: { desktop: 1344 / 752, mobil: 752 / 1546 },
    fokus: { desktop: [20, 50], mobil: [50, 100] },
    // the spine's ornaments (src/pynt.js; Lego 5 Dec). Every figure's numbers are the copy's own (docs/produktunivers/
    // mandelykke-tekst.md, sourced there); krever: the phrases the figure is drawn from, so it hides if the copy changes
    pynt: {
      gren: "assets/produktunivers/mandelykke/nan-pynt-mandelgren.webp",
      grener: [{ fra: "felt", til: "skapning", side: "h" }, { fra: "skygge", til: "oppskrift", side: "v" }],
      grafikk: {
        felt: { type: "halvparten", krever: ["over halvparten av verdens mandler"] },
        skapning: { type: "bilde", src: "assets/produktunivers/mandelykke/nan-ill-honningbie-480.webp", src2x: "assets/produktunivers/mandelykke/nan-ill-honningbie-780.webp", bredde: 480, hoyde: 460, krever: ["bier"] },
        prosess: { type: "timer", timer: 11, krever: ["elleve timer", "om natten"] },
        skygge: { type: "vann", meter: [1.4, 1.5], vekst: 79, aar: [2010, 2019], krever: ["1,4 til 1,5 meter vann i året", "fra 2010 til 2019", "79 prosent"] },
        // guest slippers waiting on a rag rug by the door (Lego and Jakob picked B2, 6 Dec; Magnific DoNM79epcl, cut out
        // JNq6WtaOq4): the visit you bring the jar to, so it rides on Lego's heading «Ta med et glass»
        gave: { type: "bilde", src: "assets/produktunivers/mandelykke/nan-ill-gjestetofler-480.webp", src2x: "assets/produktunivers/mandelykke/nan-ill-gjestetofler-780.webp", bredde: 480, hoyde: 481, krever: ["ta med et glass"] },
      },
      // Lego, 5 Dec: "less repetition in almonds, bring something new instead of the bottom almonds" → none in Gave now
      strø: { src: "assets/nan-ill-mandel-160.webp", i: { oppskrift: 3 } },
    },
    lag: {
      desktop: [
        { id: "california", src: H + "california-desktop.webp", x2: H + "california-desktop-2x.webp", z: 1, box: [53.5, -1, 42.8, 57.5], fit: "cover" },
        { id: "fjordplate", src: H + "fjordplate-desktop.webp", z: 2, box: [53.5, -3, 42.8, 30.5], fit: "cover", blend: "multiply" },
        // the near almond tree (Lego, 5 Dec: "he flies on a branch to the middle of the window"): its bough runs in behind the
        // centre post at the branch's height, so Helt Nøtta's branch has a tree to grow from; warmed to the dusk light
        { id: "tre", src: H + "tre.webp", z: 3, box: [74.78, 27.2, 18.29, 49.0] },
        // the lookout (Lego, 4 Dec): his almond branch tucks in behind the centre post, below the nav. Branch and figure are
        // two layers on one canvas (Lego, 15 Dec: "separate him from the branch"), so the opening can land him on it
        { id: "grein", src: H + "grein.webp", z: 3, box: [61, 30.4, 14, 16.81] },
        { id: "heltnotta", src: H + "heltnotta.webp", z: 3, box: [61, 30.4, 14, 16.81] },
        { id: "rom", src: H + "rom-desktop.webp", x2: H + "rom-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        { id: "glass", src: H + "glass.webp", x2: H + "glass-2x.webp", z: 5, box: [67.38, 45.58, 12.24, 35.42] },
      ],
      mobil: [
        { id: "california", src: H + "california-mobil.webp", z: 1, box: [16, 42.4, 68.6, 27.5], fit: "cover" },
        { id: "fjordplate", src: H + "fjordplate-mobil.webp", z: 2, box: [16, 42.4, 68.6, 13.3], fit: "cover", blend: "multiply" },
        { id: "tre", src: H + "tre.webp", z: 3, box: [50, 43.79, 35.37, 25.87] }, // trunk runs down through both right panes
        { id: "grein", src: H + "grein.webp", z: 3, box: [24, 45.6, 26, 8.5] },
        { id: "heltnotta", src: H + "heltnotta.webp", z: 3, box: [24, 45.6, 26, 8.5] },
        { id: "rom", src: H + "rom-mobil.webp", avif: H + "rom-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        { id: "glass", src: H + "glass-2x.webp", z: 5, box: [44.28, 69.1, 21.45, 16.9] },
      ],
    },
  },
  sunntella: {
    slug: "sunntella",
    meny: { blekk: "mork", dis: "250,150,130,0.9" },
    navn: "Sunntella",
    time: "sondag-morgen",
    lys: "morgen",
    aksent: "#E23C2E",
    // the world band (prosess) in red-dark: on the brand red neither ink reaches 4.5:1 (brown 4.4, cream 3.9)
    verdenMoerk: "#b43024",
    // ornaments from the copy (docs/produktunivers/sunntella-tekst.md): the 24 hours on stone, and loose hazelnuts on the
    // recipe sheet. No branch and no section figures yet: those need new art (a hazel branch, the nøttekråke)
    pynt: {
      grafikk: { prosess: { type: "timer", timer: 24, natt: false, plate: "#e23c2e", krever: ["rundt 24 timer"] } },
      strø: { src: "assets/nan-ill-hasselnott-160.webp", i: { oppskrift: 3 } },
    },
    // the spec's slots (5.4). Until the jar has its Produktunivers CMS item (copy approved by Lego), the page keeps the
    // template's own sections instead (UTEN_UNIVERS in produktunivers.js)
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    // the opening (the jar printing itself plate by plate, by recipe share) is not built yet: final frame until then
    aapning: null,
    hvile: { fjordplate: [2, 1.5] },
    himmel: "linear-gradient(180deg, #f58a6b 0%, #f47052 55%, #e25a3c 100%)",
    alt: "Søndag morgen på et kjøkken: hjertevafler, hjemmelaget bringebærsyltetøy, en kopp kaffe og et glass Sunntella. Helt Nøtta knekker en hasselnøtt i vinduskarmen. I vinduet ligger Oslofjorden over bratte hasselskråninger ved Svartehavet.",
    // sketch R2, approved by Lego 3 Dec. The room (wall coral, table brick) with the window keyed out; behind it the Black Sea
    // hazel slopes, and over them the same Nesodden line plate as Mandelykke, in one aqua ink (multiply): home over the origin.
    // Helt Nøtta sits on the sill cracking a hazelnut (Sunday morning; 4 Dec). The jar is today's 350 g Sunntella jar with the drip label (29 Dec).
    // Weight: the mobile crop's layers total about 340 KB (budget 350).
    // desktop: the room was widened (3 Dec) so the text column sits on bare wall at every width, as on Mandelykke: the
    // window and table take the right ~55 %, anchored right (fokus x 100) and to the top (y 0, Helt Nøtta clear of the nav)
    format: { desktop: 1600 / 1049, mobil: 752 / 1546 },
    fokus: { desktop: [100, 0], mobil: [50, 100] },
    lag: {
      desktop: [
        { id: "svartehavet", src: S + "svartehavet-desktop.webp", x2: S + "svartehavet-desktop-2x.webp", z: 1, box: [66, -1, 31.6, 52.5], fit: "cover" },
        { id: "fjordplate", src: H + "fjordplate-desktop.webp", z: 2, box: [66, -1, 31.6, 33], fit: "cover", blend: "multiply" },
        { id: "rom", src: S + "rom-desktop.webp", x2: S + "rom-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        // Sunday morning (Lego, 4 Dec: each jar's hour gets its action): he sits on the sill, cracking a hazelnut
        { id: "heltnotta", src: S + "heltnotta.webp", z: 5, box: [60.6, 42.2, 6.5, 9.8] },
        { id: "glass", src: S + "glass.webp", x2: S + "glass-2x.webp", z: 5, box: [74.13, 43.89, 9.83, 20.41] },
      ],
      mobil: [
        { id: "svartehavet", src: S + "svartehavet-mobil.webp", z: 1, box: [26, 41, 64.5, 25.5], fit: "cover" },
        { id: "fjordplate", src: H + "fjordplate-mobil.webp", z: 2, box: [26, 41, 64.5, 12], fit: "cover", blend: "multiply" },
        { id: "rom", src: S + "rom-mobil.webp", avif: S + "rom-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        { id: "heltnotta", src: S + "heltnotta.webp", z: 5, box: [16.5, 61.25, 13, 6.25] },
        { id: "glass", src: S + "glass-2x.webp", z: 5, box: [44.81, 61.97, 27.38, 18.13] },
      ],
    },
  },
  cashewdrom: {
    slug: "cashewdrom",
    meny: { blekk: "lys", dis: "22,40,40,0.72" },
    navn: "Cashewdrøm",
    time: "klokka-to",
    lys: "natt",
    aksent: "#98B8AF",
    // ornaments from the copy (docs/produktunivers/cashewdrom-tekst.md): the 14 hours on stone in the jar's aqua, and
    // loose cashews on the recipe sheet. Section figures wait for new art
    pynt: {
      grafikk: { prosess: { type: "timer", timer: 14, natt: false, plate: "#98b8af", krever: ["rundt 14 timer"] } },
      strø: { src: "assets/nan-ill-cashew-160.webp", i: { oppskrift: 3 } },
    },
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: null,
    hvile: { fjordplate: [2, 1.5] },
    // the room's wall after its recolour (5 Dec, Lego: the navy was too dark and off-brand; of teal and aqua he chose
    // "cashewdrøm aqua, like coconut"): Cashewdrøm's own aqua ramp (#394541, #4c5c57), kept dark enough that the
    // cream text holds 4.5:1 on it
    himmel: "linear-gradient(180deg, #2b3634 0%, #394541 60%, #4c5c57 100%)",
    alt: "Et kjøkken klokka to om natta: skapdøra står på gløtt, et glass Cashewdrøm på benken. I vinduet er det allerede morgen i cashewlundene i Vietnam, med Oslofjorden over. Helt Nøtta sover på øverste hylle med en cashew i potene.",
    // direction A "Natt", chosen by Lego 5 Dec. The room (night-blue wall, pantry ajar) with its window keyed out; behind
    // it a Vietnamese cashew orchard at eight in the morning (grown in Vietnam, Lego 5 Dec; region not named), and over
    // it the shared Nesodden line plate reprinted in night ink (multiply): home at two at night over the origin at eight.
    // Helt Nøtta asleep on the top shelf with a cashew (his day: resting with a nut). The jar is drawn from the real
    // 230 g label. Weight: the mobile crop's layers total about 334 KB (budget 350).
    // desktop is about 1.3:1, built in three outpaints of the same room: more bare wall on the left, then a plate rail
    // and wall above, then the counter's front and its drawers below.
    // Why: the live shop block (sold-out size plus the preorder box) makes this hero about 1200 px tall at 1280-1440, and
    // a 2:1 plate cover-fitted to that height pushed the pantry under the text. In the taller plate every scene layer
    // sits within 0.5 plate-heights of the right edge, clear of the 38 % text column down to 1280. The drawers are for
    // the hero's bottom drip: it covers them, not the jar. Anchored bottom-right; wide screens crop the plate rail.
    format: { desktop: 1920 / 1475, mobil: 752 / 1546 },
    fokus: { desktop: [100, 100], mobil: [50, 100] },
    lag: {
      desktop: [
        { id: "vietnam", src: C + "vietnam-desktop.webp", x2: C + "vietnam-desktop-2x.webp", z: 1, box: [80.1, 21.8, 19.9, 46.2], fit: "cover" },
        { id: "fjordplate", src: C + "fjordplate-natt-desktop.webp", z: 2, box: [80.1, 39.7, 19.9, 10.3], fit: "cover", blend: "multiply" },
        { id: "rom", src: C + "rom-desktop.webp", x2: C + "rom-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        { id: "heltnotta", src: C + "heltnotta.webp", z: 5, box: [65.1, 30.8, 12, 10.46] },
        { id: "glass", src: C + "glass.webp", x2: C + "glass-2x.webp", z: 5, box: [61.66, 60.65, 9.51, 20.06] },
      ],
      mobil: [
        { id: "vietnam", src: C + "vietnam-mobil.webp", avif: C + "vietnam-mobil.avif", z: 1, box: [59, 40, 41, 40], fit: "cover" },
        { id: "fjordplate", src: C + "fjordplate-natt-mobil.webp", z: 2, box: [59, 50, 41, 8], fit: "cover", blend: "multiply" },
        { id: "rom", src: C + "rom-mobil.webp", avif: C + "rom-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        { id: "heltnotta", src: C + "heltnotta.webp", z: 5, box: [15, 44.2, 34, 11.07] },
        { id: "glass", src: C + "glass-2x.webp", z: 5, box: [34.66, 75.07, 28.67, 22.59] },
      ],
    },
  },
  pistasjel: {
    slug: "pistasjel",
    meny: { blekk: "lys", dis: "62,28,48,0.78" },
    navn: "Pistasjel",
    time: "gyllen-time",
    lys: "gyllen time",
    aksent: "#B8BE6E",
    // ornaments from the copy (docs/produktunivers/pistasjel-tekst.md): loose pistachios on the recipe sheet. No hours on
    // stone: the copy names none
    pynt: { strø: { src: "assets/nan-ill-pistasj-160.webp", i: { oppskrift: 3 } } },
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: null,
    hvile: { fjordplate: [2, 1.5] },
    himmel: "linear-gradient(180deg, #674349 0%, #c9603f 22%, #f57d35 45%, #fc9e46 100%)",
    // the low sun's glow, wider: breadcrumbs, title and tagline stand on light instead of the plum top of the sky
    dis: "radial-gradient(ellipse 52% 62% at 10% 22%, rgba(255,190,122,.82) 0%, rgba(255,184,112,.74) 50%, rgba(252,158,70,0) 100%)",
    alt: "Gyllen time på svaberget ved Oslofjorden: Helt Nøtta bærer et glass Pistasjel på den ene hånda, foran den lave sola. Ved siden av står en croissant på et emaljefat, med smørkniv og åpne pistasjnøtter. På andre siden av vannet går fjorden over i rader av pistasjtrær i Iran.",
    // sketch B (Svaberg), final 15 Dec, Lego: «b is better glass». One scene per crop (the sky outpainted for each
    // shape) with the real lettering printed into the jar's label; the jar is cut from the same art onto its own layer,
    // pixel on pixel, so the label can be swapped without touching the scene. Mobile layers total about 270 KB.
    // 30 Dec (Lego: «Build it on staging»): one hand under the jar instead of two, calm mouth, the locked crest, today's 100 g jar
    // printed into the scene. He hands it over (src/rekk.js) and the cape turns pistachio; art in tools/hero-glass/rekk/pistasjel/
    rekk: {
      navn: "Be Helt Nøtta rekke deg glasset", kol: 5, tid: [50, 70, 60, 50, 45, 45, 45, 45, 45, 50, 55, 60, 70, 70, 70],
      desktop: { ark: [49.232, 33.677, 14.615, 26.505], rent: [49.368, 33.853, 12.783, 15.85], kappe: [65.104, 42.606, 31.424, 17.448], rute: [259, 361],
        src: { ark: P + "rekk-ark-desktop.avif", rent: P + "rekk-rent-desktop.avif", kappe: P + "rekk-kappe-desktop.avif" } },
      mobil: { ark: [10.898, 55.546, 26.179, 17.79], rent: [11.141, 55.665, 22.9, 10.638], kappe: [39.362, 61.528, 56.383, 11.788], rute: [197, 275],
        src: { ark: P + "rekk-ark-mobil.avif", rent: P + "rekk-rent-mobil.avif", kappe: P + "rekk-kappe-mobil.avif" } },
    },
    format: { desktop: 1600 / 1232, mobil: 752 / 1544 },
    fokus: { desktop: [100, 0], mobil: [50, 100] },
    // 768–1199 px: the scene moves right so the jar stands clear of the size buttons, and the haze stays on the text column
    tablet: { fokus: [74, 0], dis: "radial-gradient(ellipse 42% 27% at 12% 16%, rgba(255,190,122,.86) 0%, rgba(255,184,112,.78) 60%, rgba(252,158,70,0) 100%), linear-gradient(90deg, rgba(255,190,122,.62) 0%, rgba(255,188,118,.58) 24%, rgba(252,170,95,0) 36%)", menyHoyde: "104px" },
    lag: {
      desktop: [
        { id: "rom", src: P + "svaberg-desktop.webp", x2: P + "svaberg-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
      mobil: [
        { id: "rom", src: P + "svaberg-mobil.webp", avif: P + "svaberg-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
    },
  },
  "cashewdrom-med-matcha": {
    slug: "cashewdrom-med-matcha",
    meny: { blekk: "mork", dis: "242,241,230,0.92" },
    navn: "Cashewdrøm Matcha",
    time: "morgentaake",
    lys: "morgentåke",
    aksent: "#7FA233",
    // the full spine since 28 Dec: the sourced copy is in the Produktunivers CMS (approved by Lego 28 Dec, «Approve both»).
    // skapning has no copy yet: its empty source hides it
    // same ornaments as Cashewdrøm (28 Dec): the base's 14 hours on stone, the plate in the jar's dark step so it reads on the
    // world band, and loose matcha on the recipe sheet. Section figures and ornament from the art brief (kunstbrief-jordbaer-matcha.md)
    pynt: {
      // a tea twig ending in the young pluck (Lego picked B, 28 Dec; Magnific XmWH8UPBfo, cut out 8aTKlmCIrU)
      gren: "assets/produktunivers/cashewdrom-med-matcha/nan-pynt-tekvist.webp", grenMaal: [1400, 500],
      grener: [{ fra: "ingredienser", til: "prosess", side: "h" }, { fra: "skygge", til: "oppskrift", side: "v" }],  // not felt→ingredienser: the «Laget ved Oslofjorden» stamp sits on that seam
      // the bar under the dial: «Rundt to prosent av glasset» (approved copy, 28 Dec; art brief kunstbrief-jordbaer-matcha.md)
      grafikk: { prosess: { type: "timer", timer: 14, natt: false, plate: "#668229", krever: ["rundt 14 timer"],
        andel: { prosent: 2, farge: "#4f5c1e", tekst: "≈ 2 %", etikett: "MATCHA I GLASSET", krever: ["to prosent"] } },
        // a sun leaf beside a shade leaf under the cloth (Lego picked B, 28 Dec; Magnific p8zEZraehw, cut out lJb3qEEgv9)
        felt: { type: "bilde", src: "assets/produktunivers/cashewdrom-med-matcha/nan-ill-teblad-skygge-480.webp", src2x: "assets/produktunivers/cashewdrom-med-matcha/nan-ill-teblad-skygge-780.webp", bredde: 480, hoyde: 500, krever: ["skyggen som gir den klare grønne fargen"] },
        // four coffees and one green tea on a 1960s table (Lego picked C, 28 Dec; Magnific 4RlcbdM9Aa, cut out rgu4t9Sxtc)
        gave: { type: "bilde", src: "assets/produktunivers/cashewdrom-med-matcha/nan-ill-tekopp-480.webp", src2x: "assets/produktunivers/cashewdrom-med-matcha/nan-ill-tekopp-780.webp", bredde: 480, hoyde: 476, krever: ["drikker te når alle andre drikker kaffe"] } },
      strø: { src: "assets/nan-ill-matcha-160.webp", i: { oppskrift: 3 } },
    },
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: null,
    himmel: "linear-gradient(180deg, #d0d8c2 0%, #e3e8d8 55%, #f2f1e6 100%)",
    // the morning fog lies over the tea rows where the shipping line and the dealer link stand
    dis: "radial-gradient(ellipse 46% 40% at 14% 82%, rgba(242,241,230,.94) 0%, rgba(242,241,230,.9) 52%, rgba(242,241,230,0) 100%)",
    alt: "Morgentåke over et tefelt i Japan: tebuskene står i skygge under mørke duker på bambusstativ. Helt Nøtta henger i en bambusstang og holder fram et glass Cashewdrøm Matcha. Langt borte ligger tåka over en fjord med en liten holme.",
    // Lego 28 Dec: «jordbær 15.12., matcha b i dag» (sketch B: the shade cloth over the tea field, Magnific tCM5MYimZJ;
    // jar redrawn as the approved wide copper-lid Bricol jar and the face set to the canonical s7myK7Ql8e: SyKRj2GUb8).
    // Replaces 15 Dec's stone mill. Lego 28 Dec: «we should fix it all to morning thing»: the sketch's afternoon is graded to
    // dawn offline (sage-cream sky, a printed mist band at the horizon; the warm inks of squirrel, cape, jar and bamboo are
    // masked out, so the jar layer still matches), and the hour stays «morgentåke». Desktop outpainted up and left to open sky for the text (jUF9k2vLD0); mobile is a
    // portrait crop round Helt Nøtta, outpainted upward, then the cloth above his ears cleared to calm sky (SyKRsKKUb8).
    // 29 Dec: the painted blank jar is replaced in the scene itself by today's 230 g jar with the drip label, the paw traced back over it
    // (tools/hero-glass/). Mobile layers about 216 KB.
    // 30 Dec (Lego: «Build Matcha on staging»): he holds the jar out over the valley instead of hugging it, whole face free, the real mark on
    // the chest, the printed market label in matcha ink. He hands it over (src/rekk.js); art in tools/hero-glass/rekk/matcha/
    rekk: {
      navn: "Be Helt Nøtta rekke deg glasset", kol: 5, tid: [50, 70, 60, 50, 45, 45, 45, 45, 45, 50, 55, 60, 70, 70, 70],
      desktop: { ark: [57.118, 37.811, 23.134, 26.329], rent: [57.205, 37.981, 9.353, 20.305], kappe: [51.458, 41.448, 36.042, 25.068], rute: [384, 335],
        src: { ark: M + "rekk-ark-desktop.avif", rent: M + "rekk-rent-desktop.avif", kappe: M + "rekk-kappe-desktop.avif" } },
      mobil: { ark: [15.45, 54.213, 45.601, 19.382], rent: [15.621, 54.338, 18.434, 14.949], kappe: [4.255, 56.893, 71.144, 18.511], rute: [343, 300],
        src: { ark: M + "rekk-ark-mobil.avif", rent: M + "rekk-rent-mobil.avif", kappe: M + "rekk-kappe-mobil.avif" } },
    },
    format: { desktop: 1600 / 1228, mobil: 752 / 1545 },
    fokus: { desktop: [100, 100], mobil: [50, 100] },
    lag: {
      desktop: [
        { id: "rom", src: M + "morgentaake-desktop.webp", x2: M + "morgentaake-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
      mobil: [
        { id: "rom", src: M + "morgentaake-mobil.webp", avif: M + "morgentaake-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
    },
  },
  "cashewdrom-med-jordbaer": {
    slug: "cashewdrom-med-jordbaer",
    meny: { blekk: "mork", dis: "190,214,200,0.8" },
    navn: "Cashewdrøm Jordbær",
    time: "midtsommer-middag",
    lys: "midt på dagen",
    aksent: "#E2506E",
    // the full spine since 28 Dec, as matcha (copy approved by Lego 28 Dec); skapning hides on its empty source
    // same ornaments as Cashewdrøm (28 Dec): the base's 14 hours on stone, the plate in the jar's dark step so it reads on the
    // world band, and loose jordbær on the recipe sheet. Section figures and ornament from the art brief (kunstbrief-jordbaer-matcha.md)
    pynt: {
      // a strawberry runner creeping to a new rosette (Lego picked B, 28 Dec; Magnific s7q3ST1l8e, cut out LwH3YlSswO)
      gren: "assets/produktunivers/cashewdrom-med-jordbaer/nan-pynt-jordbaerutloeper.webp", grenMaal: [1400, 500],
      grener: [{ fra: "ingredienser", til: "prosess", side: "h" }, { fra: "skygge", til: "oppskrift", side: "v" }],  // not felt→ingredienser: the «Laget ved Oslofjorden» stamp sits on that seam
      // the stamp where the 14 hours end: «Jordbærene kverner vi inn helt til slutt» (approved copy, 28 Dec)
      grafikk: { prosess: { type: "timer", timer: 14, natt: false, plate: "#b54058", krever: ["rundt 14 timer"],
        sist: { src: "assets/nan-ill-jordbaer-160.webp", navn: "jordbær", krever: ["helt til slutt"] } },
        // a strawberry and one of its «bitte små nøtter» drawn large (Lego picked A, 28 Dec; Magnific TdZv6F2VNR, cut out 1lEPCtdr4r)
        felt: { type: "bilde", src: "assets/produktunivers/cashewdrom-med-jordbaer/nan-ill-jordbaer-noetter-480.webp", src2x: "assets/produktunivers/cashewdrom-med-jordbaer/nan-ill-jordbaer-noetter-780.webp", bredde: 480, hoyde: 360, krever: ["bitte små nøtter"] },
        // the cake with its strawberries picked off onto the rim (Lego picked B, 28 Dec; Magnific YM6IUaLWeC, cut out UPk2u2Rwny)
        gave: { type: "bilde", src: "assets/produktunivers/cashewdrom-med-jordbaer/nan-ill-kakejordbaer-480.webp", src2x: "assets/produktunivers/cashewdrom-med-jordbaer/nan-ill-kakejordbaer-780.webp", bredde: 480, hoyde: 466, krever: ["plukker jordbærene av kaka"] } },
      strø: { src: "assets/nan-ill-jordbaer-160.webp", i: { oppskrift: 3 } },
    },
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: null,
    // the art's own sky behind the text, sampled (29 Dec): the title is coloured against this, and the old, lighter guess gave 2.4:1
    himmel: "linear-gradient(180deg, #7b8a81 0%, #98b3a2 50%, #c1cdb1 100%)",
    alt: "Midtsommer, midt på dagen, på Nesoddferja inn mot Oslo: Helt Nøtta står ved rekka i baugen og holder opp et glass Cashewdrøm Jordbær. Bak ham ligger en vaffel med rosa krem på benken, og over fjorden ser vi Rådhuset.",
    // sketch B (midsummer noon on the Nesodden ferry, which only sails Nesoddtangen–Oslo), Lego 15 Dec: «jordbær b»; the
    // lid widened to the jar's diameter («better now»). Built like matcha: desktop outpainted to about 1.3:1 (sky and sea
    // to the left), mobile outpainted upward to open sky; the source's thin print border is cropped off before each
    // outpaint, or it shows as a seam. 29 Dec (Lego): «Build it on staging»: the arm and
    // hand redrawn, the real mark as an enamel badge, and today's 230 g jar with the drip label in strawberry.
    // he hands the jar over (src/rekk.js). To change the glass or label: tools/hero-glass/rekk/
    rekk: {
      navn: "Be Helt Nøtta rekke deg glasset", kol: 5, tid: [50, 70, 60, 50, 45, 45, 45, 45, 45, 50, 55, 60, 70, 70, 70],
      desktop: { ark: [60.283, 40.141, 13.021, 22.604], rent: [60.409, 40.306, 9.295, 19.166], kappe: [73.958, 45.118, 25.417, 13.562], rute: [259, 346],
        src: { ark: J + "rekk-ark-desktop.avif", rent: J + "rekk-rent-desktop.avif", kappe: J + "rekk-kappe-desktop.avif" } },
      mobil: { ark: [16.111, 59.246, 27.46, 17.706], rent: [16.378, 59.375, 19.603, 15.013], kappe: [44.947, 63.151, 53.723, 10.675], rute: [206, 275],
        src: { ark: J + "rekk-ark-mobil.avif", rent: J + "rekk-rent-mobil.avif", kappe: J + "rekk-kappe-mobil.avif" } },
    },
    format: { desktop: 1600 / 1229, mobil: 752 / 1555 },
    fokus: { desktop: [100, 100], mobil: [50, 100] },
    lag: {
      desktop: [
        { id: "rom", src: J + "ferje-desktop.webp", x2: J + "ferje-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
      mobil: [
        { id: "rom", src: J + "ferje-mobil.webp", avif: J + "ferje-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
    },
  },
};
