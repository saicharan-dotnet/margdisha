// Renders screen.html to a 1080x1920 PNG. Usage: node still.cjs <out.png>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'screen.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: process.argv[2] || 'screen.png' });
  await b.close();
})();
