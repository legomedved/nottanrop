/*
  Forhandlere hero v2 — «Postkort fra hyllene»
  Three shops get a printed postcard each, fanned out like cards on a kitchen table. A postcard opens its shop on the map.
  The drawings are made from the shops' own descriptions in the CMS, in the Fredheim hero's style. They are
  illustrations, not portraits: swap in a redraw from a real photo when we have one (same file name).
  Add a postcard: put a 1200 × 800 webp in assets/forhandlere/ and add a line to KORT. A shop that is no longer
  in the CMS list simply loses its card.
*/
import css from "./fh-hero.css";

const KORT = [
  { navn: "Fredheim Gårdsutsalg", fil: "nan-ill-postkort-fredheim-gardsutsalg-1200.webp", alt: "Tegning av et rødt gårdsutsalg med gresskar i kasser, og utsikt over kornåkre og Mjøsa. Helt Nøtta står på taket." },
  { navn: "Haneborg Gård", fil: "nan-ill-postkort-haneborg-gard-1200.webp", alt: "Tegning av en hvit gårdsbutikk med rød dør, kasser med grønnsaker og en åker med moden mais, fjorden i det fjerne." },
  { navn: "Gårdsbutikken på Schrader Gartneri", fil: "nan-ill-postkort-schrader-gartneri-1200.webp", alt: "Tegning av gamle, hvite drivhus fulle av tomater, med blomsterpotter foran og Oslofjorden bak furutrærne." },
];

// A postmark: ring text, a jar lid in the middle, wavy cancellation lines.
const merke = (id) => `<svg class="pk-mark" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="${id}" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0"/></defs>
<g fill="none" stroke="#e23c2e" stroke-width="2.4"><circle cx="60" cy="60" r="55"/><circle cx="60" cy="60" r="31"/><path d="M96 46 q9 -7 18 0 t18 0 M96 60 q9 -7 18 0 t18 0 M96 74 q9 -7 18 0 t18 0" stroke-linecap="round"/></g>
<text font-family="Dmmono, 'DM Mono', monospace" font-size="11.5" font-weight="500" letter-spacing="2.2" fill="#e23c2e"><textPath href="#${id}">I HYLLA · NØTTANROP · I HYLLA · NØTTANROP ·</textPath></text>
<text x="60" y="57" text-anchor="middle" font-family="Dmmono, 'DM Mono', monospace" font-size="10" font-weight="500" letter-spacing="1" fill="#e23c2e">FAST</text>
<text x="60" y="70" text-anchor="middle" font-family="Dmmono, 'DM Mono', monospace" font-size="10" font-weight="500" letter-spacing="1" fill="#e23c2e">STASJON</text></svg>`;

export function heroInit(assets, kart) {
  const hero = document.querySelector(".fh-hero");
  const content = hero && hero.querySelector(".fh-hero_content");
  if (!hero || !content || hero.querySelector(".pk")) return;
  const shops = kart ? kart.shops : [];
  const kort = KORT.map((k) => ({ ...k, s: shops.find((s) => s.navn === k.navn) })).filter((k) => k.s);
  if (kort.length < 2) return; // not enough to fan out: keep the old hero
  if (!document.getElementById("pk-css")) { const st = document.createElement("style"); st.id = "pk-css"; st.textContent = css; document.head.appendChild(st); }

  const pk = document.createElement("div");
  pk.className = "pk";
  const fan = document.createElement("div");
  fan.className = "pk-fan";
  pk.appendChild(fan);
  kort.forEach((k, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "pk-card";
    b.setAttribute("aria-label", `${k.s.navn}, ${k.s.sted}. Vis på kartet.`);
    b.innerHTML = `<img src="${assets}forhandlere/${k.fil}" alt="${k.alt}" width="1200" height="800" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">
      <span class="pk-cap"><small>Hilsen fra ${k.s.sted.split(",")[0]}</small><b>${k.s.navn.replace(/^Gårdsbutikken på /, "")}</b></span>${merke("pk-ring-" + i)}`;
    b.addEventListener("click", () => {
      kart.select(k.s, { zoom: true });
      kart.root.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
    fan.appendChild(b);
  });
  const foot = document.createElement("p");
  foot.className = "pk-foot";
  foot.innerHTML = `<span>${kort.length} av ${shops.length} hyller. Resten står på kartet.</span><a href="#butikkart">Finn din nærmeste <span aria-hidden="true">↓</span></a>`;
  pk.appendChild(foot);
  hero.appendChild(pk);
  hero.classList.add("fh-hero--postkort");
  if (!kart.root.id) kart.root.id = "butikkart";
  foot.querySelector("a").addEventListener("click", (e) => {
    e.preventDefault();
    kart.root.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    kart.input.focus({ preventScroll: true });
  });

  // the cards drift a little apart as the page scrolls: three plates, three speeds
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.matchMedia("(min-width: 992px)").matches) {
    const cards = [...fan.children], f = [0.05, -0.04, 0.09];
    let tick = false;
    window.addEventListener("scroll", () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const y = window.scrollY;
        if (y < hero.offsetHeight) cards.forEach((c, i) => c.style.setProperty("--pk-y", `${(y * f[i]).toFixed(1)}px`));
      });
    }, { passive: true });
  }
}
