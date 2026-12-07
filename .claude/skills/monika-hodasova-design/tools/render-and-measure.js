// Render an HTML sketch board to PNG and measure text contrast against the real pixels behind it.
// Usage: node render-and-measure.js board.html out.png
// Mark each title to measure with class "t" and its text colour in data-c, e.g. <div class="t" data-c="#F5F1EA">.
// Each element with class "card" gets the score written into its child ".score" (if present).
const { chromium } = require('playwright');
const path = require('path');

const [, , htmlArg, outArg] = process.argv;
if (!htmlArg || !outArg) { console.error('usage: node render-and-measure.js board.html out.png'); process.exit(1); }
const url = 'file://' + path.resolve(htmlArg);

const relLum = hex => {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
};
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(url); await page.evaluate(() => document.fonts.ready);

  const boxes = await page.$$eval('.t[data-c]', els => els.map(e => {
    const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height, c: e.dataset.c };
  }));
  let scores = [];
  if (boxes.length) {
    // hide the text, screenshot what is behind it, sample luminance (5th / 50th / 95th percentile)
    await page.addStyleTag({ content: '.t{color:transparent!important;text-shadow:none!important}' });
    const png = (await page.screenshot({ fullPage: true })).toString('base64');
    const lums = await page.evaluate(async ({ png, boxes }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
      const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0);
      const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      return boxes.map(b => {
        const d = ctx.getImageData(Math.round(b.x), Math.round(b.y), Math.max(1, Math.round(b.w)), Math.max(1, Math.round(b.h))).data;
        const L = []; for (let i = 0; i < d.length; i += 4) L.push(0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]));
        L.sort((a, b) => a - b); const q = p => L[Math.floor((L.length - 1) * p)];
        return [q(0.05), q(0.5), q(0.95)];
      });
    }, { png, boxes });
    scores = boxes.map((b, i) => Math.min(...lums[i].map(l => ratio(relLum(b.c), l))));
    console.log('contrast (worst case per title):', scores.map(s => s.toFixed(2) + ':1').join('  '));
  }

  const hi = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await hi.goto(url); await hi.evaluate(() => document.fonts.ready);
  if (scores.length) await hi.evaluate(scores => {
    [...document.querySelectorAll('.card')].forEach((c, i) => {
      const el = c.querySelector('.score'); const s = scores[i]; if (!el || s === undefined) return;
      el.innerHTML = `Kontrast (najhoršie miesto): <i class="${s >= 3 ? 'ok' : 'bad'}">${s.toFixed(1)}:1</i> ${s >= 3 ? '✓' : '✗'}`;
    });
  }, scores);
  await hi.screenshot({ path: path.resolve(outArg), fullPage: true });
  await browser.close();
  console.log('saved', outArg);
})();
