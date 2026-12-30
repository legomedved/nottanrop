/*
  Openings: how each jar's scene prints itself on load. No blur anywhere (codex): motion is shown with
  colour plates that arrive out of register and snap in, the way a print does.
  Every opening ends in finalFrame(), which is also what reduced motion and a resize mid-opening show.
*/

// rest offsets: the plates that stay a little out of register, like every printed asset (px)
export function hvile(cfg) { return cfg.hvile || {}; }

export function finalFrame(layers, cfg) {
  const h = hvile(cfg);
  Object.keys(layers).forEach((id) => {
    const n = layers[id], o = h[id];
    n.style.transform = o ? `translate(${o[0]}px, ${o[1]}px)` : "none";
    n.style.opacity = "";
  });
}

export function ryddLost(stage) {
  stage.querySelectorAll(".nan-pu-agn, .nan-pu-mandel").forEach((n) => n.remove());
}

function el(cls, parent) { const n = document.createElement("div"); n.className = cls; parent.appendChild(n); return n; }

/* «sprang» (Mandelykke, 30 Dec): Helt Nøtta leaps in from the right, the jar already in his hand, lands on the table with a small
   squash and stands tall; then five roasted almonds tumble from the upper left (the light side) into the jar, and their
   skins and chaff lift away to the upper right. He is one layer (heltnotta), his shadow another (skygge).
   opts.ferdig is called when he stands still. Returns a paused timeline: call .play(). */
function sprang(stage, layers, cfg, opts) {
  const gsap = window.gsap, fig = layers.heltnotta, skygge = layers.skygge, plate = fig.parentNode;
  const W = stage.clientWidth, H = stage.clientHeight, FLY = 0.65;
  const tl = gsap.timeline({ paused: true, onComplete: () => { ryddLost(stage); finalFrame(layers, cfg); if (opts.ferdig) opts.ferdig(); } });
  // the arc, in % of his own box: t 0 = outside the right edge, 1 = on his feet
  const bue = (t) => ({ xPercent: 103 * (1 - t), yPercent: -28 * Math.sin(Math.PI * (0.36 + 0.64 * t)), rotation: -10 * (1 - t),
    scaleX: 1 + 0.04 * Math.sin(Math.PI * t), scaleY: 1 - 0.03 * Math.sin(Math.PI * t) });
  const naa = { t: 0 };
  gsap.set(fig, { transformOrigin: "60% 96%", opacity: 0, ...bue(0) });
  gsap.set(skygge, { opacity: 0 });
  tl.set(fig, { opacity: 1 }, 0.1)
    .to(naa, { t: 1, duration: FLY, ease: "none", onUpdate: () => gsap.set(fig, bue(naa.t)) }, 0.1)
    .to(skygge, { opacity: 1, duration: 0.14, ease: "none" }, FLY)
    .to(fig, { scaleX: 1.05, scaleY: 0.9, duration: 0.12, ease: "power2.out" }, 0.1 + FLY)
    .to(fig, { scaleX: 0.988, scaleY: 1.018, duration: 0.27, ease: "power2.inOut" }, 0.22 + FLY)
    .to(fig, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "power1.inOut" }, 0.49 + FLY);

  // the jar's place, from the hand-over's own numbers (% of the plate)
  const r = cfg.rekk[opts.crop].rent;
  const jx = plate.offsetLeft + (r[0] + r[2] * 0.45) / 100 * plate.offsetWidth, jy = plate.offsetTop + (r[1] + r[3] * 0.12) / 100 * plate.offsetHeight;
  const size = Math.max(24, Math.min(50, W * 0.03)), N = 5;
  for (let i = 0; i < N; i++) {
    const m = el("nan-pu-mandel", stage), at = 0.75 + i * 0.11, fly = 0.6;
    m.style.cssText = `width:${size}px;height:${size}px;background-image:url(${opts.base}assets/nan-ill-mandel-160.webp)`;
    gsap.set(m, { x: jx - size * (3 + i * 0.8), y: -size * (1.5 + i * 0.5), rotation: -160 - i * 30 });
    tl.to(m, { x: jx - size / 2, duration: fly, ease: "power1.in" }, at)
      .to(m, { y: jy - size * 0.9, rotation: 10 * (i - 2), duration: fly, ease: "power2.in" }, at)
      .add(() => {
        for (let k = 0; k < 3; k++) {
          const a = el("nan-pu-agn", stage), w = size * (0.35 + Math.random() * 0.25);
          a.style.cssText = `width:${w}px;height:${w * 0.62}px`;
          gsap.set(a, { x: jx - w / 2, y: jy - size * 0.6, rotation: Math.random() * 180 });
          gsap.to(a, { x: jx + W * (0.05 + Math.random() * 0.16), y: jy - H * (0.12 + Math.random() * 0.22), rotation: "+=" + (200 + Math.random() * 260),
            opacity: 0, duration: 0.9 + Math.random() * 0.4, ease: "power1.out", onComplete: () => a.remove() });
        }
      }, at + fly)
      .to(m, { y: jy, scale: 0.3, opacity: 0, duration: 0.16, ease: "power1.in", onComplete: () => m.remove() }, at + fly);
  }
  tl.to({}, { duration: 1.3 }, 0.75 + (N - 1) * 0.11 + 0.76); // the last chaff
  return tl;
}

export const AAPNINGER = { sprang };
