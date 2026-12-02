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
const BORTE_MS = 1000;
const FORUT = 2;              // shots whose pictures are requested ahead of the one on screen        // tab hidden longer than this: hand off on return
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
      // around the picture: the hero's own background (on the live page the see-through nav sits over it), not paper
      const bg = opts.hero && getComputedStyle(opts.hero).backgroundColor;
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") node.style.background = bg;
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
    // ready = every picture loaded and decoded (a shot hidden at opacity 0 is not decoded by the browser, so a hard cut
    // to it would show one blank frame); a picture that failed is not ready
    b.loaded.then(() => {
      if (plate.querySelector(".nan-pu-feil")) return;
      return Promise.all([...plate.querySelectorAll("img")].map((im) => (im.decode ? im.decode().catch(() => {}) : null))).then(() => { byggd.klar = true; });
    });
    gsap.set(node, { opacity: i === 0 ? 1 : 0, transformOrigin: `${P[0]}px ${P[1]}px` });
    return byggd;
  });
  // the cloud bank: the band picture stacked with overlaps until it is taller than the screen; opaque where the bands overlap
  const W = window.innerWidth, skyK = skudd.find((k) => k.sky);
  const sky = el("div", "nvf-sky", scene);
  const bw = Math.max(W * 1.1, H * 1.2), bh = bw * 576 / 1344, steg = bh * 0.42, antall = Math.ceil((H * 2.4) / steg) + 1;
  sky.style.cssText = `position:absolute;left:${(W - bw) / 2}px;width:${bw}px;height:${steg * (antall - 1) + bh}px;top:0;z-index:50`;
  let skyKlar = !skyK, skyLast = () => {};
  if (skyK) {
    const bilder = [];
    for (let j = 0; j < antall; j++) {
      const im = el("img", "", sky); im.alt = ""; im.decoding = "async";
      im.style.cssText = `position:absolute;left:0;top:${j * steg}px;width:${bw}px;height:${bh}px`;
      bilder.push(im);
    }
    bilder[0].onload = () => { bilder[0].decode().catch(() => {}).then(() => { skyKlar = true; }); };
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
  // pictures are requested FORUT shots ahead of the one on screen: one shot ahead left the kitchen only the bread's 1.8 s
  // to arrive on a real network (staging, 2026-12-02); the bytes are the same, they are only asked for earlier
  function forut(i) {
    for (let j = i + 1; j <= i + FORUT && j < byggde.length; j++) { byggde[j].last(); if (byggde[j].k.sky) skyLast(); }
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

  // a scale capped so the shot's picture is never drawn past 2x its own pixels. NATUR is the narrowest still (the kitchen,
  // 1344 / 752; the finals are 1600 / 900): the cap stays where Lego approved the motion at gate 2;
  // never below 1, so the shot still covers the screen
  const NATUR = { desktop: 1344, mobil: 752 };
  const tak = (b, s) => Math.max(1, Math.min(s, 2 / (b.plate.offsetWidth / NATUR[crop])));

  // the offset (dx, dy) clamped so a shot at scale s (about its punkt) still covers the whole screen. The shot clips to
  // its own box (overflow hidden), so it is the box that has to cover, not the (larger) plate inside it
  function dekk(b, s, dx, dy) {
    const [px, py] = b.P;
    const L = 0, T = 0, R = b.node.clientWidth, B = b.node.clientHeight;
    const kl = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const m = 2; // px of overlap past every edge, so subpixel rounding never leaves a hairline of paper
    return [kl(dx, W + m - px - s * (R - px), -m - px - s * (L - px)), kl(dy, H + m - py - s * (B - py), -m - py - s * (T - py))];
  }

  function bygg() {
    tl = gsap.timeline({ paused: true, onComplete: () => slutt("slutt") });
    byggde.forEach((b, i) => {
      const c = cues[i], neste = cues[i + 1] !== undefined ? cues[i + 1] : lengde;
      tl.call(() => { rot.dataset.skudd = b.k.id; forut(i); }, null, c);
      if (i === 0) { inn(b, 0); tl.to(b.node, { scale: tak(b, 1.25), duration: neste - 0.5, ease: "sine.inOut" }, 0); return; }
      const a = byggde[i - 1], dx = a.U[0] - b.P[0], dy = a.U[1] - b.P[1];
      const sjekk = (at) => tl.call(() => { if (!b.klar || (b.k.inn === "sky" && !skyKlar)) hopp(); }, null, at);
      // the old shot leaves by its exit point: move its transform origin there while it sits at scale 1
      if (a.U !== a.P) tl.set(a.node, { transformOrigin: `${a.U[0]}px ${a.U[1]}px` }, c - (b.k.inn === "vindu" ? 0.81 : 0.91));
      if (b.k.inn === "form") {
        // match cut on a round shape, as an iris: the old shot pushes into its round centre, and the new shot opens out of
        // that circle, its own round shape (the swirl) sitting where the old one was; the old shot stays under it, opaque
        sjekk(c - 0.9);
        const r0 = Math.min(W, H) * 0.11, s0 = 1.2, R = Math.hypot(W, H);
        const sirkel = (r) => `circle(${r / s0}px at ${b.P[0]}px ${b.P[1]}px)`;
        tl.to(a.node, { scale: tak(a, 1.6), duration: 0.9, ease: "power2.in" }, c - 0.9);
        tl.set(b.node, { opacity: 1, x: dx, y: dy, scale: s0, clipPath: sirkel(r0) }, c - 0.3)
          .to(b.node, { clipPath: `circle(${R * 1.2}px at ${b.P[0]}px ${b.P[1]}px)`, duration: 0.8, ease: "power2.in" }, c - 0.3)
          .to(b.node, { x: 0, y: 0, scale: 1, duration: 1.0, ease: "power2.inOut" }, c - 0.3)
          .set(b.node, { clipPath: "none" }, c + 0.72).set(a.node, { opacity: 0 }, c + 0.72)
          .to(b.node, { scale: 1.05, duration: Math.max(0.1, neste - c - 0.7), ease: "sine.inOut" }, c + 0.7);
        inn(b, c - 0.3);
      } else if (b.k.inn === "trekk") {
        // pull back: the new shot arrives close on the same thing (the bread on its table) and pulls out to the room;
        // it always covers the screen. A hard cut, no dissolve: print, not video
        sjekk(c - 0.4);
        const s0 = tak(b, 1.9), [x0, y0] = dekk(b, s0, dx, dy);
        tl.set(b.node, { x: x0, y: y0, scale: s0, opacity: 1 }, c - 0.3).set(a.node, { opacity: 0 }, c - 0.3)
          .to(b.node, { x: 0, y: 0, scale: 1, duration: 0.95, ease: "power2.inOut" }, c - 0.3); // done before the next push starts
        inn(b, c - 0.3);
      } else if (b.k.inn === "vindu") {
        // through the window: the old shot pushes towards its window, and the new shot opens out of the window pane
        sjekk(c - 0.8);
        const v = a.k.vindu ? a.k.vindu[crop] : [40, 30, 20, 20], pl = a.plate;
        const rekt = [pl.offsetLeft + pl.offsetWidth * v[0] / 100, pl.offsetTop + pl.offsetHeight * v[1] / 100, pl.offsetWidth * v[2] / 100, pl.offsetHeight * v[3] / 100];
        const sp = Math.max(1, Math.min(tak(a, 1.9), (0.85 * W) / rekt[2], (0.85 * H) / rekt[3]));
        const ut = (x, i) => a.U[i] + sp * (x - a.U[i]); // where a point of the old shot lands after the push
        const L = ut(rekt[0], 0), T = ut(rekt[1], 1), Rr = ut(rekt[0] + rekt[2], 0), B = ut(rekt[1] + rekt[3], 1);
        tl.to(a.node, { scale: sp, duration: 0.8, ease: "power2.in" }, c - 0.8);
        tl.set(b.node, { opacity: 1, x: 0, y: 0, scale: 1, clipPath: `inset(${Math.max(0, T)}px ${Math.max(0, W - Rr)}px ${Math.max(0, H - B)}px ${Math.max(0, L)}px)` }, c - 0.05)
          .to(b.node, { clipPath: "inset(0px 0px 0px 0px)", duration: 0.7, ease: "power2.inOut" }, c - 0.05)
          .set(b.node, { clipPath: "none" }, c + 0.7).set(a.node, { opacity: 0 }, c + 0.7)
          .to(b.node, { scale: 1.08, duration: Math.max(0.1, neste - c - 0.2), ease: "sine.inOut" }, c);
        inn(b, c - 0.05);
      } else { // "sky": the cloud band wipes up; the shot is swapped while it covers the screen
        sjekk(c - 1.0);
        // the bank is tall enough to cover the whole screen from about c-0.4 to c; the swap sits in the middle of that
        tl.to(a.node, { scale: "+=0.06", duration: 1.0, ease: "power1.in" }, c - 1.0); // never smaller than the screen
        const sh = sky.offsetHeight;
        tl.to(sky, { y: -sh * 1.02, duration: 1.6, ease: "power1.inOut" }, c - 1.0);
        tl.set(a.node, { opacity: 0 }, c - 0.2).set(b.node, { opacity: 1, scale: 1.25 }, c - 0.2)
          .to(b.node, { scale: 1, duration: neste - c + 0.2, ease: "power2.out" }, c - 0.2);
        inn(b, c - 0.2);
      }
    });
  }

  skjulRuter(opts.svg);
  window.addEventListener("resize", hopp);
  document.addEventListener("visibilitychange", synlig);
  forut(-1);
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
