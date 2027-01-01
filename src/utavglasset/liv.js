/*
  «Ut av glasset»: the small things that live in the room. Pistachio runs from the scoop to the bowl, the melanger turns, one loose
  strand of hair moves, and one tile trembles to say: knock here. Drawn twelve times a second, like a drawn film.
  Each has a little canvas of its own (flater), so nothing else on the screen is touched. The tile is drawn into the wall itself.
*/
const BLEKK = "#1B1108", PI2 = Math.PI * 2;
export const TAKT = 12; // drawings per second
const tilf = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
const brok = (x) => x - Math.floor(x);

// where every grain is at a given second. Each falls a whole number of times in three seconds, so the loop has no seam
export function strom(sek, L) {
  return Array.from({ length: 26 }, (_, i) => {
    const u = brok((sek / 3) * (4 + (i % 3)) + tilf(i, 1)), ut = (tilf(i, 2) * 2 - 1) * L.b * (1 - .45 * u);
    return { x: L.fra[0] + (L.til[0] - L.fra[0]) * u + ut, y: L.fra[1] + (L.til[1] - L.fra[1]) * (.4 * u + .6 * u * u), r: L.r * (.55 + .45 * tilf(i, 3)) };
  });
}
export const haar = (sek) => .1 * Math.sin((sek / 4) * PI2) + .05 * Math.sin((sek / 2.6) * PI2 + 1); // radians
export const skjelv = (sek) => { const u = ((sek % 5) - 4.6) / .4; return u <= 0 ? 0 : Math.sin(u * PI2 * 3.5) * (1 - u); }; // -1..1, four tenths of a second every five

const TEGN = {
  strom(c, L, sek) {
    strom(sek, L).forEach((g, i) => { c.fillStyle = ["#4A5A1E", "#6E8A2C", "#DCE79A"][i % 3]; c.beginPath(); c.ellipse(g.x, g.y, g.r * .7, g.r, .3, 0, PI2); c.fill(); });
  },
  melanger(c, L, sek) { // marks on the turning drum; the arm across it stands still, so nothing is drawn there
    c.beginPath(); c.rect(L.x - L.rx * 2, L.y - L.ry * 2, L.rx * 4, L.arm[0] - L.y + L.ry * 2); c.rect(L.x - L.rx * 2, L.arm[1], L.rx * 4, L.ry * 2); c.clip();
    c.lineCap = "round"; const v = (sek / 6) * PI2;
    for (let i = 0; i < 6; i++) { const a = v + (i / 6) * PI2 + .3 * tilf(i, 4), l = .22 + .2 * tilf(i, 5), s = i % 2 ? 1 : .9; c.strokeStyle = i % 2 ? "#F5E0C6" : "#C49A6C"; c.lineWidth = L.rx * (i % 2 ? .05 : .035); c.beginPath(); c.ellipse(L.x, L.y, L.rx * s, L.ry * s, 0, a, a + l); c.stroke(); }
  },
  haar(c, L, sek) {
    c.translate(L.x, L.y); c.rotate(haar(sek)); c.strokeStyle = "#3A2415"; c.lineCap = "round"; c.lineWidth = L.l * .075;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L.l * .4, -L.l * .22, L.l * .85, -L.l * .1, L.l, L.l * .42); c.stroke();
  },
};
// the canvases it needs: where they stand, in the scene's units
export function flater(K) {
  const { strom: a, melanger: b, haar: c } = K.liv, m = a.b + a.r * 2;
  return [
    { navn: "strom", x: Math.min(a.fra[0], a.til[0]) - m, y: a.fra[1] - m, w: Math.abs(a.fra[0] - a.til[0]) + 2 * m, h: a.til[1] - a.fra[1] + 2 * m },
    { navn: "melanger", x: b.x - b.rx * 1.1, y: b.y - b.ry * 1.1, w: b.rx * 2.2, h: b.ry * 2.2 },
    { navn: "haar", x: c.x - c.l * .2, y: c.y - c.l * .6, w: c.l * 1.5, h: c.l * 1.5 },
  ];
}
export function liv(ctx, K, f, sek) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.save();
  ctx.setTransform(ctx.canvas.width / f.w, 0, 0, ctx.canvas.height / f.h, 0, 0); ctx.translate(-f.x, -f.y); TEGN[f.navn](ctx, K.liv[f.navn], sek); ctx.restore();
}
// the trembling tile: which one it is, and the same tile drawn a little askew over its own dark hole
export const flisen = (v, q) => ({ x: Math.floor(q.x / v.flis) * v.flis, y: Math.floor(q.y / v.flis) * v.flis, w: v.flis, h: v.flis });
export function tegnSkjelv(ctx, bilde, v, q, a) {
  const b = flisen(v, q), k = bilde.width / v.w, kh = bilde.height / v.h;
  ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip(); ctx.fillStyle = BLEKK; ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.translate(b.x + b.w / 2 + a * b.w * .025, b.y + b.h / 2); ctx.rotate(a * .05); ctx.drawImage(bilde, b.x * k, b.y * kh, b.w * k, b.h * kh, -b.w / 2, -b.h / 2, b.w, b.h); ctx.restore();
}
