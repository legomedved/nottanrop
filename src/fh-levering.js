/*
  Forhandlere — «Siste utrykning»
  Replaces the long «Turen» list (the map above does that job now) with one small scene:
  Helt Nøtta glides in under the awning of a farm shop, sets a Mandelykke jar on the empty end of the
  counter, and is gone before the postmark lands. Plays once when the postcard scrolls into view.

  The .fh-stop items stay in the DOM, hidden: the map reads its shops from them.
  No GSAP (or reduced motion): the scene is drawn in its finished state, with the jar already on the counter.
*/
import css from "./fh-levering.css";

const NS = "http://www.w3.org/2000/svg";
const INK = "#1b1108";
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The scene is a 1960s screen-print illustration (assets/nan-ill-gardsbutikk-*.webp, drawn in the
// same hand as the Utforsk stamps: spot plates, halftone, hatching). Sign, chalkboard and the counter's
// right third are left blank in the print; lettering, the delivered jar, the tag and the postmark are
// laid over it and run through the same riso ink filter as the icons (speckled, brushed).
const LEVER = 500, TOPP = 317;          // the empty run of the counter, where the jar lands
const SQ = { w: 170, h: 116, px: 163, py: 82 }; // squirrel size, and the jar's foot relative to it (in the paws)
const HOLD = { x: LEVER - SQ.px, y: TOPP - 37 - SQ.py }; // hovering 37 above the counter
const JAR = { w: 40, h: 51.4 };

function scene(assets) {
  const d = new Date();
  const dato = `${d.getDate()}.${d.getMonth() + 1}.`;
  const bilde = window.matchMedia("(max-width: 700px)").matches ? "900" : "1600";
  const jar = `<image href="${assets}nan-ill-levert-glass-140.webp" x="${-JAR.w / 2}" y="${-JAR.h}" width="${JAR.w}" height="${JAR.h}"/>`;

  return `<svg class="lv-svg" viewBox="0 0 680 453" role="presentation" focusable="false">
  <defs>
    <path id="lv-ring" d="M0 0 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0"/>
    <clipPath id="lv-kritt-klipp"><rect class="lv-kritt-klipp" x="0" y="12" width="0" height="28"/></clipPath>
    <filter id="lv-blekk" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="23" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -18 13.4" result="holes"/>
      <feComposite in="SourceGraphic" in2="holes" operator="in" result="speck"/>
      <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="1" seed="9" result="w"/>
      <feDisplacementMap in="speck" in2="w" scale="1.3" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <image href="${assets}nan-ill-gardsbutikk-${bilde}.webp" width="680" height="453" preserveAspectRatio="xMidYMid slice"/>

  <!-- the sign, hand-lettered on the blank board -->
  <g transform="translate(458 51) rotate(-4.6)" filter="url(#lv-blekk)">
    <text class="lv-skilt" y="6" text-anchor="middle" font-size="31" letter-spacing=".5" fill="#3a2410">Gårdsbutikk</text>
    <text class="lv-mono" y="21.5" text-anchor="middle" font-size="8.4" letter-spacing="2.4" fill="#b43024">ÅPENT · LOKALT · NESODDEN</text>
  </g>

  <!-- the chalkboard -->
  <g transform="translate(76 284) rotate(-2.6)">
    <text class="lv-mono" x="2" y="10" font-size="8.5" letter-spacing="2" fill="#fbf7f3" opacity=".8">I DAG:</text>
    <text class="lv-kritt" x="0" y="33" font-size="17" textLength="74" lengthAdjust="spacingAndGlyphs" fill="#ffc86d" clip-path="url(#lv-kritt-klipp)" filter="url(#lv-blekk)">Mandelykke</text>
    <path d="M2 44 q18 -4 36 0 t34 -1" fill="none" stroke="#fbf7f3" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>
  </g>

  <!-- «NYTT!» on a string from the counter's edge -->
  <g class="lv-lapp" filter="url(#lv-blekk)">
    <path d="M${LEVER} 339 V352" stroke="#1b1108" stroke-width="1.3"/>
    <rect x="${LEVER - 22}" y="351" width="44" height="21" rx="2" fill="#fbf7f3" stroke="#1b1108" stroke-width="1.6"/>
    <text class="lv-mono" x="${LEVER}" y="365.5" text-anchor="middle" font-size="9" letter-spacing="1.4" fill="#b43024">NYTT!</text>
  </g>

  <!-- the delivery: dust, jar, squirrel -->
  <g class="lv-stov" fill="none" stroke="#1b1108" stroke-width="1.6" stroke-linecap="round" opacity="0">
    <path d="M${LEVER - 26} ${TOPP - 4} q-8 -2 -12 -9"/><path d="M${LEVER + 26} ${TOPP - 4} q8 -2 12 -9"/>
    <path d="M${LEVER - 30} ${TOPP - 14} l-6 -4"/><path d="M${LEVER + 30} ${TOPP - 14} l6 -4"/>
  </g>
  <g class="lv-flyr">
    <g class="lv-levert"><g transform="translate(${SQ.px} ${SQ.py})">${jar}</g></g>
    <g class="lv-ekorn"><image href="${assets}nan-ill-heltnotta-flyr-tom-360.webp" width="${SQ.w}" height="${SQ.h}"/></g>
  </g>

  <!-- postmark, over the water between the chalkboard and the stall -->
  <g transform="translate(212 222) rotate(-12)"><g class="lv-stempel" opacity="0"><g filter="url(#lv-blekk)">
    <g fill="none" stroke="#b43024" stroke-width="2.4"><circle r="46"/><circle r="26"/>
      <path d="M-56 -14 q-9 -7 -18 0 t-18 0 M-56 0 q-9 -7 -18 0 t-18 0 M-56 14 q-9 -7 -18 0 t-18 0" stroke-linecap="round"/></g>
    <text class="lv-mono" font-size="9.6" letter-spacing="2" fill="#b43024"><textPath href="#lv-ring">LEVERT · NØTTANROP · LEVERT · NØTTANROP ·</textPath></text>
    <text class="lv-mono" y="-3" text-anchor="middle" font-size="10.5" letter-spacing="1" fill="#b43024">LEVERT</text>
    <text class="lv-mono" y="11" text-anchor="middle" font-size="9.5" letter-spacing="1" fill="#b43024">${dato}</text>
  </g></g></g>
</svg>`;
}

export function leveringInit(assets) {
  const rute = document.querySelector("#fh-rute, .fh-rute");
  if (!rute || document.querySelector(".lv")) return;
  if (!document.getElementById("lv-css")) { const st = document.createElement("style"); st.id = "lv-css"; st.textContent = css; document.head.appendChild(st); }

  const sec = document.createElement("section");
  sec.className = "lv";
  sec.id = "levering";
  sec.setAttribute("aria-labelledby", "lv-tittel");
  sec.innerHTML = `<div class="lv-wrap">
    <div class="lv-tekst">
      <p class="lv-eyebrow">Siste utrykning</p>
      <h2 class="lv-tittel" id="lv-tittel">Helt Nøtta leverer. Hylla gjør resten.</h2>
      <p class="lv-lead">Kartet over viser hvor glassene står i dag. Mangler det en hylle i nærheten av deg?</p>
      <a class="lv-lenke" href="#bli-forhandler">Bli forhandler <span aria-hidden="true">→</span></a>
    </div>
    <figure class="lv-kort" aria-hidden="true">${scene(assets)}</figure>
  </div>`;
  rute.parentNode.insertBefore(sec, rute);
  // phones: crop most of the sky so the shop is bigger
  if (window.matchMedia("(max-width: 479px)").matches) sec.querySelector(".lv-svg").setAttribute("viewBox", "58 0 622 414");
  document.documentElement.classList.add("lv-aktiv"); // hides the old list (CSS); its .fh-stop items stay for the map

  // the hero's «Bli med på turen ↓» pointed at the old list
  document.querySelectorAll('a[href="#fh-rute"]').forEach((a) => {
    a.setAttribute("href", "#butikkart");
    if (/turen/i.test(a.textContent)) a.innerHTML = `Finn nærmeste hylle <span aria-hidden="true">↓</span>`;
  });

  const q = (s) => sec.querySelector(s);
  const parts = {
    kort: q(".lv-kort"), fly: q(".lv-flyr"), sq: q(".lv-ekorn"), jar: q(".lv-levert"), stov: q(".lv-stov"),
    lapp: q(".lv-lapp"), stempel: q(".lv-stempel"), kritt: q(".lv-kritt-klipp"),
  };
  animate(parts);
}

// finished state (no GSAP, or reduced motion): jar on the counter, postmark down, chalk written,
// and Helt Nøtta caught the moment after letting go
function ferdig(p) {
  p.fly.setAttribute("transform", `translate(${HOLD.x} ${HOLD.y})`);
  p.jar.setAttribute("transform", "translate(0 37)");
  p.sq.setAttribute("transform", "translate(0 -16)");
  p.stempel.setAttribute("opacity", ".92");
  p.kritt.setAttribute("width", "80");
}

function animate(p, tries = 0) {
  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (reduce()) return ferdig(p);
  if (!gsap || !ST) {
    if (tries < 40) return setTimeout(() => animate(p, tries + 1), 150);
    return ferdig(p);
  }
  gsap.registerPlugin(ST);
  gsap.set(p.fly, { x: -280, y: 40, rotation: -8, transformOrigin: "50% 50%" });
  gsap.set(p.stempel, { opacity: 0, transformOrigin: "50% 50%" });

  // the parent carries squirrel + jar together; then the jar drops and the squirrel leaves on its own
  const tl = gsap.timeline({ paused: true });
  tl.to(p.fly, { x: HOLD.x, duration: 1.5, ease: "power2.out" }, 0)
    .to(p.fly, { y: HOLD.y, duration: 1.5, ease: "back.out(1.4)" }, 0)
    .to(p.fly, { rotation: 0, duration: 1.2, ease: "sine.out" }, 0.2)
    // let go
    .to(p.sq, { y: -16, rotation: -4, transformOrigin: "50% 50%", duration: 0.35, ease: "power1.out" }, 1.6)
    .to(p.jar, { y: 37, duration: 0.55, ease: "bounce.out" }, 1.6)
    .fromTo(p.stov, { opacity: 1, scale: 0.6, svgOrigin: `${LEVER} ${TOPP}` }, { opacity: 0, scale: 1.3, duration: 0.5, ease: "power1.out" }, 1.82)
    .fromTo(p.lapp, { rotation: 18, svgOrigin: `${LEVER} 339` }, { rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.25)" }, 1.82)
    // and off again, up and out to the right
    .to(p.sq, { x: 780 - HOLD.x, y: -200 - HOLD.y, rotation: -20, duration: 1.1, ease: "power2.in" }, 2.05)
    // the postmark lands
    .fromTo(p.stempel, { opacity: 0, scale: 2.1 }, { opacity: 0.92, scale: 1, duration: 0.28, ease: "power4.in" }, 2.7)
    .fromTo(p.kort, { x: -4, y: 2 }, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.3)", clearProps: "transform" }, 2.98)
    .to(p.kritt, { attr: { width: 80 }, duration: 0.9, ease: "steps(10)" }, 3.05);

  ST.create({ trigger: p.kort, start: "top 72%", once: true, onEnter: () => tl.play(0) });
}
