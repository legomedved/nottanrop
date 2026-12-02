/*
  The film engine: plays a shot list (src/film/skudd.js) in the overlay, then hands off to the live hero.
  spillFilm(rot, skudd, opts) → { hopp(): void, ferdig: Promise<"slutt" | "hoppet"> }
  opts: { base, hero, heroImg, svg }
  Rules (spec): nothing is zoomed past ~2x its drawn size, no blur; every arriving shot's plates land slightly off register
  and snap in; a shot whose pictures aren't loaded when it is due ends the film (the hand-off), it never waits on screen.
*/
import { legg, byggLag } from "../plate.js";
import { sluttRamme, skjulRuter, tegnRuter } from "./overlevering.js";

const UT_MS = 600;            // the overlay's fade-out at the hand-off
const VENT_START_MS = 1500;   // shot 1 must be ready by then, or the film hands off at once
const BORTE_MS = 1000;        // tab hidden longer than this: hand off on return
const MOBIL = "(max-width: 767px)";
const VINTERBRO = [868 / 2048, 812 / 1024]; // where the routes meet, in the hero SVG's viewBox

function el(tag, cls, parent) { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }

function plasserHimmel(plate, img) {
  const r = sluttRamme(img);
  plate.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
}

export function spillFilm(rot, skudd, opts) {
  const gsap = window.gsap;
  const scene = rot.querySelector(".nvf-scene");
  const crop = window.matchMedia(MOBIL).matches ? "mobil" : "desktop";
  const H = window.innerHeight;
  let svar, ferdigNaa = false, tl = null, skjultFra = 0;
  const ferdig = new Promise((r) => { svar = r; });

  // every shot is built at once, but its pictures are only requested one shot ahead
  const byggde = skudd.map((k, i) => {
    const node = el("div", "nvf-skudd", scene);
    node.dataset.skudd = k.id;
    node.style.zIndex = i + 1;
    const plate = el("div", "nvf-plate", node);
    let lag, P;
    if (k.hero) {
      plasserHimmel(plate, opts.heroImg);
      lag = [{ id: "bilde", src: opts.heroImg.currentSrc || opts.heroImg.src, z: 1, box: [0, 0, 100, 100], fit: "cover" }].concat(k.lag ? k.lag[crop] : []);
      const s = opts.svg && opts.svg.getBoundingClientRect();
      P = s && s.width ? [s.left + VINTERBRO[0] * s.width, s.top + VINTERBRO[1] * s.height] : [plate.offsetLeft + plate.offsetWidth / 2, plate.offsetTop + plate.offsetHeight / 2];
    } else {
      legg(node, plate, k.format[crop], k.fokus[crop]);
      lag = k.lag[crop];
      P = [plate.offsetLeft + plate.offsetWidth * k.punkt[crop][0] / 100, plate.offsetTop + plate.offsetHeight * k.punkt[crop][1] / 100];
    }
    const b = byggLag(plate, lag, opts.base, { klasse: "nvf-lag", utsett: true });
    const U = !k.hero && k.ut ? [plate.offsetLeft + plate.offsetWidth * k.ut[crop][0] / 100, plate.offsetTop + plate.offsetHeight * k.ut[crop][1] / 100] : P;
    const byggd = { k, node, plate, P, U, layers: b.layers, last: b.last, klar: false };
    b.loaded.then(() => { byggd.klar = !plate.querySelector(".nan-pu-feil"); }); // a picture that failed is not ready
    gsap.set(node, { opacity: i === 0 ? 1 : 0, transformOrigin: `${P[0]}px ${P[1]}px` });
    return byggd;
  });
  // the cloud bank: the band picture stacked with overlaps until it is taller than the screen; opaque where the bands overlap
  const W = window.innerWidth, skyK = skudd.find((k) => k.sky);
  const sky = el("div", "nvf-sky", scene);
  const bw = Math.max(W * 1.1, H * 1.2), bh = bw * 576 / 1344, steg = bh * 0.42, antall = Math.ceil((H * 1.4) / steg) + 1;
  sky.style.cssText = `position:absolute;left:${(W - bw) / 2}px;width:${bw}px;height:${steg * (antall - 1) + bh}px;top:0;z-index:50`;
  let skyKlar = !skyK, skyLast = () => {};
  if (skyK) {
    const bilder = [];
    for (let j = 0; j < antall; j++) {
      const im = el("img", "", sky); im.alt = ""; im.decoding = "async";
      im.style.cssText = `position:absolute;left:0;top:${j * steg}px;width:${bw}px;height:${bh}px`;
      bilder.push(im);
    }
    bilder[0].onload = () => { skyKlar = true; };
    skyLast = () => bilder.forEach((im) => { if (!im.src) im.src = opts.base + skyK.sky; });
  }
  gsap.set(sky, { y: H * 1.05 });

  const cues = [];
  let t = 0;
  skudd.forEach((k) => { cues.push(t); t += k.varighet; });
  const lengde = t;
  const himmel = byggde[byggde.length - 1];

  function slutt(hvordan) {
    if (ferdigNaa) return;
    ferdigNaa = true;
    if (tl) tl.kill();
    window.removeEventListener("resize", hopp);
    document.removeEventListener("visibilitychange", synlig);
    // the final frame: the hero picture exactly where the page draws it (recomputed, in case the window changed)
    himmel.last();
    plasserHimmel(himmel.plate, opts.heroImg);
    byggde.forEach((b) => { if (b !== himmel) gsap.set(b.node, { opacity: 0 }); });
    gsap.set(himmel.node, { opacity: 1, scale: 1, x: 0, y: 0 });
    gsap.set(Object.values(himmel.layers), { x: 0, y: 0, xPercent: 0 });
    sky.style.display = "none";
    rot.dataset.skudd = himmel.k.id;
    rot.style.transition = `opacity ${UT_MS}ms ease`;
    rot.style.opacity = "0";
    setTimeout(() => {
      rot.remove();
      tegnRuter(opts.svg);
      svar(hvordan);
    }, UT_MS);
  }
  function hopp() { slutt("hoppet"); }
  function synlig() {
    if (document.hidden) skjultFra = performance.now();
    else if (skjultFra && performance.now() - skjultFra > BORTE_MS) hopp();
  }

  // an arriving shot: its layers land off register and snap in; layers with dybde drift a little for depth
  function inn(b, at) {
    Object.entries(b.layers).forEach(([id, n]) => {
      const l = (b.k.lag ? b.k.lag[crop] : []).find((x) => x.id === id);
      if (l && l.fra) { // this layer travels in from elsewhere (in % of the plate) and lands as the shot ends
        tl.fromTo(n, { x: (l.fra[0] * b.plate.offsetWidth) / 100, y: (l.fra[1] * b.plate.offsetHeight) / 100 }, { x: 0, y: 0, duration: b.k.varighet - 0.3, ease: "power2.out", immediateRender: false }, at);
        return;
      }
      if (id !== "bak" && id !== "bilde") tl.fromTo(n, { x: 10, y: -8 }, { x: 0, y: 0, duration: 0.6, ease: "back.out(2.4)", immediateRender: false }, at + 0.1);
      if (l && l.dybde) tl.to(n, { xPercent: -l.dybde * 3, duration: b.k.varighet + 0.5, ease: "none" }, at);
    });
  }

  function bygg() {
    tl = gsap.timeline({ paused: true, onComplete: () => slutt("slutt") });
    byggde.forEach((b, i) => {
      const c = cues[i], neste = cues[i + 1] !== undefined ? cues[i + 1] : lengde;
      tl.call(() => { rot.dataset.skudd = b.k.id; if (byggde[i + 1]) { byggde[i + 1].last(); if (byggde[i + 1].k.sky) skyLast(); } }, null, c);
      if (i === 0) { inn(b, 0); tl.to(b.node, { scale: 1.25, duration: neste - 0.5, ease: "sine.inOut" }, 0); return; }
      const a = byggde[i - 1], dx = a.U[0] - b.P[0], dy = a.U[1] - b.P[1];
      const sjekk = (at) => tl.call(() => { if (!b.klar || (b.k.inn === "sky" && !skyKlar)) hopp(); }, null, at);
      // the old shot leaves by its exit point: move its transform origin there while it sits at scale 1
      if (a.U !== a.P) tl.set(a.node, { transformOrigin: `${a.U[0]}px ${a.U[1]}px` }, c - (b.k.inn === "vindu" ? 0.71 : 0.51));
      if (b.k.inn === "form") {
        sjekk(c - 0.5);
        tl.to(a.node, { scale: 1.7, duration: 0.5, ease: "power2.in" }, c - 0.5).to(a.node, { opacity: 0, duration: 0.35, ease: "none" }, c - 0.35);
        tl.set(b.node, { x: dx, y: dy, scale: 0.55 }, c - 0.36).to(b.node, { opacity: 1, duration: 0.35, ease: "none" }, c - 0.35)
          .to(b.node, { x: 0, y: 0, scale: 1, duration: 0.9, ease: "power2.out" }, c - 0.35)
          .to(b.node, { scale: 1.06, duration: Math.max(0.1, neste - c - 1.05), ease: "sine.inOut" }, c + 0.55);
        inn(b, c - 0.35);
      } else if (b.k.inn === "trekk") {
        sjekk(c - 0.5);
        tl.to(a.node, { scale: 0.4, duration: 0.6, ease: "power2.inOut" }, c - 0.5).to(a.node, { opacity: 0, duration: 0.35, ease: "none" }, c - 0.25);
        tl.set(b.node, { x: dx, y: dy, scale: 1.6 }, c - 0.51).to(b.node, { opacity: 1, duration: 0.3, ease: "none" }, c - 0.5)
          .to(b.node, { x: 0, y: 0, scale: 1, duration: 1.0, ease: "power2.inOut" }, c - 0.5);
        inn(b, c - 0.5);
      } else if (b.k.inn === "vindu") {
        sjekk(c - 0.7);
        tl.to(a.node, { scale: 1.6, duration: 0.7, ease: "power2.in" }, c - 0.7).to(a.node, { opacity: 0, duration: 0.3, ease: "none" }, c - 0.3);
        tl.set(b.node, { x: dx, y: dy, scale: 0.6 }, c - 0.31).to(b.node, { opacity: 1, duration: 0.3, ease: "none" }, c - 0.3)
          .to(b.node, { x: 0, y: 0, scale: 1, duration: 0.8, ease: "power2.out" }, c - 0.3)
          .to(b.node, { scale: 1.08, duration: Math.max(0.1, neste - c - 1.4), ease: "sine.inOut" }, c + 0.5);
        inn(b, c - 0.3);
      } else { // "sky": the cloud band wipes up; the shot is swapped while it covers the screen
        sjekk(c - 0.9);
        tl.to(a.node, { y: -H * 0.35, scale: 0.85, duration: 0.9, ease: "power1.in" }, c - 0.9);
        const sh = sky.offsetHeight;
        tl.to(sky, { y: -sh * 1.02, duration: 1.3, ease: "power1.inOut" }, c - 0.8);
        tl.set(a.node, { opacity: 0 }, c - 0.15).set(b.node, { opacity: 1, scale: 1.25 }, c - 0.15)
          .to(b.node, { scale: 1, duration: neste - c + 0.15, ease: "power2.out" }, c - 0.15);
        inn(b, c - 0.15);
      }
    });
  }

  skjulRuter(opts.svg);
  window.addEventListener("resize", hopp);
  document.addEventListener("visibilitychange", synlig);
  byggde[0].last();
  if (byggde[1]) byggde[1].last();
  himmel.last(); // the page loads this picture anyway; asking now means it is there for any hand-off
  const start = performance.now();
  (function vent() {
    if (ferdigNaa) return;
    if (byggde[0].klar) {
      bygg();
      rot.dataset.skudd = byggde[0].k.id;
      rot.dataset.start = String(performance.now());
      tl.play();
    } else if (performance.now() - start > VENT_START_MS) hopp();
    else setTimeout(vent, 50);
  })();
  return { hopp, ferdig };
}
