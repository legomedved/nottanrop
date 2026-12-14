// The track: a rounded square g px outside the S×S case, sampled with arc length.
// Angles are degrees clockwise from the top, seen from the window centre (V.x·S, V.y·S).
export function bane(S, g, V) {
  const x0 = -g, y0 = -g, w = S + 2 * g, k = 0.075 * S + g, pts = [];
  const seg = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) pts.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const bue = (cx, cy, f, n) => { for (let i = 0; i < n; i++) { const v = f + (Math.PI / 2) * i / n; pts.push([cx + k * Math.cos(v), cy + k * Math.sin(v)]); } };
  seg(x0 + k, y0, x0 + w - k, y0, 200); bue(x0 + w - k, y0 + k, -Math.PI / 2, 60);
  seg(x0 + w, y0 + k, x0 + w, y0 + w - k, 200); bue(x0 + w - k, y0 + w - k, 0, 60);
  seg(x0 + w - k, y0 + w, x0 + k, y0 + w, 200); bue(x0 + k, y0 + w - k, Math.PI / 2, 60);
  seg(x0, y0 + w - k, x0, y0 + k, 200); bue(x0 + k, y0 + k, Math.PI, 60);
  const cx = V.x * S, cy = V.y * S; let s = 0;
  return pts.map((p, i) => {
    if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    return { x: p[0], y: p[1], s, a: ((Math.atan2(p[0] - cx, -(p[1] - cy)) * 180 / Math.PI) + 360) % 360 };
  });
}
// the sample whose angle is nearest `ang`, wrapping at 360
export const ved = (b, ang) => {
  let best = b[0], bd = Infinity;
  for (const p of b) { const d = Math.abs(((p.a - ang) % 360 + 540) % 360 - 180); if (d < bd) { bd = d; best = p; } }
  return best;
};
// radians the nut has rolled at this point of the track
export const rull = (punkt, storrelse) => punkt.s / (storrelse / 2);
