// Usage: node tools/audit/crawl.js <host> <out.json> [urls.txt]   (needs: npm i axe-core jquery@3.5.1)
// jQuery is served locally because some sandboxes block Webflow's CDN; without it every page shows a false 'l is not a function'.
// Crawl every sitemap URL on a host: status, console/page errors, failed requests, SEO basics, axe a11y.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const host = process.argv[2]; // e.g. https://www.nottanrop.no
const out = process.argv[3];
// URL list: one per line (curl -sL https://www.nottanrop.no/sitemap.xml | grep -o '<loc>[^<]*' | sed 's/<loc>//' > urls.txt)
const urls = fs.readFileSync(process.argv[4] || path.join(__dirname, 'urls.txt'), 'utf8').trim().split('\n')
  .map(u => u.replace('https://www.nottanrop.no', host));
const jq = fs.readFileSync(require.resolve('jquery/dist/jquery.min.js'),'utf8');
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const browser = await chromium.launch();
  const results = [];
  const queue = [...urls];
  async function worker(id) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    while (queue.length) {
      const url = queue.shift();
      const page = await ctx.newPage();
      await page.route(/cloudfront\.net\/js\/jquery/, rt => rt.fulfill({ contentType: 'application/javascript', body: jq }));
      const r = { url, console: [], pageErrors: [], failed: [], http4xx: [] };
      page.on('console', m => { if (m.type() === 'error') r.console.push(m.text().slice(0, 300)); });
      page.on('pageerror', e => r.pageErrors.push(String(e.message).slice(0, 300)));
      page.on('requestfailed', q => r.failed.push(q.url().slice(0, 200) + ' ' + (q.failure() || {}).errorText));
      page.on('response', resp => { if (resp.status() >= 400) r.http4xx.push(resp.status() + ' ' + resp.url().slice(0, 200)); });
      try {
        const t0 = Date.now();
        const resp = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
        r.status = resp && resp.status();
        r.loadMs = Date.now() - t0;
        await page.waitForTimeout(1500);
        Object.assign(r, await page.evaluate(() => {
          const q = s => document.querySelector(s);
          const meta = n => (q(`meta[name="${n}"]`) || q(`meta[property="${n}"]`) || {}).content || null;
          const imgs = [...document.images];
          const nav = performance.getEntriesByType('navigation')[0] || {};
          const res = performance.getEntriesByType('resource');
          const bytes = res.reduce((a, e) => a + (e.transferSize || 0), 0) + (nav.transferSize || 0);
          return {
            title: document.title, desc: meta('description'), ogImage: meta('og:image'),
            lang: document.documentElement.lang, canonical: (q('link[rel=canonical]') || {}).href || null,
            h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim().slice(0, 80)),
            imgNoAlt: imgs.filter(i => !i.hasAttribute('alt')).length,
            imgCount: imgs.length,
            bigImgs: imgs.filter(i => i.naturalWidth > 2400).map(i => i.currentSrc.slice(-60) + ' ' + i.naturalWidth).slice(0, 5),
            jsonld: document.querySelectorAll('script[type="application/ld+json"]').length,
            links: [...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(location.origin)),
            deadHash: [...document.querySelectorAll('a[href="#"]')].length,
            bytes, requests: res.length,
            domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0),
            lorem: /lorem ipsum|This is some text inside of a div block|Heading\b(?! )/i.test(document.body.innerText),
            englishTemplate: /(Add to cart|Out of stock|Quantity|Subtotal|Continue to Checkout)/.test(document.body.innerText),
          };
        }));
        await page.addScriptTag({ content: axeSrc });
        const axe = await page.evaluate(async () => {
          const res = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] });
          return res.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length }));
        });
        r.axe = axe;
      } catch (e) { r.error = String(e.message).slice(0, 200); }
      results.push(r);
      process.stdout.write(`${id}:${r.status || 'ERR'} `);
      await page.close();
    }
    await ctx.close();
  }
  await Promise.all([1, 2, 3, 4].map(worker));
  await browser.close();
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
  console.log('\ndone', results.length);
})();
