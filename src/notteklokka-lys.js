/*
  Nøtteklokka: the light (spec docs/superpowers/specs/2026-12-05-notteklokka-levende-design.md, 2.4).
  The face rests in a warm duotone (ink to cream); colour shows only where the hand points, through a soft light map,
  and lingers as a fading trail. Moon, glitter and a low sun ride the hand. The caller owns the DOM, the size and the
  clock: it calls tegn() per frame. No timers here.
*/
import { himmellegeme } from "./notteklokka-tid.js";

const BLEKK = [27, 17, 8]; // #1b1108, brown-darkest: the dark ink, never black
const PAPIR = [251, 247, 243]; // #fbf7f3, cream: the paper, never white
const BLEKK_CSS = "#1b1108", PAPIR_CSS = "#fbf7f3", SOL_CSS = "#ff7a2a";

const KJERNE = 8; // degrees each side of the hand in full colour
const KANT = 30; // degrees each side where the light has fallen to nothing
const HALVERING = 400; // ms: the trail is multiplied by exp(-dt / 400) each frame
const SPOR = 2000; // ms after the hand last moved: the trail is gone

const rad = (grader) => (grader * Math.PI) / 180;

// warm duotone of an ImageData (or a plain {data, width, height}): L from the sRGB bytes, alpha kept
export function duotone(src) {
  const { width, height } = src, inn = src.data, ut = new Uint8ClampedArray(inn.length);
  for (let i = 0; i < inn.length; i += 4) {
    const L = (0.2126 * inn[i] + 0.7152 * inn[i + 1] + 0.0722 * inn[i + 2]) / 255;
    for (let c = 0; c < 3; c++) ut[i + c] = Math.round(BLEKK[c] * (1 - L) + PAPIR[c] * L);
    ut[i + 3] = inn[i + 3];
  }
  return typeof ImageData === "function" ? new ImageData(ut, width, height) : { data: ut, width, height };
}

// strength of the light d degrees from the hand: 1 within the core, smoothstep down to 0 at the edge
function styrke(d) {
  if (d <= KJERNE) return 1;
  if (d >= KANT) return 0;
  const x = (KANT - d) / (KANT - KJERNE);
  return x * x * (3 - 2 * x);
}

const blekk = (alfa) => "rgba(27,17,8," + alfa.toFixed(4) + ")";

// paint the beam at hand angle a (degrees clockwise from the top) into ctx, over the whole face
function straale(ctx, a, s, r) {
  if (typeof ctx.createConicGradient === "function") {
    // offset 0.5 lies on the hand; the gradient starts half a turn behind it
    const g = ctx.createConicGradient(rad(a - 90) - Math.PI, s, s);
    g.addColorStop(0, blekk(0));
    for (let d = -KANT; d <= KANT; d++) g.addColorStop(0.5 + d / 360, blekk(styrke(Math.abs(d))));
    g.addColorStop(1, blekk(0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s, s, r, 0, 2 * Math.PI);
    ctx.fill();
    return;
  }
  // no conic gradients: thin wedges, one degree each, slightly overlapped so no seams show
  for (let d = -KANT + 1; d < KANT; d++) {
    ctx.fillStyle = blekk(styrke(Math.abs(d)));
    ctx.beginPath();
    ctx.moveTo(s, s);
    ctx.arc(s, s, r, rad(a - 90 + d - 0.55), rad(a - 90 + d + 0.55));
    ctx.closePath();
    ctx.fill();
  }
}

const lerret = () => document.createElement("canvas");

export function lagLys(canvas, farge, sprites, opts) {
  const ctx = canvas.getContext("2d");
  const duo = lerret(), spor = lerret(), lys = lerret();
  const dctx = duo.getContext("2d"), sctx = spor.getContext("2d"), lctx = lys.getContext("2d");
  const sp = sprites || {}, reduce = !!(opts && opts.reduce), snu = !!(opts && opts.snu);
  let ok = !!(ctx && dctx && sctx && lctx);
  let side = 0, forrigeA = null, forrigeMs = null, flyttet = -Infinity;

  // the colour face covering the square, turned half a revolution with snu
  function tegnFarge(c) {
    const w = farge.naturalWidth || farge.width, h = farge.naturalHeight || farge.height;
    if (!w || !h) return;
    const k = Math.max(side / w, side / h);
    c.save();
    if (snu) { c.translate(side, side); c.rotate(Math.PI); }
    c.drawImage(farge, (side - w * k) / 2, (side - h * k) / 2, w * k, h * k);
    c.restore();
  }

  function storrelse() {
    if (!ok) return;
    const dpr = Math.min((typeof window !== "undefined" && window.devicePixelRatio) || 1, 2);
    const css = canvas.clientWidth;
    side = css > 0 ? Math.round(css * dpr) : canvas.width || 1;
    for (const c of [canvas, duo, spor, lys]) { c.width = side; c.height = side; }
    // the duotone is computed once per size; reading the pixels throws when the picture is tainted
    tegnFarge(dctx);
    try {
      dctx.putImageData(duotone(dctx.getImageData(0, 0, side, side)), 0, 0);
    } catch (e) {
      ok = false;
      return;
    }
    forrigeA = null; forrigeMs = null; flyttet = -Infinity;
  }

  function himmel(a, t, r) {
    const s = side / 2, v = rad(a - 90), w = himmellegeme(t);
    const px = s + 0.62 * r * Math.cos(v), py = s + 0.62 * r * Math.sin(v);
    if (w.maane > 0) {
      ctx.globalAlpha = w.maane;
      if (sp.maane) bilde(sp.maane, px, py, 0.2 * r, 0);
      else {
        ctx.beginPath();
        ctx.arc(px, py, 0.1 * r, 0, 2 * Math.PI);
        ctx.fillStyle = PAPIR_CSS; ctx.fill();
        ctx.lineWidth = Math.max(1, 0.01 * r); ctx.strokeStyle = BLEKK_CSS; ctx.stroke();
      }
    }
    if (w.glitter > 0) {
      ctx.globalAlpha = w.glitter;
      // drawn upright at midday (hand pointing down), turned with the hand otherwise
      if (sp.glitter) bilde(sp.glitter, px, py, 0.2 * r, rad(a - 180));
      else {
        // streaks across the hand, spread over a 0.4 r band along it, longer towards the rim
        const ux = Math.cos(v), uy = Math.sin(v), nx = -uy, ny = ux;
        ctx.strokeStyle = PAPIR_CSS; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, 0.018 * r);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const avst = (0.42 + 0.1 * i) * r, halv = (0.04 + 0.015 * i) * r;
          const x = s + avst * ux, y = s + avst * uy;
          ctx.moveTo(x - halv * nx, y - halv * ny);
          ctx.lineTo(x + halv * nx, y + halv * ny);
        }
        ctx.stroke();
      }
    }
    if (w.sol > 0) {
      ctx.globalAlpha = w.sol;
      // on the horizon: east (right) around 06, west (left) around 18
      const sx = s + (Math.abs(t - 6) <= Math.abs(t - 18) ? 0.82 : -0.82) * r;
      if (sp.sol) bilde(sp.sol, sx, s, 0.24 * r, 0);
      else {
        ctx.beginPath();
        ctx.arc(sx, s, 0.12 * r, Math.PI, 2 * Math.PI);
        ctx.closePath();
        ctx.fillStyle = SOL_CSS; ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // a sprite centred at (x, y), bredde wide, turned by vri radians
  function bilde(img, x, y, bredde, vri) {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (!w || !h) return;
    const hoyde = (bredde * h) / w;
    ctx.save();
    ctx.translate(x, y);
    if (vri) ctx.rotate(vri);
    ctx.drawImage(img, -bredde / 2, -hoyde / 2, bredde, hoyde);
    ctx.restore();
  }

  // paint at hand angle a (degrees clockwise from the top), hour t, timestamp ms; true while the trail still fades
  function tegn(a, t, ms) {
    if (!ok || !side) return false;
    const s = side / 2, r = side / 2;
    const dt = forrigeMs === null ? 0 : Math.max(0, ms - forrigeMs);
    forrigeMs = ms;
    if (forrigeA !== null && a !== forrigeA) {
      // where the hand was is left in the trail
      if (!reduce) straale(sctx, forrigeA, s, r);
      flyttet = ms;
    }
    forrigeA = a;
    if (reduce || ms - flyttet >= SPOR) sctx.clearRect(0, 0, side, side);
    else if (dt > 0) {
      sctx.globalCompositeOperation = "destination-out";
      sctx.fillStyle = blekk(1 - Math.exp(-dt / HALVERING));
      sctx.fillRect(0, 0, side, side);
      sctx.globalCompositeOperation = "source-over";
    }
    // light map = trail + beam; the colour face kept only where the map is lit
    lctx.clearRect(0, 0, side, side);
    lctx.drawImage(spor, 0, 0);
    straale(lctx, a, s, r);
    lctx.globalCompositeOperation = "source-in";
    tegnFarge(lctx);
    lctx.globalCompositeOperation = "source-over";

    ctx.clearRect(0, 0, side, side);
    ctx.save();
    ctx.beginPath();
    ctx.arc(s, s, r, 0, 2 * Math.PI);
    ctx.clip();
    ctx.drawImage(duo, 0, 0);
    ctx.drawImage(lys, 0, 0);
    himmel(a, t, r);
    ctx.restore();
    return !reduce && ms - flyttet < SPOR;
  }

  storrelse();
  return { tegn, storrelse, get ok() { return ok; } };
}
