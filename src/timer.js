/*
  The six hours: each jar owns an hour, together they make a day (spec 2, "Each jar owns an hour").
  slug: the Webflow CMS slug in the "Produkter" collection; the pages live at /produkt/<slug> (checked 2026-12-03).
  time: the id the jar's config in src/produkter.js points to (cfg.time).
  etikett: the label under the jar's name. Placeholders for Lego's voice.
  himmel: the sky of that hour, top and bottom: the swatch's fallback while (or if) the printed sky doesn't load.
  dial: the light's place on the 24-hour kitchen clock (Dagklokka), in hours; midday at the top, clockwise. Not exact
    hours (Lego, 5 Dec: "they dont have to be particular hours but fit into the flow of the day and night").
  lys: the light's time-neutral name for the clock's live line («Nå er det skumring: Mandelykke.»). Never the etikett,
    which names a day or a clock time and would state a wrong one (spec 2026-12-05-dagklokka-design.md §2).
  The printed skies: assets/produktunivers/timer/nan-ill-time-<time>-480.webp, one Oslofjord view in six lights
  (Magnific, project "& nan - Nøttanrop", 3 Dec 2026; master view lJaldzEgv9).
  Dagklokka art (Magnific, same project, 5 Dec 2026): face SyEqxfVUb8 (the master view through a whole day; frame cropped,
  dial dots printed in offline), case huYVBc9vqL (glazed ceramic; window keyed out and measured offline into KLOKKE_VINDU).
  aksent: the jar's accent colour (Lego's approved Nøtteklokka proof); nott: its nut sprite, assets/nan-ill-<nott>-160.webp.
  Products outside the six (gift packs, upcoming jars) are not in the strip this round (spec 9).
*/
export const TIMER = [
  { slug: "sunntella", navn: "Sunntella", time: "sondag-morgen", etikett: "Søndag morgen", himmel: ["#ffe2a3", "#fbf7f3"], dial: 8.5, lys: "morgen", aksent: "#E23C2E", nott: "hasselnott" },
  { slug: "cashewdrom-med-matcha", navn: "Cashewdrøm med matcha", time: "morgentaake", etikett: "Morgentåke", himmel: ["#c4d1c0", "#eef0e8"], dial: 5.5, lys: "morgentåke", aksent: "#7FA233", nott: "matcha" },
  { slug: "cashewdrom-med-jordbaer", navn: "Cashewdrøm med jordbær", time: "midtsommer-middag", etikett: "Midtsommer, middag", himmel: ["#8ccde6", "#eaf6fa"], dial: 12.5, lys: "midt på dagen", aksent: "#E2506E", nott: "jordbaer" },
  { slug: "pistasjel", navn: "Pistasjel", time: "gyllen-time", etikett: "Gyllen time", himmel: ["#f7a742", "#ffdca3"], dial: 16.5, lys: "gyllen time", aksent: "#B8BE6E", nott: "pistasj" },
  { slug: "mandelykke", navn: "Mandelykke", time: "tirsdag-skumring", etikett: "Tirsdag i skumringen", himmel: ["#f6c3ad", "#ffb48a"], dial: 19.5, lys: "skumring", aksent: "#FF7A2A", nott: "mandel" },
  { slug: "cashewdrom", navn: "Cashewdrøm", time: "klokka-to", etikett: "Klokka to om natta", himmel: ["#1f2a44", "#44557a"], dial: 1.5, lys: "natt", aksent: "#98B8AF", nott: "cashew" },
];
