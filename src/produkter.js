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
    poeng: "0% tull.", // the end of the CMS subtitle that gets the brush stroke in the hero; no match, no stroke
    meny: { blekk: "mork", dis: "255,190,120,0.88" },
    navn: "Mandelykke",
    time: "tirsdag-skumring",
    lys: "skumring",
    aksent: "#FF7A2A",
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    // Helt Nøtta leaps in from the right with the jar in his hand, lands on the kitchen table and stands tall; almonds tumble in
    // after him (Lego, 30 Dec: «proudly standing, makes sense»). Reduced motion: he stands there from the start
    aapning: "sprang",
    alt: "Helt Nøtta står rakrygget på kjøkkenbordet i skumringen og holder fram et glass Mandelykke, med Oslofjorden, ferja og blomstrende mandeltrær i vinduet bak.",
    // the hand-over (src/rekk.js): the arm reaches out while the jar grows, the cape takes the jar's orange, then a wink and a smile
    rekk: { navn: "Be Helt Nøtta rekke deg glasset", kol: 5, tid: [50, 70, 60, 50, 45, 45, 45, 45, 45, 50, 55, 60, 70, 70, 70],
      fjes: { kol: 4, inn: [[0, 260], [1, 70], [2, 70], [3, 190], [4, 80], [5, 0]], ut: [[6, 110]] },
      desktop: { ark: [53.325, 20.721, 16.637, 28.526], rent: [53.434, 21.024, 6.844, 19.118], kappe: [69.345, 32.466, 28.757, 35.316], rute: [320, 329], fjes: [69.379, 23.088, 5.825, 8.254], fjesrute: [160, 136], src: { ark: H + "rekk-ark-desktop.avif", rent: H + "rekk-rent-desktop.avif", kappe: H + "rekk-kappe-desktop.avif", fjes: H + "rekk-fjes-desktop.avif" } },
      mobil: { ark: [2.59, 20.721, 34.72, 28.526], rent: [2.818, 21.024, 14.283, 19.118], kappe: [36.025, 32.466, 60.016, 35.316], rute: [329, 338], fjes: [36.095, 23.088, 12.156, 8.254], fjesrute: [160, 136], src: { ark: H + "rekk-ark-mobil.avif", rent: H + "rekk-rent-mobil.avif", kappe: H + "rekk-kappe-mobil.avif", fjes: H + "rekk-fjes-mobil.avif" } } },
    // one room (tools/hero-glass/rekk/mandelykke/), with him and his shadow as their own layers so he can leap in
    format: { desktop: 2688 / 1614, mobil: 1288 / 1614 },
    fokus: { desktop: [100, 20], mobil: [45, 30] },
    // a tablet shows the jar, the hand and his face beside the shop's text; the wall's own orange lies over the window's edge
    // behind the text there (the desktop needs no haze)
    dis: "none",
    tablet: { fokus: [58, 0], dis: "linear-gradient(90deg, rgba(252,142,58,.9) 0%, rgba(252,142,58,.86) 34%, rgba(252,142,58,0) 50%)" },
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
        { id: "rom", src: H + "rom-desktop.webp", x2: H + "rom-desktop-2x.webp", z: 2, box: [0, 0, 100, 100], fit: "cover" },
        { id: "skygge", src: H + "skygge.webp", z: 3, box: [64.583, 78.501, 35.082, 8.86], fit: "cover" },
        { id: "heltnotta", src: H + "heltnotta-desktop.webp", x2: H + "heltnotta-desktop-2x.webp", z: 4, box: [56.101, 14.312, 43.638, 72.367], fit: "cover" },
      ],
      mobil: [
        { id: "rom", src: H + "rom-mobil.webp", avif: H + "rom-mobil.avif", z: 2, box: [0, 0, 100, 100], fit: "cover" },
        { id: "skygge", src: H + "skygge.webp", z: 3, box: [26.087, 78.501, 73.214, 8.86], fit: "cover" },
        { id: "heltnotta", src: H + "heltnotta-mobil.webp", avif: H + "heltnotta-mobil.avif", z: 4, box: [8.385, 14.312, 91.071, 72.367], fit: "cover" },
      ],
    },
  },

  sunntella: {
    slug: "sunntella",
    poeng: "uten drama.", // the end of the CMS subtitle that gets the brush stroke in the hero; no match, no stroke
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
    himmel: "linear-gradient(180deg, #f58a6b 0%, #f47052 55%, #e25a3c 100%)",
    alt: "Søndag morgen på et kjøkken: Helt Nøtta står bak frokostbordet og holder et glass Sunntella på den ene hånda. På bordet står hjertevafler, bringebærsyltetøy, prestekrager i et glass, hasselnøtter og en kopp kaffe. I vinduet ligger Oslofjorden over bratte hasselskråninger ved Svartehavet.",
    // the room is sketch R2, approved by Lego 3 Dec: wall coral, table brick, the Black Sea hazel slopes in the window under the Nesodden
    // line. 30 Dec, Lego: he comes to the table and hands the jar over («his hand reaching a little towards while it enlarges»), winks and
    // smiles; the jam jar redrawn, daisies and hazelnuts («something mild»). One scene per crop, all baked in; the jar wears the printed
    // 350 g label. Art and scripts: tools/hero-glass/rekk/sunntella/
    rekk: {
      navn: "Be Helt Nøtta rekke deg glasset", kol: 5, tid: [50, 70, 60, 50, 45, 45, 45, 45, 45, 50, 55, 60, 70, 70, 70],
      fjes: { kol: 4, inn: [[0, 260], [1, 70], [2, 70], [3, 190], [4, 80], [5, 0]], ut: [[6, 110]] },
      desktop: { ark: [54.144, 30.205, 15.348, 26.14], rent: [54.257, 30.479, 9.869, 19.715], kappe: [71.458, 35.569, 22.188, 25.254], rute: [262, 305], fjes: [70.205, 26.69, 8.631, 10.104], fjesrute: [230, 184],
        src: { ark: S + "rekk-ark-desktop.avif", rent: S + "rekk-rent-desktop.avif", kappe: S + "rekk-kappe-desktop.avif", fjes: S + "rekk-fjes-desktop.avif" } },
      mobil: { ark: [-0.057, 25.36, 38.774, 21.947], rent: [0.227, 25.59, 24.933, 16.552], kappe: [43.617, 29.819, 56.117, 21.281], rute: [286, 333], fjes: [40.518, 22.409, 21.804, 8.484], fjesrute: [230, 184],
        src: { ark: S + "rekk-ark-mobil.avif", rent: S + "rekk-rent-mobil.avif", kappe: S + "rekk-kappe-mobil.avif", fjes: S + "rekk-fjes-mobil.avif" } },
    },
    // desktop: the picture's top 80 px lie behind the menu, so his ears clear it; the phone is a close crop of the same table
    format: { desktop: 2880 / 1968, mobil: 752 / 1546 },
    fokus: { desktop: [100, 0], mobil: [50, 24] },
    // 768-1199 px: the scene moves right so the jar stands clear of the size buttons
    tablet: { fokus: [68, 0] },
    lag: {
      desktop: [
        { id: "rom", src: S + "rom-desktop.webp", x2: S + "rom-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
      mobil: [
        { id: "rom", src: S + "rom-mobil.webp", avif: S + "rom-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
    },
  },
  cashewdrom: {
    slug: "cashewdrom",
    poeng: "redder dagen.", // the end of the CMS subtitle that gets the brush stroke in the hero; no match, no stroke
    meny: { blekk: "lys", dis: "22,40,40,0.72" },
    navn: "Cashewdrøm",
    time: "klokka-to",
    lys: "natt",
    aksent: "#98B8AF",
    // Lego, 31 Dec 2026 («Build A»): the brand's own aqua steps; the shared rule turned the aqua grey
    tittelfarger: { morkt: ["#bee6db", "#4c5c57"], lyst: ["#394541", "#98b8af"] },
    // Lego, 31 Dec 2026 (button B): [fill, shadow, label]; light aqua on the dark kitchen, the deepest aqua on mint
    knappfarger: { morkt: ["#bee6db", "#4c5c57", "#24170b"], lyst: ["#394541", "#98b8af", "#fffcfb"] },
    // ornaments from the copy (docs/produktunivers/cashewdrom-tekst.md): the 14 hours on stone in the jar's aqua, and
    // loose cashews on the recipe sheet. Section figures wait for new art
    pynt: {
      grafikk: { prosess: { type: "timer", timer: 14, natt: false, plate: "#98b8af", krever: ["rundt 14 timer"] } },
      strø: { src: "assets/nan-ill-cashew-160.webp", i: { oppskrift: 3 } },
    },
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: null,
    // the room's wall after its recolour (5 Dec, Lego: the navy was too dark and off-brand; of teal and aqua he chose
    // "cashewdrøm aqua, like coconut"): Cashewdrøm's own aqua ramp (#394541, #4c5c57), kept dark enough that the
    // cream text holds 4.5:1 on it
    himmel: "linear-gradient(180deg, #2b3634 0%, #394541 60%, #4c5c57 100%)",
    alt: "Et kjøkken klokka to om natta: Helt Nøtta sitter våken på benken foran det åpne skapet og holder et glass Cashewdrøm på den ene hånda. I vinduet er det allerede morgen i cashewlundene i Vietnam, med Oslofjorden over.",
    // direction A "Natt", chosen by Lego 5 Dec: home at two at night, and in the window a Vietnamese cashew orchard at eight in
    // the morning (grown in Vietnam; region not named) under the Nesodden line. 30 Dec, Lego: «yes hes lovely, a little riso here
    // and there in the full image» and, of the old furniture, «doesnt look deep enough in its dimensions»: he is awake on the
    // counter, wall, cupboard and window are separate things with depth, and a light print pass lies over all of it (brand
    // manual 7.5). One scene per crop, all baked in. Art and scripts: tools/hero-glass/rekk/cashewdrom/
    rekk: {
      navn: "Be Helt Nøtta rekke deg glasset", kol: 5, tid: [50, 70, 60, 50, 45, 45, 45, 45, 45, 50, 55, 60, 70, 70, 70],
      desktop: { ark: [54.217, 37.163, 12.444, 23.766], rent: [54.285, 37.406, 9.359, 18.341], kappe: [61.007, 49.42, 26.667, 21.6], rute: [235, 376],
        src: { ark: C + "rekk-ark-desktop.avif", rent: C + "rekk-rent-desktop.avif", kappe: C + "rekk-kappe-desktop.avif" } },
      mobil: { ark: [0.134, 40.523, 33.308, 25.915], rent: [0.316, 40.788, 25.049, 19.999], kappe: [18.351, 53.881, 71.277, 23.609], rute: [257, 411],
        src: { ark: C + "rekk-ark-mobil.avif", rent: C + "rekk-rent-mobil.avif", kappe: C + "rekk-kappe-mobil.avif" } },
    },
    format: { desktop: 2880 / 2412, mobil: 752 / 1546 },
    // the furniture stands right of the 38 % text column; vertically so that both the jar and his feet clear menu and drip
    fokus: { desktop: [100, 75], mobil: [50, 100] },
    // 768-1199 px: the scene moves right so the jar stands clear of the size buttons
    tablet: { fokus: [55, 60] },
    lag: {
      desktop: [
        { id: "rom", src: C + "rom-desktop.webp", x2: C + "rom-desktop-2x.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
      mobil: [
        { id: "rom", src: C + "rom-mobil.webp", avif: C + "rom-mobil.avif", z: 4, box: [0, 0, 100, 100], fit: "cover" },
      ],
    },
  },
  pistasjel: {
    slug: "pistasjel",
    poeng: "grønn av glede.", // the end of the CMS subtitle that gets the brush stroke in the hero; no match, no stroke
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
      desktop: { ark: [49.232, 33.677, 14.615, 26.505], rent: [49.368, 33.853, 12.817, 15.806], kappe: [65.104, 42.606, 31.424, 17.448], rute: [259, 361],
        src: { ark: P + "rekk-ark-desktop.avif", rent: P + "rekk-rent-desktop.avif", kappe: P + "rekk-kappe-desktop.avif" } },
      mobil: { ark: [10.898, 55.546, 26.179, 17.79], rent: [11.141, 55.665, 22.961, 10.609], kappe: [39.362, 61.528, 56.383, 11.788], rute: [197, 275],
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
    poeng: "stille morgener.", // the end of the CMS subtitle that gets the brush stroke in the hero; no match, no stroke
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
    // tablets (31 Dec): the scene moves right and the fog drifts in behind the title, so it clears the dark cloth
    tablet: { fokus: [84, 100], dis: "radial-gradient(ellipse 46% 40% at 14% 82%, rgba(242,241,230,.94) 0%, rgba(242,241,230,.9) 52%, rgba(242,241,230,0) 100%), radial-gradient(ellipse 48% 21% at 16% 20%, rgba(242,241,230,.95) 0%, rgba(242,241,230,.9) 62%, rgba(242,241,230,0) 100%)" },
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
      desktop: { ark: [57.118, 37.811, 23.134, 26.329], rent: [57.205, 37.981, 9.353, 20.305], kappe: [51.458, 41.086, 36.875, 25.43], rute: [384, 335],
        src: { ark: M + "rekk-ark-desktop.avif", rent: M + "rekk-rent-desktop.avif", kappe: M + "rekk-kappe-desktop.avif" } },
      mobil: { ark: [15.45, 54.213, 45.601, 19.382], rent: [15.621, 54.338, 18.434, 14.949], kappe: [4.255, 56.634, 72.473, 18.77], rute: [343, 300],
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
    poeng: "smaker juli.", // the end of the CMS subtitle that gets the brush stroke in the hero; no match, no stroke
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
      desktop: { ark: [60.283, 40.141, 13.021, 22.604], rent: [60.409, 40.306, 9.277, 19.166], kappe: [73.958, 45.118, 25.417, 13.562], rute: [259, 346],
        src: { ark: J + "rekk-ark-desktop.avif", rent: J + "rekk-rent-desktop.avif", kappe: J + "rekk-kappe-desktop.avif" } },
      mobil: { ark: [16.111, 59.246, 27.46, 17.706], rent: [16.378, 59.375, 19.565, 15.013], kappe: [44.947, 63.151, 53.723, 10.675], rute: [206, 275],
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
// the gift packs: no scene, only the hero text (src/produktunivers.js, lappHero); poeng as above
export const PAKKER = {
  "gledespakke": { poeng: "fra Oslofjorden.", alt: "Nøtteskrike på en eikegren over Oslofjorden, med gaveesken i nebbet: Sunntella, Mandelykke og Cashewdrøm." },
  "gledespakke-cashew": { poeng: "i én pakke.", alt: "Nøtteskrike på en eikegren over Oslofjorden, med gaveesken i nebbet: Cashewdrøm Matcha, Original og Jordbær." },
};
