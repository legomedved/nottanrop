/*
  Produktuniverset: one entry per jar. Webflow holds the text (CMS); this holds the world:
  which sections the jar shows, its hour of the day, its light, its opening and the layers of its hero scene.
  Spec: docs/superpowers/specs/2026-12-02-produktunivers-design.md

  Layer: { id, src (relative to the repo root), z, box: [x, y, w, h] in % of the hero, fit: "contain" | "cover" }
  id "glass" is the jar. Text sits on calm sky: upper left on desktop, top on mobile; keep layers out of it.
*/
const M = "assets/produktunivers/mandelykke/plassholder/nan-plass-";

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
    lag: {
      desktop: [
        { id: "mandelhage", src: M + "mandelhage.webp", z: 1, box: [54, 8, 40, 50] },
        { id: "fjordvindu", src: M + "fjordvindu.webp", z: 2, box: [54, 8, 40, 50] },
        { id: "rom", src: M + "rom.webp", z: 3, box: [0, 56, 100, 44], fit: "cover" },
        { id: "glass", src: M + "glass.webp", z: 4, box: [66, 40, 12, 36] },
        { id: "agner", src: M + "agner.webp", z: 5, box: [50, 8, 46, 60] },
      ],
      mobil: [
        { id: "mandelhage", src: M + "mandelhage.webp", z: 1, box: [8, 44, 84, 26] },
        { id: "fjordvindu", src: M + "fjordvindu.webp", z: 2, box: [8, 44, 84, 26] },
        { id: "rom", src: M + "rom.webp", z: 3, box: [0, 68, 100, 32], fit: "cover" },
        { id: "glass", src: M + "glass.webp", z: 4, box: [36, 62, 28, 28] },
        { id: "agner", src: M + "agner.webp", z: 5, box: [4, 40, 92, 40] },
      ],
    },
  },
};
