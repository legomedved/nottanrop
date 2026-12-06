/*
  Nøtteklokka, embedded anywhere: <div data-nan-klokke></div> plus dist/notteklokka.min.js (spec 2.8).
  Off a product page there is no "this page" jar: no aria-current, no dot, and the line links every light.
  Gated by aktiv() like the rest of the universe (staging and local test pages until Lego's yes).
  The art's base: window.NAN_PU_BASE, else the folder above this script's dist/.
*/
import { aktiv } from "./aktiv.js";
import { monterNotteklokka } from "./notteklokka.js";

const scriptSrc = document.currentScript && document.currentScript.src;
const BASE = () => window.NAN_PU_BASE || (scriptSrc ? scriptSrc.replace(/dist\/[^/]*$/, "") : "");

function start() {
  if (!aktiv(location, window)) return;
  document.querySelectorAll("[data-nan-klokke]").forEach((m) => monterNotteklokka(m, null, BASE()));
}

window.NanNotteklokka = { monter: monterNotteklokka, start };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
