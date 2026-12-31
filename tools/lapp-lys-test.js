// The returning price tag and the jar's light, on staging. node tools/lapp-lys-test.js <out-dir> [--publisert]
// Without --publisert the local file is added to the page. Carts are throwaway: each page has its own fresh browser context.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ut = process.argv[2] || '.', PUB = process.argv.includes('--publisert'), HOST = 'https://nottanrop-staging.webflow.io';
const KODE = fs.readFileSync(path.join(__dirname, '../webflow/site/lapp-og-lys.js'), 'utf8');
let feil = 0; const ok = (navn, b, x = '') => { if (!b) feil++; console.log((b ? 'ok   ' : 'FEIL ') + navn + (b ? '' : ' ' + JSON.stringify(x))); };
const SMAA = { width: 390, height: 844 }, STOR = { width: 1440, height: 900 };
(async () => {
  const b = await chromium.launch();
  async function side(u, viewport, o = {}) {
    const c = await b.newContext({ viewport, reducedMotion: o.rolig ? 'reduce' : 'no-preference', hasTouch: viewport.width < 600 }), p = await c.newPage();
    p.feil = []; p.on('pageerror', e => p.feil.push(e.message + ' ' + (e.stack || '').slice(0, 200)));
    if (o.tid) await p.addInitScript(t => { window.NAN_LYS_TID = t; }, o.tid);
    await p.goto(HOST + u, { waitUntil: 'load', timeout: 50000 }); if (!PUB) await p.addScriptTag({ content: KODE });
    return p;
  }
  const inne = p => p.evaluate(() => { const t = document.querySelector('.nan-lapp'); return !!t && getComputedStyle(t).visibility === 'visible'; });
  // wait for the state itself (up to 6 s), so a busy machine is not mistaken for a fault
  const blir = async (p, synlig) => { for (let i = 0; i < 60; i++) { if (await inne(p) === synlig) return true; await p.waitForTimeout(100); } return false; };
  const til = async (p, f) => { await p.evaluate(f); await p.waitForTimeout(500); };
  const jobber = [];
  for (const [s, vp] of [['mandelykke', SMAA], ['sunntella', STOR], ['cashewdrom', SMAA], ['cashewdrom-med-matcha', SMAA], ['cashewdrom-med-jordbaer', STOR], ['pistasjel', SMAA]]) jobber.push(async () => {
    const n = s + ' ' + vp.width, p = await side('/produkt/' + s, vp);
    await p.waitForSelector('.nan-lapp', { state: 'attached', timeout: 20000 });
    ok(n + ': no tag at the top', !(await inne(p)));
    await til(p, () => scrollTo(0, document.querySelector('.nan-kjop_add').getBoundingClientRect().bottom + scrollY + 500));
    ok(n + ': tag after the button', await blir(p, true));
    const r = await p.evaluate(() => { const t = document.querySelector('.nan-lapp'), q = t.getBoundingClientRect(), k = t.querySelector('button'), kr = k.getBoundingClientRect(), v = document.querySelector('.nan-kjop_size input:checked').parentNode; const lum = c => { const a = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }; const cs = getComputedStyle(k), A = lum(cs.color), B = lum(cs.backgroundColor); return { l: q.left, r: innerWidth - q.right, h: kr.height, kontrast: (Math.max(A, B) + .05) / (Math.min(A, B) + .05), tekst: t.innerText, valg: v.innerText, sw: document.documentElement.scrollWidth, overlapp: t.querySelector('.nan-lapp_tekst').getBoundingClientRect().right > kr.left }; });
    ok(n + ': inside the screen, 44 px target, contrast', r.l >= 8 && r.r >= 4 && r.h >= 44 && r.kontrast >= 4.5 && r.sw <= vp.width && !r.overlapp, r);
    ok(n + ': shows the chosen size and price', r.valg.split('\n').every(x => r.tekst.includes(x.trim())), r);
    await p.screenshot({ path: `${ut}/lapp-${s}.png` });
    if (s === 'mandelykke' || s === 'sunntella') {
      const nytt = await p.evaluate(() => { const i = [...document.querySelectorAll('.nan-kjop_size input')].pop(); i.click(); return i.parentNode.innerText.split('\n')[1].trim(); });
      await p.waitForTimeout(100); ok(n + ': follows a new size', (await p.innerText('.nan-lapp')).includes(nytt), nytt);
      await p.click('.nan-lapp_knapp'); await p.waitForFunction(() => /I kurven|Prøv igjen/.test(document.querySelector('.nan-lapp_knapp').textContent), null, { timeout: 15000 });
      const e = await p.evaluate(() => ({ k: document.querySelector('.nan-lapp_knapp').textContent, b: (document.querySelector('.nan-kurv-knapp b') || {}).textContent, m: document.querySelector('.nan-kjop_msg').textContent }));
      ok(n + ': one jar in the cart, the size chosen', e.k === 'I kurven!' && e.b === '1' && /ligger i kurven|forhåndsbestilt/.test(e.m), e);
      await p.waitForTimeout(3000); ok(n + ': button ready again', /Legg i kurven|Forhåndsbestill/.test(await p.innerText('.nan-lapp_knapp')));
    }
    await til(p, () => document.querySelector('.section-produkt-etikett').scrollIntoView({ block: 'center' }));
    await p.waitForFunction(() => { const i = document.querySelector('.section-produkt-etikett_image'), c = document.querySelector('.nan-lys'); return i.complete && i.naturalWidth && c && c.width > i.offsetWidth; }, null, { timeout: 10000 }); await p.waitForTimeout(200);
    const L = await p.evaluate(() => { const c = document.querySelector('.nan-lys'); if (!c) return null; const x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let kant = 0, sum = 0; for (let i = 0; i < c.width; i++) kant += x[i * 4 + 3] + x[((c.height - 1) * c.width + i) * 4 + 3]; for (let i = 3; i < x.length; i += 4) sum += x[i]; return { n: document.querySelectorAll('.nan-lys').length, kant, sum: sum > 1e5, sw: document.documentElement.scrollWidth }; });
    ok(n + ': one light, no cut edge, no sideways scroll', L && L.n === 1 && L.kant === 0 && L.sum && L.sw <= vp.width, L);
    await p.screenshot({ path: `${ut}/lys-${s}.png` });
    await p.waitForSelector('.nan-relatert', { timeout: 15000 });
    await til(p, () => document.querySelector('.nan-relatert,.nan-venter').scrollIntoView({ block: 'start' })); await p.waitForTimeout(500);
    ok(n + ': tag gone at the other jars', await blir(p, false), await p.evaluate(() => ({ y: scrollY, rel: document.querySelector('.nan-relatert').getBoundingClientRect().top, h: innerHeight })));
    await til(p, () => scrollTo(0, 0)); ok(n + ': tag gone when the hero returns', await blir(p, false));
    ok(n + ': no script errors from us', !p.feil.some(f => /lapp|NanLapp/.test(f)), p.feil); await p.context().close();
  });
  for (const [navn, t, slug, vp] of [['dusk', '2026-12-31T18:30:00Z', 'mandelykke', STOR], ['morning', '2026-12-31T08:00:00Z', 'sunntella', STOR], ['night', '2026-12-31T00:30:00Z', 'cashewdrom', STOR], ['golden hour', '2026-12-31T15:00:00Z', null, STOR], ['dusk', '2026-12-31T18:30:00Z', 'mandelykke', SMAA]]) jobber.push(async () => {
    const n = 'home ' + navn + ' ' + vp.width, p = await side('/', vp, { tid: t });
    await p.waitForSelector('.product_feed-section .pv3-kort a.kort', { timeout: 20000 }); await p.waitForTimeout(800);
    await til(p, () => { const k = document.querySelector('.product_feed-section .pv3-kort a.kort'); scrollTo(0, k.getBoundingClientRect().top + scrollY - 90); }); await p.waitForTimeout(900);
    const r = await p.evaluate(s => { const c = [...document.querySelectorAll('.nan-lys')], k = s && document.querySelector(`.product_feed-section a.kort[href$="/produkt/${s}"]`); if (!c[0] || !k) return { n: c.length }; const a = c[0].getBoundingClientRect(), b = k.getBoundingClientRect(); return { n: c.length, dx: Math.abs(a.x + a.width / 2 - b.x - b.width / 2), dy: Math.abs(a.y + a.height / 2 - b.y - b.height / 2), lapp: !!document.querySelector('.nan-lapp'), sw: document.documentElement.scrollWidth }; }, slug);
    ok(n + (slug ? ': light behind ' + slug : ': the shelf rests'), slug ? r.n === 1 && r.dx < 4 && r.dy < 4 && !r.lapp && r.sw <= vp.width : r.n === 0, r);
    await p.screenshot({ path: `${ut}/hylle-${navn.replace(' ', '-')}-${vp.width}.png` }); await p.context().close();
  });
  jobber.push(async () => { const p = await side('/produkt/pistasjel', SMAA, { rolig: true }); await p.waitForSelector('.nan-lapp', { state: 'attached', timeout: 20000 }); await p.evaluate(() => scrollTo(0, 3000)); await p.waitForTimeout(80); ok('reduced motion: the tag is there without sliding', await inne(p) && await p.evaluate(() => getComputedStyle(document.querySelector('.nan-lapp')).transitionDuration === '0s')); await p.context().close(); });
  await Promise.all([1, 2, 3, 4].map(async () => { while (jobber.length) { try { await jobber.shift()(); } catch (e) { feil++; console.log('FEIL ' + e.message.slice(0, 300)); } } }));
  // the gate: silent on the live domains, whatever is published there
  const vm = require('vm'), v = { window: {}, document: {}, location: { hostname: 'www.nottanrop.no', pathname: '/' } }; vm.runInNewContext(KODE, v); ok('gate: nothing runs on www.nottanrop.no', !v.window.NanLappLys);
  await b.close(); console.log(feil ? feil + ' failed' : 'all passed'); process.exit(feil ? 1 : 0);
})();
