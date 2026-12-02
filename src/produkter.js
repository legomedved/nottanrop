/*
  Produktuniverset: one entry per jar. Webflow holds the text (CMS); this holds the world:
  which sections the jar shows, its hour of the day, its light, its opening and the layers of its hero scene.
  Spec: docs/superpowers/specs/2026-12-02-produktunivers-design.md

  format: the art's width/height per crop. The art sits on a plate of that format that covers the hero
  (like object-fit: cover), anchored at fokus [x%, y%].
  Layer: { id, src (relative to the repo root), z, box: [x, y, w, h] in % of the plate, fit: "contain" | "cover", blend?: CSS mix-blend-mode for an overprinted ink plate }
  id "glass" is the jar. Text sits on calm sky: upper left on desktop, top on mobile; keep layers out of it.
*/
const H = "assets/produktunivers/mandelykke/nan-hero-mandelykke-";

export const PRODUKTER = {
  mandelykke: {
    slug: "mandelykke",
    navn: "Mandelykke",
    time: "tirsdag-skumring",
    lys: "skumring",
    aksent: "#FF7A2A",
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: "agner",
    // plates that stay a little out of register at rest (px), like every printed asset
    hvile: { fjordplate: [2, 1.5] },
    alt: "Et glass Mandelykke på et kjøkkenbord i skumringen, med Oslofjorden og blomstrende mandeltrær i vinduet.",
    // the room with an empty window; behind it California, the Nesodden line plate overprinted in one aqua ink (multiply),
    // and Helt Nøtta small in the sky. The knife leans on the plate rim. The jar is the real Mandelykke jar redrawn in print style,
    // kept small (Lego: "a little way too big"); it is swapped for the new 400 g jar once there is a photo of it.
    // Weight: the mobile crop's layers total about 290 KB (budget 350).
    format: { desktop: 1344 / 752, mobil: 752 / 1546 },
    fokus: { desktop: [20, 50], mobil: [50, 100] },
    lag: {
      desktop: [
        { id: "california", src: H + "california-desktop.webp", z: 1, box: [53.5, -1, 42.8, 57.5], fit: "cover" },
        { id: "fjordplate", src: H + "fjordplate-desktop.webp", z: 2, box: [53.5, -3, 42.8, 30.5], fit: "cover", blend: "multiply" },
        { id: "heltnotta", src: H + "heltnotta.webp", z: 3, box: [82, 9, 7, 8.83] },
        { id: "rom", src: H + "rom-desktop.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        { id: "glass", src: H + "glass.webp", z: 5, box: [67.5, 48.1, 12, 32.9] },
      ],
      mobil: [
        { id: "california", src: H + "california-mobil.webp", z: 1, box: [16, 42.4, 68.6, 27.5], fit: "cover" },
        { id: "fjordplate", src: H + "fjordplate-mobil.webp", z: 2, box: [16, 42.4, 68.6, 13.3], fit: "cover", blend: "multiply" },
        { id: "heltnotta", src: H + "heltnotta.webp", z: 3, box: [62, 45, 14, 4.8] },
        { id: "rom", src: H + "rom-mobil.webp", z: 4, box: [0, 0, 100, 100], fit: "cover" },
        { id: "glass", src: H + "glass.webp", z: 5, box: [45.1, 71.2, 19.8, 14.8] },
      ],
    },
  },
};
