/*
  Forhandlere — «Siste utrykning»
  Replaces the long «Turen» list (the map above does that job now) with one small scene:
  Helt Nøtta glides in under the awning of a farm shop, sets a Mandelykke jar in the empty slot on the
  counter, and is gone before the postmark lands. Plays once when the postcard scrolls into view.

  The .fh-stop items stay in the DOM, hidden: the map reads its shops from them.
  No GSAP (or reduced motion): the scene is drawn in its finished state, with the jar already on the shelf.
*/
import css from "./fh-levering.css";

const NS = "http://www.w3.org/2000/svg";
const INK = "#1b1108";
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A jar standing on (0,0): body in the product colour, brown lid, cream label with the orange nut dot.
const jar = (fill, extra = "") => `<g class="lv-jar" ${extra}>
  <rect x="-19" y="-45" width="38" height="45" rx="7" fill="${fill}" stroke="${INK}" stroke-width="2"/>
  <path d="M-13 -38 v26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>
  <rect x="-19" y="-33" width="38" height="17" fill="#fbf7f3" stroke="${INK}" stroke-width="1.6"/>
  <circle cx="0" cy="-24.5" r="4" fill="#ff7a2a" stroke="${INK}" stroke-width="1.2"/>
  <rect x="-16" y="-53" width="32" height="9" rx="2" fill="#5a3a1c" stroke="${INK}" stroke-width="2"/>
  <path d="M-10 -51 v5 M-4 -51 v5 M2 -51 v5 M8 -51 v5" stroke="#24170b" stroke-width="1.2"/>
</g>`;

const SLOTS = [296, 350, 404, 458, 512, 566];
const HYLLE = ["#e23c2e", "#bee6db", "#e2506e", null, "#7fa233", "#b8be6e"]; // null = the empty slot
const LEVER = 458, TOPP = 322;          // where the delivered jar ends up
const SQ = { w: 170, h: 116, px: 163, py: 82 }; // squirrel size, and the jar's foot relative to it (in the paws)
const HOLD = { x: LEVER - SQ.px, y: TOPP - 37 - SQ.py }; // hovering 37 above the counter

function scene(assets) {
  const d = new Date();
  const dato = `${d.getDate()}.${d.getMonth() + 1}.`;
  const stripes = Array.from({ length: 12 }, (_, i) =>
    `<rect x="${232 + i * 33}" y="96" width="33" height="26" fill="${i % 2 ? "#fbf7f3" : "#e23c2e"}"/>`).join("");
  const scallops = Array.from({ length: 12 }, (_, i) =>
    `<path d="M${232 + i * 33} 122 a16.5 16.5 0 0 0 33 0 z" fill="${i % 2 ? "#fbf7f3" : "#e23c2e"}" stroke="${INK}" stroke-width="2"/>`).join("");
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2, r1 = 78, r2 = 128;
    return `<path d="M${(120 + Math.cos(a) * r1).toFixed(1)} ${(112 + Math.sin(a) * r1).toFixed(1)} L${(120 + Math.cos(a) * r2).toFixed(1)} ${(112 + Math.sin(a) * r2).toFixed(1)}"/>`;
  }).join("");
  const planks = Array.from({ length: 11 }, (_, i) => `<path d="M${290 + i * 28} 120 v202"/>`).join("");
  const backJars = [318, 372, 426, 480, 534].map((x, i) =>
    `<g transform="translate(${x} 200) scale(.62)" opacity=".5">${jar(["#ff7a2a", "#e23c2e", "#bee6db", "#ffb02e", "#7a2e68"][i])}</g>`).join("");
  const shelf = SLOTS.map((x, i) => HYLLE[i]
    ? `<g transform="translate(${x} ${TOPP})">${jar(HYLLE[i])}</g>`
    : `<rect class="lv-ledig" x="${x - 19}" y="${TOPP - 53}" width="38" height="53" rx="7" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 4" opacity=".45"/>`).join("");
  const grass = Array.from({ length: 22 }, (_, i) => `<path d="M${14 + i * 31} 420 l3 -7 l3 7"/>`).join("");

  return `<svg class="lv-svg" viewBox="0 0 680 440" role="presentation" focusable="false">
  <defs>
    <path id="lv-ring" d="M0 0 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0"/>
    <clipPath id="lv-kritt-klipp"><rect class="lv-kritt-klipp" x="150" y="330" width="0" height="34"/></clipPath>
  </defs>
  <g class="lv-sol"><circle cx="120" cy="112" r="64" fill="#ffe4d4"/><g stroke="#ffa169" stroke-width="5" stroke-linecap="round" opacity=".55">${rays}</g></g>
  <g stroke="${INK}" stroke-width="2" fill="none" opacity=".35">${grass}</g>
  <path d="M0 420 H680" stroke="${INK}" stroke-width="2.5"/>

  <!-- the shop -->
  <rect x="262" y="118" width="336" height="204" fill="#f5e0c6" stroke="${INK}" stroke-width="2"/>
  <g stroke="#c49a6c" stroke-width="1.5" opacity=".6">${planks}</g>
  <rect x="278" y="200" width="304" height="8" fill="#c49a6c" stroke="${INK}" stroke-width="2"/>
  ${backJars}
  <rect x="250" y="96" width="14" height="324" fill="#c49a6c" stroke="${INK}" stroke-width="2"/>
  <rect x="596" y="96" width="14" height="324" fill="#c49a6c" stroke="${INK}" stroke-width="2"/>
  <g>${stripes}<rect x="232" y="96" width="396" height="26" fill="none" stroke="${INK}" stroke-width="2.4"/></g>
  ${scallops}
  <path d="M372 96 V82 M488 96 V82" stroke="${INK}" stroke-width="2"/>
  <rect x="330" y="34" width="200" height="50" rx="4" fill="#fbf7f3" stroke="${INK}" stroke-width="2.5"/>
  <text class="lv-mono" x="430" y="58" text-anchor="middle" font-size="15" letter-spacing="3" fill="${INK}">GÅRDSBUTIKK</text>
  <text class="lv-mono" x="430" y="75" text-anchor="middle" font-size="9.5" letter-spacing="2.4" fill="#e23c2e">ÅPENT · LOKALT</text>

  <!-- counter -->
  <rect x="264" y="334" width="332" height="86" fill="#5a3a1c" stroke="${INK}" stroke-width="2"/>
  <path d="M264 362 H596 M264 391 H596" stroke="#24170b" stroke-width="2"/>
  ${shelf}
  <rect x="256" y="${TOPP}" width="348" height="12" fill="#c49a6c" stroke="${INK}" stroke-width="2"/>
  <g class="lv-lapp">
    <path d="M${LEVER} 334 V350" stroke="#fbf7f3" stroke-width="1.5"/>
    <rect x="${LEVER - 21}" y="349" width="42" height="21" rx="3" fill="#fbf7f3" stroke="${INK}" stroke-width="1.6"/>
    <text class="lv-mono" x="${LEVER}" y="363.5" text-anchor="middle" font-size="9" letter-spacing="1.4" fill="#e23c2e">NYTT!</text>
  </g>

  <!-- chalkboard -->
  <path d="M160 420 L184 296 M236 420 L212 296" stroke="#5a3a1c" stroke-width="5" stroke-linecap="round"/>
  <rect x="138" y="290" width="120" height="84" rx="4" fill="#2a1a10" stroke="#c49a6c" stroke-width="5"/>
  <text class="lv-mono" x="150" y="314" font-size="10" letter-spacing="2" fill="#fbf7f3" opacity=".85">I DAG:</text>
  <text class="lv-kritt" x="149" y="350" font-size="16.5" textLength="96" lengthAdjust="spacingAndGlyphs" fill="#ffa169" clip-path="url(#lv-kritt-klipp)">Mandelykke</text>

  <!-- the delivery: dust, jar, squirrel -->
  <g class="lv-stov" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0">
    <path d="M${LEVER - 26} ${TOPP - 4} q-8 -2 -12 -9"/><path d="M${LEVER + 26} ${TOPP - 4} q8 -2 12 -9"/>
    <path d="M${LEVER - 30} ${TOPP - 14} l-6 -4"/><path d="M${LEVER + 30} ${TOPP - 14} l6 -4"/>
  </g>
  <g class="lv-flyr">
    <g class="lv-levert"><g transform="translate(${SQ.px} ${SQ.py})">${jar("#ff7a2a")}</g></g>
    <g class="lv-ekorn"><image href="${assets}nan-ill-heltnotta-flyr-tom-360.webp" width="${SQ.w}" height="${SQ.h}"/></g>
  </g>

  <!-- postmark -->
  <g transform="translate(600 74) rotate(-12)"><g class="lv-stempel" opacity="0">
    <g fill="none" stroke="#e23c2e" stroke-width="2.4"><circle r="48"/><circle r="27"/>
      <path d="M-58 -14 q-9 -7 -18 0 t-18 0 M-58 0 q-9 -7 -18 0 t-18 0 M-58 14 q-9 -7 -18 0 t-18 0" stroke-linecap="round"/></g>
    <text class="lv-mono" font-size="10" letter-spacing="2" fill="#e23c2e"><textPath href="#lv-ring">LEVERT · NØTTANROP · LEVERT · NØTTANROP ·</textPath></text>
    <text class="lv-mono" y="-3" text-anchor="middle" font-size="10.5" letter-spacing="1" fill="#e23c2e">LEVERT</text>
    <text class="lv-mono" y="11" text-anchor="middle" font-size="9.5" letter-spacing="1" fill="#e23c2e">${dato}</text>
  </g></g>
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
  if (window.matchMedia("(max-width: 479px)").matches) sec.querySelector(".lv-svg").setAttribute("viewBox", "112 16 560 424");
  document.documentElement.classList.add("lv-aktiv"); // hides the old list (CSS); its .fh-stop items stay for the map

  // the hero's «Bli med på turen ↓» pointed at the old list
  document.querySelectorAll('a[href="#fh-rute"]').forEach((a) => {
    a.setAttribute("href", "#butikkart");
    if (/turen/i.test(a.textContent)) a.innerHTML = `Finn nærmeste hylle <span aria-hidden="true">↓</span>`;
  });

  const q = (s) => sec.querySelector(s);
  const parts = {
    kort: q(".lv-kort"), fly: q(".lv-flyr"), sq: q(".lv-ekorn"), jar: q(".lv-levert"), slot: q(".lv-ledig"), stov: q(".lv-stov"),
    lapp: q(".lv-lapp"), stempel: q(".lv-stempel"), kritt: q(".lv-kritt-klipp"), sol: q(".lv-sol"),
  };
  animate(parts);
}

// finished state (no GSAP, or reduced motion): jar on the counter, postmark down, chalk written,
// and Helt Nøtta caught the moment after letting go
function ferdig(p) {
  p.fly.setAttribute("transform", `translate(${HOLD.x} ${HOLD.y})`);
  p.jar.setAttribute("transform", "translate(0 37)");
  p.sq.setAttribute("transform", "translate(0 -16)");
  if (p.slot) p.slot.setAttribute("opacity", "0");
  p.stempel.setAttribute("opacity", ".92");
  p.kritt.setAttribute("width", "110");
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
  gsap.to(p.sol, { rotation: 360, svgOrigin: "120 112", duration: 90, ease: "none", repeat: -1 });

  // the parent carries squirrel + jar together; then the jar drops and the squirrel leaves on its own
  const tl = gsap.timeline({ paused: true });
  tl.to(p.fly, { x: HOLD.x, duration: 1.5, ease: "power2.out" }, 0)
    .to(p.fly, { y: HOLD.y, duration: 1.5, ease: "back.out(1.4)" }, 0)
    .to(p.fly, { rotation: 0, duration: 1.2, ease: "sine.out" }, 0.2)
    // let go
    .to(p.sq, { y: -16, rotation: -4, transformOrigin: "50% 50%", duration: 0.35, ease: "power1.out" }, 1.6)
    .to(p.jar, { y: 37, duration: 0.55, ease: "bounce.out" }, 1.6)
    .to(p.slot, { opacity: 0, duration: 0.15 }, 1.75)
    .fromTo(p.stov, { opacity: 1, scale: 0.6, svgOrigin: `${LEVER} ${TOPP}` }, { opacity: 0, scale: 1.3, duration: 0.5, ease: "power1.out" }, 1.82)
    .fromTo(p.lapp, { rotation: 18, svgOrigin: `${LEVER} 334` }, { rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.25)" }, 1.82)
    // and off again, up and out to the right
    .to(p.sq, { x: 780 - HOLD.x, y: -200 - HOLD.y, rotation: -20, duration: 1.1, ease: "power2.in" }, 2.05)
    // the postmark lands
    .fromTo(p.stempel, { opacity: 0, scale: 2.1 }, { opacity: 0.92, scale: 1, duration: 0.28, ease: "power4.in" }, 2.7)
    .fromTo(p.kort, { x: -4, y: 2 }, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.3)", clearProps: "transform" }, 2.98)
    .to(p.kritt, { attr: { width: 110 }, duration: 0.9, ease: "steps(10)" }, 3.05);

  ST.create({ trigger: p.kort, start: "top 72%", once: true, onEnter: () => tl.play(0) });
}
