// The nut pages (webflow/notteverden-oppslag/oppslag.css) and the contact card on /samarbeid (webflow/samarbeid/kontakt.css).
// node tools/papirkort-test.js            the files in this checkout, laid on top of staging
// node tools/papirkort-test.js --staging  staging as it is
// add --nott, --nott=1/2, --nott=2/2 or --kort to run one part only
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROT = path.join(__dirname, '../webflow/'), UT = 'https://nottanrop-staging.webflow.io', LOKAL = !process.argv.includes('--staging');
const BREDDER = [320, 390, 768, 991, 992, 1440], BLEKK = 'rgb(27, 17, 8)';
const del = process.argv.find(a => a.startsWith('--nott')), [i, av] = (del || '').includes('=') ? del.split('=')[1].split('/').map(Number) : [1, 1], BARE_KORT = process.argv.includes('--kort');
let ok = 0, feil = 0;
const sjekk = (navn, funn) => funn.length ? (feil++, console.log('FEIL', navn, funn.slice(0, 4).join(' | '))) : ok++;

function maalNott() {
  const F = [], W = document.documentElement.clientWidth, q = s => [...document.querySelectorAll('.nut_page ' + s)].filter(e => e.offsetParent && e.getClientRects().length);
  const v = e => e.getBoundingClientRect(), st = (e, p) => getComputedStyle(e, p);
  if (document.documentElement.scrollWidth > W) F.push('page is wider than the screen');
  if (Math.abs(v(q('.nut_back')[0]).left - v(q('.nut_facts')[0]).left) > 1) F.push('back button and facts box have different left edges');
  for (const e of q('.nut_article *, .nut_aside *')) { const r = v(e); if (r.width && (r.right > W + 1 || r.left < -1) && !e.closest('.legal_help')) F.push('outside the page: ' + e.className); }
  for (const e of q('.nut_rich, .nut_taste, .nut_facts, .nut_funfact, .nvo-glass_kort')) if (e.scrollWidth > e.clientWidth + 1) F.push('content wider than ' + e.className);
  for (const e of q('.nut_article > .nut_rich')) if (!e.previousElementSibling.matches('.nvo-glass')) {
    if (st(e).borderTopWidth !== '0px' || st(e).boxShadow !== 'none') F.push('running text still has a box');
    if (e.getBoundingClientRect().width > 36 * parseFloat(st(document.documentElement).fontSize) + 1) F.push('text column wider than 36rem');
  }
  for (const e of q('.nut_facts, .nut_taste, .nvo-glass + .nut_rich, .legal_help')) if (!st(e).boxShadow.startsWith('rgb(27, 17, 8)')) F.push('no ink plate: ' + e.className);
  for (const e of q('.nvo-glass_kort')) if (!st(e).getPropertyValue('--glass') || !st(e).getPropertyValue('--sym')) F.push('no jar for ' + e.dataset.produkt);
  const h = q('.legal_help')[0]; if (!st(h).backgroundColor.includes('245, 224, 198')) F.push('«Verden er helt nøtta» is not paper: ' + st(h).backgroundColor);
  return [...new Set(F)];
}
function maalKort(blekk) {
  const k = document.querySelector('.section-enkel_cta'), F = [], s = getComputedStyle(k);
  if (!s.backgroundColor.includes('245, 224, 198')) F.push('not paper: ' + s.backgroundColor);
  for (const e of k.querySelectorAll('.section-enkel_cta-heading, .section-enkel_text')) if (getComputedStyle(e).color !== blekk) F.push('text is not ink: ' + e.className);
  if (!s.boxShadow.startsWith(blekk)) F.push('no ink plate'); if (document.documentElement.scrollWidth > document.documentElement.clientWidth) F.push('page is wider than the screen');
  return F;
}
(async () => {
  const xml = await (await fetch(UT + '/sitemap.xml')).text().catch(() => '');
  let nott = [...new Set([...xml.matchAll(/\/notteverden\/([a-z0-9-]+)/g)].map(m => m[1]))];
  if (!nott.length) nott = [...new Set([...(await (await fetch(UT + '/notteverden')).text()).matchAll(/\/notteverden\/([a-z0-9-]+)/g)].map(m => m[1]))];
  const css = f => fs.readFileSync(ROT + f, 'utf8').replace(/url\("nan-/g, `url("${UT}/__lokal/nan-`), b = await chromium.launch();
  const ny = async () => { const p = await (await b.newContext({ reducedMotion: 'reduce' })).newPage(); await p.route('**/__lokal/*', r => r.fulfill({ path: ROT + 'notteverden-oppslag/' + r.request().url().split('/').pop() })); return p; };
  const gaa = async (p, sti, f) => { await p.setViewportSize({ width: 1440, height: 900 }); await p.goto(UT + sti, { waitUntil: 'domcontentloaded' }); if (LOKAL && f) await p.addStyleTag({ content: css(f) }); await p.waitForTimeout(900); };
  const trykk = async (p, navn, velg) => { const l = p.locator(velg).first(); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await l.scrollIntoViewIfNeeded(); await l.hover(); await p.mouse.down(); await p.waitForTimeout(300); const s = await l.evaluate(e => getComputedStyle(e).boxShadow); await p.mouse.move(1, 1); await p.mouse.up(); sjekk(navn + ' pressed', s === 'none' || /^rgba\(0, 0, 0, 0\)/.test(s) ? [] : ['plate stays: ' + s]); };
  nott = BARE_KORT ? [] : nott.filter((_, n) => n % av === i - 1);
  const koe = nott.slice();
  const arbeid = async () => { const p = await ny(); let n; while (n = koe.shift()) { await gaa(p, '/notteverden/' + n, 'notteverden-oppslag/oppslag.css'); for (const w of BREDDER) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(100); sjekk(n + ' ' + w, await p.evaluate(maalNott)); } } };
  const kort = async () => {
    const p = await ny(); await gaa(p, '/samarbeid', 'samarbeid/kontakt.css'); for (const w of BREDDER) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(100); sjekk('/samarbeid ' + w, await p.evaluate(maalKort, BLEKK)); }
    await p.setViewportSize({ width: 1440, height: 900 }); await trykk(p, 'contact card button', '.section-enkel_button');
    for (const sti of ['/presse', '/investor-b2b']) { await gaa(p, sti); sjekk(sti + ' unchanged', await p.evaluate(() => getComputedStyle(document.querySelector('.section-enkel_cta')).backgroundColor.includes('245, 224, 198') ? ['the card changed here too'] : [])); }
    await gaa(p, '/notteverden/mandel', 'notteverden-oppslag/oppslag.css'); for (const v of ['.legal_help .legal_btn', '.nut_back']) await trykk(p, v, '.nut_page ' + v);
    for (const sti of ['/notteverden', '/angrerett']) { await gaa(p, sti); const les = () => p.evaluate(() => [...document.querySelectorAll('main *')].map(e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return [s.backgroundColor, s.color, s.boxShadow, s.borderTopWidth, Math.round(r.width)].join(); }).join(';')); const a = await les(); await p.addStyleTag({ content: css('notteverden-oppslag/oppslag.css') + css('samarbeid/kontakt.css') }); sjekk(sti + ' unchanged', a === await les() ? [] : ['the nut page file changes this page']); }
  };
  await Promise.all([arbeid(), arbeid(), del ? 0 : kort()]); await b.close();
  console.log(`${nott.length} nut pages, ${ok} checks passed, ${feil} failed`); process.exit(feil ? 1 : 0);
})();
