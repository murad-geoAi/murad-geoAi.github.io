/* Redraw assets/img/share.png, the 1200x630 picture shown when the site is shared.
   Dev-only; needs Playwright. Serve the site first (python3 -m http.server 8000), then:
     node scripts/make_share_image.cjs
   It photographs the live hero at flood stage, so it always matches the site. */
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(process.argv[2] || 'http://localhost:8000/');
  await page.waitForSelector('.hero.is-live');
  await page.addStyleTag({ content: `
    .links, .river { display: none !important; }
    .hero { height: 630px; border: 0; --art-h: 23.5rem; }
    .hero-inner { padding-top: 3.75rem !important; }
    .hero-text { max-width: 41rem !important; }
    .tagline { font-size: 1.35rem; max-width: 40rem; }` });
  await page.evaluate(() => {
    const s = document.getElementById('river-stage');
    s.value = 37;
    s.dispatchEvent(new Event('input'));
  });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: path.join(__dirname, '../assets/img/share.png') });
  await browser.close();
})();
