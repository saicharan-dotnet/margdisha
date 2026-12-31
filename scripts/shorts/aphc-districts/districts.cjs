// AP district court jobs Shorts (user, 31 Dec 2026): district-wise posts and Kurnool post-wise, from shorts.json.
// Usage: node districts.cjs <short id> <en|te> <voice dir with seg-N.wav> <out dir> [scene photo]
// Writes <out>/<id>[-te].mp4, -thumb.jpg (board thumbnail) and .txt. Voices come from record.mjs.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const [id, lang] = process.argv.slice(2, 4); const [vdir, outDir] = process.argv.slice(4, 6).map((p) => path.resolve(p));
const scenePhoto = process.argv[6] ? path.resolve(process.argv[6]) : '';
const HERE = __dirname; const SHORTS = path.join(HERE, '..'); const LIVELY = path.join(SHORTS, 'lively');
const { common, shorts } = require('./all.cjs'); const short = shorts.find((s) => s.id === id);
if (!short) throw new Error(`no short ${id}`);
const job = short[lang]; const base = id + (lang === 'en' ? '' : '-te');
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
const work = path.join(outDir, `work-${base}`); fs.mkdirSync(work, { recursive: true });
(async () => {
  // Trim the silence around each voice file, then lay the segments out one after another.
  const V0 = 0.15, GAP = 0.3; let t = V0; const segs = [];
  job.segments.forEach((s, i) => {
    const w = path.join(work, `v${i}.wav`);
    sh('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(vdir, `seg-${i}.wav`), '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse' + (lang === 'te' ? ',atempo=1.08' : ''), w]);
    const dur = parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]));
    segs.push({ scene: s.scene, rows: s.rows, start: t, dur, wav: w }); t += dur + GAP;
  });
  const END = +(t - GAP + 1.0).toFixed(2); const at = (n) => segs.find((s) => s.scene === n);
  const music = path.join(work, 'music.wav'), sfx = path.join(work, 'sfx.wav');
  sh('python3', [path.join(SHORTS, 'score.py'), String(segs[1].start), String(at('cta').start), String(END), music]);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => { throw e; });
  await pg.goto('file://' + path.join(HERE, 'districts.html'));
  await pg.evaluate(async ([s, c, l, g, e]) => window.init(s, c, l, g, e), [{ ...short, seal: 'data:image/png;base64,' + fs.readFileSync(path.join(SHORTS, 'logos', 'png', 'aphc.png')).toString('base64') }, common, lang, segs.map(({ wav, ...s }) => s), END]);
  await pg.waitForTimeout(300);
  const fr = path.join(work, 'fr'); fs.mkdirSync(fr, { recursive: true }); const N = Math.round(END * 30);
  for (let i = 0; i < N; i++) { await pg.evaluate((x) => window.setT(x), i / 30); await pg.screenshot({ path: path.join(fr, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }); }
  await b.close();
  // Sounds: a thud on the hook, a pop as each row fills, a whoosh into each scene, a ding on the link.
  const ev = [`thud@${V0}`, `ding@${(V0 + 1.0).toFixed(2)}`];
  segs.slice(1).forEach((s) => ev.push(`whoosh@${Math.max(0, s.start - 0.3).toFixed(2)}`));
  segs.filter((s) => s.scene === 'bars').forEach((s) => { const n = s.rows[1] - s.rows[0] + 1; for (let j = 0; j < n; j++) ev.push(`pop@${(s.start + 0.15 + j * Math.max(0.4, (s.dur - 0.9) / n)).toFixed(2)}`); });
  ev.push(`ding@${(at('cta').start + 0.6).toFixed(2)}`);
  sh('python3', [path.join(LIVELY, 'sfx.py'), sfx, String(END), ...ev]);
  // Mix: voice over music that ducks under it, plus the effects (as in lively.cjs and after10.cjs).
  const ins = segs.flatMap((s) => ['-i', s.wav]); const n = segs.length;
  const vv = segs.map((s, i) => `[${i + 3}]adelay=${Math.round(s.start * 1000)}|${Math.round(s.start * 1000)},aresample=44100[s${i}]`).join(';');
  fs.mkdirSync(outDir, { recursive: true });
  const mp4 = path.join(outDir, `${base}.mp4`);
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', path.join(fr, '%04d.jpg'), '-i', music, '-i', sfx, ...ins, '-filter_complex',
    `${vv};${segs.map((_, i) => `[s${i}]`).join('')}amix=inputs=${n}:normalize=0,pan=stereo|c0=c0|c1=c0,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.6,apad,asplit[v1][sc];` +
    `[1]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=450[duck];[2]aresample=44100,pan=stereo|c0=c0|c1=c0,volume=0.35[fx];` +
    `[duck][v1][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5,atrim=0:${END}[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(END), '-movflags', '+faststart', mp4]);
  // Board thumbnail (user's thumbnail rules): court photo, girl cut-out, AP COURT JOBS badge, the High Court of A.P. seal
  // (user asked for the real seal on 31 Dec 2026, from the aphc.gov.in header logo), posts as the biggest number, eligibility chips.
  const T = short.thumb[lang]; const P = (f) => path.join(LIVELY, 'photos', f);
  const photo = scenePhoto && fs.existsSync(scenePhoto) ? scenePhoto : path.join(SHORTS, 'bg', 'bg-office.jpg');
  const spec = [{ name: `${base}-thumb`, style: 'board', head: T.head, value: T.value, unit: T.unit, chips: T.chips, last: lang === 'te' ? 'అప్లై: 18 జనవరి – 8 ఫిబ్రవరి' : 'Apply: 18 Jan – 8 Feb',
    org: { img: path.join(SHORTS, 'logos', 'png', 'aphc.png') }, photo, person: P('girl-cut.png'), full: true, lang, pal: 'electric', topic: 'AP COURT JOBS' }];
  fs.writeFileSync(path.join(work, 'thumb.json'), JSON.stringify(spec));
  sh('node', [path.join(LIVELY, 'thumb-board.cjs'), path.join(work, 'thumb.json'), outDir]);
  fs.rmSync(work, { recursive: true, force: true });
  fs.writeFileSync(path.join(outDir, `${base}.txt`), upload());
  console.log(`rendered ${mp4} (${END} s)`);
})();

function upload() {
  const U = short.upload[lang]; const te = lang === 'te';
  return [
    'TITLE', U.title, '',
    'DESCRIPTION', U.hashtags, '', U.summary, '',
    te ? 'అధికారిక నోటిఫికేషన్లు (No. 1/2026-RC నుంచి 10/2026-RC, 30.12.2026), అప్లై లింక్: https://aphc.gov.in/recruitments.php'
      : 'Official notifications (No. 1/2026-RC to 10/2026-RC, 30.12.2026) and apply link: https://aphc.gov.in/recruitments.php',
    'More free updates: https://margdisha.com', '',
    'MargDisha is free guidance. Always read the official notification before applying.', '',
    'Subscribe for a new official update every day: https://www.youtube.com/@margdishaindia?sub_confirmation=1',
    'Telegram: https://t.me/margdisha', '',
    'TAGS', `MargDisha, AP court jobs, APHC recruitment 2027, AP district court jobs, AP High Court jobs, district wise vacancies, ${id === 'aphc-kurnool' ? 'Kurnool jobs, Kurnool district court, ' : short.district ? `${short.district} jobs, ${short.district} district court, ` : ''}office subordinate, junior assistant, process server, typist, stenographer, AP govt jobs, Telugu jobs`, '',
    'PINNED COMMENT (optional)', U.pinned, '',
    'RELATED VIDEO (in the upload screen)', 'The AP District Courts 2,060 posts Short (alert-aphc-district-courts-2026-v3).', ''].join('\n');
}
