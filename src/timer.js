/*
  The six hours: each jar owns an hour, together they make a day (spec 2, "Each jar owns an hour").
  slug: the Webflow CMS slug in the "Produkter" collection; the pages live at /produkt/<slug> (checked 2026-12-03).
  time: the id the jar's config in src/produkter.js points to (cfg.time).
  etikett: the label under the jar's name. Placeholders for Lego's voice.
  himmel: the sky of that hour, top and bottom: the swatch's fallback while (or if) the printed sky doesn't load.
  The printed skies: assets/produktunivers/timer/nan-ill-time-<time>-480.webp, one Oslofjord view in six lights
  (Magnific, project "& nan - Nøttanrop", 3 Dec 2026; master view lJaldzEgv9).
  Products outside the six (gift packs, upcoming jars) are not in the strip this round (spec 9).
*/
export const TIMER = [
  { slug: "sunntella", navn: "Sunntella", time: "sondag-morgen", etikett: "Søndag morgen", himmel: ["#ffe2a3", "#fbf7f3"] },
  { slug: "cashewdrom-med-matcha", navn: "Cashewdrøm med matcha", time: "morgentaake", etikett: "Morgentåke", himmel: ["#c4d1c0", "#eef0e8"] },
  { slug: "cashewdrom-med-jordbaer", navn: "Cashewdrøm med jordbær", time: "midtsommer-middag", etikett: "Midtsommer, middag", himmel: ["#8ccde6", "#eaf6fa"] },
  { slug: "pistasjel", navn: "Pistasjel", time: "gyllen-time", etikett: "Gyllen time", himmel: ["#f7a742", "#ffdca3"] },
  { slug: "mandelykke", navn: "Mandelykke", time: "tirsdag-skumring", etikett: "Tirsdag i skumringen", himmel: ["#f6c3ad", "#ffb48a"] },
  { slug: "cashewdrom", navn: "Cashewdrøm", time: "klokka-to", etikett: "Klokka to om natta", himmel: ["#1f2a44", "#44557a"] },
];
