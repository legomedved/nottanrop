/*
  The nøtteskrike hands over the gift box (Lego 31 Dec 2026): on hover, tap or Enter he leans out from the branch, claws holding on,
  and the box swings from his bill with its own weight; the mouse nudges it. The still scene, the box and every measure come from
  webflow/produktunivers/hero-plass.html; the parts here (art/gavepakke/skrike/lag.py) come after load and lie exactly on the still.
  Reduced motion, or a part that will not load: the still stays, with no button.
*/
const DELER = [ // name, parent, x, y, width, in the drawing's units
  ["himmel.avif", "", 1660, 180, 900], ["kropp.avif", "kropp", 1800, 180, 760], ["hode.avif", "hode", 1660, 180, 250],
  ["lokk.webp", "hode", 1740, 272, 56], ["nebb.webp", "hode", 1660, 320, 120]];
const u = (n) => `calc(${n} * var(--u))`;

// one step of the movement; s = { l, lv, v, vv } = the lean and its speed, the box's angle from plumb (degrees) and its speed
export function steg(s, maal, dt) {
  const la = (maal - s.l) * 46 - s.lv * 10.5; s.lv += la * dt; s.l += s.lv * dt;
  const va = -s.v * 30 - s.vv * 2.5 - la * 11; s.vv += va * dt; s.v += s.vv * dt; // a pendulum, 1.15 s a swing: it lags when the bill moves, then settles
  return Math.abs(maal - s.l) > .001 || Math.abs(s.lv) > .004 || Math.abs(s.v) > .12 || Math.abs(s.vv) > .6;
}
export function vinkler(s, stor) { const kropp = -5.5 * s.l, hode = -6 * s.l; return { kropp, hode, eske: s.v - kropp - hode, skala: 1 + stor * s.l }; }

export function skrike(hero, cfg) {
  const media = hero.querySelector(".section-produkt-hero_media"), bilde = media && media.querySelector(".section-produkt-hero_image"), base = window.NAN_SKRIKE;
  if (!bilde || !base) return;
  bilde.alt = cfg.alt;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lag = (k, far) => { const e = document.createElement("div"); e.className = k; if (far) far.append(e); return e; };
  const rigg = lag("nan-skrike"), kropp = lag("nan-skrike_kropp", rigg), hode = lag("nan-skrike_hode"), krok = lag("nan-skrike_krok");
  const bilder = DELER.map(([navn, , x, y, w]) => {
    const i = new Image(); i.alt = ""; i.decoding = "async"; i.draggable = false; i.style.cssText = `left:${u(x)};top:${u(y)};width:${u(w)}`; i.src = base + navn; return i;
  });
  const [himmel, k, h, lokk, nebb] = bilder; lokk.className = "nan-skrike_lokk";
  Promise.all(bilder.concat(bilde).map((i) => i.decode())).then(() => {
    rigg.prepend(himmel); kropp.append(k, hode); hode.append(h, lokk, krok, nebb); krok.append(bilde);
    const knapp = document.createElement("button"); knapp.type = "button"; knapp.className = "nan-eske_knapp";
    knapp.setAttribute("aria-label", "La nøtteskrika rekke deg gaveesken"); knapp.setAttribute("aria-pressed", "false"); const over = lag("nan-skrike nan-skrike_over"); over.append(knapp); // over the text column, which else takes the mouse
    const boks = hero.querySelector(".section-produkt-hero_container"); boks.before(rigg); boks.after(over); hero.classList.add("nan-har-skrike");
    beveg(hero, { kropp, hode, krok, lokk, knapp });
  }).catch(() => {});
}

function beveg(hero, d) {
  const s = { l: 0, lv: 0, v: 0, vv: 0 }; let mus = false, oppe = false, gaar = 0, sist = 0, musX = null, blunk = 0;
  const tegn = () => { const a = vinkler(s, innerWidth < 992 ? .13 : .2);
    d.kropp.style.transform = `rotate(${a.kropp.toFixed(3)}deg)`; d.hode.style.transform = `rotate(${a.hode.toFixed(3)}deg)`; d.krok.style.transform = `rotate(${a.eske.toFixed(3)}deg) scale(${a.skala.toFixed(4)})`; };
  const rull = (t) => { let igjen = Math.min(.05, (t - sist) / 1000 || .016), mer = true; sist = t;
    while (igjen > 0) { mer = steg(s, oppe ? 1 : 0, Math.min(.008, igjen)); igjen -= .008; }
    if (!mer) { s.l = oppe ? 1 : 0; s.lv = s.v = s.vv = 0; }
    tegn(); gaar = mer ? requestAnimationFrame(rull) : 0; };
  const start = () => { if (!gaar) { sist = performance.now(); gaar = requestAnimationFrame(rull); } };
  const lukk = () => { d.lokk.classList.add("er-lukket"); setTimeout(() => d.lokk.classList.remove("er-lukket"), 130); };
  const sett = (paa) => { if (paa === oppe) return; oppe = paa; hero.classList.toggle("er-rakt", paa); d.knapp.setAttribute("aria-pressed", String(paa)); start();
    clearTimeout(blunk); if (paa) { const om = (ms) => { blunk = setTimeout(() => { lukk(); om(3200 + Math.random() * 2600); }, ms); }; om(650); } };
  d.knapp.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { mus = true; musX = null; sett(true); } });
  d.knapp.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { mus = false; sett(false); } });
  d.knapp.addEventListener("pointermove", (e) => { if (!mus) return; if (musX !== null) { s.vv = Math.max(-34, Math.min(34, s.vv - (e.clientX - musX) * .22)); start(); } musX = e.clientX; });
  d.knapp.addEventListener("click", (e) => { if (!mus || e.detail === 0) sett(!oppe); });
  d.knapp.addEventListener("keydown", (e) => { if (e.key === "Escape") sett(false); });
  d.knapp.addEventListener("blur", () => { if (!mus) sett(false); });
}
