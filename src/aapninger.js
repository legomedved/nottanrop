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

/* «agner» (Mandelykke): roasted almonds tumble in from above, on the upper-left (light) side, and land by the jar; their skins and
   chaff lift away to the upper right; the almonds go into the jar; the Nesodden plate slides into register
   over California; Helt Nøtta flies in with his parcel. Returns a paused timeline: call .play(). */
function agner(stage, layers, cfg, opts) {
  const gsap = window.gsap;
  const W = stage.clientWidth, H = stage.clientHeight;
  const jar = layers.glass.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  const jx = jar.left - sr.left + jar.width / 2, jy = jar.top - sr.top + jar.height * 0.35;
  const size = Math.max(28, Math.min(64, W * 0.04));
  const rest = hvile(cfg).fjordplate || [0, 0];
  const tl = gsap.timeline({ paused: true, onComplete: () => { ryddLost(stage); finalFrame(layers, cfg); } });

  // start state: plates apart, hero outside the window, jar settling
  gsap.set(layers.fjordplate, { x: rest[0] + 14, y: rest[1] - 10 });
  gsap.set(layers.heltnotta, { x: -W * 0.3, y: H * 0.04, opacity: 0 });
  gsap.set(layers.glass, { y: 8, scale: 0.97, transformOrigin: "50% 100%" });
  tl.to(layers.glass, { y: 0, scale: 1, duration: 0.6, ease: "back.out(2)" }, 0.1);

  const N = 5;
  for (let i = 0; i < N; i++) {
    const m = el("nan-pu-mandel", stage);
    m.style.cssText = `width:${size}px;height:${size}px;background-image:url(${opts.base}assets/nan-ill-mandel-160.webp)`;
    const lx = jx + (i - (N - 1) / 2) * size * 0.9, ly = jy + size * (0.4 + (i % 2) * 0.5);
    // from above, on the light side of the jar (upper left), never across the title
    const sx = jx - W * (0.12 + i * 0.03), sy = -size * (2 + i * 0.8);
    const at = 0.15 + i * 0.12, fly = 0.85;
    gsap.set(m, { x: sx, y: sy, rotation: -160 - i * 30 });
    tl.to(m, { x: lx - size / 2, duration: fly, ease: "power1.in" }, at)
      .to(m, { y: ly - size / 2, rotation: 10 * (i - 2), duration: fly, ease: "power2.in" }, at)
      // the skins lift off: three flakes of chaff each, drifting up and to the right
      .add(() => {
        for (let k = 0; k < 3; k++) {
          const a = el("nan-pu-agn", stage), w = size * (0.5 + Math.random() * 0.3);
          a.style.cssText = `width:${w}px;height:${w * 0.62}px`;
          gsap.set(a, { x: lx - w / 2, y: ly - w / 2, rotation: Math.random() * 180 });
          gsap.to(a, { x: lx + W * (0.12 + Math.random() * 0.22), y: ly - H * (0.3 + Math.random() * 0.3), rotation: "+=" + (200 + Math.random() * 260),
            opacity: 0, duration: 1.1 + Math.random() * 0.4, ease: "power1.out", onComplete: () => a.remove() });
        }
      }, at + fly)
      // the almond goes into the jar
      .to(m, { x: jx - size / 2, y: jy - size / 2, scale: 0.3, opacity: 0, duration: 0.45, ease: "power2.in", onComplete: () => m.remove() }, at + fly + 0.12);
  }

  // the two places register into one picture
  tl.to(layers.fjordplate, { x: rest[0], y: rest[1], duration: 0.7, ease: "back.out(2.4)" }, 1.55)
    .to(layers.heltnotta, { x: 0, y: 0, opacity: 1, duration: 1.1, ease: "power2.out" }, 1.75);
  return tl;
}

export const AAPNINGER = { agner };
