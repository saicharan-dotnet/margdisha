// Renders Short thumbnails (1080x1920 JPEG) from thumb.html. Usage: node thumb.cjs <specs.json> <outdir>
// specs: [{ name, photo (path), lang, big, mid, tag }]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
(async () => {
  const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const out = path.resolve(process.argv[3]); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await pg.goto('file://' + path.join(__dirname, 'thumb.html'));
  for (const s of specs) {
    const top = execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");w,h=i.size;c=i.crop((w//2-40,2,w//2+40,12)).resize((1,1)).getpixel((0,0));print("rgb(%d,%d,%d)"%c)', path.resolve(s.photo)]).toString().trim();
    await pg.evaluate((o) => window.setup(o), { ...s, top, photo: 'file://' + path.resolve(s.photo) });
    await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(out, `${s.name}.jpg`), type: 'jpeg', quality: 92 }); console.log(s.name);
  }
  await b.close();
})();
