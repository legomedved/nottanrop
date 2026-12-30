// Viser mock-upene inne i de ekte staging-sidene (ingenting publiseres): node prototype/heroer/vis.js <ut-mappe>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ut = process.argv[2] || '.', les = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const uri = f => `data:image/${f.endsWith('png') ? 'png' : 'webp'};base64,` + fs.readFileSync(path.join(__dirname, f)).toString('base64');
const SIDER = [['presse', 'presse.html'], ['investor-b2b', 'b2b.html']];
const SKJERM = [['desktop', 1440, 900], ['nettbrett', 820, 1100], ['mobil', 390, 844], ['smal', 320, 700]];
(async () => { const b = await chromium.launch();
  await Promise.all(SIDER.flatMap(([slug, fil]) => SKJERM.map(async ([n, w, h]) => {
    const g = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await g.goto('https://nottanrop-staging.webflow.io/' + slug, { waitUntil: 'load' }); await g.waitForTimeout(2500);
    await g.evaluate(() => document.querySelectorAll('link[href*="heroer.css"]').forEach(l => l.remove())); // ikke bland med den publiserte versjonen
    await g.addStyleTag({ content: les('../../webflow/heroer/heroer.css') + '[class*=consent-pro],[fs-consent-element],[class*=samtykke]{display:none!important}' });
    const html = les(fil).replace(/img\/[\w-]+\.\w+/g, uri);
    const m = await g.evaluate(html => { const s = document.querySelector('h1').closest('section'); s.querySelector('.hp-bord,.hb,.container').outerHTML = html;
      for (const e of document.querySelectorAll('body *')) if (getComputedStyle(e).position === 'fixed' && /ikke kjeks/.test(e.textContent)) e.style.display = 'none';
      const p = document.querySelector('.hp-avis,.hb-scene').getBoundingClientRect();
      const liten = [...document.querySelectorAll('.hp-bord p,.hp-bord figcaption,.hb p,.hb a,.hb span')].map(e => parseFloat(getComputedStyle(e).fontSize)).sort((a, b) => a - b)[0];
      return { hero: Math.round(s.getBoundingClientRect().height), sidelengs: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, minsteTekst: liten, knapp: [...document.querySelectorAll('.hp-valg a')].map(a => Math.round(a.getBoundingClientRect().height)+'@'+Math.round(a.getBoundingClientRect().bottom)) }; }, html);
    await g.waitForTimeout(700); console.log(slug, n, JSON.stringify(m));
    await g.screenshot({ path: path.join(ut, `${slug}-${n}.png`), ...(w < 1000 ? { clip: { x: 0, y: 0, width: w, height: Math.min(m.hero + 60, 1500) }, fullPage: true } : {}) });
  }))); await b.close(); })();
