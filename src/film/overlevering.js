/*
  The hand-off from the film to the live Nøtteverden hero. The embed (webflow/heroes-nv/embed-nv-art.html) is never edited:
  the film hides its routes with a class while it plays, and draws them in afterwards.
*/
const SKJULT = "nvf-ruter-skjult";
const SVGNS = "http://www.w3.org/2000/svg";

// The viewport rect of the picture as the page draws it (object-fit / object-position of the live img).
export function sluttRamme(img) {
  const b = img.getBoundingClientRect();
  const nw = img.naturalWidth, nh = img.naturalHeight;
  if (!nw || !nh) return { left: b.left, top: b.top, width: b.width, height: b.height };
  const cs = getComputedStyle(img), fit = cs.objectFit;
  let s = 1;
  if (fit === "cover") s = Math.max(b.width / nw, b.height / nh);
  else if (fit === "contain") s = Math.min(b.width / nw, b.height / nh);
  else if (fit === "fill" || !fit) return { left: b.left, top: b.top, width: b.width, height: b.height };
  const w = nw * s, h = nh * s;
  const [px, py] = (cs.objectPosition || "50% 50%").split(" ").map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : null));
  const ox = px === null ? 0.5 : px, oy = py === null ? 0.5 : py;
  return { left: b.left + (b.width - w) * ox, top: b.top + (b.height - h) * oy, width: w, height: h };
}

export function skjulRuter(svg) {
  const hero = svg && svg.closest(".nh-nv");
  if (hero) hero.classList.add(SKJULT);
}

// Draws each route in from its far end to Vinterbro, California first, keeping the dotted line: a wide solid stroke
// on a mask is drawn along the path and reveals the dots. Tags, nuts on the move and the Vinterbro pulse fade in after.
export function tegnRuter(svg) {
  const hero = svg && svg.closest(".nh-nv");
  const gsap = window.gsap;
  if (!hero) return Promise.resolve();
  if (!gsap) { hero.classList.remove(SKJULT); return Promise.resolve(); }
  const defs = svg.querySelector("defs") || svg.insertBefore(document.createElementNS(SVGNS, "defs"), svg.firstChild);
  const california = svg.querySelector("#nh-r1");
  const caliD = california && california.getAttribute("d");
  const grupper = new Map();
  svg.querySelectorAll(".route, .route-ink").forEach((p) => { const d = p.getAttribute("d"); if (!grupper.has(d)) grupper.set(d, []); grupper.get(d).push(p); });
  const rekke = [...grupper.keys()].sort((a, b) => (a === caliD ? -1 : b === caliD ? 1 : 0));
  const ekstra = [...svg.querySelectorAll(".tag, .mover, .pulse")];
  const masker = [];
  const tl = gsap.timeline();
  rekke.forEach((d, i) => {
    const id = "nvf-m" + i;
    const m = document.createElementNS(SVGNS, "mask");
    m.setAttribute("id", id); m.setAttribute("maskUnits", "userSpaceOnUse");
    ["x", "y", "width", "height"].forEach((k, j) => m.setAttribute(k, [-400, -400, 2900, 1900][j]));
    const strek = document.createElementNS(SVGNS, "path");
    strek.setAttribute("d", d); strek.setAttribute("fill", "none"); strek.setAttribute("stroke", "#fff"); strek.setAttribute("stroke-width", "24");
    m.appendChild(strek); defs.appendChild(m); masker.push(m);
    const L = strek.getTotalLength();
    strek.style.strokeDasharray = L; strek.style.strokeDashoffset = L;
    grupper.get(d).forEach((p) => p.setAttribute("mask", `url(#${id})`));
    tl.to(strek, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, i === 0 ? 0 : 0.45 + i * 0.12);
  });
  gsap.set(ekstra, { opacity: 0 });
  hero.classList.remove(SKJULT);
  tl.to(ekstra, { opacity: 1, duration: 0.4, stagger: 0.05, clearProps: "opacity" }, 0.9);
  return new Promise((res) => tl.eventCallback("onComplete", () => {
    grupper.forEach((ps) => ps.forEach((p) => p.removeAttribute("mask")));
    masker.forEach((m) => m.remove());
    res();
  }));
}
