/*
  «Ut av glasset»: the pictures and where each one stands. Units: the scene's own (bred 2400 x 1350, mobil 1080 x 1920).
  Built by tools/utavglasset-kunst.py from drawings Lego already has (log: art/ut-av-glasset/README.md). Approved by Lego 1 January 2027.
  liv: the scoop and the bowl, the root of the loose strand of hair.
  anker: when the scene is taller than the screen, how much of the cut is taken from the top (0: only floor is lost).
  under: how much more floor there is below the scene, so it can be lifted when the card needs the room.
*/
const M = "assets/ut-av-glasset/nan-ill-";
export const KUNST = {
  bred: {
    w: 2400, h: 1350, under: 0, anker: .6,
    verden: { src: M + "notteverden-bred.webp", x: -100, y: 0, w: 2700, h: 1350 },
    helt: { src: M + "heltnotta-flyr.webp", x: 1500, y: 146, w: 640, h: 437 },
    skrike: { src: M + "notteskrike-flyr.webp", x: 1700, y: 540, w: 380, h: 350 },
    vegg: { src: M + "verksted-vegg-bred.webp", x: 0, y: 0, w: 2400, h: 1060, flis: 96, planker: [[0, 0, 2400, 96], [0, 864, 2400, 96], [0, 960, 2400, 100]], hyller: [[0, 274, 676, 129], [0, 400, 676, 171], [818, 237, 575, 405]], hyllesrc: ["venstre-oppe", "venstre-nede", "hoyre"].map((n) => M + "verksted-hylle-" + n + "-bred.webp"), skjelv: { x: 1680, y: 432 } },
    rom: { src: M + "verksted-benk-bred.webp", x: 0, y: 446, w: 2400, h: 904 },
    lego: { src: M + "lego-bakfra-bred.webp", x: 464, y: 281, w: 465, h: 1069 },
    liv: { strom: { fra: [563, 690], til: [544, 749], b: 14, r: 4 }, haar: { x: 783, y: 318, l: 34 } },
  },
  mobil: {
    w: 1080, h: 1920, under: 300, anker: 0,
    verden: { src: M + "notteverden-mobil.webp", x: -110, y: -60, w: 1300, h: 1300 },
    helt: { src: M + "heltnotta-flyr.webp", x: 440, y: 90, w: 540, h: 369 },
    skrike: { src: M + "notteskrike-flyr.webp", x: 700, y: 404, w: 270, h: 249 },
    vegg: { src: M + "verksted-vegg-mobil.webp", x: 0, y: 0, w: 1080, h: 1136, flis: 108, planker: [[0, 0, 1080, 56], [0, 920, 1080, 108], [0, 1028, 1080, 108]], hyller: [[0, 536, 245, 65], [0, 599, 245, 129], [359, 467, 463, 326]], hyllesrc: ["venstre-oppe", "venstre-nede", "hoyre"].map((n) => M + "verksted-hylle-" + n + "-mobil.webp"), skjelv: { x: 594, y: 270 } },
    rom: { src: M + "verksted-benk-mobil.webp", x: 0, y: 634, w: 1080, h: 1586 },
    lego: { src: M + "lego-bakfra-mobil.webp", x: 75, y: 503, w: 374, h: 860 },
    liv: { strom: { fra: [154, 832], til: [139, 879], b: 11.3, r: 3.2 }, haar: { x: 331, y: 532, l: 27.4 } },
  },
};
