/* Nøttanrop · the hero on /samarbeid: three buttons change what the aqua boat carries.
   Without this script the three are plain links to their sections, and the boat carries the first cargo.
   Loaded on this page only, with defer. Styles: hero.css. Test: node tools/samarbeid-test.js */
(function () {
  "use strict";
  var hero = document.querySelector(".nh-sa"), valgene = hero && hero.querySelector(".nh-sa__valgene"), laster = hero && hero.querySelector(".nh-sa__laster");
  if (!valgene || !laster || valgene.querySelector("button")) return;   // buttons already: the script is on the page twice

  var BAATER = "To robåter ved en brygge i skumringen: den oransje er lastet med glass fra Nøttanrop, den sjøgrønne med ";
  var ALT = {
    hylla: BAATER + "brød, kanelsnurrer og kaffekjele.",
    stand: BAATER + "markise, tavle, gulrøtter og epler.",
    gaver: BAATER + "tre gaveesker med glass i."
  };
  var bildene = hero.querySelector(".nh-sa__scene"), scene = bildene.querySelector(".nh-sa__bilde img"), forste = laster.querySelector(".nh-sa__last"), mal = forste.outerHTML;
  var knapper = {}, maal = {}, bilder = { hylla: { el: forste } };   // maal: the section each choice leads to
  var valgt = "hylla", vist = "hylla", skifter = false;

  // a picture that never arrives leaves the plain background, not a broken-picture box; the description stays for screen readers
  // (one that comes later, as when a phone is turned and another cut is fetched, is shown again)
  function skjul(img) { img.style.opacity = 0; }
  bildene.querySelectorAll("img").forEach(function (img) { if (img.complete && !img.naturalWidth) skjul(img); });
  bildene.addEventListener("error", function (e) { skjul(e.target); }, true);
  bildene.addEventListener("load", function (e) { e.target.style.opacity = ""; }, true);

  /* the links become buttons, and one link below them follows the choice */
  valgene.querySelectorAll(".nh-sa__valg").forEach(function (a) {
    var k = a.dataset.last, b = document.createElement("button");
    b.type = "button"; b.className = a.className; b.dataset.last = k; b.textContent = a.textContent;
    b.addEventListener("click", function () { velg(k); });
    maal[k] = a.getAttribute("href"); knapper[k] = b;
    var fokus = document.activeElement === a;
    a.replaceWith(b);
    if (fokus) b.focus({ preventScroll: true });
  });
  valgene.setAttribute("role", "group");
  valgene.setAttribute("aria-labelledby", "nh-sa-sporsmaal");
  var videre = document.createElement("a");
  videre.className = "nh-sa__videre";
  valgene.after(videre);

  function merk() {
    for (var k in knapper) knapper[k].setAttribute("aria-pressed", String(k === valgt));
    var tittel = document.querySelector(maal[valgt] + " h2");
    videre.hidden = !tittel;
    if (tittel) { videre.textContent = tittel.textContent.trim() + " ↓"; videre.href = maal[valgt]; }
  }

  /* the cargo: a picture is made the first time it is needed, and made again after a failure */
  function glem(k) { bilder[k].el.remove(); delete bilder[k]; if (k === vist) vist = ""; }
  // turning the phone swaps the picture's address, which breaks decode() off although nothing is wrong: wait for the size on its way
  function kommet(img) {
    return img.decode().catch(function (feil) {
      if (!img.complete) return new Promise(function (ja, nei) { img.addEventListener("load", ja, { once: true }); img.addEventListener("error", nei, { once: true }); });
      if (!img.naturalWidth) throw feil;
    });
  }
  function hent(k) {
    var img = bilder[k] && bilder[k].klar && bilder[k].el.querySelector("img");
    if (img && img.complete && !img.naturalWidth) glem(k);   // it was here, but the size the turned phone asked for never came
    if (bilder[k] && bilder[k].klar) return bilder[k].klar;
    if (!bilder[k]) {
      laster.insertAdjacentHTML("beforeend", mal.split("-last-hylla-").join("-last-" + k + "-").replace('data-last="hylla"', 'data-last="' + k + '"'));
      bilder[k] = { el: laster.lastElementChild };
      bilder[k].el.classList.add("er-borte");
    }
    var b = bilder[k];
    b.klar = kommet(b.el.querySelector("img")).then(function () { b.inne = true; }, function () { if (bilder[k] === b) glem(k); });
    return b.klar;
  }
  function hentAlle() { Object.keys(knapper).forEach(function (k) { hent(k).then(bytt); }); }

  function velg(k) {
    valgt = k;
    merk();
    hent(k).then(bytt);
  }
  // shows the chosen cargo if it has come; does nothing otherwise. One change runs to its end before the next begins, so the boat is never half empty
  function bytt() {
    var ny = bilder[valgt];
    if (skifter || valgt === vist || !ny || !ny.inne) return;
    for (var k in bilder) bilder[k].el.classList.toggle("er-borte", k !== valgt);
    vist = valgt;
    scene.alt = ALT[vist];
    var overganger = laster.getAnimations({ subtree: true });   // none with reduced motion
    if (!overganger.length) return;
    skifter = true;
    Promise.allSettled(overganger.map(function (o) { return o.finished; })).then(function () { skifter = false; bytt(); });
  }

  merk();
  // the other two cargoes come after the page, or as soon as someone reaches for a button
  ["pointerover", "focusin"].forEach(function (e) { valgene.addEventListener(e, hentAlle, { once: true }); });
  if (document.readyState === "complete") hentAlle(); else addEventListener("load", hentAlle);
})();
