/*
  Nøtteklokka: the light (spec docs/superpowers/specs/2026-12-05-notteklokka-levende-design.md, 2.4).
  The face rests in a warm duotone (ink to cream); colour shows only where the hand points, through a soft light map,
  and lingers as a fading trail. The sun and the moon travel their own arcs behind the treeline, glitter under the sun. The caller owns the DOM, the size and the
  clock: it calls tegn() per frame. No timers here.
*/
import HORISONT from "./notteklokka-horisont.json" with { type: "json" };
import { solVed, maaneVed, glitterVed } from "./notteklokka-himmel.js";

const BLEKK = [27, 17, 8]; // #1b1108, brown-darkest: the dark ink, never black
const PAPIR = [251, 247, 243]; // #fbf7f3, cream: the paper, never white
const BLEKK_CSS = "#1b1108", PAPIR_CSS = "#fbf7f3", SOL_CSS = "#ff7a2a";

const KJERNE = 16; // degrees each side of the hand in full colour (Lego, 15 Dec: wider, "16/48"; was 8)
const KANT = 48; // degrees each side where the light has fallen to nothing (was 30)
const HALVERING = 400; // ms: the trail is multiplied by exp(-dt / 400) as time passes
// The fade is written into the 8-bit trail only in steps of at least 50 ms (1 - k ~ 30/255), so small alphas keep
// falling at any frame rate instead of rounding back to themselves; the time not yet written is applied when the
// trail is drawn (globalAlpha), so what shows is exp(-age / 400) at every frame.
const STEG = 50;
const SPOR = 2000; // ms after the hand last moved: the trail is gone
const FLYTT = 1; // degrees: a smaller change (the minute tick) redraws once but is not a move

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
export function styrke(d) {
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

const lerret = () => (typeof document !== "undefined" ? document.createElement("canvas") : null);

function kontekst(c) {
  try {
    return (c && typeof c.getContext === "function" && c.getContext("2d")) || null;
  } catch (e) {
    return null;
  }
}

// the drawable size of a picture, or null: an <img> counts only once it has decoded (a broken one has
// naturalWidth 0 even when its width attribute is set, and drawImage would throw)
function maal(img) {
  if (!img) return null;
  const w = "naturalWidth" in img ? img.naturalWidth : img.width;
  const h = "naturalHeight" in img ? img.naturalHeight : img.height;
  return w > 0 && h > 0 ? [w, h] : null;
}

// the smallest turn between two angles in degrees, 0-180
const vinkelAvstand = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);

export function lagLys(canvas, farge, sprites, opts) {
  const ctx = kontekst(canvas);
  const duo = lerret(), spor = lerret(), lys = lerret();
  const dctx = kontekst(duo), sctx = kontekst(spor), lctx = kontekst(lys);
  const sp = sprites || {}, reduce = !!(opts && opts.reduce), snu = !!(opts && opts.snu);
  // ok: false for good once the picture is tainted or there is no canvas 2D; klar: the face has been drawn and read
  let ok = !!(ctx && dctx && sctx && lctx), klar = false;
  let side = 0, forrigeA = null, forrigeMs = null, flyttet = -Infinity, uskrevet = 0;

  // the colour face covering the square, turned half a revolution with snu; false when it can't be drawn
  function tegnFarge(c) {
    const m = maal(farge);
    if (!m) return false;
    const [w, h] = m, k = Math.max(side / w, side / h);
    c.save();
    if (snu) { c.translate(side, side); c.rotate(Math.PI); }
    c.drawImage(farge, (side - w * k) / 2, (side - h * k) / 2, w * k, h * k);
    c.restore();
    return true;
  }

  function storrelse() {
    if (!ok) return;
    const dpr = Math.min((typeof window !== "undefined" && window.devicePixelRatio) || 1, 2);
    const css = canvas.clientWidth;
    side = css > 0 ? Math.round(css * dpr) : canvas.width || 1;
    for (const c of [canvas, duo, spor, lys]) { c.width = side; c.height = side; }
    forrigeA = null; forrigeMs = null; flyttet = -Infinity; uskrevet = 0;
    klar = false;
    // the duotone is computed once per size; reading the pixels throws when the picture is tainted
    try {
      if (!tegnFarge(dctx)) return; // not loaded (or broken): not ready; the caller may call storrelse() again
      dctx.putImageData(duotone(dctx.getImageData(0, 0, side, side)), 0, 0);
    } catch (e) {
      ok = false;
      return;
    }
    klar = true;
  }

  // a printed sun: glow, twelve short rays, a flat disc, a lighter plate offset up-left, an ink contour offset down-right
  function sol(x, y, rr) {
    const gl = ctx.createRadialGradient(x, y, rr * 0.6, x, y, rr * 2.4);
    gl.addColorStop(0, "rgba(255,161,105,.55)"); gl.addColorStop(1, "rgba(255,161,105,0)");
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, rr * 2.4, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = SOL_CSS; ctx.lineWidth = rr * 0.16; ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const v = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(v) * rr * 1.35, y + Math.sin(v) * rr * 1.35);
      ctx.lineTo(x + Math.cos(v) * rr * 1.75, y + Math.sin(v) * rr * 1.75);
      ctx.stroke();
    }
    ctx.fillStyle = SOL_CSS; ctx.beginPath(); ctx.arc(x, y, rr, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = "#ffa169"; ctx.beginPath(); ctx.arc(x - rr * 0.18, y - rr * 0.18, rr * 0.62, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = BLEKK_CSS; ctx.lineWidth = Math.max(1.5, rr * 0.09);
    ctx.beginPath(); ctx.arc(x + rr * 0.06, y + rr * 0.05, rr, 0, 2 * Math.PI); ctx.stroke();
  }

  // the sun and the moon on their own arcs, clipped to the sky above the treeline; the glitter under the sun
  function himmel(t, r) {
    const f = side;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (const [x, y] of HORISONT) ctx.lineTo(x * f, y * f);
    ctx.lineTo(f, 0);
    ctx.closePath();
    ctx.clip();
    const s = solVed(t), m = maaneVed(t);
    if (s) sol(s.x * f, s.y * f, 0.075 * r);
    if (m) {
      const mx = m.x * f, my = m.y * f;
      if (maal(sp.maane)) bilde(sp.maane, mx, my, 0.2 * r, 0);
      else {
        ctx.beginPath();
        ctx.arc(mx, my, 0.1 * r, 0, 2 * Math.PI);
        ctx.fillStyle = PAPIR_CSS; ctx.fill();
        ctx.lineWidth = Math.max(1, 0.01 * r); ctx.strokeStyle = BLEKK_CSS; ctx.stroke();
      }
    }
    ctx.restore();
    const g = glitterVed(t);
    if (g) {
      const gx = g.x * f, gy = g.y * f;
      ctx.globalAlpha = g.alfa;
      if (maal(sp.glitter)) bilde(sp.glitter, gx, gy, 0.3 * r, 0);
      else {
        // streaks across the water, longer towards the shore
        ctx.strokeStyle = PAPIR_CSS; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, 0.018 * r);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const y = gy + (i - 2) * 0.05 * r, halv = (0.04 + 0.015 * i) * r;
          ctx.moveTo(gx - halv, y);
          ctx.lineTo(gx + halv, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  // a sprite centred at (x, y), bredde wide, turned by vri radians
  function bilde(img, x, y, bredde, vri) {
    const [w, h] = maal(img), hoyde = (bredde * h) / w;
    ctx.save();
    ctx.translate(x, y);
    if (vri) ctx.rotate(vri);
    ctx.drawImage(img, -bredde / 2, -hoyde / 2, bredde, hoyde);
    ctx.restore();
  }

  // write the fade not yet written into the trail
  function falm() {
    if (uskrevet <= 0) return;
    sctx.globalCompositeOperation = "destination-out";
    sctx.fillStyle = blekk(1 - Math.exp(-uskrevet / HALVERING));
    sctx.fillRect(0, 0, side, side);
    sctx.globalCompositeOperation = "source-over";
    uskrevet = 0;
  }

  // paint at hand angle a (degrees clockwise from the top), hour t, timestamp ms; true while the trail still fades
  function tegn(a, t, ms) {
    if (!ok || !klar) return false;
    const s = side / 2, r = side / 2;
    uskrevet += forrigeMs === null ? 0 : Math.max(0, ms - forrigeMs);
    forrigeMs = ms;
    if (forrigeA !== null && vinkelAvstand(a, forrigeA) >= FLYTT) {
      // where the hand was is left in the trail, at full strength
      if (!reduce) { falm(); straale(sctx, forrigeA, s, r); }
      flyttet = ms;
    }
    forrigeA = a;
    if (reduce || ms - flyttet >= SPOR) { sctx.clearRect(0, 0, side, side); uskrevet = 0; }
    else if (uskrevet >= STEG) falm();
    // light map = trail (with the fade not yet written) + beam; the colour face kept only where the map is lit
    lctx.clearRect(0, 0, side, side);
    lctx.globalAlpha = Math.exp(-uskrevet / HALVERING);
    lctx.drawImage(spor, 0, 0);
    lctx.globalAlpha = 1;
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
    himmel(t, r);
    ctx.restore();
    return !reduce && ms - flyttet < SPOR;
  }

  storrelse();
  return { tegn, storrelse, get ok() { return ok; }, get klar() { return ok && klar; } };
}
