// Renders long-video thumbnails (1280x720 JPEG) from thumb-long.html.
// Usage: node thumb-long.cjs <specs.json> <outdir>
// specs: [{ name, photo, inset, logo?, t1, t2, ribbon, lang? }]  (photo/inset/logo are file paths)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const out = path.resolve(process.argv[3]); fs.mkdirSync(out, { recursive: true });
  const url = (f) => f && 'file://' + path.resolve(path.dirname(process.argv[2]), f);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await pg.goto('file://' + path.join(__dirname, 'thumb-long.html'));
  for (const s of specs) {
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate((o) => window.setup(o), { ...s, photo: url(s.photo), inset: url(s.inset), logo: url(s.logo) });
    await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(200);
    await pg.screenshot({ path: path.join(out, `${s.name}.jpg`), type: 'jpeg', quality: 92 }); console.log(s.name);
  }
  await b.close();
})();
