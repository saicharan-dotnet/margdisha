// Preview stills of the lively Short at given times, with made-up segment lengths (no voice needed).
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const job = require(path.resolve(process.argv[2])); const outDir = process.argv[3]; const times = process.argv.slice(4).map(Number);
  const durs = [3.2, 2.4, 5.6, 5.9, 1.9, 4.3]; let t = 0.15; const segs = job.segments.map((s, i) => { const r = { ...s, start: t, dur: durs[i] }; t += durs[i] + 0.25; return r; });
  const END = t + 0.6;
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 1 });
  pg.on('pageerror', (e) => console.log('ERR', e.message));
  await pg.goto('file://' + path.join(__dirname, 'lively.html'));
  const bgs = Object.fromEntries(Object.entries(job.bgs || {}).map(([k, f]) => [k, 'file://' + path.resolve(path.dirname(path.resolve(process.argv[2])), f)]));
  await pg.evaluate(async ([j, s, e]) => { await window.init(j, s, e); }, [{ ...job, bgs }, segs, END]); await pg.evaluate(() => document.fonts.ready);
  for (const x of times) { await pg.evaluate((v) => window.setT(v), x); await pg.screenshot({ path: `${outDir}/p-${x}.png` }); }
  await pg.evaluate(() => window.thumb()); await pg.waitForTimeout(300); await pg.screenshot({ path: `${outDir}/thumb.png` });
  console.log('END', END.toFixed(2), segs.map((s) => s.scene + '@' + s.start.toFixed(2)).join(' '));
  await b.close();
})();
