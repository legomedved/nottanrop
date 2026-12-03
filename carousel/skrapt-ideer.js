/*
  «Skrapt 2026» – idébank: 10 ekstra lysbilder å velge fra.
  Kjør: npm run carousel:skrapt-ideer  →  carousel/out/nan-car-skrapt-ideer-NN.png

  Tall i stiplet rød ramme (.ph) er plassholdere. De er ikke våre tall før noen har talt.
*/
const path = require("path");
const { chromium } = require("playwright");
const { art, ACCENT, fontCSS, BASE_CSS, exportSlides, hasRecoleta } = require("./lib");

const N = 10;
const pad = (n) => String(n).padStart(2, "0");
const top = (i, dark) => `<div class="top"><span class="tag">Skrapt 2026</span><span class="tag ghost">Idé ${pad(i)} / ${pad(N)}</span></div>`;
const ph = (v) => `<span class="ph">${v}</span>`;
const ill = (id) => art(`notter/nan-ill-${id}-512.webp`);
const spoon = `<svg viewBox="0 0 40 120" aria-hidden="true"><ellipse cx="20" cy="22" rx="16" ry="21"/><rect x="16.5" y="40" width="7" height="76" rx="3.5"/></svg>`;

const slides = [];

// 1 · spoons
slides.push(`<section class="slide i-spoons">${top(1)}
  <p class="kicker mono">Skjeer vasket etter smaksprøving</p>
  <h2 class="number">${ph("1&nbsp;000+")}</h2>
  <div class="spoons">${Array.from({ length: 60 }, (_, i) => `<i style="--r:${(i * 37) % 50 - 25}deg">${spoon}</i>`).join("")}</div>
  <p class="say">Kvalitetskontroll er et krevende yrke.<br><span>Noen må gjøre det.</span></p>
</section>`);

// 2 · hotline
slides.push(`<section class="slide i-hotline dark">${top(2)}
  <p class="kicker mono">Anrop til nøtt-nød-linja</p>
  <h2 class="number">${ph("?")}</h2>
  <p class="tel mono">980 48 585</p>
  <img class="phone" src="${art("nan-ill-heltnotta-telefon-800.webp")}" alt="">
  <div class="split">
    <div><span class="mono">Ekte nøtt-nød</span><b>${ph("?")}</b></div>
    <div><span class="mono">Ville bare prate</span><b>Resten</b></div>
  </div>
</section>`);

// 3 · "bare én skje til"
slides.push(`<section class="slide i-onemore">${top(3)}
  <p class="kicker mono">Sagt på kjøkkenet i 2026</p>
  <div class="bubble">«Bare én skje til.»</div>
  <h2 class="number">${ph("?")}<small>ganger</small></h2>
  <p class="say">Barbora vant.</p>
</section>`);

// 4 · palm oil
slides.push(`<section class="slide i-palm dark">${top(4)}
  <p class="kicker mono">Årets mest stilte spørsmål</p>
  <p class="q">«Er det palmeolje i?»</p>
  <h2 class="nei">Nei.</h2>
  <p class="say">Hver gang. I alle seks glass.</p>
</section>`);

// 5 · 22:47
slides.push(`<section class="slide i-clock dark">${top(5)}
  <p class="kicker mono">Din mest aktive nøtt-nød-time</p>
  <div class="clock"><i class="h"></i><i class="m"></i><b></b>${Array.from({ length: 12 }, (_, i) => `<span style="--a:${i * 30}deg"></span>`).join("")}</div>
  <h2 class="time">22:47</h2>
  <p class="say">Vi dømmer ikke.</p>
  <p class="foot mono">Klokkeslettet er en spøk. Sulten er ekte.</p>
</section>`);

// 6 · duet
slides.push(`<section class="slide i-duet">${top(6)}
  <p class="kicker mono">Årets duett</p>
  <div class="venn"><span class="a">Sunntella</span><span class="b">Banan</span></div>
  <h2 class="title">Sunntella × banan</h2>
  <div class="plat"><div class="rec"></div><p class="mono">Platinum<br>på frokostbordet</p></div>
</section>`);

// 7 · plopp
slides.push(`<section class="slide i-plopp">${top(7)}
  <p class="kicker mono">Årets lyd · topp 1 i 2026</p>
  <div class="waves">${Array.from({ length: 5 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}<h2>«plopp»</h2></div>
  <p class="say">Lokket som åpnes.</p>
</section>`);

// 8 · magic trick
const days = [["Man", 100], ["Tir", 62], ["Ons", 30], ["Tor", 0]];
slides.push(`<section class="slide i-magic">${top(8)}
  <p class="kicker mono">Årets tryllekunst</p>
  <h2 class="title">350 g som forsvinner på ${ph("4 dager")}</h2>
  <div class="jars">${days.map(([d, f]) => `<figure><div class="jar"><i style="height:${f}%"></i><span class="lid"></span></div><figcaption class="mono">${d}</figcaption></figure>`).join("")}</div>
  <p class="say">Ingen så hvem som gjorde det.</p>
</section>`);

// 9 · comeback
slides.push(`<section class="slide i-comeback">${top(9)}
  <p class="kicker mono">Årets comeback</p>
  <h2 class="title">Mandelykke<br>på knekkebrød</h2>
  <div class="crisp"><img src="${ill("mandel")}" alt=""></div>
  <p class="say">Klassikeren som aldri gikk av moten.</p>
</section>`);

// 10 · new word
slides.push(`<section class="slide i-word">${top(10)}
  <p class="kicker mono">Nytt ord i 2026</p>
  <div class="dict">
    <h2>å mandelykke</h2>
    <p class="mono pos">verb · man·del·yk·ke</p>
    <p class="mono forms">mandelykker · mandelykket · har mandelykket</p>
    <p class="def"><b>1.</b> å sitte i ro og spise mandelsmør rett fra glasset, gjerne uten å si noe.</p>
    <p class="ex">«Hun satt og mandelykket hele kvelden.»</p>
  </div>
  <p class="foot mono">Ikke i Bokmålsordboka. Ennå.</p>
</section>`);

const html = `<!doctype html><html lang="no"><meta charset="utf-8"><style>${fontCSS()}${BASE_CSS}
.slide::before{content:"Utkast · ikke publiser";white-space:nowrap;position:absolute;z-index:8;bottom:26px;right:72px;
  font:500 18px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;background:var(--red);color:#fff;padding:9px 14px;border-radius:999px}
.dark{color:var(--cream)} .dark .tag{background:var(--cream);color:var(--brown)} .dark .tag.ghost{background:transparent;color:var(--cream);box-shadow:inset 0 0 0 2.5px var(--cream)}
.kicker{margin:56px 0 0;font-size:26px;opacity:.85}
.number{font:600 230px/.9 var(--display);letter-spacing:-.04em;margin:20px 0}
.number small{font-size:.28em;letter-spacing:0;margin-left:18px}
.title{font:600 108px/.95 var(--display);letter-spacing:-.025em;margin:20px 0 0}
.say{font:600 56px/1.08 var(--display);margin:auto 0 70px}
.say span{color:var(--orange)}
.foot{font-size:19px;opacity:.7;margin:0 0 26px}
/* placeholder: dashed red frame + tiny label */
.ph{position:relative;display:inline-block;outline:4px dashed var(--red);outline-offset:10px;border-radius:6px}
.ph::after{content:"fyll inn";position:absolute;right:-18px;bottom:-26px;font:500 17px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;
  background:var(--red);color:#fff;padding:6px 10px;border-radius:999px;white-space:nowrap}
.title .ph{outline-width:3px;outline-offset:6px}.title .ph::after{bottom:-22px}

/* 1 spoons */
.i-spoons{background:var(--almond)}
.spoons{display:grid;grid-template-columns:repeat(12,1fr);gap:10px 18px;margin:10px 0}
.spoons i{display:block;transform:rotate(var(--r))}
.spoons svg{width:100%;height:96px;fill:var(--camel)}
.spoons i:nth-child(7n) svg{fill:var(--orange)}

/* 2 hotline */
.i-hotline{background:var(--red)}
.i-hotline .number{color:var(--cream)}.i-hotline .ph{outline-color:var(--cream)}
.tel{font-size:48px;letter-spacing:.06em;margin:10px 0 0;background:var(--key);color:var(--cream);align-self:flex-start;padding:16px 24px;border-radius:999px}
.phone{position:absolute;width:560px;right:-60px;top:260px;transform:rotate(6deg)}
.split{margin-top:auto;margin-bottom:70px;display:grid;grid-template-columns:1fr 1fr;gap:20px;position:relative;z-index:2}
.split div{background:var(--cream);color:var(--key);border-radius:28px;padding:26px 30px;border:3px solid var(--key)}
.split span.mono{font-size:20px;display:block;margin-bottom:14px}
.split b{font:600 80px/1 var(--display)}
.split .ph::after{bottom:-20px;font-size:14px}

/* 3 one more */
.i-onemore{background:var(--cream)}
.bubble{margin:60px 0 30px;align-self:flex-start;font:600 96px/1 var(--display);background:var(--orange);color:var(--key);padding:44px 54px;border-radius:60px 60px 60px 10px;
  border:4px solid var(--key);box-shadow:14px 14px 0 var(--key);transform:rotate(-3deg)}
.i-onemore .number{margin-top:80px}
.i-onemore .say{font-size:80px}

/* 4 palm */
.i-palm{background:var(--brown)}
.i-palm .q{font:600 84px/1.02 var(--display);margin:40px 0 0}
.nei{font:600 420px/.8 var(--display);letter-spacing:-.05em;color:var(--orange);margin:auto 0 0;transform:rotate(-4deg)}
.i-palm .say{margin-top:40px}

/* 5 clock */
.i-clock{background:#1b1108}
.clock{width:520px;height:520px;margin:60px auto 0;border-radius:50%;border:8px solid var(--cream);position:relative}
.clock span{position:absolute;left:50%;top:50%;width:6px;height:28px;background:var(--cream);transform:translate(-50%,-50%) rotate(var(--a)) translateY(-215px)}
.clock i{position:absolute;left:50%;bottom:50%;transform-origin:50% 100%;border-radius:8px}
.clock .h{width:18px;height:140px;background:var(--cream);margin-left:-9px;transform:rotate(${(22 % 12) * 30 + 47 * 0.5}deg)}
.clock .m{width:10px;height:210px;background:var(--orange);margin-left:-5px;transform:rotate(${47 * 6}deg)}
.clock b{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px;border-radius:50%;background:var(--orange)}
.time{font:600 220px/.9 var(--display);text-align:center;margin:40px 0 0;letter-spacing:-.03em}
.i-clock .say{text-align:center;margin:20px 0 auto;color:var(--orange)}

/* 6 duet */
.i-duet{background:var(--cream)}
.venn{position:relative;height:500px;margin:40px 0 0}
.venn span{position:absolute;top:0;width:500px;height:500px;border-radius:50%;display:flex;align-items:center;font:600 54px/1 var(--display);border:4px solid var(--key)}
.venn .a{left:30px;background:${ACCENT.red};color:var(--cream);padding-left:70px}
.venn .b{right:30px;background:color-mix(in srgb, var(--almond) 70%, #ffe27a);justify-content:flex-end;padding-right:90px;mix-blend-mode:multiply}
.i-duet .title{text-align:center;margin-top:40px}
.plat{margin:auto auto 70px;display:flex;align-items:center;gap:28px}
.rec{width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,#fff 0 14%,#c9c9c9 15% 30%,#efefef 31% 100%);box-shadow:0 0 0 4px var(--key),8px 8px 0 4px var(--key)}
.plat p{font-size:28px;margin:0}

/* 7 plopp */
.i-plopp{background:var(--orange);color:var(--key)}
.i-plopp .tag.ghost{box-shadow:inset 0 0 0 2.5px var(--key);color:var(--key)}
.waves{position:relative;flex:1;display:grid;place-items:center}
.waves i{position:absolute;width:calc(320px + var(--i) * 170px);height:calc(320px + var(--i) * 170px);border-radius:50%;border:6px solid var(--key);opacity:calc(1 - var(--i) * .18)}
.waves h2{position:relative;font:600 220px/1 var(--display);letter-spacing:-.04em;margin:0;background:var(--cream);padding:10px 50px 40px;border-radius:40px;border:5px solid var(--key);transform:rotate(-5deg);box-shadow:16px 16px 0 var(--key)}
.i-plopp .say{margin-top:0;text-align:center}

/* 8 magic */
.i-magic{background:var(--almond)}
.jars{display:flex;justify-content:space-between;align-items:flex-end;margin:auto 0 0}
.jars figure{margin:0;text-align:center}
.jar{width:190px;height:250px;border:5px solid var(--key);border-radius:24px 24px 34px 34px;position:relative;background:var(--cream);overflow:visible;display:flex;align-items:flex-end}
.jar i{display:block;width:100%;background:var(--orange);border-radius:0 0 28px 28px}
.jar .lid{position:absolute;left:-10px;right:-10px;top:-38px;height:34px;background:var(--brown);border-radius:10px}
.jars figcaption{font-size:26px;margin-top:16px}
.jars figure:last-child .jar::after{content:"?";position:absolute;inset:0;display:grid;place-items:center;font:600 140px/1 var(--display);color:var(--red)}
.i-magic .say{margin-top:60px}

/* 9 comeback */
.i-comeback{background:${ACCENT.orange};color:var(--key)}
.i-comeback .tag.ghost{box-shadow:inset 0 0 0 2.5px var(--key);color:var(--key)}
.crisp{margin:auto auto 0;width:760px;height:440px;border-radius:26px;border:5px solid var(--key);transform:rotate(-6deg);box-shadow:18px 18px 0 var(--key);
  background:radial-gradient(circle, #8b5e34 0 5px, transparent 6px) 0 0/58px 58px, #d9a96b;display:grid;place-items:center}
.crisp img{width:300px;transform:rotate(10deg);filter:drop-shadow(8px 8px 0 rgba(27,17,8,.3))}
.i-comeback .say{margin-top:70px}

/* 10 dictionary */
.i-word{background:var(--cream)}
.dict{margin:auto 0;border-top:6px solid var(--orange);border-bottom:6px solid var(--orange);padding:50px 0}
.dict h2{font:600 140px/.95 var(--display);letter-spacing:-.03em;margin:0}
.dict .pos{font-size:28px;color:var(--orange);margin:24px 0 6px}
.dict .forms{font-size:22px;opacity:.7;margin:0 0 36px}
.dict .def{font:400 40px/1.3 var(--body);margin:0 0 26px}
.dict .ex{font:italic 400 38px/1.3 var(--body);margin:0;padding-left:26px;border-left:5px solid var(--camel)}
</style><body>${slides.join("\n")}</body></html>`;

(async () => {
  console.log(hasRecoleta() ? "Recoleta: fonts-local ✓" : "Recoleta missing in fonts-local/ – using Fraunces stand-in");
  const browser = await chromium.launch();
  await exportSlides(browser, html, "nan-car-skrapt-ideer");
  await browser.close();
})();
