/*
  The shot list: the film is whatever this list says. Lego's order: bee, bread, kitchen, Helt Nøtta, high sky.
  Shot: { id, varighet (s), format {desktop, mobil} (art width/height), fokus {desktop, mobil} [x%, y%],
          lag {desktop: Layer[], mobil: Layer[]} (see src/plate.js), punkt {desktop, mobil} [x%, y%] of the plate:
          the match point the cut flies into or out of, inn: how the shot arrives:
          "form" (match cut on a shape: the old shot flies into its punkt, the new one grows out of it),
          "trekk" (pull back: the new shot starts close on its punkt and pulls out),
          "vindu" (push through: the old shot pushes into its punkt, the new one opens from it),
          "sky" (a band of printed cloud wipes up the screen and the shot is swapped behind it) }
  The last shot, himmel, has no art of its own: it is the live hero picture (hero: true), placed exactly where the page draws it.
  Placeholder colours until the sketches (plan Task 4).
*/
import { KUNST, HVILE } from "./heltnotta.js";

const F = { desktop: 16 / 9, mobil: 9 / 16 };
const MIDT = { desktop: [50, 50], mobil: [50, 50] };
const ark = (bak, motiv, mb) => ({
  desktop: [{ id: "bak", farge: bak, z: 1, box: [0, 0, 100, 100] }, { id: "motiv", farge: motiv, z: 2, box: mb.desktop, dybde: 0.5 }],
  mobil: [{ id: "bak", farge: bak, z: 1, box: [0, 0, 100, 100] }, { id: "motiv", farge: motiv, z: 2, box: mb.mobil, dybde: 0.5 }],
});

export const SKUDD = [
  { id: "bie", varighet: 2.5, format: F, fokus: MIDT, punkt: { desktop: [48, 52], mobil: [50, 50] },
    lag: ark("#f4d6a8", "#d89a3a", { desktop: [38, 32, 20, 40], mobil: [25, 38, 50, 24] }) },
  { id: "brod", varighet: 1.8, inn: "form", format: F, fokus: MIDT, punkt: { desktop: [50, 50], mobil: [50, 50] },
    lag: ark("#e8a25a", "#8a4a1e", { desktop: [35, 30, 30, 40], mobil: [15, 38, 70, 24] }) },
  { id: "kjokken", varighet: 1.5, inn: "trekk", format: F, fokus: MIDT, punkt: { desktop: [62, 78], mobil: [30, 85] },
    lag: ark("#ff7a2a", "#5a3a1c", { desktop: [55, 72, 14, 10], mobil: [15, 80, 30, 8] }) },
  { id: "heltnotta", varighet: 2.0, inn: "vindu", format: F, fokus: MIDT, punkt: { desktop: [50, 40], mobil: [50, 40] },
    lag: ark("#f6c3ad", "#c0501e", { desktop: [40, 25, 20, 30], mobil: [25, 30, 50, 20] }) },
  // Helt Nøtta glides down into his rest place in the hero; the box is his rest rect in the hero SVG's viewBox, as % of the
  // picture (the picture and the SVG share the same 2:1 box). fra: where he comes from, in % of the picture.
  { id: "himmel", varighet: 2.5, inn: "sky", hero: true, lag: (() => {
    const l = [{ id: "heltnotta", src: KUNST, z: 2, fra: [14, -22],
      box: [((HVILE.x - HVILE.w / 2) / 2048) * 100, ((HVILE.y - HVILE.h / 2) / 1024) * 100, (HVILE.w / 2048) * 100, (HVILE.h / 1024) * 100] }];
    return { desktop: l, mobil: l };
  })() },
];

export const LENGDE = SKUDD.reduce((s, k) => s + k.varighet, 0);
