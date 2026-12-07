/*
  Nøtteskrika keeps watch over Vinterbro in the Nøtteverden hero: a small jay with an acorn, gliding slowly to and fro
  just above the Vinterbro tag, turning at each end, rising and falling a little. She never leaves; Helt Nøtta does the
  flying. (Garrulus glandarius, "of acorns": she hides more than a thousand a year and forgets many, so oaks grow.)
  bosettNotteskrike(svg, { base, reduce }) → { node: SVGGElement, stopp() }
*/
export const KUNST = "assets/nan-ill-notteskrike-flyr-320.webp"; // 320 × 221, drawn facing right
// her place in the hero SVG's viewBox (0 0 2048 1024): above and left of the Vinterbro tag (tag spans x 776–960,
// y 708–748), clear of it at both ends of the glide, and inside the mobile crop (viewBox x ≈ 624–1097)
export const PLASS = { x: 740, y: 648, w: 112, h: Math.round((112 * 221) / 320), sving: 44 };
const SVGNS = "http://www.w3.org/2000/svg";

function lag(tag, attrs, parent) {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.appendChild(n);
  return n;
}

export function bosettNotteskrike(svg, opts) {
  const gsap = window.gsap;
  const node = lag("g", { class: "nvf-skrike", "aria-hidden": "true", transform: `translate(${PLASS.x} ${PLASS.y})` }, svg);
  // under Helt Nøtta when he flies past
  const helt = svg.querySelector(".nvf-heltnotta");
  if (helt) svg.insertBefore(node, helt);
  const bob = lag("g", {}, node);
  const fugl = lag("image", {
    href: opts.base + KUNST, width: PLASS.w, height: PLASS.h, x: -PLASS.w / 2, y: -PLASS.h / 2,
    style: "filter: drop-shadow(3px 4px 0 rgba(27, 17, 8, 0.18))",
  }, bob);
  let tl = null, svev = null;
  const stopp = () => { if (tl) tl.kill(); if (svev) svev.kill(); };
  if (opts.reduce || !gsap) return { node, stopp };

  gsap.set(node, { x: PLASS.x - PLASS.sving, y: PLASS.y });
  gsap.set(fugl, { transformOrigin: "50% 50%", scaleX: 1 });
  // across and back; the squeeze through scaleX 0 at each end reads as a turn
  tl = gsap.timeline({ repeat: -1 })
    .to(node, { x: PLASS.x + PLASS.sving, duration: 8, ease: "sine.inOut" })
    .to(fugl, { scaleX: -1, duration: 0.8, ease: "sine.inOut" }, "-=0.5")
    .to(node, { x: PLASS.x - PLASS.sving, duration: 8, ease: "sine.inOut" }, "-=0.3")
    .to(fugl, { scaleX: 1, duration: 0.8, ease: "sine.inOut" }, "-=0.5");
  svev = gsap.timeline({ repeat: -1, yoyo: true })
    .to(bob, { y: -10, rotation: 3, duration: 2.8, ease: "sine.inOut", svgOrigin: "0 0" });
  return { node, stopp };
}
