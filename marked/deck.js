/* Nøttanrop · markedspresentasjon
   Tap or swipe forward. M = innhold, A = utstillingsmodus, F = fullskjerm.
   Product texts are copied from the Webflow CMS (Produkter), quiz texts from src/notter.json. */
(() => {
  "use strict";

  // ---- the jars (Webflow CMS "Produkter", Nov 2026) -------------------------------------------
  // world = [topp, midt, bunn, tekst] from the brand's product worlds
  const JARS = [
    { id: "mandelykke", navn: "Mandelykke", img: "art/stk-mandelykke.webp", world: ["#ffa169", "#ff7a2a", "#cc6121", "#fffcfb"],
      kort: "100% mandelsmør, 0% tull.",
      ingr: "Ristede mandler, salt",
      telling: "To ingredienser. Det er alt.",
      smak: "Ristet, rund og litt salt. Smaker mandel. Ikke mer, ikke mindre.",
      tre: "På grova før jobb. I smoothien etter trening. Rett fra skjeen når kvelden blir lang.",
      stein: "9 til 11 timer på stein, om natten, i en gammel iskiosk ved Oslofjorden. En klype salt, ingenting annet.",
      allergen: "Inneholder mandler." },
    { id: "sunntella", navn: "Sunntella", img: "art/stk-sunntella.webp", world: ["#ea766c", "#e23c2e", "#b43024", "#fffcfb"],
      kort: "Hasselnøtt pålegg uten drama.",
      ingr: "Hasselnøtter, kakao, rørsukker, salt",
      telling: "Ingen palmeolje, ingen melkepulver, ingen snarveier.",
      smak: "Mørk kakao først, så hasselnøtt som smaker hasselnøtt. Søt nok, aldri kvalm.",
      tre: "På vafler en søndag. I kakedeigen. Med en skje, stående ved kjøleskapet, når ingen ser.",
      stein: "Sunntella er den tålmodige: rundt 24 timer på stein, til hasselnøtt og kakao ikke lenger er to ting.",
      allergen: "Inneholder hasselnøtter." },
    { id: "cashewdrom", navn: "Cashewdrøm", img: "art/stk-cashewdrom.webp", world: ["#f2faf7", "#d1ede5", "#bee6db", "#394541"],
      kort: "Cashew-kokos pålegg som redder dagen.",
      ingr: "Cashewnøtter, kokosnøtt, rørsukker, salt",
      telling: "Fire ingredienser. Ingen palmeolje. Ingen E-stoffer. Bare nøtter.",
      smak: "Mykt, rundt og tropisk. Som en ferie du kan smøre på brødet.",
      tre: "På knekkebrød med banan. Over grøten. Til dessert, rett fra glasset, sent på kvelden.",
      stein: "Rundt 14 timer på stein med kokos, litt rørsukker og en klype salt. Kokosen gjør det mykt og tropisk. Tiden gjør det silkeaktig.",
      allergen: "Inneholder cashewnøtter." },
    { id: "jordbaer", navn: "Cashewdrøm med jordbær", img: "art/stk-jordbaer.webp", world: ["#eb849a", "#e2506e", "#b54058", "#fefafb"],
      kort: "Cashewdrøm, med sommer i.",
      ingr: "Tørristede cashewnøtter, kokos, frysetørkede jordbær (10 %), rørsukker, havsalt",
      telling: "Den rosa fargen er bæret, ikke fargestoff.",
      smak: "Først cashew og kokos, rundt og rolig. Så et lyst stikk av jordbær.",
      tre: "På vafler en lørdag. Over yoghurt med friske bær. Rett fra skjeen når du savner juli.",
      stein: "Rundt 14 timer på stein, som vanlig Cashewdrøm. Jordbærene går inn helt til slutt, så varmen ikke tar fra dem friskheten.",
      allergen: "Inneholder cashewnøtter. Kan inneholde spor av andre nøtter, peanøtter og sesam." },
    { id: "matcha", navn: "Cashewdrøm med matcha", img: "art/stk-matcha.webp", world: ["#e4ebd4", "#a5be70", "#7fa233", "#26310f"],
      kort: "Grønn te møter kokos.",
      ingr: "Tørristede cashewnøtter, kokos, rørsukker, matcha (2 %), havsalt",
      telling: "Der vanlig te trekkes og kastes, spiser du bladet.",
      smak: "Rund sødme fra cashew og kokos, så et tørt, grønt lag av te. Rolig, ikke bitter.",
      tre: "På surdeig om morgenen. I grøten. Rett fra skjeen i tre-tiden, når dagen trenger en pause.",
      stein: "Rundt 14 timer på stein, som vanlig Cashewdrøm. Matchaen kverner vi inn til slutt, så den grønne fargen og smaken holder seg.",
      allergen: "Inneholder cashewnøtter. Kan inneholde spor av andre nøtter, peanøtter og sesam. Matcha inneholder litt koffein." },
    { id: "pistasjel", navn: "Pistasjel", img: "art/stk-pistasjel.webp", world: ["#f0f1e1", "#cdd29a", "#b8be6e", "#373921"], snart: true,
      kort: "Pistasjkrem med sjel. Kommer snart.",
      ingr: "Planlagt, ikke endelig: pistasjnøtter (ca. 70 %), kakaosmør, rørsukker, jaggery, olivenolje, havsalt",
      telling: "Vi tester fortsatt. Når oppskriften sitter, kommer den her først.",
      smak: "Ristet pistasj først, så en mørk sødme fra jaggery og en grønn ettersmak av olivenolje.",
      tre: "På croissant en søndag. Over vaniljeis. Rett fra glasset, med lukket dør.",
      stein: "Steinkverna skal få tid, som med alt vi lager. Hvor lenge vet vi når oppskriften er ferdig testet.",
      allergen: "Inneholder pistasjnøtter." },
  ];

  // ---- nøtt eller ikke? (src/notter.json) ----------------------------------------------------
  const STEMPEL = { ekte: "Ekte nøtt", bedrager: "Ikke nøtt", ingrediens: "Ingrediens" };
  const QUIZ = [
    { id: "mandel", navn: "Mandel", latin: "Prunus dulcis", stempel: "bedrager", c: "#ff7a2a",
      botanikk: "Frøet i en steinfrukt. Nær slekt av fersken og plomme.", vits: "Fersken i forkledning. Vi elsker den likevel." },
    { id: "hasselnott", navn: "Hasselnøtt", latin: "Corylus avellana", stempel: "ekte", c: "#e23c2e",
      botanikk: "En ekte nøtt: hardt skall som ikke åpner seg selv, ett frø inni.", vits: "Vokser vilt i Norge. Dro likevel til Tyrkia for å gjøre karriere." },
    { id: "cashew", navn: "Cashew", latin: "Anacardium occidentale", stempel: "bedrager", c: "#98b8af",
      botanikk: "Et frø i en nyreformet frukt som henger under en falsk frukt, «cashew-eplet».", vits: "Henger utenpå sin egen falske frukt. Ingen skam i det." },
    { id: "kokos", navn: "Kokos", latin: "Cocos nucifera", stempel: "bedrager", c: "#c49a6c",
      botanikk: "En steinfrukt, i samme kategori som oliven og fersken.", vits: "I samme kategori som oliven. Det har ingen fortalt den." },
    { id: "pistasj", navn: "Pistasj", latin: "Pistacia vera", stempel: "bedrager", c: "#b8be6e",
      botanikk: "Frøet i en steinfrukt, i familie med cashew og mango.", vits: "Åpner seg av seg selv. Mer enn man kan si om de fleste." },
    { id: "kakao", navn: "Kakao", latin: "Theobroma cacao", stempel: "ingrediens", c: "#5a3a1c",
      botanikk: "Frø (bønner) fra en stor frukt som vokser rett ut av stammen.", vits: "Ikke en nøtt. Men i Sunntella oppfører den seg som en." },
  ];
  // A(): asset path → itself, or → inlined data when running as the single-file build
  const A = (p) => (window.__NAN && window.__NAN[p]) || p;
  const ILL = (id) => A(`../carousel/art/notter/nan-ill-${id}-512.webp`);
  const GLOBE_TOUR = ["mandel", "hasselnott", "kakao", "cashew", "kokos", "rorsukker", "matcha", "jordbaer", "salt"];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const slides = $$(".slide");
  const N = slides.length;
  let cur = -1;

  // ---- build: jars, quiz cards, contents ----------------------------------------------------------
  $("#jars").innerHTML = JARS.map((j, i) => `
    <button class="jar reg" style="--i:${i + 2}" data-jar="${i}" aria-label="${esc(j.navn)}: se hva som er i glasset">
      <img src="${A(j.img)}" alt="">
      <span class="name">${esc(j.navn)}</span>
      ${j.snart ? '<span class="soon">Kommer snart</span>' : ""}
    </button>`).join("");

  $("#cards").innerHTML = QUIZ.map((q, i) => `
    <button class="qcard reg" style="--i:${i + 2}; --c:${q.c}" data-q="${i}" aria-expanded="false">
      <img src="${ILL(q.id)}" alt="">
      <h3>${esc(q.navn)}<br><span class="latin">${esc(q.latin)}</span></h3>
      <span class="ask">Nøtt? Trykk ↓</span>
      <p class="reveal">${esc(q.botanikk)}<b>${esc(q.vits)}</b></p>
      <span class="stamp ${q.stempel}">${STEMPEL[q.stempel]}</span>
    </button>`).join("");

  $("#toc-list").innerHTML = slides.map((s, i) => `
    <li data-i="${i}"><button data-go="${i}"><b>${esc(s.dataset.tid || "")}</b><span>${esc(s.dataset.tittel || "")}</span></button></li>`).join("");

  // ---- navigation ------------------------------------------------------------------------------------
  function go(i, { from = "user" } = {}) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur) return;
    const back = i < cur;
    closeSheet();
    if (cur >= 0) slides[cur].classList.remove("is-active", "is-back");
    const s = slides[i];
    s.classList.toggle("is-back", back);
    s.classList.add("is-active");
    cur = i;
    const p = N > 1 ? i / (N - 1) : 1;
    document.documentElement.style.setProperty("--p", p.toFixed(4));
    const tid = s.dataset.tid || "";
    $("#clock-t").textContent = /^\d\d:\d\d$/.test(tid) ? `Maletid ${tid}` : tid;
    $("#clock-n").textContent = `${i + 1}/${N}`;
    $$("#toc-list li").forEach((li) => li.classList.toggle("is-here", +li.dataset.i === i));
    try { history.replaceState(null, "", `#${i + 1}`); } catch (e) { /* file:// in some browsers */ }
    onEnter(s);
    if (from === "user") userActed();
    scheduleAuto();
  }
  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);

  function onEnter(s) {
    // the 5 000 counter
    const n = $("[data-count]", s);
    if (n) countUp(n, +n.dataset.count);
    // quiz: fresh cards each visit
    $$(".qcard", s).forEach((c) => { c.classList.remove("is-open"); c.setAttribute("aria-expanded", "false"); });
    // the globe: nudge it so it measures itself after display:none
    if (s.hasAttribute("data-globe")) window.dispatchEvent(new Event("resize"));
  }

  function countUp(el, to) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1600;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(Math.round(to * k));
      if (t < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const fmt = (x) => x.toLocaleString("nb-NO").replace(/\s/g, "\u00a0");

  // ---- product sheet --------------------------------------------------------------------------------
  const sheet = $("#sheet"), card = $("#sheet-card");
  let sheetAt = -1;
  function openSheet(i) {
    i = (i + JARS.length) % JARS.length;
    const j = JARS[i];
    sheetAt = i;
    const [top, mid, bot, ink] = j.world;
    card.style.cssText = `--w-top:${top};--w-mid:${mid};--w-bot:${bot};--w-ink:${ink}`;
    card.innerHTML = `
      <button class="sheet-close" data-act="close" aria-label="Lukk">✕</button>
      <img src="${A(j.img)}" alt="${esc(j.navn)}">
      <div class="sheet-text">
        ${j.snart ? '<span class="tag" style="background:var(--red)">Kommer snart</span>' : ""}
        <h2 id="sheet-h">${esc(j.navn)}</h2>
        <p class="kort">${esc(j.kort)}</p>
        <dl>
          <dt>Ingredienser</dt><dd class="ingr">${esc(j.ingr)}</dd>
          <dt></dt><dd>${esc(j.telling)}</dd>
          <dt>Smak</dt><dd>${esc(j.smak)}</dd>
          <dt>Tre øyeblikk</dt><dd>${esc(j.tre)}</dd>
          <dt>På stein</dt><dd>${esc(j.stein)}</dd>
          <dt>Allergener</dt><dd>${esc(j.allergen)}</dd>
        </dl>
        <div class="sheet-nav">
          <button data-act="sheet-prev">← ${esc(JARS[(i - 1 + JARS.length) % JARS.length].navn)}</button>
          <button data-act="sheet-next">${esc(JARS[(i + 1) % JARS.length].navn)} →</button>
        </div>
      </div>`;
    sheet.classList.add("is-open");
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  }
  function closeSheet() { sheet.classList.remove("is-open"); sheetAt = -1; }

  // ---- contents / settings --------------------------------------------------------------------------
  const toc = $("#toc");
  const toggleToc = (open = !toc.classList.contains("is-open")) => toc.classList.toggle("is-open", open);

  // ---- utstillingsmodus: the deck turns its own pages, and steps aside when someone touches it --------
  let auto = false, autoTimer = 0, idleTimer = 0, paused = false, tourTimer = 0;
  const IDLE_RESUME = 45000;
  function dwell(s) {
    if (s.hasAttribute("data-globe")) return 30000;
    if (s.classList.contains("s-quiz")) return 14000;
    if (s.classList.contains("s-cover")) return 8000;
    return 10000;
  }
  function scheduleAuto() {
    clearTimeout(autoTimer); clearInterval(tourTimer);
    if (!auto || paused) return;
    const s = slides[cur];
    if (s.classList.contains("s-quiz")) {           // reveal the stamps one by one
      $$(".qcard", s).forEach((c, k) => setTimeout(() => { if (slides[cur] === s && auto && !paused) reveal(c, true); }, 1500 + k * 1600));
    }
    if (s.hasAttribute("data-globe")) {             // fly the parcel home from each place, one after another
      let k = 0;
      const fly = () => { const g = window.Nottekart && window.Nottekart.instances[0]; if (g) g.goTo(GLOBE_TOUR[k++ % GLOBE_TOUR.length]); };
      fly(); tourTimer = setInterval(fly, 6000);
    }
    autoTimer = setTimeout(() => go(cur + 1 >= N ? 0 : cur + 1, { from: "auto" }), dwell(s));
  }
  function setAuto(on) {
    auto = on; paused = false;
    $("#auto-btn").classList.toggle("on", on);
    $("#auto-pill").classList.toggle("on", on);
    $("#auto-pill").textContent = `Utstillingsmodus: ${on ? "på" : "av"}`;
    try { localStorage.setItem("nan-auto", on ? "1" : "0"); } catch (e) { /* private mode */ }
    scheduleAuto();
  }
  function userActed() {
    if (!auto) return;
    paused = true;
    clearTimeout(autoTimer); clearInterval(tourTimer); clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { paused = false; closeSheet(); toggleToc(false); scheduleAuto(); }, IDLE_RESUME);
  }

  function reveal(c, open = !c.classList.contains("is-open")) {
    c.classList.toggle("is-open", open);
    c.setAttribute("aria-expanded", String(open));
  }

  // ---- fullscreen + keep the screen awake -------------------------------------------------------------
  const root = document.documentElement;
  const fsSupported = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  const standalone = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone;
  if (!fsSupported || standalone) $("#fs-pill").hidden = true;
  function toggleFullscreen() {
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
  }
  let lock = null;
  async function wake() {
    try { if ("wakeLock" in navigator && !lock && document.visibilityState === "visible") { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } }
    catch (e) { /* not allowed yet: try again on the next tap */ }
  }
  document.addEventListener("visibilitychange", wake);

  // ---- input --------------------------------------------------------------------------------------------
  const ACT = {
    next, prev,
    toc: () => toggleToc(),
    auto: () => setAuto(!auto),
    fullscreen: toggleFullscreen,
    first: () => { toggleToc(false); go(0); },
    close: closeSheet,
    "sheet-prev": () => openSheet(sheetAt - 1),
    "sheet-next": () => openSheet(sheetAt + 1),
  };
  document.addEventListener("click", (e) => {
    wake();
    const a = e.target.closest("[data-act]");
    if (a && ACT[a.dataset.act]) { e.preventDefault(); if (a.dataset.act !== "auto") userActed(); ACT[a.dataset.act](); return; }
    const g = e.target.closest("[data-go]");
    if (g) { toggleToc(false); go(+g.dataset.go); return; }
    const j = e.target.closest("[data-jar]");
    if (j) { userActed(); openSheet(+j.dataset.jar); return; }
    const q = e.target.closest(".qcard");
    if (q) { userActed(); reveal(q); return; }
    if (e.target === sheet) { closeSheet(); return; }
    if (e.target === toc) { toggleToc(false); return; }
    if (e.target.closest(".nk")) userActed();
  });

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === "Escape") { if (sheet.classList.contains("is-open")) closeSheet(); else toggleToc(false); return; }
    if (sheet.classList.contains("is-open") && (k === "ArrowRight" || k === "ArrowLeft")) { userActed(); openSheet(sheetAt + (k === "ArrowRight" ? 1 : -1)); e.preventDefault(); return; }
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { if (k === "Enter" && e.target.closest("button")) return; e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") go(0);
    else if (k === "End") go(N - 1);
    else if (k === "m" || k === "M") toggleToc();
    else if (k === "a" || k === "A") setAuto(!auto);
    else if (k === "f" || k === "F") toggleFullscreen();
  });

  // swipe: anywhere except the globe (it has its own drag) and scrolling panels
  let sx = 0, sy = 0, st = 0, track = false;
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest('[data-act="auto"]')) userActed();   // a person is here: let them look
    track = !e.target.closest(".nk-globe, .nk-card, .nk-nav, .sheet-card, .toc-card") && e.isPrimary;
    sx = e.clientX; sy = e.clientY; st = performance.now();
  }, { passive: true });
  document.addEventListener("pointerup", (e) => {
    if (!track) return;
    track = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (performance.now() - st < 800 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (sheet.classList.contains("is-open")) { userActed(); openSheet(sheetAt + (dx < 0 ? 1 : -1)); }
      else if (dx < 0) next(); else prev();
    }
  }, { passive: true });
  // stop iOS from rubber-banding the whole page
  document.addEventListener("touchmove", (e) => { if (!e.target.closest(".nk-card, .sheet-card, .toc-card, .nk-globe")) e.preventDefault(); }, { passive: false });

  // ---- start ----------------------------------------------------------------------------------------------
  const startAt = Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
  go(startAt, { from: "start" });
  let savedAuto = false;
  try { savedAuto = localStorage.getItem("nan-auto") === "1"; } catch (e) { /* private mode */ }
  if (savedAuto) setAuto(true);
  wake();

  // offline: once opened from a web address, everything is kept on the device
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  // for bygg.js (PDF snapshots) and for poking around in the console
  window.deck = {
    go: (i) => go(i, { from: "api" }), get n() { return N; }, get at() { return cur; },
    revealAll: () => $$(".qcard").forEach((c) => reveal(c, true)),
    openSheet, closeSheet, setAuto,
  };
})();
