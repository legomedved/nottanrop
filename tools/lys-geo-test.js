// Unit tests for the beam's geometry. Run: npm run test:lys
const g = require('../webflow/meny/lys-geo.js'), a = require('assert');
const m = g.maal({ x: 100, y: 100 }, { x: 0, y: 90, w: 40, h: 20 });          // box centre (20,100): straight left
a.ok(Math.abs(Math.abs(m.vinkel) - Math.PI) < 1e-9); a.strictEqual(m.lengde, 80);
a.deepStrictEqual([m.cx, m.cy, m.rx, m.ry], [20, 100, 44, 28]);
a.ok(Math.abs(g.kortesteVei(3.0, -3.0) - (2 * Math.PI - 3.0)) < 1e-9);       // go on past π, not back round
for (const [f, t] of [[-9, 2], [20, -1], [0, 3], [3, 0]]) {                   // never more than half a turn, same direction in the end
  const v = g.kortesteVei(f, t);
  a.ok(Math.abs(v - f) <= Math.PI + 1e-9); a.ok(Math.abs(Math.cos(v) - Math.cos(t)) < 1e-9 && Math.abs(Math.sin(v) - Math.sin(t)) < 1e-9);
}
a.strictEqual(g.blanding(.5), 0); a.strictEqual(g.blanding(1), 1); a.ok(g.blanding(.85) > 0 && g.blanding(.85) < 1);
a.strictEqual(g.HVILE, Math.PI + 0.35);
console.log('lys-geo ok');
