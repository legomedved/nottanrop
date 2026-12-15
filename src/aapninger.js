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
  stage.querySelectorAll(".nan-pu-agn, .nan-pu-mandel, .nan-pu-hopp").forEach((n) => n.remove());
}

function el(cls, parent) { const n = document.createElement("div"); n.className = cls; parent.appendChild(n); return n; }

/* «agner» (Mandelykke): roasted almonds tumble in from above, on the upper-left (light) side, and land by the jar; their skins and
   chaff lift away to the upper right; the almonds go into the jar; the Nesodden plate slides into register
   over California; Helt Nøtta leaps in from the right (the way he faces) and lands on his branch, which dips and springs back.
   Returns a paused timeline: call .play(). */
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
  gsap.set(layers.heltnotta, { opacity: 0 });
  const hopp = cfg.hopp && layers.heltnotta && layers.grein ? hoppInn(stage, layers, cfg, opts, W) : null;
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
  tl.to(layers.fjordplate, { x: rest[0], y: rest[1], duration: 0.7, ease: "back.out(2.4)" }, 1.55);
  if (hopp) hopp(tl, 1.75);
  else tl.to(layers.heltnotta, { opacity: 1, duration: 0.4 }, 1.75);
  return tl;
}

/* The leap: the jump picture sits in the plate beside the layers (z 3: behind the room, so the window frames him), starts
   past the right edge of the window, arcs over and lands just above the branch; then the standing figure takes over with a
   small squash, and the branch dips from its thick right end and springs back. All in px of the figure's box. */
function hoppInn(stage, layers, cfg, opts, W) {
  const gsap = window.gsap, fig = layers.heltnotta, plate = fig.parentNode;
  const bw = fig.offsetWidth, bh = fig.offsetHeight, bx = fig.offsetLeft, by = fig.offsetTop;
  const w = bw * cfg.hopp.w / 640, h = w * cfg.hopp.h / cfg.hopp.w;
  const n = document.createElement("div");
  n.className = "nan-pu-hopp";
  n.style.cssText = `position:absolute;left:${bx + bw * 0.11}px;top:${by + bh * 0.09}px;width:${w}px;height:${h}px;z-index:3;` +
    `background:url(${opts.base}${cfg.hopp.src}) center / contain no-repeat;opacity:0;will-change:transform`;
  plate.appendChild(n);
  const fra = Math.max(W * 0.35, bw * 1.6);
  gsap.set(n, { x: fra, y: -bh * 0.15 });
  return (tl, at) => {
    const fly = 0.75;
    tl.set(n, { opacity: 1 }, at)
      .to(n, { x: 0, duration: fly, ease: "power1.out" }, at)
      .to(n, { keyframes: [{ y: -bh * 0.4, duration: fly * 0.45, ease: "power2.out" }, { y: 0, duration: fly * 0.55, ease: "power2.in" }] }, at)
      .set(n, { opacity: 0 }, at + fly)
      .set(fig, { opacity: 1, scaleY: 0.9, scaleX: 1.04, y: bh * 0.02, transformOrigin: "50% 92%" }, at + fly)
      .to(fig, { scaleY: 1, scaleX: 1, y: 0, duration: 0.45, ease: "back.out(3)" }, at + fly)
      .fromTo(layers.grein, { rotation: 0, transformOrigin: "100% 80%" }, { keyframes: [{ rotation: -2.2, duration: 0.12, ease: "power2.out" },
        { rotation: 0, duration: 0.7, ease: "elastic.out(1.1, 0.35)" }] }, at + fly)
      .add(() => n.remove(), at + fly + 0.05);
  };
}

export const AAPNINGER = { agner };
