/*
  Helt Nøtta lives in the Nøtteverden hero (Lego: "he serves the world"). He rests in the sky above Vinterbro; now and then
  he flies out to meet a nut on one of the routes, flies in with it to Vinterbro, and goes back to his place.
  rolig: every 18–30 s, straight and calm. leken: every 9–16 s, with a barrel roll on the way home and a bounce on landing.
  bosettHeltNotta(svg, { base, reduce, lek: "rolig" | "leken", etter?: Promise }) → { node: SVGImageElement, stopp() }
  etter: he only starts flying once it resolves (the film's hand-off), so the film's last frame and his rest place match.
*/
export const KUNST = "assets/nan-ill-heltnotta-flyr-tom-360.webp";
// his rest place in the hero SVG's viewBox (0 0 2048 1024): the sky between the title and the routes, clear of every tag,
// and inside the mobile crop (viewBox x ≈ 624–1097)
export const HVILE = { x: 940, y: 420, w: 170, h: Math.round((170 * 246) / 360) };
const RUTER = ["#nh-r1", "#nh-r3", "#nh-r5", "#nh-r6", "#nh-r7"];
const PAUSE = { rolig: [18, 30], leken: [9, 16] };
const SVGNS = "http://www.w3.org/2000/svg";

export function bosettHeltNotta(svg, opts) {
  const gsap = window.gsap;
  const node = document.createElementNS(SVGNS, "image");
  node.setAttribute("class", "nvf-heltnotta");
  node.setAttribute("href", opts.base + KUNST);
  node.setAttribute("width", HVILE.w); node.setAttribute("height", HVILE.h);
  node.setAttribute("x", -HVILE.w / 2); node.setAttribute("y", -HVILE.h / 2);
  node.setAttribute("aria-hidden", "true");
  node.setAttribute("transform", `translate(${HVILE.x} ${HVILE.y})`);
  svg.appendChild(node);
  let stoppet = false, neste = null, tur = null, svev = null;
  const stopp = () => { stoppet = true; if (neste) neste.kill(); if (tur) tur.kill(); if (svev) svev.kill(); };
  if (opts.reduce || !gsap) return { node, stopp };
  gsap.set(node, { x: HVILE.x, y: HVILE.y, scaleX: 1, transformOrigin: "50% 50%" });

  const [min, maks] = PAUSE[opts.lek] || PAUSE.rolig;
  let forste = window.NAN_HELTNOTTA_FORSTE != null ? +window.NAN_HELTNOTTA_FORSTE : null; // review aid: seconds to the first flight
  const retning = (fra, til) => (til < fra ? -1 : 1); // he is drawn facing right; flying left he is mirrored
  function fly() {
    if (stoppet) return;
    const rute = svg.querySelector(RUTER[Math.floor(Math.random() * RUTER.length)]);
    if (!rute || !window.MotionPathPlugin) return planlegg();
    const L = rute.getTotalLength(), ut = rute.getPointAtLength(L * 0.55), inn = rute.getPointAtLength(L);
    if (svev) svev.pause();
    gsap.set(node, { y: HVILE.y });
    tur = gsap.timeline({ onComplete: () => { if (svev) svev.restart(); planlegg(); } });
    tur.to(node, { scaleX: retning(HVILE.x, ut.x), duration: 0.25 }, 0)
      .to(node, { x: ut.x, y: ut.y, duration: 1.6, ease: "sine.inOut" }, 0) // out to meet a nut halfway along its route
      .to(node, { scaleX: retning(ut.x, inn.x), duration: 0.25 }, 1.55)
      .to(node, { motionPath: { path: rute, start: 0.55, end: 1 }, duration: 2.6, ease: "none" }, 1.6) // in with it to Vinterbro
      .to(node, { scaleX: retning(inn.x, HVILE.x), duration: 0.25 }, 4.15)
      .to(node, { x: HVILE.x, y: HVILE.y, duration: 1.6, ease: "sine.inOut" }, 4.2) // and home
      .to(node, { scaleX: 1, duration: 0.25 }, 5.8);
    if (opts.lek === "leken") { // a barrel roll on the way home, and a little bounce when he lands
      tur.to(node, { rotation: "+=360", duration: 0.9, ease: "power1.inOut" }, 4.5)
        .to(node, { y: HVILE.y + 10, duration: 0.18, ease: "power1.out" }, 5.8)
        .to(node, { y: HVILE.y, duration: 0.5, ease: "back.out(3)" }, 5.98);
    }
  }
  function planlegg() {
    if (stoppet) return;
    neste = gsap.delayedCall(forste != null ? forste : min + Math.random() * (maks - min), fly);
    forste = null;
  }
  Promise.resolve(opts.etter).then(() => {
    if (stoppet) return;
    svev = gsap.to(node, { y: HVILE.y - 6, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 }); // he hovers, never quite still
    planlegg();
  });
  return { node, stopp };
}
