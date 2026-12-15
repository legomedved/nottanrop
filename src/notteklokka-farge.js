/*
  Nøtteklokka: the note card's inks from a zone's accent. Pure maths, no DOM.
*/
// the stamp's ink: the accent, darkened toward brown-darkest only as far as it takes to read at 4.5:1 on the cream card
// (the pale accents, cashew's aqua above all, are too light for 11 px text)
const lum = (rgb) => { const l = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
export const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export function stempel(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), B = [27, 17, 8], P = [251, 247, 243];
  for (let k = 0; k <= 1.0001; k += 0.02) {
    const c = rgb.map((v, i) => Math.round(v * (1 - k) + B[i] * k));
    if (kontrast(c, P) >= 4.6) return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  return "#1b1108";
}
// the accent's darker step for the card's edge and shadow: 30 % of the way to brown-darkest (#1b1108)
export const moerk = (hex) => "#" + [1, 3, 5].map((i, k) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.7 + [27, 17, 8][k] * 0.3).toString(16).padStart(2, "0")).join("");
