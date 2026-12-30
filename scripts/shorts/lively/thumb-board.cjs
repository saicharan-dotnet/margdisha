// Renders "board" thumbnails from thumb-board.html: 1080x1920 for Shorts, or 1280x720 for long videos (spec.wide).
// Usage: node thumb-board.cjs <specs.json> <outdir>
// specs: [{ name, photo (path), lang, pal, wide?, topic, head, value, unit, chips: [], last }]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const out = path.resolve(process.argv[3]); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const s of specs) {
    const pg = await b.newPage(s.wide ? { viewport: { width: 1280, height: 720 } } : { viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
    await pg.goto('file://' + path.join(__dirname, 'thumb-board.html'));
    await pg.evaluate((o) => window.setup(o), { ...s, photo: 'file://' + path.resolve(s.photo), person: s.person ? 'file://' + path.resolve(s.person) : '', inset: s.inset ? 'file://' + path.resolve(s.inset) : '', org: s.org ? { ...s.org, img: s.org.img ? 'file://' + path.resolve(s.org.img) : '' } : null });
    await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(out, `${s.name}.jpg`), type: 'jpeg', quality: 92 }); console.log(s.name);
    await pg.close();
  }
  await b.close();
})();
