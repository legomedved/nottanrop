/*
  The hero in the jar's own colours (Lego 28 Dec: «color the titles in heroes and adjust the coloring due to brand
  cokors of the products trying to keep the buttons consistently coloured with it»). Pure maths, no DOM.
  Every colour is the jar's accent, moved toward brown-darkest or cream only as far as contrast needs, so each of the
  six jars gets its own title and button from one rule, measured against what is really behind the text.
*/
const BRUN = [27, 17, 8], KREM = [251, 247, 243], KNAPPTEKST = [255, 252, 251];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const lum = (c) => { const l = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
const kontrastL = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const bland = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k);
// the accent moved toward `mot` until it reaches `min` against every luminance in `bak`
function mot(aksent, maal, bak, min) {
  const a = rgb(aksent);
  for (let k = 0; k <= 1.0001; k += 0.02) { const c = bland(a, maal, k), l = lum(c); if (bak.every((b) => kontrastL(l, b) >= min)) return { farge: hex(c), k }; }
  return null;
}
// bak: the relative luminances behind the hero's text (the sky's stops, or the world band's colours)
// egne: a jar's own title colours, { morkt: [title, plate], lyst: [title, plate] } by the ground behind them, for an accent too
// pale for the rule (aqua mixed with brown turns grey). They count only while they read at 4.5:1; else the rule decides.
// egneKnapper: the same for the buy button and the chosen size, [fill, shadow, label]; they count while the label reads at 7:1.
export function heroFarger(aksent, bak, egne, egneKnapper) {
  if (!/^#[0-9a-f]{6}$/i.test(String(aksent)) || !bak || !bak.length) return null;
  const snitt = bak.reduce((x, y) => x + y, 0) / bak.length;
  const lyst = snitt >= 0.185; // the same crossing as the ink: on a light ground the title goes dark, on a dark one light
  // the title is display type (large text): 3:1 is the floor, 3.4 gives it a little weight over the art
  // a sky that runs from dark to light behind the text (Pistasjel's golden hour) has no single colour that reads on all
  // of it: the title keeps the template's ink there (tittel null), the buttons still take the jar's colour
  const t = mot(aksent, lyst ? BRUN : KREM, bak, 3.4) || mot(aksent, lyst ? BRUN : KREM, bak, 3);
  // the misregistered plate under the title: the accent itself, or (when the title is the accent) its darker step
  const skygge = !t ? null : t.k < 0.1 ? hex(bland(rgb(aksent), BRUN, 0.45)) : lyst ? aksent : hex(bland(rgb(aksent), BRUN, 0.55));
  // the buy button and the chosen size: the accent deep enough that its cream label reads at 7:1, the accent as its shadow
  const knapp = (mot(aksent, BRUN, [lum(KNAPPTEKST)], 7) || { farge: hex(BRUN) }).farge;
  const e = egne && egne[lyst ? "lyst" : "morkt"], egen = e && bak.every((b) => kontrastL(lum(rgb(e[0])), b) >= 4.5) ? e : null;
  const kn = egneKnapper && egneKnapper[lyst ? "lyst" : "morkt"], k = kn && kontrastL(lum(rgb(kn[0])), lum(rgb(kn[2]))) >= 7 ? kn : [knapp, aksent, hex(KNAPPTEKST)];
  // the small marks (nuts, the jar's tag in the breadcrumb, the brush stroke): the title's colour, or the ink where the title keeps it
  const tittel = egen ? egen[0] : t ? t.farge : null, merke = tittel || hex(lyst ? BRUN : KREM), m = lum(rgb(merke));
  return { tittel, skygge: egen ? egen[1] : skygge, knapp: k[0], knappSkygge: k[1], knappTekst: k[2],
    merke, merkeTekst: hex(kontrastL(m, lum(KREM)) >= kontrastL(m, lum(BRUN)) ? KREM : BRUN) };
}
export const luminans = (h) => lum(rgb(h));
