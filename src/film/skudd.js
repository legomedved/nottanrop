/*
  The shot list: the film is whatever this list says. Lego's order: bee, bread, kitchen, Helt Nøtta, high sky.
  Shot: { id, varighet (s), format {desktop, mobil} (art width/height), fokus {desktop, mobil} [x%, y%],
          lag {desktop: Layer[], mobil: Layer[]} (see src/plate.js), punkt {desktop, mobil} [x%, y%] of the plate:
          the match point the cut flies into or out of (ut, optional: a different point to leave by), inn: how the shot arrives:
          "form" (match cut on a round shape, as an iris: the new shot opens out of the old shot's round centre),
          "trekk" (pull back: the new shot starts close on its punkt and pulls out),
          "vindu" (through the window: the old shot pushes towards its ut point, the new one opens out of its vindu box),
          "sky" (a band of printed cloud wipes up the screen and the shot is swapped behind it) }
  The last shot, himmel, has no art of its own: it is the live hero picture (hero: true), placed exactly where the page draws it.
  sky (on the shot that arrives by "sky"): the cloud band picture, stacked into a bank that wipes up the screen.
*/
import { KUNST, HVILE } from "./heltnotta.js";

const F = { desktop: 16 / 9, mobil: 9 / 16 };
const MIDT = { desktop: [50, 50], mobil: [50, 50] };
const S = "assets/notteverden-film/nan-film-";
// the final stills (tools/film-finale.py): AVIF first, WebP for browsers without it
const fil = (navn) => ({ src: S + navn + ".webp", avif: S + navn + ".avif" });
const bilde = (navn) => ({
  desktop: [{ id: "bilde", ...fil(navn + "-desktop"), z: 1, box: [0, 0, 100, 100], fit: "cover" }],
  mobil: [{ id: "bilde", ...fil(navn + "-mobil"), z: 1, box: [0, 0, 100, 100], fit: "cover" }],
});
// the masters' own format (1344 × 752), so the background and Helt Nøtta's box register exactly
const PLATE = { desktop: 1344 / 752, mobil: 752 / 1344 };

export const SKUDD = [
  // punkt: the blossom's round centre (the shape the bread's swirl matches)
  { id: "bie", varighet: 2.5, format: F, fokus: MIDT, punkt: { desktop: [50, 55.5], mobil: [47.6, 47] }, lag: bilde("bie") },
  // punkt: the centre of the swirl
  { id: "brod", varighet: 1.8, inn: "form", format: F, fokus: MIDT, punkt: { desktop: [48.5, 38.5], mobil: [50, 44] }, lag: bilde("brod") },
  // the Mandelykke kitchen, flattened by tools/film-kjokken.js. punkt: the same bread on the table (we pull back from it);
  // ut: Helt Nøtta in the window (we push through to him)
  { id: "kjokken", varighet: 2.2, inn: "trekk", format: { desktop: 1344 / 752, mobil: 752 / 1546 }, fokus: MIDT,
    punkt: { desktop: [55, 78], mobil: [25, 88] }, ut: { desktop: [85.5, 13.4], mobil: [69, 47.4] },
    vindu: { desktop: [53.5, -1, 42.8, 57.5], mobil: [16, 42.4, 68.6, 27.5] }, // the window opening (the California layer's box)
    lag: bilde("kjokken") },
  // punkt: his chest emblem. Two layers: the empty dusk sky over the orchard (bak) and Helt Nøtta (motiv, box printed by
  // tools/film-finale.py), who snaps in and keeps flying forward a little (dybde < 0: he drifts right, the way he faces)
  { id: "heltnotta", varighet: 2.0, inn: "vindu", format: PLATE, fokus: MIDT, punkt: { desktop: [62, 40], mobil: [58, 32] }, lag: {
    desktop: [
      { id: "bak", ...fil("heltnotta-bak-desktop"), z: 1, box: [0, 0, 100, 100], fit: "cover" },
      { id: "motiv", ...fil("heltnotta-motiv-desktop"), z: 2, box: [7.062, 1.117, 82.312, 66.927], dybde: -0.5 },
    ],
    mobil: [
      { id: "bak", ...fil("heltnotta-bak-mobil"), z: 1, box: [0, 0, 100, 100], fit: "cover" },
      { id: "motiv", ...fil("heltnotta-motiv-mobil"), z: 2, box: [2.111, 8.266, 96.0, 42.946], dybde: -0.5 },
    ],
  } },
  // Helt Nøtta glides down into his rest place in the hero; the box is his rest rect in the hero SVG's viewBox, as % of the
  // picture (the picture and the SVG share the same 2:1 box). fra: where he comes from, in % of the picture.
  { id: "himmel", varighet: 2.5, inn: "sky", hero: true, sky: S + "sky-band.webp", lag: (() => {
    const l = [{ id: "heltnotta", src: KUNST, z: 2, fra: [14, -22],
      box: [((HVILE.x - HVILE.w / 2) / 2048) * 100, ((HVILE.y - HVILE.h / 2) / 1024) * 100, (HVILE.w / 2048) * 100, (HVILE.h / 1024) * 100] }];
    return { desktop: l, mobil: l };
  })() },
];

export const LENGDE = SKUDD.reduce((s, k) => s + k.varighet, 0);
