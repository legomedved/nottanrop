/*
  Nøtteklokka's alarm light (Lego, 30 Dec 2026: «gradient glow in product color coming from behind the clock … look like
  alarm light»; «will not cover the whole surrounding but will glow in the area where the time is»): a soft, grainy glow
  behind the case in the zone's accent, only where the hand points, and it travels with the hand. When the hand is parked
  in a new zone the glow goes round twice, like a siren's, and rests on the hand again.
  One canvas. The blur and the grain are made once per size (form()); a frame only turns the beam and tints it, so a
  drag stays smooth. It draws only when something changed, and runs frames only while it sweeps or changes colour.
*/
export const SVEIP_MS = 3200; // two rounds: well under three passes a second (WCAG 2.3.1), over in under five seconds (2.2.2)
export const FARGE_MS = 450; // one accent to the next
// the glow's strength by degrees from the hand: gone 62° to each side
const STRAALE = [[0, 1], [16, 0.88], [38, 0.35], [62, 0], [298, 0], [322, 0.35], [344, 0.88], [360, 1]];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const ny = (w) => { const c = document.createElement("canvas"); c.width = c.height = w; return c; };

// riso grain: a tile of uneven alpha, the same on every load
function korn() {
  const c = ny(256), x = c.getContext("2d"), d = x.createImageData(256, 256);
  let s = 7;
  for (let i = 3; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i] = 255 * Math.min(1, 0.5 + 0.75 * (s / 2147483647)); }
  x.putImageData(d, 0, 0);
  return c;
}

// the case's shape, `inn` px inside the box, blurred (a shadow cast from outside the canvas: Safari has no ctx.filter), printed with grain
function form(w, inn, blur, tile) {
  const c = ny(w), x = c.getContext("2d"), q = w - 2 * inn, r = q * 0.19, bort = 2 * w;
  x.shadowColor = "#000"; x.shadowBlur = 2 * blur; x.shadowOffsetX = bort;
  x.beginPath();
  x.moveTo(inn - bort + r, inn);
  x.arcTo(inn - bort + q, inn, inn - bort + q, inn + q, r); x.arcTo(inn - bort + q, inn + q, inn - bort, inn + q, r);
  x.arcTo(inn - bort, inn + q, inn - bort, inn, r); x.arcTo(inn - bort, inn, inn - bort + q, inn, r);
  x.fill();
  x.shadowColor = "transparent"; x.globalCompositeOperation = "destination-in"; x.fillStyle = x.createPattern(tile, "repeat"); x.fillRect(0, 0, w, w);
  return c;
}

// → { storrelse(S, ut, V), vis(vinkel, sone, aksent), sveip(), stopp() }; without canvas 2D or its conic gradient (Safari before 16.1) the clock simply has no light
export function lagGlod(lerret, reduce) {
  const x = lerret.getContext && lerret.getContext("2d");
  if (!x || !x.createConicGradient) return { storrelse() {}, vis() {}, sveip() {}, stopp() {} };
  const ms = () => performance.now();
  let tile = null, w = 0, cx = 0, cy = 0, glod = null;
  let vinkel = 0, til = null, fra = null, fargeStart = 0, sveipStart = null, raf = 0, sist = "";

  function tegn() {
    if (!w || !til) return;
    const t = ms(), p = reduce ? 1 : Math.min(1, (t - fargeStart) / FARGE_MS), farge = til.map((v, i) => Math.round(fra[i] + (v - fra[i]) * p));
    let ekstra = 0;
    if (sveipStart !== null) {
      const q = (t - sveipStart) / SVEIP_MS;
      if (q >= 1) { sveipStart = null; delete lerret.dataset.sveip; } else ekstra = 720 * (1 - Math.pow(1 - q, 2)); // quick, then slowing to rest
    }
    const v = (vinkel + ekstra) % 360, nokkel = [w, v.toFixed(2), farge].join("|");
    if (nokkel !== sist) {
      sist = nokkel;
      x.globalCompositeOperation = "source-over";
      x.clearRect(0, 0, w, w);
      x.drawImage(glod, 0, 0);
      const g = x.createConicGradient(((v - 90) * Math.PI) / 180, cx, cy);
      for (const [a, o] of STRAALE) g.addColorStop(a / 360, "rgba(0,0,0," + o + ")");
      x.globalCompositeOperation = "destination-in"; x.fillStyle = g; x.fillRect(0, 0, w, w);
      x.globalCompositeOperation = "source-in"; x.fillStyle = "rgb(" + farge + ")"; x.fillRect(0, 0, w, w);
    }
    return p < 1 || sveipStart !== null;
  }
  function ramme() { raf = 0; if (tegn()) raf = requestAnimationFrame(ramme); }
  const start = () => { if (!raf) ramme(); };

  return {
    // S: the case's side, ut: how far the light reaches outside it, V: the hand's centre in the case (0-1)
    storrelse(S, ut, V) {
      const n = Math.round(S + 2 * ut);
      if (n === w) return;
      w = n; lerret.width = lerret.height = w;
      tile = tile || korn();
      glod = form(w, ut * 0.62, ut * 0.24, tile);
      cx = ut + V.x * S; cy = ut + V.y * S; sist = "";
      start();
    },
    vis(a, sone, aksent) {
      vinkel = a;
      if (lerret.dataset.sone !== sone) {
        lerret.dataset.sone = sone;
        const ny = rgb(aksent), p = Math.min(1, (ms() - fargeStart) / FARGE_MS);
        fra = til ? til.map((v, i) => fra[i] + (v - fra[i]) * p) : ny; til = ny; fargeStart = ms();
      }
      start();
    },
    sveip() { if (reduce) return; sveipStart = ms(); lerret.dataset.sveip = "1"; start(); },
    stopp() { if (raf) cancelAnimationFrame(raf); raf = 0; w = 0; },
  };
}
