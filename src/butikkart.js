/*
  Butikkart v0.1 — «Hvor er nærmeste glass?» (retning A: skoleatlas)
  -------------------------------------------------------------------
  Et trykt norgeskart med forhandlerne på. Søsken av Nøttekartet (globusen): samme print stack.

  Bruk i Webflow (Forhandlere-siden):
    <script src=".../dist/butikkart.min.js" defer></script>
  Scriptet setter seg selv inn foran #fh-rute. Vil du styre plasseringen: <div data-butikkart></div>.

  Butikkene leses fra siden selv (CMS-listen .fh-stop), så en ny forhandler i CMS-et kommer på kartet uten kode.
  Koordinater hentes i denne rekkefølgen:
    1. et element .fh-stop_koord inne i kortet («59.81, 10.66»), hvis det finnes
    2. sidens JSON-LD (geo), på navn
    3. reserven i src/butikker.json
  Uten koordinater står butikken i listen, men ikke på kartet.

  Print stack (art direction §2): papir → lys (kun vann) → flat plate → blekk → raster → korn.
*/

import { geoTransverseMercator } from "d3-geo";
import norge from "./norge.json";
import reserve from "./butikker.json";
import css from "./butikkart.css";
import { heroInit } from "./fh-hero.js";
import { leveringInit } from "./fh-levering.js";

const KEY = "#1b1108";
const SVGNS = "http://www.w3.org/2000/svg";
const W = norge.w, H = norge.h;
// Kjøkkenet: samme punkt som `hjem` i src/notter.json (globusen).
const HJEM = { navn: "Kjøkkenet", sted: "Vinterbro", adresse: "Nessetveien 75, 1407 Vinterbro", lat: 59.7296, lon: 10.7335 };
const FJORD = [10.68, 59.72]; // midt i Oslofjord-lupen
const SKJE = 0.15; // en skje er ca. 15 cm
const proj = geoTransverseMercator().rotate([-15, 0]).scale(norge.scale).translate(norge.translate);
const P = (lat, lon) => proj([lon, lat]);
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scriptSrc = document.currentScript && document.currentScript.src;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const nb = (n) => n.toLocaleString("nb-NO");
const txt = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");

function el(tag, attrs = {}, parent, ns) {
  const n = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}
const svg = (tag, attrs, parent) => el(tag, attrs, parent, SVGNS);

function km(a, b) {
  const r = Math.PI / 180;
  const c = Math.sin(a.lat * r) * Math.sin(b.lat * r) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.cos((a.lon - b.lon) * r);
  return Math.acos(Math.min(1, c)) * 6371;
}
// Luftlinje, ærlig avrundet.
const fmtKm = (d) => `≈ ${d < 10 ? nb(Math.round(d * 2) / 2) : nb(Math.round(d))} km`;
function fmtSkjeer(d) {
  const n = (d * 1000) / SKJE, p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1));
  return `≈ ${nb(Math.round(n / p) * p)} skjeer lagt etter hverandre`;
}

let grainURL;
function grain() {
  if (grainURL) return grainURL;
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const ctx = c.getContext("2d"), img = ctx.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.random() * 255;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return (grainURL = c.toDataURL());
}

// ---- butikkene, lest fra siden ----------------------------------------------------------
function jsonLdGeo() {
  const out = {};
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) return o.forEach(walk);
    if (o.name && o.geo && o.geo.latitude != null) out[o.name] = { lat: +o.geo.latitude, lon: +o.geo.longitude };
    Object.values(o).forEach(walk);
  };
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try { walk(JSON.parse(s.textContent)); } catch (e) { /* not ours */ }
  });
  return out;
}

function readShops() {
  const geo = jsonLdGeo();
  const stops = [...document.querySelectorAll(".fh-stop")];
  const fromPage = stops.map((a, i) => {
    const navn = txt(a.querySelector(".fh-stop_name"));
    const link = (word) => {
      const l = [...a.querySelectorAll(".fh-stop_link")].find((x) => txt(x).toLowerCase().includes(word));
      const h = l && l.getAttribute("href");
      return h && h !== "#" ? h : null;
    };
    const etter = (word) => {
      const l = [...a.querySelectorAll(".fh-stop_label")].find((x) => txt(x).toLowerCase().includes(word));
      return l ? l.nextElementSibling : null;
    };
    const tider = a.querySelector(".fh-stop_text.w-richtext");
    const koord = txt(a.querySelector(".fh-stop_koord")).match(/(-?\d+[.,]\d+)\s*[,;]\s*(-?\d+[.,]\d+)/);
    const res = reserve.butikker[navn] || {};
    const pos = koord ? { lat: +koord[1].replace(",", "."), lon: +koord[2].replace(",", ".") } : geo[navn] || (res.lat ? res : null);
    return {
      id: "bk" + i, navn, el: a,
      sted: txt(a.querySelector(".fh-stop_place")),
      region: txt(a.querySelector(".fh-badge-region")),
      kategori: txt(a.querySelector(".fh-badge-kat")),
      kort: txt(a.querySelector(".fh-stop_short")),
      // not innerText: the page hides the cards until they scroll in, and hidden text has no innerText
      tider: tider ? tider.innerHTML.replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").split("\n").map((s) => s.trim()).filter(Boolean) : [],
      merknad: txt(a.querySelector(".fh-stop_note")),
      adresse: txt(etter("adresse")),
      kart: link("kart"), nettside: link("nettside"), ring: link("ring"),
      status: txt(a.querySelector(".fh-stop_status")) || res.status || "Aktiv",
      lat: pos ? pos.lat : null, lon: pos ? pos.lon : null,
    };
  }).filter((s) => s.navn);
  if (fromPage.length) return fromPage;
  // ingen CMS-liste på siden (testside): bruk reserven
  return Object.entries(reserve.butikker).map(([navn, r], i) => ({
    id: "bk" + i, navn, el: null, sted: "", region: "", kategori: "", kort: "", tider: [], merknad: "", adresse: "",
    kart: `https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lon}`, nettside: null, ring: null,
    status: r.status, lat: r.lat, lon: r.lon,
  }));
}

function stempel(s) {
  const t = (s.tider.join(" ") + " " + s.merknad).toLowerCase();
  if (/^ny/i.test(s.status)) return ["Ny stasjon", "ny"];
  if (/prøve/i.test(s.status)) return ["Prøvedrift", "prove"];
  if (t.includes("døgnåpe")) return ["Døgnåpen", "fast"];
  if (t.includes("selvbetjent")) return ["Selvbetjent", "fast"];
  return ["Fast stasjon", "fast"];
}

class Butikkart {
  constructor(root, assets) {
    this.root = root;
    this.assets = root.dataset.bkAssets || assets;
    this.shops = readShops();
    this.shops.forEach((s) => { if (s.lat != null) { s.xy = P(s.lat, s.lon); s.fraHjem = km(HJEM, s); } });
    this.onMap = this.shops.filter((s) => s.xy);
    this.view = { k: 1, x: 0, y: 0 };
    this.filter = null;
    this.ref = null; // { lat, lon, navn } when the visitor has told us where they are
    this.build();
    this.home();
    this.renderList();
    this.renderCard(null);
    new ResizeObserver(() => this.layout()).observe(this.svg);
  }

  get mobile() { return window.matchMedia("(max-width: 860px)").matches; }

  build() {
    const r = this.root;
    r.classList.add("bk");
    r.innerHTML = "";
    const uid = "bk" + Math.random().toString(36).slice(2, 7);
    const ant = this.shops.length;

    // ---- topp: overskrift, søk, filter -----------------------------------------------
    const head = el("div", { class: "bk-head" }, r);
    el("p", { class: "bk-label" }, head).textContent = `Forhandlerkart · ${ant} stasjoner`;
    el("h2", { class: "bk-h", id: `${uid}-h` }, head).textContent = "Hvor er nærmeste glass?";
    r.setAttribute("aria-labelledby", `${uid}-h`);
    el("p", { class: "bk-lead" }, head).textContent = "Skriv postnummeret ditt, så rykker Helt Nøtta ut til nærmeste hylle.";
    const form = el("form", { class: "bk-sok", novalidate: "" }, head);
    el("label", { for: `${uid}-pn`, class: "bk-label" }, form).textContent = "Postnummer";
    const rad = el("div", { class: "bk-sok-rad" }, form);
    this.input = el("input", { id: `${uid}-pn`, type: "text", inputmode: "numeric", maxlength: "4", placeholder: "1450", autocomplete: "postal-code" }, rad);
    el("button", { type: "submit", class: "bk-btn" }, rad).innerHTML = `Finn nærmeste <span aria-hidden="true">→</span>`;
    const geoBtn = el("button", { type: "button", class: "bk-btn bk-btn-ghost" }, form);
    geoBtn.textContent = "Bruk posisjonen min";
    if (!navigator.geolocation) geoBtn.hidden = true;
    this.status = el("p", { class: "bk-status", role: "status", "aria-live": "polite" }, head);
    form.addEventListener("submit", (e) => { e.preventDefault(); this.sokPostnummer(); });
    geoBtn.addEventListener("click", () => this.sokPosisjon());

    const typer = [...new Set(this.shops.map((s) => s.kategori).filter(Boolean))];
    if (typer.length > 1) {
      const chips = el("div", { class: "bk-chips", role: "group", "aria-label": "Vis bare én type sted" }, head);
      this.chips = [null, ...typer].map((t) => {
        const b = el("button", { type: "button", class: "bk-chip", "aria-pressed": String(t === null) }, chips);
        b.textContent = t || "Alle";
        b.addEventListener("click", () => this.setFilter(t));
        return { t, b };
      });
    }

    // ---- kartet ----------------------------------------------------------------------
    const stage = el("div", { class: "bk-stage" }, r);
    const orb = (this.orb = el("div", { class: "bk-orb" }, stage));
    this.svg = svg("svg", {
      class: "bk-map", viewBox: `0 0 ${W} ${H}`, role: "group",
      "aria-label": "Norgeskart tegnet som et gammelt skoleatlas, med forhandlerne våre som prikker. Listen under kartet har de samme stedene.",
    }, orb);
    const defs = svg("defs", {}, this.svg);
    const sea = svg("linearGradient", { id: `${uid}-s`, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    [["0", "#e2f3ed"], ["0.6", "#bee6db"], ["1", "#98b8af"]].forEach(([o, c]) => svg("stop", { offset: o, "stop-color": c }, sea));
    const dots = svg("pattern", { id: `${uid}-d`, width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    svg("circle", { cx: 3.5, cy: 3.5, r: 1.5, fill: KEY }, dots);
    const fade = svg("linearGradient", { id: `${uid}-f`, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    [["0.45", "#000"], ["1", "#fff"]].forEach(([o, c]) => svg("stop", { offset: o, "stop-color": c }, fade));
    svg("rect", { width: W, height: H, fill: `url(#${uid}-f)` }, svg("mask", { id: `${uid}-m` }, defs));
    const gp = svg("pattern", { id: `${uid}-g`, width: 110, height: 110, patternUnits: "userSpaceOnUse" }, defs);
    svg("image", { href: grain(), width: 110, height: 110, preserveAspectRatio: "none" }, gp);
    const land = svg("g", { id: `${uid}-land` }, defs); // reused by the loupe
    svg("path", { d: norge.land, class: "bk-plate", transform: "translate(2.2 1.6)" }, land);
    svg("path", { d: norge.land, class: "bk-ink" }, land);

    svg("rect", { width: W, height: H, fill: `url(#${uid}-s)` }, this.svg);
    this.gZoom = svg("g", {}, this.svg);
    svg("path", { d: norge.rutenett, class: "bk-grat" }, this.gZoom);
    svg("path", { d: norge.naboer, class: "bk-nabo" }, this.gZoom);
    svg("use", { href: `#${uid}-land` }, this.gZoom);
    this.gLine = svg("path", { class: "bk-line" }, this.gZoom); // you → shop
    this.gRouteUnder = svg("path", { class: "bk-route-under" }, this.gZoom);
    this.gRoute = svg("path", { class: "bk-route" }, this.gZoom); // kitchen → shop, flown
    this.gPins = svg("g", {}, this.gZoom);
    this.gHome = svg("g", { class: "bk-home", "aria-hidden": "true" }, this.gZoom);
    const sir = svg("g", {}, this.gHome);
    const rays = svg("g", { class: "bk-rays" }, sir);
    [[-12, -10, -16, -15], [0, -14, 0, -21], [12, -10, 16, -15]].forEach(([x1, y1, x2, y2]) => svg("line", { x1, y1, x2, y2 }, rays));
    svg("path", { d: "M-8 1 A8 8 0 0 1 8 1 Z", fill: "#e23c2e", stroke: KEY, "stroke-width": 1.6 }, sir);
    svg("rect", { x: -10, y: 1, width: 20, height: 4.5, rx: 1, fill: "#5a3a1c", stroke: KEY, "stroke-width": 1.4 }, sir);
    svg("text", { x: 14, y: 5, class: "bk-pin-label bk-home-label" }, sir).textContent = `${HJEM.navn} · ${HJEM.sted}`;
    this.gDu = svg("g", { class: "bk-du", "aria-hidden": "true" }, this.gZoom);
    const du = svg("g", {}, this.gDu);
    svg("rect", { x: -7, y: -7, width: 14, height: 14, transform: "rotate(45)", fill: "#5a3a1c", stroke: KEY, "stroke-width": 1.6 }, du);
    svg("text", { x: -14, y: 5, "text-anchor": "end", class: "bk-pin-label" }, du).textContent = "Du";
    this.gHero = svg("g", { class: "bk-hero", "aria-hidden": "true" }, this.gZoom);
    svg("image", { href: `${this.assets}nan-ill-heltnotta-flyr-tom-360.webp`, width: 120, height: 82, x: -60, y: -48 }, svg("g", {}, this.gHero));
    this.gHero.style.display = "none";

    svg("rect", { width: W, height: H, fill: `url(#${uid}-d)`, mask: `url(#${uid}-m)`, class: "bk-halftone" }, this.svg);

    // pins: lid stickers, one per shop
    this.pins = this.onMap.map((s) => {
      const g = svg("g", { class: "bk-pin", role: "button", tabindex: "0", "aria-label": `${s.navn}, ${s.sted}` }, this.gPins);
      const inner = svg("g", {}, g);
      svg("circle", { class: "bk-pulse", r: 11 }, inner);
      svg("circle", { class: "bk-lid", r: 8 }, inner);
      svg("circle", { class: "bk-ring", r: 10.5 }, inner);
      svg("text", { x: 15, y: 5, class: "bk-pin-label" }, inner).textContent = s.navn.replace(/^Gårdsbutikken på /, "");
      const go = () => this.select(s, { zoom: true });
      g.addEventListener("click", () => { if (!this.dragged) go(); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      return { s, g, inner };
    });
    this.gClusters = svg("g", {}, this.gZoom);

    // Oslofjord loupe: the same land, magnified, for where the jars stand closest together
    this.buildLoupe(uid);
    svg("rect", { width: W, height: H, fill: `url(#${uid}-g)`, class: "bk-grain" }, this.svg);

    // atlas furniture
    el("div", { class: "bk-cartouche", "aria-hidden": "true" }, orb).innerHTML =
      `<b>Glassatlas</b><span>Skoleatlas for nøtt-nød</span><span>${ant} stasjoner · Målestokk 1 : nøtt</span>`;
    const nord = this.onMap.slice().sort((a, b) => b.lat - a.lat)[0];
    const bli = document.querySelector("#bli-forhandler") ? "#bli-forhandler" : "/kontakt";
    this.tipHTML = `<b>Ingen glass nord for ${nord ? nord.sted.split(",")[0] : "Mjøsa"} ennå.</b><a href="${bli}">Kjenner du en butikk? Tips oss <span aria-hidden="true">→</span></a>`;
    el("div", { class: "bk-tip bk-tip-map" }, orb).innerHTML = this.tipHTML;
    const ctl = el("div", { class: "bk-ctl" }, orb);
    const knapp = (label, t, fn) => { const b = el("button", { type: "button", "aria-label": label }, ctl); b.textContent = t; b.addEventListener("click", fn); return b; };
    knapp("Zoom inn", "+", () => this.zoomBy(1.7));
    knapp("Zoom ut", "−", () => this.zoomBy(1 / 1.7));
    this.heleBtn = knapp("Vis hele Norge", "Hele Norge", () => this.animateTo({ k: 1, x: 0, y: 0 }));
    this.heleBtn.classList.add("bk-ctl-txt");

    // ---- kort og liste ---------------------------------------------------------------
    const body = el("div", { class: "bk-body" }, r);
    this.card = el("article", { class: "bk-card", "aria-live": "polite" }, body);
    this.listLabel = el("p", { class: "bk-label bk-list-label" }, body);
    this.list = el("ol", { class: "bk-list" }, body);
    el("div", { class: "bk-tip bk-tip-body" }, body).innerHTML = this.tipHTML;

    this.bindGestures();
  }

  buildLoupe(uid) {
    const LX = 560, LY = 610, LR = 150;
    const perKm = norge.scale / 6371, z = (2 * LR) / (112 * perKm); // the loupe shows about 112 km across
    const [cx, cy] = proj(FJORD);
    const g = (this.gLoupe = svg("g", { class: "bk-loupe" }, this.svg));
    const inn = (xy) => [LX + (xy[0] - cx) * z, LY + (xy[1] - cy) * z];
    const sted = svg("g", { class: "bk-loupe-spot" }, this.gZoom);
    svg("circle", { cx, cy, r: 30, class: "bk-loupe-ring" }, sted);
    this.gLoupeSpot = sted;
    svg("line", { x1: cx + 22, y1: cy - 20, x2: LX - LR * 0.72, y2: LY + LR * 0.7, class: "bk-loupe-line" }, g);
    svg("circle", { cx: LX + 7, cy: LY + 7, r: LR, fill: "#ff7a2a" }, g);
    svg("circle", { cx: LX, cy: LY, r: LR }, svg("clipPath", { id: `${uid}-lc` }, g));
    const glass = svg("g", { "clip-path": `url(#${uid}-lc)` }, g);
    svg("circle", { cx: LX, cy: LY, r: LR, fill: "#bee6db" }, glass);
    svg("use", { href: `#${uid}-land`, transform: `translate(${LX} ${LY}) scale(${z}) translate(${-cx} ${-cy})` }, glass);
    // pins inside the glass, labels flipped to the left where two would collide
    const inne = this.onMap.map((s) => ({ s, p: inn(s.xy) })).filter(({ p }) => Math.hypot(p[0] - LX, p[1] - LY) < LR - 14).sort((a, b) => a.p[1] - b.p[1]);
    let last = null;
    for (const it of inne) {
      const left = last && Math.abs(it.p[1] - last.p[1]) < 15 && !last.left && Math.abs(it.p[0] - last.p[0]) < 90;
      it.left = !!left || it.p[0] > LX + LR * 0.45;
      last = it;
      const pg = svg("g", { class: "bk-pin bk-pin-loupe", transform: `translate(${it.p[0].toFixed(1)} ${it.p[1].toFixed(1)})` }, glass);
      svg("circle", { class: "bk-lid", r: 6.5 }, pg);
      svg("circle", { class: "bk-ring", r: 8.8 }, pg);
      const t = svg("text", { x: it.left ? -13 : 13, y: 4, "text-anchor": it.left ? "end" : "start", class: "bk-pin-label" }, pg);
      t.textContent = it.s.navn.replace(/^Gårdsbutikken på /, "").replace(/ (Andelslandbruk|Gårdsbutikk|Gartneri|Delikatesse)$/, "");
      pg.addEventListener("click", () => this.select(it.s, { zoom: true }));
      it.pg = pg;
    }
    this.loupePins = inne;
    const hp = inn(P(HJEM.lat, HJEM.lon));
    const hg = svg("g", { transform: `translate(${hp[0].toFixed(1)} ${hp[1].toFixed(1)}) scale(0.8)`, class: "bk-home" }, glass);
    svg("path", { d: "M-8 1 A8 8 0 0 1 8 1 Z", fill: "#e23c2e", stroke: KEY, "stroke-width": 1.6 }, hg);
    svg("rect", { x: -10, y: 1, width: 20, height: 4.5, rx: 1, fill: "#5a3a1c", stroke: KEY, "stroke-width": 1.4 }, hg);
    svg("circle", { cx: LX, cy: LY, r: LR, class: "bk-loupe-rim" }, g);
    const cap = svg("text", { x: LX, y: LY - LR - 14, "text-anchor": "middle", class: "bk-loupe-cap" }, g);
    cap.textContent = `Oslofjorden · ${inne.length} glass rundt én fjord`;
    const hit = svg("circle", { cx: LX, cy: LY, r: LR, class: "bk-loupe-hit", role: "button", tabindex: "0", "aria-label": "Zoom inn på Oslofjorden" }, g);
    g.insertBefore(hit, glass); // under the pins, so they stay clickable
    const inn2 = () => this.fit(inne.map((i) => i.s.xy), 60, 7);
    hit.addEventListener("click", inn2);
    hit.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inn2(); } });
  }

  // ---- view -------------------------------------------------------------------------
  clamp(v) {
    const k = Math.max(1, Math.min(14, v.k));
    return { k, x: Math.min(0, Math.max(W - k * W, v.x)), y: Math.min(0, Math.max(H - k * H, v.y)) };
  }

  setView(v) {
    this.view = this.clamp(v);
    const { k, x, y } = this.view;
    this.gZoom.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(4)})`);
    this.layout();
  }

  // Marker sizes are in CSS pixels, whatever the zoom and the width of the map.
  layout() {
    const w = this.svg.getBoundingClientRect().width || W;
    const u = W / w, k = this.view.k, s = u / k;
    this.unit = u;
    const set = (g, xy, extra = "") => g.setAttribute("transform", `translate(${xy[0].toFixed(2)} ${xy[1].toFixed(2)}) scale(${s.toFixed(4)})${extra}`);
    set(this.gHome, P(HJEM.lat, HJEM.lon));
    if (this.ref) set(this.gDu, P(this.ref.lat, this.ref.lon));
    this.gDu.style.display = this.ref ? "" : "none";
    const wide = k < 1.35;
    this.root.classList.toggle("bk-wide", wide);
    this.root.classList.toggle("bk-zoomed", k > 1.02);
    this.root.classList.toggle("bk-labels", k * (w / W) > 2.4);
    this.heleBtn.disabled = k <= 1.001;

    // cluster pins that would sit on top of each other at this zoom
    const R = 21 * s, groups = [];
    for (const p of this.pins) {
      const vis = !this.filter || p.s.kategori === this.filter;
      p.g.style.display = vis ? "" : "none";
      if (!vis) continue;
      set(p.g, p.s.xy);
      if (p.s === this.selected) { p.g.classList.remove("in-cluster"); continue; }
      const g = groups.find((c) => Math.hypot(c.x - p.s.xy[0], c.y - p.s.xy[1]) < R);
      if (g) { g.m.push(p); g.x = g.m.reduce((a, q) => a + q.s.xy[0], 0) / g.m.length; g.y = g.m.reduce((a, q) => a + q.s.xy[1], 0) / g.m.length; }
      else groups.push({ x: p.s.xy[0], y: p.s.xy[1], m: [p] });
    }
    this.gClusters.innerHTML = "";
    for (const c of groups) {
      const multi = c.m.length > 1;
      c.m.forEach((p) => p.g.classList.toggle("in-cluster", multi));
      if (!multi) continue;
      const g = svg("g", { class: "bk-cluster", role: "button", tabindex: "0", "aria-label": `${c.m.length} steder her. Zoom inn.` }, this.gClusters);
      set(g, [c.x, c.y]);
      const i = svg("g", {}, g);
      svg("circle", { r: 15, class: "bk-cluster-bg" }, i);
      svg("text", { y: 5, "text-anchor": "middle" }, i).textContent = c.m.length;
      const go = () => this.fit(c.m.map((p) => p.s.xy), 70, 12);
      g.addEventListener("click", () => { if (!this.dragged) go(); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
    if (this.heroAt) this.gHero.setAttribute("transform", `translate(${this.heroAt[0].toFixed(1)} ${this.heroAt[1].toFixed(1)}) scale(${(s * (this.heroFlip ? -1 : 1)).toFixed(4)} ${s.toFixed(4)})`);
  }

  animateTo(target, ms = 700) {
    const to = this.clamp(target), from = { ...this.view };
    cancelAnimationFrame(this.raf);
    return new Promise((done) => {
      if (reduceMotion() || ms === 0) { this.setView(to); return done(); }
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms), e = ease(t);
        // interpolate the centre and the zoom, so the path feels like a camera move
        const k = from.k * Math.pow(to.k / from.k, e);
        const cf = [(W / 2 - from.x) / from.k, (H / 2 - from.y) / from.k], ct = [(W / 2 - to.x) / to.k, (H / 2 - to.y) / to.k];
        const c = [cf[0] + (ct[0] - cf[0]) * e, cf[1] + (ct[1] - cf[1]) * e];
        this.setView({ k, x: W / 2 - c[0] * k, y: H / 2 - c[1] * k });
        if (t < 1) this.raf = requestAnimationFrame(step); else done();
      };
      this.raf = requestAnimationFrame(step);
    });
  }

  fit(points, padPx = 70, maxK = 8, ms) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const pad = padPx * (this.unit || 1.4);
    const bw = Math.max(1, Math.max(...xs) - Math.min(...xs)), bh = Math.max(1, Math.max(...ys) - Math.min(...ys));
    const k = Math.max(1, Math.min(maxK, (W - 2 * pad) / bw, (H - 2 * pad) / bh));
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    return this.animateTo({ k, x: W / 2 - cx * k, y: H / 2 - cy * k }, ms);
  }

  zoomBy(f, at = [W / 2, H / 2]) {
    const { k, x, y } = this.view, nk = Math.max(1, Math.min(14, k * f));
    const px = (at[0] - x) / k, py = (at[1] - y) / k;
    this.animateTo({ k: nk, x: at[0] - px * nk, y: at[1] - py * nk }, 300);
  }

  // Start: the whole country on a wide screen (the loupe handles the fjord), the south on a phone.
  home() {
    this.layout();
    if (this.mobile && this.onMap.length) this.fit(this.onMap.map((s) => s.xy), 52, 4, 0);
    else this.setView({ k: 1, x: 0, y: 0 });
  }

  bindGestures() {
    const pts = new Map();
    let start = null;
    const local = (e) => {
      const b = this.svg.getBoundingClientRect();
      return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H];
    };
    this.svg.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, local(e));
      this.dragged = false;
      cancelAnimationFrame(this.raf);
      const a = [...pts.values()];
      start = { view: { ...this.view }, a, d: a.length > 1 ? Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) : 0 };
    });
    this.svg.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId) || !start) return;
      pts.set(e.pointerId, local(e));
      const a = [...pts.values()];
      if (a.length === 1 && start.a.length === 1) {
        const dx = a[0][0] - start.a[0][0], dy = a[0][1] - start.a[0][1];
        if (Math.hypot(dx, dy) > 6 * (this.unit || 1)) this.dragged = true;
        if (start.view.k > 1.02 && this.dragged) { this.svg.setPointerCapture(e.pointerId); this.setView({ k: start.view.k, x: start.view.x + dx, y: start.view.y + dy }); }
      } else if (a.length === 2 && start.d) {
        this.dragged = true;
        const d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), f = d / start.d;
        const m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], m0 = [(start.a[0][0] + start.a[1][0]) / 2, (start.a[0][1] + start.a[1][1]) / 2];
        const k = Math.max(1, Math.min(14, start.view.k * f)), px = (m0[0] - start.view.x) / start.view.k, py = (m0[1] - start.view.y) / start.view.k;
        this.setView({ k, x: m[0] - px * k, y: m[1] - py * k });
      }
    });
    const up = (e) => { pts.delete(e.pointerId); start = null; setTimeout(() => { this.dragged = false; }, 0); };
    this.svg.addEventListener("pointerup", up);
    this.svg.addEventListener("pointercancel", up);
    // trackpad pinch arrives as ctrl+wheel; a plain wheel still scrolls the page
    this.svg.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const at = local(e), { k, x, y } = this.view, nk = Math.max(1, Math.min(14, k * Math.exp(-e.deltaY * 0.01)));
      const px = (at[0] - x) / k, py = (at[1] - y) / k;
      this.setView({ k: nk, x: at[0] - px * nk, y: at[1] - py * nk });
    }, { passive: false });
    this.svg.addEventListener("dblclick", (e) => this.zoomBy(2, local(e)));
  }

  // ---- content ----------------------------------------------------------------------
  get fra() { return this.ref || HJEM; }
  avstand(s) { return s.lat == null ? Infinity : km(this.fra, s); }
  sorted() {
    return this.shops.filter((s) => !this.filter || s.kategori === this.filter).sort((a, b) => this.avstand(a) - this.avstand(b));
  }

  setFilter(t) {
    this.filter = t;
    (this.chips || []).forEach((c) => c.b.setAttribute("aria-pressed", String(c.t === t)));
    if (this.selected && t && this.selected.kategori !== t) this.select(null);
    (this.loupePins || []).forEach((i) => { i.pg.style.display = !t || i.s.kategori === t ? "" : "none"; });
    this.layout();
    this.renderList();
  }

  renderList() {
    const liste = this.sorted();
    this.listLabel.textContent = `${this.filter ? liste.length + " av " + this.shops.length : "Alle " + liste.length} stasjoner · nærmest ${this.ref ? "deg" : "kjøkkenet"} først`;
    this.list.innerHTML = "";
    for (const s of liste) {
      const b = el("button", { type: "button", class: "bk-row", "aria-pressed": String(s === this.selected) }, el("li", {}, this.list));
      el("span", { class: "bk-row-navn" }, b).textContent = s.navn;
      el("span", { class: "bk-row-sted" }, b).textContent = [s.sted, s.kategori].filter(Boolean).join(" · ");
      el("span", { class: "bk-row-km" }, b).textContent = s.lat == null ? "ikke på kartet ennå" : fmtKm(this.avstand(s));
      b.addEventListener("click", () => this.select(s, { zoom: true }));
    }
  }

  select(s, { zoom = false, fly = false } = {}) {
    this.selected = s;
    for (const p of this.pins) p.g.classList.toggle("is-active", p.s === s);
    (this.loupePins || []).forEach((i) => i.pg.classList.toggle("is-active", i.s === s));
    this.clearRoute();
    this.renderCard(s);
    this.renderList();
    if (!s) { this.layout(); return; }
    if (this.ref && s.xy) {
      const a = P(this.ref.lat, this.ref.lon);
      this.gLine.setAttribute("d", `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${s.xy[0].toFixed(1)},${s.xy[1].toFixed(1)}`);
    }
    if (!reduceMotion()) { this.card.classList.remove("bk-reg"); void this.card.offsetWidth; this.card.classList.add("bk-reg"); }
    if (s.xy && fly) this.fly(s);
    else if (s.xy && zoom) {
      const pts = [s.xy];
      if (this.ref) pts.push(P(this.ref.lat, this.ref.lon));
      this.fit(pts, 110, 6);
    } else this.layout();
    this.root.dispatchEvent(new CustomEvent("butikkart:select", { bubbles: true, detail: { navn: s.navn } }));
  }

  clearRoute() {
    this.flight = {};
    this.gLine.removeAttribute("d"); this.gRoute.removeAttribute("d"); this.gRouteUnder.removeAttribute("d");
    this.gHero.style.display = "none"; this.heroAt = null;
  }

  // The signature moment: Helt Nøtta flies from the kitchen to the nearest shelf.
  async fly(s) {
    const token = (this.flight = {});
    const a = P(HJEM.lat, HJEM.lon), b = s.xy, pts = [a, b];
    if (this.ref) pts.push(P(this.ref.lat, this.ref.lon));
    await this.fit(pts, 120, 6);
    if (token !== this.flight) return;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1);
    const lift = Math.min(d * 0.28, 60 / this.view.k * (this.unit || 1) + d * 0.1) * (ny < 0 ? 1 : -1);
    const c = [(a[0] + b[0]) / 2 + nx * lift, (a[1] + b[1]) / 2 + ny * lift];
    const bez = (t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
    const draw = (t) => {
      let dd = "";
      const n = Math.max(2, Math.round(40 * t));
      for (let i = 0; i <= n; i++) { const p = bez((i / n) * t); dd += `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`; }
      this.gRoute.setAttribute("d", dd); this.gRouteUnder.setAttribute("d", dd);
    };
    if (reduceMotion() || d < 2) { draw(1); return; }
    this.heroFlip = b[0] < a[0];
    this.gHero.style.display = "";
    const dur = Math.min(2600, 1300 + km(HJEM, s) * 6), t0 = performance.now();
    const step = (now) => {
      if (token !== this.flight) return;
      const t = Math.min(1, (now - t0) / dur), e = ease(t);
      draw(e);
      this.heroAt = bez(e);
      this.layout();
      if (t < 1) requestAnimationFrame(step);
      else {
        this.gHero.style.display = "none"; this.heroAt = null;
        this.gHome.classList.remove("is-alarm"); void this.gHome.getBBox(); this.gHome.classList.add("is-alarm");
      }
    };
    requestAnimationFrame(step);
  }

  renderCard(s) {
    const c = this.card;
    c.innerHTML = "";
    if (!s) {
      c.classList.add("is-empty");
      el("p", { class: "bk-label" }, c).textContent = "Slik bruker du atlaset";
      el("p", { class: "bk-empty" }, c).textContent = "Trykk på et glass på kartet, eller velg et sted i listen. Tallene i de røde merkene er steder som står tett: trykk for å zoome inn.";
      return;
    }
    c.classList.remove("is-empty");
    const rang = this.sorted().indexOf(s) + 1, tot = this.sorted().length;
    const top = el("div", { class: "bk-card-top" }, c);
    el("span", { class: "bk-tag" }, top).textContent = this.ref && rang === 1 ? "Nærmeste utrykning" : `Stasjon ${String(rang).padStart(2, "0")}/${String(tot).padStart(2, "0")}`;
    if (s.region) el("span", { class: "bk-tag bk-tag-ghost" }, top).textContent = s.region;
    const [st, kl] = stempel(s);
    el("p", { class: `bk-stamp bk-stamp-${kl}` }, c).textContent = st;
    el("h3", { class: "bk-title" }, c).textContent = s.navn;
    el("p", { class: "bk-sted" }, c).textContent = [s.sted, s.kategori].filter(Boolean).join(" · ");
    if (s.kort) el("p", { class: "bk-kort" }, c).textContent = s.kort;
    const dl = el("dl", { class: "bk-fakta" }, c);
    const row = (k, lines, cls) => {
      el("dt", {}, dl).textContent = k;
      const dd = el("dd", cls ? { class: cls } : {}, dl);
      lines.forEach((l, i) => { if (i) el("br", {}, dd); dd.appendChild(document.createTextNode(l)); });
    };
    if (s.lat != null) {
      const d = this.avstand(s);
      row("Avstand", [`${fmtKm(d)} i luftlinje fra ${this.ref ? this.ref.navn : "kjøkkenet på " + HJEM.sted}`, fmtSkjeer(d)], "bk-avstand");
    } else row("Avstand", ["Ikke på kartet ennå. Koordinatene mangler."]);
    if (s.tider.length || s.merknad) row("Åpent", [...s.tider, ...(s.merknad ? [s.merknad] : [])]);
    if (s.adresse) row("Adresse", [s.adresse]);
    const act = el("div", { class: "bk-actions" }, c);
    const a = (href, label, cls, ext) => {
      const x = el("a", { href, class: `bk-btn ${cls || ""}` }, act);
      if (ext) { x.target = "_blank"; x.rel = "noopener"; }
      x.innerHTML = label;
      return x;
    };
    if (s.kart) a(s.kart, `Vis vei <span aria-hidden="true">→</span>`, "", true);
    if (s.ring) a(s.ring, "Ring", "bk-btn-ghost");
    if (s.nettside) a(s.nettside, "Nettside", "bk-btn-ghost", true);
    if (s.el && s.el.offsetParent !== null) { // the old list may be hidden (fh-levering): then there is nothing to scroll to
      const b = el("button", { type: "button", class: "bk-btn bk-btn-ghost" }, act);
      b.innerHTML = `Les mer om stedet <span aria-hidden="true">↓</span>`;
      b.addEventListener("click", () => {
        const mer = s.el.querySelector('.fh-stop_toggle[aria-expanded="false"]'); // the page folds the details under "Mer info"
        if (mer) mer.click();
        s.el.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
        s.el.classList.add("bk-flash");
        setTimeout(() => s.el.classList.remove("bk-flash"), 2600);
      });
    }
  }

  // ---- nærmeste utrykning -------------------------------------------------------------
  say(t, feil) { this.status.textContent = t; this.status.classList.toggle("is-feil", !!feil); }

  naermeste(ref) {
    this.ref = ref;
    const n = this.sorted().find((s) => s.lat != null);
    if (!n) return this.say("Ingen steder på kartet akkurat nå.", true);
    this.say(`Nærmeste glass fra ${ref.navn}: ${n.navn}, ${fmtKm(this.avstand(n))} i luftlinje.`);
    this.select(n, { fly: true });
    if (this.mobile) this.orb.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  }

  async sokPostnummer() {
    const pn = this.input.value.replace(/\D/g, "");
    if (pn.length !== 4) return this.say("Et norsk postnummer har fire sifre.", true);
    this.say("Slår opp postnummeret …");
    try {
      const r = await fetch(`https://ws.geonorge.no/adresser/v1/sok?postnummer=${pn}&treffPerSide=1`);
      const j = await r.json(), a = j.adresser && j.adresser[0];
      if (!a || !a.representasjonspunkt) return this.say(`Fant ikke postnummer ${pn}. Sjekk tallene, eller velg et sted på kartet.`, true);
      const sted = a.poststed ? a.poststed.charAt(0) + a.poststed.slice(1).toLowerCase() : pn;
      this.naermeste({ lat: a.representasjonspunkt.lat, lon: a.representasjonspunkt.lon, navn: `${pn} ${sted}` });
    } catch (e) {
      this.say("Fikk ikke slått opp postnummeret akkurat nå. Velg et sted på kartet i stedet.", true);
    }
  }

  sokPosisjon() {
    this.say("Spør nettleseren om posisjonen din …");
    navigator.geolocation.getCurrentPosition(
      (p) => this.naermeste({ lat: p.coords.latitude, lon: p.coords.longitude, navn: "deg" }),
      () => this.say("Fikk ikke posisjonen. Skriv postnummeret i stedet.", true),
      { maximumAge: 600000, timeout: 10000 },
    );
  }
}

function init() {
  if (!document.getElementById("bk-css")) { const s = el("style", { id: "bk-css" }); s.textContent = css; document.head.appendChild(s); }
  const assets = scriptSrc ? scriptSrc.replace(/dist\/[^/]*$/, "assets/") : "assets/";
  let roots = [...document.querySelectorAll("[data-butikkart]")];
  if (!roots.length) {
    const before = document.querySelector("#fh-rute, .fh-rute");
    if (!before) return;
    const sec = el("section", { class: "bk-seksjon" });
    before.parentNode.insertBefore(sec, before);
    roots = [el("div", { "data-butikkart": "" }, sec)];
  }
  const instances = roots.map((r) => new Butikkart(r, assets));
  window.Butikkart = { instances };
  try { heroInit(assets, instances[0]); } catch (e) { /* the hero is a bonus; the old one stays if this fails */ }
  try { leveringInit(assets); } catch (e) { /* the delivery scene is a bonus; the old list stays if this fails */ }
  window.dispatchEvent(new CustomEvent("butikkart:ready", { detail: instances }));
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
