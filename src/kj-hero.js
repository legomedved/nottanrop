/*
  Nøttekjøkkenet hero — «Plakat fra kjøkkenet»
  The page's hero becomes a 1965 kitchen poster pulled as a risograph press sheet: a paper margin with a slug line
  and registration marks, the plate (the kitchen at winter dusk), the test kitchen's rubber stamp, and a colour
  control strip showing only the inks this plate is printed with. The original <h1> is moved in, not copied.
  Art: assets/kjokken/, made by art/nottekjokkenet/trykk.py from the Magnific master (see that file).
  Without this script the old Webflow hero stays as it was.

  Load on the Nøttekjøkkenet page:
    <script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/dist/kjokken.min.js" defer></script>
*/
import css from "./kj-hero.css";

const TEKST = {
  slug: ["Nøttekjøkkenet · Plakat nr. 1", "Trykket på Vinterbro", "Vinter 2026"],
  kicker: "Oppskrifter fra et norsk kjøkken",
  lead: "Vafler, grøt og riskrem slik de alltid har vært laget. Bare med en skje nøttesmør i.",
  cta: "Se oppskriftene",
  alt: "Tegning av et norsk kjøkken fra 1960-tallet i vinterskumring. Gjennom vinduet ser man den snødekte Oslofjorden med små øyer og røde hytter. På benken står et vaffeljern, en kjele med grøt og tre glass nøttesmør, og utenfor suser en superheltkappe forbi.",
};

const reg = `<svg class="kj-reg" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="6.5"/><path d="M12 0v24M0 12h24"/></g><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>`;

const stempel = `<svg class="kj-stempel" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="kj-ring" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0"/></defs>
<g fill="none" stroke="#e23c2e" stroke-width="2.6"><circle cx="60" cy="60" r="56"/><circle cx="60" cy="60" r="31"/></g>
<text font-size="11.2" font-weight="500" letter-spacing="2.4" fill="#e23c2e"><textPath href="#kj-ring">PRØVEKJØKKENET · VINTERBRO · PRØVEKJØKKENET ·</textPath></text>
<text x="60" y="56" text-anchor="middle" font-size="10.5" font-weight="500" letter-spacing="1" fill="#e23c2e">VI</text>
<text x="60" y="70" text-anchor="middle" font-size="10.5" font-weight="500" letter-spacing="1" fill="#e23c2e">TESTER</text></svg>`;

// the colour control strip: the inks on this plate, solid and as a 40 % screen
const strip = `<div class="kj-strip" aria-hidden="true">
<span style="background:#ff7a2a">OR</span><span class="t" style="color:#ff7a2a;background-color:#fbf7f3"></span>
<span style="background:#e23c2e" data-lys>RØ</span><span style="background:#bee6db">AQ</span>
<span style="background:#7fa233">GR</span><span style="background:#1b1108" data-lys>K</span><span class="t" style="color:#5a3a1c;background-color:#fbf7f3"></span></div>`;

export function kjokkenHero(assets) {
  const h1 = document.querySelector(".why-donut-land h1");
  const holder = h1 && h1.closest(".why-donut-land");
  const section = holder && holder.closest("section");
  if (!section || holder.querySelector(".kj")) return;
  if (!document.getElementById("kj-css")) { const st = document.createElement("style"); st.id = "kj-css"; st.textContent = css; document.head.appendChild(st); }

  const a = assets + "kjokken/";
  const mal = document.querySelector(".section-oppskrift-teaser");
  if (mal && !mal.id) mal.id = "oppskrifter";

  const kj = document.createElement("div");
  kj.className = "kj";
  kj.style.setProperty("--kj-korn", `url("${a}nan-bg-korn-192.webp")`);
  kj.innerHTML = `<div class="kj-ark">
  <p class="kj-slug">${reg}<span>${TEKST.slug[0]}</span><span>${TEKST.slug[1]}</span><span>${TEKST.slug[2]}</span>${reg}</p>
  <figure class="kj-plate">
    <picture>
      <source media="(max-width: 767px)" srcset="${a}nan-hero-nottekjokkenet-trykk-mobil-1080.webp" width="1080" height="1350">
      <img src="${a}nan-hero-nottekjokkenet-trykk-1600.webp" srcset="${a}nan-hero-nottekjokkenet-trykk-1600.webp 1600w, ${a}nan-hero-nottekjokkenet-trykk-2400.webp 2400w"
        sizes="(min-width: 1440px) 88rem, 94vw" width="2400" height="1340" alt="${TEKST.alt}" fetchpriority="high" decoding="async">
    </picture>
    ${stempel}
    <figcaption class="kj-tittel"><span class="kj-kicker"><i></i>${TEKST.kicker}</span><span class="kj-h1-plass"></span></figcaption>
  </figure>
  <div class="kj-fot">${strip}<div class="kj-fotlinje"><p class="kj-lead">${TEKST.lead}</p><a class="kj-cta" href="#oppskrifter">${TEKST.cta} <span aria-hidden="true">↓</span></a></div></div>
</div>`;
  h1.classList.add("kj-h1");
  kj.querySelector(".kj-h1-plass").replaceWith(h1);
  holder.appendChild(kj);
  section.classList.add("kj-on");

  kj.querySelector(".kj-cta").addEventListener("click", (e) => {
    if (!mal) return;
    e.preventDefault();
    mal.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
}

// assets live next to the script: .../dist/kjokken.min.js → .../assets/
const me = document.currentScript && document.currentScript.src;
const ASSETS = me ? me.replace(/dist\/[^/]*$/, "assets/") : "/assets/";
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => kjokkenHero(ASSETS));
else kjokkenHero(ASSETS);
