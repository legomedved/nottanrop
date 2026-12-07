/*
  Byttebordet — «Omregningstabell for kjøkkenet».
  A 1965 conversion chart printed as a riso sheet: a slide rule (regnestav) sets how much the recipe asks for,
  and every row converts it to one of our jars, with what to adjust. Filter tabs by jar.
  Data: src/kjokken.json (bytter, regler, oppskrifter). Everything is marked «utkast» until tested in the kitchen.
  Placed after the recipe cards, before «Utforsk mer». Without the script nothing is added.
*/
import css from "./kj-bytte.css";
import data from "./kjokken.json";

const TEKST = {
  slug: ["Omregningstabell nr. 1", "Prøvekjøkkenet · Vinterbro", "Gjelder fire glass"],
  kicker: "Byttebordet",
  tittel: "Har du en oppskrift med peanøttsmør?",
  lead: "Skyv regnestaven til mengden oppskriften sier. Tabellen regner om til glassene våre og sier hva du må justere.",
  stav: "Oppskriften sier",
  alle: "Alle glass",
  kolonner: ["Oppskriften sier", "Bruk", "Juster"],
  provI: "Prøv i",
  regler: "Seks regler ved benken",
  fot: "Grunnlag: oppslagsverk, Mattilsynet og fagartikler om krem og stivelse. Alle bytter er utkast til vi har laget dem i prøvekjøkkenet.",
  allergen: "Alle fire glassene inneholder nøtter. Se allergeninformasjonen",
};

const MIN = 25, MAX = 500, STEG = 5;
const nb = (x) => String(x).replace(".", ",");
// teaspoons and tablespoons in halves: 2½, not 2,5
const halv = (x) => { const r = Math.round(x * 2) / 2, h = Math.floor(r); return r % 1 ? (h ? `${h}½` : "½") : String(r); };
const gram = (x) => Math.max(5, Math.round(x / 5) * 5);

const reg = `<svg class="kjb-reg" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="6.5"/><path d="M12 0v24M0 12h24"/></g><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>`;
const stempel = `<svg class="kjb-stempel" viewBox="0 0 140 70" aria-hidden="true"><g fill="none" stroke="#e23c2e" stroke-width="2.4"><rect x="3" y="3" width="134" height="64" rx="6"/><rect x="9" y="9" width="122" height="52" rx="3" stroke-width="1.2"/></g>
<text x="70" y="33" text-anchor="middle" font-size="17" font-weight="500" letter-spacing="3" fill="#e23c2e">UTKAST</text>
<text x="70" y="50" text-anchor="middle" font-size="8.4" font-weight="500" letter-spacing="1.6" fill="#e23c2e">IKKE TESTET ENNÅ</text></svg>`;

function el(tag, attrs = {}, parent, html) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}

// the scale under the cursor: a tick every 5 g, longer every 25; numbers as HTML so they never stretch
function skala() {
  let t = "", tall = "";
  for (let g = MIN; g <= MAX; g += 5) {
    const x = ((g - MIN) / (MAX - MIN)) * 1000, lang = g % 50 === 0, mid = g % 25 === 0;
    t += `<line x1="${x}" x2="${x}" y1="0" y2="${lang ? 16 : mid ? 10 : 5}"/>`;
    if (lang) tall += `<span class="${g % 100 ? "kjb-halv" : ""}" style="left:${(x / 10).toFixed(2)}%">${g}</span>`;
  }
  return `<div class="kjb-skala" aria-hidden="true"><svg viewBox="0 0 1000 16" preserveAspectRatio="none">${t}</svg><div class="kjb-tall">${tall}</div></div>`;
}

function mengde(b, g) {
  const k = data.krukker[b.til];
  if (b.fast) return { hoved: `${b.fast.min}–${b.fast.maks} ${b.fast.enhet} ${k.navn}`, ekstra: "", fast: true };
  const hoved = `${gram(g * b.faktor)} g ${k.navn}`;
  let ekstra = "";
  if (b.rest) ekstra = `+ ${gram(g * b.rest.faktor)} g ${b.rest.hva}`;
  if (b.tillegg) {
    const t = b.tillegg, f = g / t.per;
    ekstra = `+ ${halv(t.min * f)}–${halv(t.maks * f)} ${t.enhet} ${t.hva}`;
  }
  return { hoved, ekstra, fast: false };
}

export function byttebordet(assets) {
  const etter = document.querySelector(".section-oppskrift-teaser");
  if (!etter || document.querySelector(".kjb")) return;
  if (!document.getElementById("kjb-css")) el("style", { id: "kjb-css" }, document.head).textContent = css;

  const navn = Object.fromEntries(data.oppskrifter.map((o) => [o.id, o.tittel]));
  const sek = el("section", { class: "kjb", id: "byttebordet", "aria-labelledby": "kjb-tittel" });
  const ark = el("div", { class: "kjb-ark" }, sek);
  if (assets) ark.style.setProperty("--kj-korn", `url("${assets}kjokken/nan-bg-korn-192.webp")`);
  el("p", { class: "kjb-slug" }, ark, `${reg}<span>${TEKST.slug[0]}</span><span>${TEKST.slug[1]}</span><span>${TEKST.slug[2]}</span>${reg}`);

  const hode = el("header", { class: "kjb-hode" }, ark);
  const tekst = el("div", { class: "kjb-hodetekst" }, hode);
  el("p", { class: "kjb-kicker" }, tekst, `<i></i>${TEKST.kicker}`);
  el("h2", { class: "kjb-h2", id: "kjb-tittel" }, tekst).textContent = TEKST.tittel;
  el("p", { class: "kjb-lead" }, tekst).textContent = TEKST.lead;
  hode.insertAdjacentHTML("beforeend", stempel);

  // the slide rule
  const stav = el("div", { class: "kjb-stav" }, ark);
  const les = el("label", { class: "kjb-les", for: "kjb-g" }, stav);
  el("span", { class: "kjb-les-l" }, les).textContent = TEKST.stav;
  const tall = el("output", { class: "kjb-les-tall", for: "kjb-g" }, les);
  const spor = el("div", { class: "kjb-spor" }, stav);
  spor.insertAdjacentHTML("beforeend", skala());
  const range = el("input", { type: "range", id: "kjb-g", min: MIN, max: MAX, step: STEG, value: 100, "aria-valuetext": "100 gram" }, spor);

  // tabs by jar
  const faner = el("div", { class: "kjb-faner", role: "group", "aria-label": "Vis bytter for" }, ark);
  const filtre = [["alle", TEKST.alle, "#1b1108", "#fbf7f3"], ...Object.entries(data.krukker).map(([id, k]) => [id, k.navn, k.farge, k.blekk])];
  const knapper = filtre.map(([id, txt, farge, blekk]) => {
    const b = el("button", { type: "button", class: "kjb-fane", "aria-pressed": String(id === "alle"), "data-krukke": id }, faner);
    b.style.setProperty("--f", farge); b.style.setProperty("--b", blekk);
    b.textContent = txt;
    return b;
  });

  // the table
  const tab = el("table", { class: "kjb-tabell" }, ark);
  el("caption", { class: "kjb-sr" }, tab).textContent = "Bytter fra vanlige ingredienser til glassene våre";
  el("thead", {}, tab, `<tr>${TEKST.kolonner.map((k) => `<th scope="col">${k}</th>`).join("")}</tr>`);
  const tb = el("tbody", {}, tab);
  const rader = data.bytter.map((b) => {
    const k = data.krukker[b.til];
    const tr = el("tr", { "data-krukke": b.til, class: b.advarsel ? "is-advarsel" : "" }, tb);
    tr.style.setProperty("--f", k.farge); tr.style.setProperty("--b", k.blekk);
    el("th", { scope: "row", class: "kjb-fra" }, tr, `<span class="kjb-fra-n">${b.fra}</span><span class="kjb-fra-m"></span><span class="kjb-fra-notat">${b.fraNotat}</span>`);
    const bruk = el("td", { class: "kjb-bruk" }, tr, `<span class="kjb-pil" aria-hidden="true"><span>${b.fast ? "fast" : b.faktor === 1 ? "1 : 1" : "⅔ + ⅓"}</span></span><span class="kjb-glass"><b></b><small></small></span>`);
    const just = el("td", { class: "kjb-juster" }, tr);
    if (b.advarsel) el("p", { class: "kjb-adv" }, just).textContent = b.advarsel;
    el("p", {}, just).textContent = b.juster;
    if (b.brukI.length) el("p", { class: "kjb-prov" }, just, `<span>${TEKST.provI}:</span> ${b.brukI.map((id) => `<i>${navn[id] || id}</i>`).join("")}`);
    return { b, tr, fraM: tr.querySelector(".kjb-fra-m"), hoved: bruk.querySelector("b"), ekstra: bruk.querySelector("small") };
  });

  // rules
  const rg = el("div", { class: "kjb-regler" }, ark);
  el("h3", { class: "kjb-h3" }, rg).textContent = TEKST.regler;
  const ol = el("ol", {}, rg);
  data.regler.forEach((r) => el("li", {}, ol, `<b>${r.tittel}</b><span>${r.tekst}</span>`));

  const fot = el("div", { class: "kjb-fot" }, ark);
  el("p", {}, fot).textContent = TEKST.fot;
  el("p", {}, fot, `${TEKST.allergen} <a href="/allergeninformasjon">her</a>.`);

  const oppdater = () => {
    const g = +range.value;
    tall.innerHTML = `${g}<small> g</small>`;
    range.setAttribute("aria-valuetext", `${g} gram`);
    spor.style.setProperty("--p", ((g - MIN) / (MAX - MIN)).toFixed(4));
    for (const r of rader) {
      const m = mengde(r.b, g);
      r.fraM.textContent = m.fast ? "" : `${g} g`;
      r.hoved.textContent = m.hoved;
      r.ekstra.textContent = m.ekstra;
      r.tr.classList.toggle("is-fast", m.fast);
    }
  };
  range.addEventListener("input", oppdater);
  oppdater();

  for (const btn of knapper) btn.addEventListener("click", () => {
    const id = btn.dataset.krukke;
    knapper.forEach((k) => k.setAttribute("aria-pressed", String(k === btn)));
    for (const r of rader) r.tr.hidden = !(id === "alle" || r.b.til === id);
  });

  etter.after(sek);
}
