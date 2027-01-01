/*
  «Ut av glasset»: the pictures and where each one stands. Units: the scene's own (bred 2400 x 1350, mobil 1080 x 1920).
  STAND-IN ART for the rough cut, cut from today's picture by tools/utavglasset-kunst.py; Lego and the room are to be redrawn.
  liv: the scoop and the bowl, the melanger's drum and the arm across it, the root of the loose strand of hair.
  anker: when the scene is taller than the screen, how much of the cut is taken from the top (0: only floor is lost).
  under: how much more floor there is below the scene, so it can be lifted when the card needs the room.
*/
const M = "prototype/ut-av-glasset/";
export const KUNST = {
  bred: {
    w: 2400, h: 1350, under: 0, anker: .6,
    verden: { src: M + "bred-verden.webp", x: -100, y: 0, w: 2700, h: 1350 },
    helt: { src: M + "helt.webp", x: 1430, y: 170, w: 690, h: 471 },
    skrike: { src: M + "skrike.webp", x: 1700, y: 540, w: 380, h: 350 },
    vegg: { src: M + "bred-vegg.webp", x: 0, y: 0, w: 2400, h: 1060, flis: 96, planker: [[0, 0, 2400, 96], [0, 864, 2400, 96], [0, 960, 2400, 100]], hyller: [[0, 274, 651, 142], [0, 413, 663, 191], [823, 236, 567, 408]], hyllesrc: ["venstre-oppe", "venstre-nede", "hoyre"].map((n) => M + "bred-hylle-" + n + ".webp"), skjelv: { x: 1680, y: 432 } },
    rom: { src: M + "bred-rom.webp", x: 0, y: 471, w: 2400, h: 879 },
    lego: { src: M + "bred-lego.webp", x: 466, y: 295, w: 471, h: 1050 },
    liv: { strom: { fra: [563, 690], til: [544, 749], b: 14, r: 4 }, melanger: { x: 1340, y: 590, rx: 74, ry: 92, arm: [576, 616] }, haar: { x: 784, y: 324, l: 34 } },
  },
  mobil: {
    w: 1080, h: 1920, under: 300, anker: 0,
    verden: { src: M + "mobil-verden.webp", x: -110, y: -60, w: 1300, h: 1300 },
    helt: { src: M + "helt.webp", x: 440, y: 90, w: 540, h: 369 },
    skrike: { src: M + "skrike.webp", x: 690, y: 430, w: 270, h: 249 },
    vegg: { src: M + "mobil-vegg.webp", x: 0, y: 0, w: 1080, h: 1136, flis: 108, planker: [[0, 0, 1080, 56], [0, 920, 1080, 108], [0, 1028, 1080, 108]], hyller: [[0, 536, 225, 74], [0, 609, 236, 151], [362, 465, 459, 330]], hyllesrc: ["venstre-oppe", "venstre-nede", "hoyre"].map((n) => M + "mobil-hylle-" + n + ".webp"), skjelv: { x: 594, y: 270 } },
    rom: { src: M + "mobil-rom.webp", x: 0, y: 654, w: 1080, h: 1566 },
    lego: { src: M + "mobil-lego.webp", x: 77, y: 513, w: 376, h: 845 },
    liv: { strom: { fra: [154, 832], til: [139, 879], b: 11.3, r: 3.2 }, melanger: { x: 780, y: 751, rx: 59.6, ry: 74.1, arm: [740, 772] }, haar: { x: 332, y: 537, l: 27.4 } },
  },
};
