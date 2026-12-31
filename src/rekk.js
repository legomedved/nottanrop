/*
  «Rekk»: Helt Nøtta hands the jar over. Hover (mouse), tap (touch) or Enter (keyboard) plays the drawings in a sprite
  sheet; the cape takes the jar's colours and the printed jar dissolves into the clean one, both in a 45° halftone wave.
  The still scene (the "rom" layer) already holds the first drawing, so without this file, or before its pictures land,
  the hero is complete. Config, per crop: cfg.rekk = { navn, tid: [ms per drawing], kol, desktop|mobil: { ark, rent,
  kappe: [x, y, w, h] in % of the plate, rute: [w, h] px of one drawing, src: { ark, rent, kappe } } }.
  Optional: fjes, his face when the jar has arrived (a wink, a smile), a second sheet: cfg.rekk.fjes = { kol, inn: [[drawing,
  ms]...], ut: [[drawing, ms]...] }, and per crop fjes: [x, y, w, h], fjesrute: [w, h], src.fjes. The last of inn stays.
  Made with tools/hero-glass/rekk/.
*/
const KAPPE_INN = 850, KAPPE_UT = 650, RENT_INN = 600, RENT_UT = 260;

// 45° dots that swell from left to right: p 0 = nothing, 1 = the whole picture
export function rist(c, im, p) {
  const x = c.getContext("2d"), w = c.width, h = c.height;
  x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, w, h);
  if (p <= 0) return;
  x.drawImage(im, 0, 0, w, h);
  if (p >= 1) return;
  const d = w / Math.max(26, c.clientWidth / 8), R = d * .76, B = .55;
  x.globalCompositeOperation = "destination-in"; x.beginPath();
  for (let j = 0, y = 0; y < h + d; y += d / 2, j++) for (let q = (j % 2) * d / 2; q < w + d; q += d) {
    const r = R * Math.min(1, Math.max(0, (p * (1 + B) - q / w - .12 * (y / h)) / B));
    if (r > .3) { x.moveTo(q + r, y); x.arc(q, y, r, 0, 7); }
  }
  x.fill();
}

export function monterRekk(section, stage, plate, rekk, crop, base) {
  const b = rekk[crop], F = b.fjes && rekk.fjes, NAVN = F ? ["kappe", "fjes", "ark", "rent"] : ["kappe", "ark", "rent"], siste = rekk.tid.length - 1, [fw, fh] = b.rute;
  const ro = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lerret = {}, bilder = {};
  let maal = 0, nr = 0, siden = 0, kappe = 0, rent = 0, raf = 0, forr = 0, klar = false, lastes = false, borte = false, mus = false, fnr = 0, ftid = 0, fvei = 0;
  NAVN.forEach((n) => {
    const c = lerret[n] = document.createElement("canvas"), r = b[n];
    c.className = "nan-pu-rekk-lag"; c.setAttribute("data-rekk", n);
    c.style.cssText = `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;
    plate.appendChild(c);
  });
  lerret.ark.width = fw; lerret.ark.height = fh;
  if (F) { lerret.fjes.width = b.fjesrute[0]; lerret.fjes.height = b.fjesrute[1]; }
  // beside the stage, not in it: the stage is one image (role="img") and takes no pointer
  const knapp = document.createElement("button");
  knapp.type = "button"; knapp.className = "nan-pu-rekk";
  knapp.setAttribute("aria-label", rekk.navn); knapp.setAttribute("aria-pressed", "false");
  stage.after(knapp);

  function tegn() {
    const x = lerret.ark.getContext("2d");
    x.clearRect(0, 0, fw, fh);
    if (nr > 0) x.drawImage(bilder.ark, nr % rekk.kol * fw, Math.floor(nr / rekk.kol) * fh, fw, fh, 0, 0, fw, fh);
  }
  function ansikt(n) {
    if (!F || n === fnr) return; fnr = n;
    const x = lerret.fjes.getContext("2d"), [w, h] = b.fjesrute;
    x.clearRect(0, 0, w, h);
    if (n) x.drawImage(bilder.fjes, n % F.kol * w, Math.floor(n / F.kol) * h, w, h, 0, 0, w, h);
  }
  // true while his face still moves
  function mine(dt) {
    if (!F) return false;
    const vei = maal ? (nr === siste ? 1 : fvei) : fvei && -1;
    if (vei !== fvei) { fvei = vei; ftid = 0; } else ftid += dt;
    if (!fvei) return !!maal;
    const rad = fvei > 0 ? F.inn : F.ut; let i = 0, igjen = ftid;
    while (i < rad.length && igjen >= rad[i][1]) igjen -= rad[i++][1];
    if (i < rad.length) { ansikt(rad[i][0]); return true; }
    if (fvei > 0) { ansikt(rad[rad.length - 1][0]); return false; }
    ansikt(0); fvei = 0; return false;
  }
  function steg(t) {
    const dt = Math.min(50, t - (forr || t)); forr = t;
    const k = Math.min(1, Math.max(0, kappe + (maal ? dt / KAPPE_INN : -dt / KAPPE_UT)));
    if (k !== kappe) { kappe = k; rist(lerret.kappe, bilder.kappe, k); }
    // the clean jar comes last and leaves first
    const r = maal ? (nr === siste ? Math.min(1, rent + dt / RENT_INN) : rent) : Math.max(0, rent - dt / RENT_UT);
    if (r !== rent) { rent = r; rist(lerret.rent, bilder.rent, r); }
    if (nr !== (maal ? siste : 0) && (maal || !rent)) {
      siden += dt;
      if (siden >= rekk.tid[nr] * (maal ? 1 : .75)) { siden = 0; nr += maal ? 1 : -1; tegn(); }
    }
    const f = mine(dt);
    if (f || (maal ? nr < siste || rent < 1 || kappe < 1 : nr || rent || kappe)) raf = requestAnimationFrame(steg);
    else raf = forr = 0;
  }
  function spill() {
    if (!klar || borte) return;
    if (ro.matches) {
      cancelAnimationFrame(raf); raf = forr = siden = 0;
      nr = maal ? siste : 0; rent = kappe = maal; tegn(); fvei = maal; ftid = 1e4; if (F) ansikt(maal ? F.inn[F.inn.length - 1][0] : 0);
      rist(lerret.rent, bilder.rent, rent); rist(lerret.kappe, bilder.kappe, kappe);
    } else if (!raf) raf = requestAnimationFrame(steg);
  }
  function sett(paa) { maal = paa ? 1 : 0; knapp.setAttribute("aria-pressed", String(!!paa)); last(); spill(); }
  function last() {
    if (lastes || borte) return; lastes = true;
    Promise.all(NAVN.map((n) => { const i = bilder[n] = new Image(); i.src = base + b.src[n]; return i.decode(); })).then(() => {
      ["kappe", "rent"].forEach((n) => { lerret[n].width = bilder[n].naturalWidth; lerret[n].height = bilder[n].naturalHeight; });
      klar = true; if (maal) spill();
    }, fjern); // no AVIF or no network: the still scene stays, and no button that does nothing
  }
  // the button covers the jar, Helt Nøtta and the cape as they show now, and never the shop's text beside them
  function legg() {
    if (borte) return;
    const s = stage.getBoundingClientRect(), p = plate.getBoundingClientRect(), h = section.getBoundingClientRect();
    let v = Math.max(s.left, p.left + b.ark[0] / 100 * p.width);
    const hoyre = Math.min(s.right, p.left + (b.kappe[0] + b.kappe[2] * .98) / 100 * p.width);
    const topp = Math.max(s.top, p.top + b.ark[1] / 100 * p.height), bunn = Math.min(s.bottom, topp + b.ark[3] / 100 * p.height);
    const tekst = section.querySelector(".section-produkt-hero_text"), t = tekst && tekst.getBoundingClientRect();
    if (t && t.top < bunn && t.bottom > topp && t.right > v) v = t.right + 8;
    knapp.hidden = hoyre - v < 44 || bunn - topp < 44;
    knapp.style.cssText = `left:${v - h.left - section.clientLeft}px;top:${topp - h.top - section.clientTop}px;width:${Math.max(0, hoyre - v)}px;height:${Math.max(0, bunn - topp)}px`;
  }
  function fjern() { borte = true; cancelAnimationFrame(raf); knapp.remove(); NAVN.forEach((n) => lerret[n].remove()); }

  knapp.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { mus = true; sett(true); } });
  knapp.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { mus = false; sett(false); } });
  // a mouse already plays by hovering; the click is for a finger and for the keyboard (detail 0)
  knapp.addEventListener("click", (e) => { if (!mus || e.detail === 0) sett(!maal); });
  knapp.addEventListener("keydown", (e) => { if (e.key === "Escape") sett(false); });
  knapp.addEventListener("blur", () => { if (!mus) sett(false); });
  legg();
  return { legg, last, fjern, knapp, get tilstand() { return { nr, rent, kappe, maal, klar, fnr }; } };
}
