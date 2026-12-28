/*
  The spine's ornaments (Lego, 5 Dec: "a natural organic overlap … a branch of the tree the product grows on sticking
  from the side, cutting through the section / also randomly place the nut or ingredient, bring more infographic to
  the copy"). Three kinds, all decorative (aria-hidden), all from cfg.pynt in src/produkter.js:
    grener   a branch of the jar's tree from one side, across the seam between two shown slots (at most two a page)
    grafikk  one printed figure per section, drawn from the section's own copy. Each lists the phrases it depends on
             (krever): the figure is drawn only while the section's text still says them, so a figure can never
             disagree with its copy (the same idea as the source gate)
    strø     a few loose nuts on the paper, placed by a seed from slug + slot: "random", but the same on every visit
  Print rules (nottanrop-art-direction): brown-darkest ink, flat spot fills, one plate offset to the lower right.
*/
const INK = "#1b1108", KREM = "#fbf7f3", KAMEL = "#c49a6c", AKVA = "#bee6db", AKVA_M = "#98b8af";
const SERIF = "Recoleta, Fraunces, Georgia, serif", MONO = "Dmmono, 'DM Mono', ui-monospace, monospace";

function el(tag, cls, parent) { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }

// a seeded generator: the same slug and slot give the same scatter on every visit
export function frø(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

// does the section still say what the figure draws? Whitespace and case don't matter.
export function sier(tekst, krever) {
  const t = String(tekst || "").replace(/\s+/g, " ").toLowerCase();
  return (krever || []).every((k) => t.indexOf(String(k).replace(/\s+/g, " ").toLowerCase()) > -1);
}

// ---------- figures (SVG strings; viewBox units are px at desktop size) ----------
const p = (cx, cy, r, a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)].map((v) => +v.toFixed(2));
// a band segment of a ring from angle a1 to a2 (degrees, 90 = top), drawn clockwise
function bue(cx, cy, R, r, a1, a2) {
  const [x1, y1] = p(cx, cy, R, a1), [x2, y2] = p(cx, cy, R, a2), [x3, y3] = p(cx, cy, r, a2), [x4, y4] = p(cx, cy, r, a1);
  const stor = Math.abs(a1 - a2) > 180 ? 1 : 0;
  return `M${x1} ${y1}A${R} ${R} 0 ${stor} 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 ${stor} 0 ${x4} ${y4}Z`;
}
const svg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;
const plate = (farge, inner) => `<g transform="translate(3 2.5)" fill="${farge}" stroke="none">${inner}</g>`;
const skravur = (id, farge) => `<defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${farge}" stroke-width="2.4"/></pattern></defs>`;

// "Over halvparten av verdens mandler": a gauge, filled to the half mark and on past it in hatching, with no number
// beyond ½ (the copy gives none)
export function halvparten(o) {
  const cx = 200, cy = 200, R = 150, r = 96;
  const halv = bue(cx, cy, R, r, 180, 90), mer = bue(cx, cy, R, r, 90, 68);
  const [tx, ty] = p(cx, cy, R + 16, 90);
  return svg(400, 300, skravur("nan-skr-h", INK) +
    plate(o.plate || "#ff7a2a", `<path d="${halv}"/>`) +
    `<path d="${bue(cx, cy, R, r, 180, 0)}" fill="${KREM}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="${halv}" fill="${KAMEL}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="${mer}" fill="url(#nan-skr-h)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<line x1="${cx}" y1="${cy - r + 6}" x2="${tx}" y2="${ty + 4}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
    `<text x="${tx}" y="${ty - 6}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="22" fill="${INK}">½</text>` +
    `<text x="${cx}" y="${cy + 46}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="34" fill="${INK}">Over halvparten</text>` +
    `<text x="${cx}" y="${cy + 76}" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="1.2" fill="${INK}">AV VERDENS MANDLER</text>`);
}

// "elleve timer, om natten": a ring of twelve hours, eleven of them printed, a moon in the middle.
// More than twelve hours (Sunntella's 24, Cashewdrøm's 14) take a ring of twenty-four. natt: false = no moon and no
// "om natten" (only Mandelykke's copy says when)
export function timer(o) {
  const n = o.timer || 11, natt = o.natt !== false, ring = n > 12 ? 24 : 12, steg = 360 / ring, cx = 180, cy = 165, R = 140, r = 100, gap = ring > 12 ? 2.4 : 3.2;
  const seg = (i) => bue(cx, cy, R, r, 90 - steg * i - gap / 2, 90 - steg * (i + 1) + gap / 2);
  let fylt = "", tom = "", under = "";
  for (let i = 0; i < ring; i++) {
    if (i < n) { fylt += `<path d="${seg(i)}" fill="${KREM}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`; under += `<path d="${seg(i)}"/>`; }
    else tom += `<path d="${seg(i)}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 5" stroke-linejoin="round"/>`;
  }
  // a crescent: one circle less another
  const mane = `<path d="M${cx - 12} ${cy - 66}a22 22 0 1 0 26 30a17 17 0 1 1 -26 -30z" fill="${KREM}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
  // sist (Cashewdrøm Jordbær, 28 Dec: «Jordbærene kverner vi inn helt til slutt»): the ingredient printed as a stamp
  // where the last hour ends, and named under the dial
  let stempel = "", under2 = "";
  if (o.sist && o.sist.src) {
    const [sx, sy] = p(cx, cy, (R + r) / 2, 90 - steg * n), s = 58;
    stempel = `<image href="${o.sist.src}" x="${sx - s / 2}" y="${sy - s / 2}" width="${s}" height="${s}"/>`;
    under2 = " · " + String(o.sist.navn || "").toUpperCase() + " TIL SLUTT";
  }
  // andel (Cashewdrøm Matcha, 28 Dec: «Rundt to prosent av glasset»): a bar for the jar under the dial, the share filled
  let andel = "", H = 370;
  if (o.andel && o.andel.prosent) {
    const bx = 40, bw = 280, by = 380, bh = 26, fx = Math.max(4, +(bw * o.andel.prosent / 100).toFixed(1));
    andel = `<g transform="translate(3 2.5)"><rect x="${bx}" y="${by}" width="${fx}" height="${bh}" rx="4" fill="${o.andel.farge}"/></g>` +
      `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${KREM}" stroke="${INK}" stroke-width="2.5"/>` +
      `<rect x="${bx}" y="${by}" width="${fx}" height="${bh}" fill="${o.andel.farge}" stroke="${INK}" stroke-width="2"/>` +
      `<text x="${bx + fx + 10}" y="${by + bh / 2 + 7}" font-family="${SERIF}" font-weight="700" font-size="20" fill="${INK}">${o.andel.tekst}</text>` +
      `<text x="${cx}" y="${by + bh + 30}" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="1.2" fill="${INK}">${o.andel.etikett}</text>`;
    H = 450;
  }
  return svg(360, H, plate(o.plate || "#e23c2e", under) + fylt + tom + (natt ? mane : "") + stempel + andel +
    `<text x="${cx}" y="${cy + 30}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="62" fill="${INK}">${n}</text>` +
    `<text x="${cx}" y="${cy + 56}" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="1.2" fill="${INK}">TIMER</text>` +
    `<text x="${cx}" y="${cy + R + 42}" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="1.2" fill="${INK}">PÅ STEIN${natt ? " · OM NATTEN" : ""}${under2}</text>`);
}

// "1,4 til 1,5 meter vann i året" and "vokste mandelarealet … med 79 prosent": a gauge rod and two bars
export function vann(o) {
  const [lo, hi] = o.meter, vekst = o.vekst, [a0, a1] = o.aar;
  const bunn = 286, topp = 46, pm = (bunn - topp) / 1.5, y = (m) => +(bunn - m * pm).toFixed(1);
  const x0 = 70, x1 = 124, fmt = (v) => String(v).replace(".", ",");
  // the water: a column to the low mark, a hatched band to the high mark, a small wave on top
  const yl = y(lo), yh = y(hi), bolge = `M${x0} ${yl}q6.75 -6 13.5 0t13.5 0t13.5 0t13.5 0`;
  let ticks = "";
  [0, 0.5, 1, 1.5].forEach((m) => {
    ticks += `<line x1="${x0 - 10}" y1="${y(m)}" x2="${x0}" y2="${y(m)}" stroke="${KREM}" stroke-width="2"/>` +
      `<text x="${x0 - 15}" y="${y(m) + 5}" text-anchor="end" font-family="${MONO}" font-size="15" fill="${KREM}">${fmt(m)}</text>`;
  });
  const sk = 118, h0 = sk, h1 = +(sk * (1 + vekst / 100)).toFixed(1), b0 = 268, b1 = 344, bw = 52;
  const bar = (x, h) => `<rect x="${x}" y="${bunn - h}" width="${bw}" height="${h}"/>`;
  return svg(440, 348, skravur("nan-skr-v", AKVA) +
    plate(o.plate || "#ffa169", bar(b0, h0) + bar(b1, h1)) +
    `<rect x="${x0}" y="${yl}" width="${x1 - x0}" height="${bunn - yl}" fill="${AKVA}"/>` +
    `<rect x="${x0}" y="${yh}" width="${x1 - x0}" height="${yl - yh}" fill="url(#nan-skr-v)"/>` +
    `<path d="${bolge}" fill="none" stroke="${AKVA_M}" stroke-width="2.5"/>` +
    `<rect x="${x0}" y="${topp - 8}" width="${x1 - x0}" height="${bunn - topp + 8}" fill="none" stroke="${KREM}" stroke-width="2.5" rx="3"/>` + ticks +
    `<text x="${x0 - 15}" y="${topp - 18}" text-anchor="end" font-family="${MONO}" font-size="15" fill="${KREM}">m</text>` +
    `<text x="${x1 + 12}" y="${yh + 14}" font-family="${SERIF}" font-weight="700" font-size="22" fill="${KREM}">${fmt(lo)}–${fmt(hi)}</text>` +
    `<text x="${(x0 + x1) / 2}" y="${bunn + 46}" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="1" fill="${KREM}">VANN I ÅRET</text>` +
    `<g fill="${KAMEL}" stroke="${KREM}" stroke-width="2.5" stroke-linejoin="round">${bar(b0, h0)}${bar(b1, h1)}</g>` +
    `<line x1="${b0 - 14}" y1="${bunn}" x2="${b1 + bw + 14}" y2="${bunn}" stroke="${KREM}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<text x="${b0 + bw / 2}" y="${bunn + 20}" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${KREM}">${a0}</text>` +
    `<text x="${b1 + bw / 2}" y="${bunn + 20}" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${KREM}">${a1}</text>` +
    `<text x="${b1 + bw / 2}" y="${bunn - h1 - 12}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="26" fill="${KREM}">+${vekst} %</text>` +
    `<text x="${(b0 + b1 + bw) / 2}" y="${bunn + 46}" text-anchor="middle" font-family="${MONO}" font-size="15" letter-spacing="1" fill="${KREM}">MANDELAREAL</text>`);
}

export const FIGURER = { halvparten, timer, vann };

// ---------- placing them ----------
function synlig(n) { return n && !n.hidden && n.offsetParent !== null; }
function slot(root, navn) { return root.querySelector('.nan-pu-seksjon[data-nan-slot="' + navn + '"]') || root.querySelector('[data-nan-slot="' + navn + '"]'); }
function beholder(n) { return n.querySelector(".section-produkt_container") || n; }
function settInn(n, node) {
  const b = beholder(n), kilde = b.querySelector(":scope > .nan-pu-kilde");
  if (kilde) b.insertBefore(node, kilde); else b.appendChild(node);
}

// The gift picture turns a little as it crosses the screen (29 Dec, Lego: «the image can turn a little on scroll»):
// +4° as it comes in at the bottom, upright mid-screen, -4° as it leaves at the top. Nothing for reduced motion.
let dreieLytter = false;
function dreie(root) {
  if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const oppdater = () => root.querySelectorAll(".nan-pu-dreie").forEach((f) => {
    const r = f.getBoundingClientRect(), vh = innerHeight || 1;
    if (r.bottom < 0 || r.top > vh) return;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    f.style.setProperty("--nan-dreie", ((0.5 - p) * 8).toFixed(2) + "deg");
  });
  oppdater();
  if (dreieLytter) return; dreieLytter = true;
  let venter = false;
  addEventListener("scroll", () => { if (venter) return; venter = true; requestAnimationFrame(() => { venter = false; oppdater(); }); }, { passive: true });
}

// ingredient card title -> its small printed drawing (assets/nan-ill-*-160.webp)
const INGREDIENSBILDE = [
  [/cashew/i, "assets/nan-ill-cashew-160.webp"], [/kokos/i, "assets/nan-ill-kokos-160.webp"],
  [/mandel/i, "assets/nan-ill-mandel-160.webp"], [/hassel/i, "assets/nan-ill-hasselnott-160.webp"],
  [/pistasj/i, "assets/nan-ill-pistasj-160.webp"], [/matcha/i, "assets/nan-ill-matcha-160.webp"],
  [/jordbær/i, "assets/nan-ill-jordbaer-160.webp"], [/kakao/i, "assets/nan-ill-kakao-160.webp"],
];

export function pynt(root, cfg, base) {
  const P = cfg && cfg.pynt; if (!P) return [];
  const url = (s) => (/^https?:|^@/.test(s) ? s : base + s), laget = [];
  root.querySelectorAll(".nan-pu-pyntlag, .nan-pu-grafikk, .nan-pu-strø").forEach((n) => n.remove());

  Object.keys(P.grafikk || {}).forEach((navn) => {
    const g = P.grafikk[navn], n = slot(root, navn);
    if (!synlig(n) || !sier(n.textContent, g.krever)) return;
    const f = el("div", "nan-pu-grafikk nan-pu-grafikk--" + g.type);
    f.setAttribute("aria-hidden", "true");
    if (g.type === "bilde") {
      const img = el("img", "", f); img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.src = url(g.src); if (g.src2x) img.srcset = url(g.src) + " 1x, " + url(g.src2x) + " 2x";
      img.width = g.bredde || 480; img.height = g.hoyde || 460;
      if (navn === "gave") f.classList.add("nan-pu-dreie");   // the gift turns a little as it passes (dreie(), below)
    } else if (FIGURER[g.type]) {
      // a figure's optional parts carry their own krever: each is drawn only while the copy still says it
      const o = Object.assign({}, g), t = n.textContent;
      ["sist", "andel"].forEach((k) => {
        if (!o[k]) return;
        if (!sier(t, o[k].krever)) delete o[k]; else if (o[k].src) o[k] = Object.assign({}, o[k], { src: url(o[k].src) });
      });
      f.innerHTML = FIGURER[g.type](o);
    }
    else return;
    n.classList.add("nan-pu-har-grafikk"); settInn(n, f); laget.push(f);
  });

  // The branches lie in a layer of their own over the page, not inside a section: drips.js leaves a seam without its
  // torn edge when something hangs out of the upper section (its mask would cut it), and the next section would paint
  // over it. Here the edge stays and the branch lies across it. Placed on the tear: with a drip, B starts inside A's
  // drip strip and the torn line is drawn near A's bottom; measured again whenever the page changes height.
  const grener = [];
  (P.grener || []).slice(0, 2).forEach((g) => {
    const a = slot(root, g.fra), b = slot(root, g.til);
    if (!synlig(a) || !synlig(b)) return;
    const gren = el("img", "nan-pu-gren nan-pu-gren--" + (g.side === "v" ? "v" : "h"));
    gren.alt = ""; gren.setAttribute("aria-hidden", "true"); gren.decoding = "async";
    gren.src = url(P.gren); gren.width = (P.grenMaal || [1400, 404])[0]; gren.height = (P.grenMaal || [1400, 404])[1];
    grener.push({ gren, a, b }); laget.push(gren);
  });
  if (grener.length) {
    const lag = el("div", "nan-pu-pyntlag", (root.body || root));
    lag.setAttribute("aria-hidden", "true");
    grener.forEach((g) => lag.appendChild(g.gren));
    const plasser = () => grener.forEach((g) => {
      const ab = g.a.getBoundingClientRect().bottom, bt = g.b.getBoundingClientRect().top, y = scrollY + ab - 0.12 * Math.max(0, ab - bt);
      g.gren.style.top = Math.round(y) + "px";
    });
    plasser();
    if (typeof ResizeObserver === "function") { const ro = new ResizeObserver(plasser); ro.observe(root.body || root.documentElement); grener.forEach((g) => { ro.observe(g.a); ro.observe(g.b); }); }
    addEventListener("resize", plasser); addEventListener("load", plasser);
    [300, 1200, 3000].forEach((t) => setTimeout(plasser, t));   // drips.js sets its margins after load (+150 ms)
  }

  // The recipe card's spill (29 Dec, Lego: the lone nuts «look kind of abandoned»): instead of three pieces floating in
  // the margins, the jar's own ingredients lie spilled at two corners of the card, as if just used. Which ingredients:
  // read off the page's «Hva er inni glasset?» cards, so it shows only what the copy says is in the jar; the jar's own
  // piece (S.src) first. Placed by a seed from slug + slot, so it is the same on every visit.
  const S = P.strø;
  if (S) Object.keys(S.i || {}).forEach((navn) => {
    const n = slot(root, navn); if (!synlig(n)) return;
    const kort = n.querySelector(".section-produkt_container") || n;
    const filer = [S.src];
    const ingr = slot(root, "ingredienser");
    if (ingr) ingr.querySelectorAll(".section-produkt_card-title").forEach((t) => {
      const f = INGREDIENSBILDE.find(([re]) => re.test(t.textContent || ""));
      if (f && filer.indexOf(f[1]) < 0) filer.push(f[1]);
    });
    const r = frø((cfg.slug || "") + ":" + navn);
    const hjorner = [{ navn: "nh", antall: 5, x: [-96, 56], y: [-44, 52] }, { navn: "ov", antall: 3, x: [-84, -8], y: [-70, -18] }];
    let k = 0;
    hjorner.forEach((h) => {
      const satt = [];
      for (let a = 0; a < h.antall; a++) {
        let x = 0, y = 0;
        for (let forsok = 0; forsok < 30; forsok++) {   // keep the pieces from piling on top of each other
          x = h.x[0] + r() * (h.x[1] - h.x[0]); y = h.y[0] + r() * (h.y[1] - h.y[0]);
          if (satt.every((q) => Math.hypot(q[0] - x, q[1] - y) > 50)) break;
        }
        satt.push([x, y]);
        const m = el("img", "nan-pu-strø nan-pu-strø--" + h.navn + (a > 2 ? " nan-pu-strø--ekstra" : ""));
        m.alt = ""; m.setAttribute("aria-hidden", "true"); m.loading = "lazy"; m.decoding = "async";
        m.src = url(filer[k++ % filer.length]);
        const str = 58 + Math.round(r() * 22), rot = Math.round(r() * 300 - 150);
        const vx = h.navn === "nh" ? "right" : "left", vy = h.navn === "nh" ? "bottom" : "top";
        // x, y: the piece's centre, from the corner, outward positive
        m.style.cssText = `${vx}:${(-x - str / 2).toFixed(0)}px;${vy}:${(-y - str / 2).toFixed(0)}px;width:${str}px;--nan-rot:${rot}deg`;
        kort.appendChild(m); laget.push(m);
      }
    });
  });

  dreie(root);

  // The «Laget ved Oslofjorden» stamp hangs from the top of Hva er inni glasset with its drip; the cards below must start
  // clear of the drip, with air, at every width (29 Dec: it ran into card 04 on all six pages)
  const ingr = slot(root, "ingredienser");
  const stempel = ingr && ingr.querySelector(".produkt-hjerte"), rutenett = ingr && ingr.querySelector(".section-produkt-glass_grid");
  if (stempel && rutenett) {
    const luft = () => {
      rutenett.style.marginTop = "";
      if (getComputedStyle(stempel).display === "none") return;
      const s = stempel.getBoundingClientRect(), g = rutenett.getBoundingClientRect();
      const trengs = s.bottom + 28 - g.top;
      if (trengs > 0 && s.right > g.left && s.left < g.right) rutenett.style.marginTop = Math.ceil(trengs) + "px";
    };
    luft();
    if (typeof ResizeObserver === "function") new ResizeObserver(luft).observe(stempel);
    addEventListener("resize", luft); addEventListener("load", luft);
  }
  return laget;
}
