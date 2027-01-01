/*
  The workshop's back wall, in pieces. It comes apart like cut paper and falls OUT, away from us, into Nøtteverden: first the
  tiles round the place somebody knocked, then the boards, last the shelf. Every piece's way down is a fixed function of the time
  and the crack's place, so the wall can be built again by running it backwards.

  Vegg  { w, h, flis, planker: [x,y,w,h][], hyller: [x,y,w,h][], skjelv?: {x,y}, ned? }   in the picture's own units;
        ned: the height where a piece is out of sight (behind the counter), the wall's foot unless given
        a shelf has its own picture and hangs in front of the tiles: for a moment it is all that is left
  Bit   { id, slag: "flis" | "planke" | "hylle", x, y, w, h }
*/
const SEK = 2.1; // the fall in seconds at its natural pace
const tilf = (id, n) => { const x = Math.sin(id * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); }; // the same "chance" every time
const klem = (x) => Math.min(1, Math.max(0, x));

// what is left of a rectangle when another is taken out of it
function minus([x, y, w, h], [a, b, c, d]) {
  const x0 = Math.max(x, a), y0 = Math.max(y, b), x1 = Math.min(x + w, a + c), y1 = Math.min(y + h, b + d);
  if (x1 <= x0 || y1 <= y0) return [[x, y, w, h]];
  return [[x, y, w, y0 - y], [x, y1, w, y + h - y1], [x, y0, x0 - x, y1 - y0], [x1, y0, x + w - x1, y1 - y0]].filter((r) => r[2] > 1e-9 && r[3] > 1e-9);
}

export function del(v) {
  const B = [], ny = (slag, r) => B.push({ id: B.length, slag, x: r[0], y: r[1], w: r[2], h: r[3] });
  // boards: cut into lengths, the joints never above each other
  v.planker.forEach(([x, y, w, h], k) => { let a = x, n = 0; while (a < x + w - 1e-9) { const rest = x + w - a; let l = h * (4.2 + 3.4 * tilf(k * 7 + n, 1)); if (n === 0 && k % 2) l *= .55; if (rest - l < h * 2) l = rest; l = Math.min(l, rest); ny("planke", [a, y, l, h]); a += l; n++; } });
  for (let y = 0; y < v.h - 1e-9; y += v.flis) for (let x = 0; x < v.w - 1e-9; x += v.flis)
    v.planker.reduce((r, o) => r.flatMap((q) => minus(q, o)), [[x, y, Math.min(v.flis, v.w - x), Math.min(v.flis, v.h - y)]]).forEach((r) => ny("flis", r));
  v.hyller.forEach((r) => ny("hylle", r)); // they hang in front of the tiles, and are drawn last
  return B;
}

// the tile that trembles, waiting to be knocked on
export const SKJELV = (v) => v.skjelv || { x: (Math.floor((v.w * .7) / v.flis) + .5) * v.flis, y: (Math.floor((v.h * .4) / v.flis) + .5) * v.flis };

const START = { flis: [.02, .86, .14], planke: [.78, .34, .12], hylle: [1.2, .1, 0] }; // first, later with distance, chance: seconds
// x, y: moved by; r: turned; s: smaller as it falls away; f: how far it has tumbled over its own long side; borte: out of sight
export function stilling(b, t, opphav, v) {
  if (t <= 0) return { x: 0, y: 0, r: 0, s: 1, f: 0, borte: false };
  const o = opphav || SKJELV(v), cx = b.x + b.w / 2 - o.x, cy = b.y + b.h / 2 - o.y, lengst = Math.hypot(Math.max(o.x, v.w - o.x), Math.max(o.y, v.h - o.y));
  const a = Math.hypot(cx, cy), [f0, fa, fr] = START[b.slag], dt = t * SEK - (f0 + fa * Math.pow(a / lengst, .8) + fr * tilf(b.id, 2));
  if (dt <= 0) return { x: 0, y: 0, r: 0, s: 1, f: 0, borte: false };
  const R = tilf(b.id, 3) - .5, side = (cx / (a || 1)) || R, los = klem(dt / .09), fall = Math.max(0, dt - .07), ned = v.ned || v.h;
  const y = .5 * 5.2 * ned * fall * fall, x = side * v.flis * (b.slag === "flis" ? .9 + 1.6 * tilf(b.id, 4) : .35) * fall * 1.6;
  const r = (R >= 0 ? 1 : -1) * Math.min(1.2, .05 * los + (b.slag === "flis" ? 1.1 + 1.2 * Math.abs(R) : .22 + .35 * Math.abs(R)) * fall);
  return { x, y, r, s: 1 - .34 * klem(fall / .8), f: b.slag === "flis" ? fall * (2.2 + 3.4 * tilf(b.id, 5)) : 0, borte: t >= 1 || b.y + y > ned + b.h };
}

const BLEKK = "#1B1108", PAPIR = "#F5E0C6";
const bredde = (b) => b.naturalWidth || b.width, hoyde = (b) => b.naturalHeight || b.height;
// bilde: the bare wall as drawn; hyllebilder: one per shelf, in the same order. ctx is scaled to the wall's units.
// The joints stay whole because standing pieces are never cut out.
export function tegn(ctx, bilde, biter, t, opphav, v, hyllebilder = []) {
  const hyller = biter.filter((b) => b.slag === "hylle"), rest = biter.filter((b) => b.slag !== "hylle");
  if (t < 1) { ctx.drawImage(bilde, 0, 0, v.w, v.h); if (t > 0) fall(ctx, bilde, rest, t, opphav, v); }
  hyller.forEach((b, i) => { const s = stilling(b, t, opphav, v); if (s.borte || !hyllebilder[i]) return; ctx.save(); ctx.translate(b.x + b.w / 2 + s.x, b.y + b.h / 2 + s.y); ctx.rotate(s.r); ctx.scale(s.s, s.s); ctx.drawImage(hyllebilder[i], -b.w / 2, -b.h / 2, b.w, b.h); ctx.restore(); });
}
function fall(ctx, bilde, biter, t, opphav, v) {
  const k = bredde(bilde) / v.w, kh = hoyde(bilde) / v.h, strek = v.flis * .055, los = [];
  for (const b of biter) { const s = stilling(b, t, opphav, v); if (s.y > 0 || s.borte) los.push([b, s]); else if (s.r) los.push([b, s]); }
  // the hole: an ink edge on what still stands, then nothing
  ctx.strokeStyle = BLEKK; ctx.lineJoin = "round"; ctx.lineWidth = strek * 2;
  for (const [b] of los) ctx.strokeRect(b.x, b.y, b.w, b.h);
  for (const [b] of los) ctx.clearRect(b.x, b.y, b.w, b.h);
  for (const [b, s] of los) {
    if (s.borte) continue;
    const X = b.x + b.w / 2 + s.x, Y = b.y + b.h / 2 + s.y, vend = Math.cos(s.f);
    // speed lines: two strokes of ink behind it, on every other piece
    if (s.y > b.h * .6 && b.id % 2 === 0) { ctx.lineWidth = strek * .8; ctx.lineCap = "round"; const l = Math.min(v.flis * 1.5, s.y * .32); for (const [dx, kort] of [[-.24, 1], [.2, .62]]) { const lx = X + dx * b.w * s.s, ly = Y - b.h * s.s * .72; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - s.x * .06, ly - l * kort); ctx.stroke(); } }
    ctx.save(); ctx.translate(X, Y); ctx.rotate(s.r); ctx.scale(s.s, s.s * (Math.abs(vend) < .08 ? .08 : vend));
    if (vend > 0) ctx.drawImage(bilde, b.x * k, b.y * kh, b.w * k, b.h * kh, -b.w / 2, -b.h / 2, b.w, b.h);
    else { ctx.fillStyle = PAPIR; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); } // the back of cut paper
    ctx.lineWidth = strek; ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h); ctx.restore();
  }
  // the knock itself: a burst of ink round the place, for a moment
  if (t < .12) { const o = opphav || SKJELV(v), l = klem(t / .05), ut = klem((t - .05) / .07); ctx.lineWidth = strek * 1.2; ctx.lineCap = "round"; for (let i = 0; i < 9; i++) { const a = i * .698 + .3 * tilf(i, 9), r0 = v.flis * (.75 + .9 * ut), r1 = v.flis * (.75 + (.8 + .5 * tilf(i, 8)) * l); if (r1 <= r0) continue; ctx.beginPath(); ctx.moveTo(o.x + Math.cos(a) * r0, o.y + Math.sin(a) * r0); ctx.lineTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1); ctx.stroke(); } }
}
