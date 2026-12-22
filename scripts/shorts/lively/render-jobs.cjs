// Lively Shorts, step 2: render what build.mjs prepared, in English and Telugu.
// Usage: node scripts/shorts/lively/render-jobs.cjs <manifest.json>
// manifest: [{ dir, out, outDir }] -> <outDir>/<out>.mp4, <out>-thumb.jpg, <out>.txt (English)
//                                  and <out>-te.mp4, <out>-te-thumb.jpg, <out>-te.txt (Telugu)
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const HERE = __dirname;
const run = (args) => execFileSync('node', args, { stdio: 'inherit', env: process.env });
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let ok = 0;
for (const m of list) {
  for (const lang of ['en', 'te']) {
    const d = path.join(m.dir, lang); const base = m.out + (lang === 'en' ? '' : '-te');
    if (!fs.existsSync(path.join(d, 'script.json'))) continue;
    try {
      const job = JSON.parse(fs.readFileSync(path.join(d, 'script.json'), 'utf8'));
      const work = path.join(m.dir, `render-${lang}`); fs.mkdirSync(work, { recursive: true });
      run([path.join(HERE, 'lively.cjs'), path.join(d, 'script.json'), d, work]);
      fs.mkdirSync(m.outDir, { recursive: true });
      fs.copyFileSync(path.join(work, `lively-${job.id}.mp4`), path.join(m.outDir, `${base}.mp4`));
      const spec = path.join(work, 'thumb-spec.json');
      const th = JSON.parse(fs.readFileSync(path.join(d, 'thumb.json'), 'utf8'));
      // board: the related scene photo behind, the cut-out person in front (user, 10 Dec 2026)
      if (th.style === 'board' && th.scene && fs.existsSync(th.scene)) th.photo = th.scene;
      fs.writeFileSync(spec, JSON.stringify([{ ...th, name: `${base}-thumb` }]));
      // "board" thumbnails (Dec 2026) have their own template; older thumb.json files keep the photo style
      run([path.join(HERE, th.style === 'board' ? 'thumb-board.cjs' : 'thumb.cjs'), spec, m.outDir]);
      fs.copyFileSync(path.join(d, 'upload.txt'), path.join(m.outDir, `${base}.txt`));
      ok++;
    } catch (e) { console.log(`render failed: ${base}: ${e.message}`); }
  }
}
console.log(`${ok} lively Shorts rendered.`);
