/*
  Produktuniverset: one entry per jar. Webflow holds the text (CMS); this holds the world:
  which sections the jar shows, its hour of the day, its light, its opening and the layers of its hero scene.
  Spec: docs/superpowers/specs/2026-12-02-produktunivers-design.md

  format: the art's width/height per crop. The art sits on a plate of that format that covers the hero
  (like object-fit: cover), anchored at fokus [x%, y%].
  Layer: { id, src (relative to the repo root), z, box: [x, y, w, h] in % of the plate, fit: "contain" | "cover" }
  id "glass" is the jar. Text sits on calm sky: upper left on desktop, top on mobile; keep layers out of it.
*/
const S = "assets/produktunivers/mandelykke/skisse/nan-skisse-mandelykke-";

export const PRODUKTER = {
  mandelykke: {
    slug: "mandelykke",
    navn: "Mandelykke",
    time: "tirsdag-skumring",
    lys: "skumring",
    aksent: "#FF7A2A",
    slots: ["hero", "time", "felt", "skapning", "ingredienser", "prosess", "skygge", "oppskrift", "gave"],
    aapning: "agner",
    alt: "Et glass Mandelykke på et kjøkkenbord i skumringen, med Oslofjorden og blomstrende mandeltrær i vinduet.",
    // sketch for Lego's review (Task 2 gate): the scene is one plate, the jar is cut out on top of it
    format: { desktop: 1344 / 752, mobil: 752 / 1344 },
    fokus: { desktop: [72, 50], mobil: [50, 100] },
    lag: {
      desktop: [
        { id: "rom", src: S + "rom-desktop.webp", z: 1, box: [0, 0, 100, 100], fit: "cover" },
        { id: "glass", src: S + "glass-desktop.webp", z: 4, box: [71.06, 47.21, 17.11, 37.9] },
      ],
      mobil: [
        { id: "rom", src: S + "rom-mobil.webp", z: 1, box: [0, 0, 100, 100], fit: "cover" },
        { id: "glass", src: S + "glass-mobil.webp", z: 4, box: [41.89, 67.34, 34.57, 19.72] },
      ],
    },
  },
};
