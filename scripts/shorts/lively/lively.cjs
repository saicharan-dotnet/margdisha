// Lively Shorts: render a segment script (sample.json) + one voice file per segment (seg-N.wav) to a 1080x1920 MP4.
// Usage: node scripts/shorts/lively/lively.cjs <script.json> <voice dir> <out dir>
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const [file, vdir, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
const HERE = __dirname; const job = JSON.parse(fs.readFileSync(file, 'utf8'));
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
const work = path.join(outDir, `work-${job.id}`); fs.mkdirSync(work, { recursive: true });
(async () => {
  // Trim the silence around each voice file, then lay the segments out one after another.
  const V0 = 0.15, GAP = 0.3; let t = V0; const segs = [];
  job.segments.forEach((s, i) => {
    const w = path.join(work, `v${i}.wav`);
    sh('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(vdir, `seg-${i}.wav`), '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse' + (job.speed ? `,atempo=${job.speed}` : ''), w]);
    const dur = parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]));
    segs.push({ ...s, start: t, dur, wav: w }); t += dur + GAP;
  });
  const END = +(t - GAP + 0.75).toFixed(2); const at = (n) => segs.find((s) => s.scene === n);
  // Background music (scripts/shorts/score.py) and sound effects on the scene changes.
  const music = path.join(work, 'music.wav'), sfx = path.join(work, 'sfx.wav');
  const hk = at('hook') || segs[1]; // how-to Shorts have no hook scene: the music lifts on the first step
  sh('python3', [path.join(HERE, '..', 'score.py'), String(hk.start), String(at('cta').start), String(END), music]);
  // Frames.
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => { throw e; });
  await pg.goto('file://' + path.join(HERE, 'lively.html'));
  const bgs = Object.fromEntries(Object.entries(job.bgs || {}).map(([k, f]) => [k, 'file://' + path.resolve(path.dirname(file), f)]));
  const dayAt = await pg.evaluate(async ([j, s, e]) => { await window.init(j, s, e); return DAYAT; }, [{ ...job, bgs }, segs.map(({ wav, ...s }) => s), END]);
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
  const fr = path.join(work, 'fr'); fs.mkdirSync(fr, { recursive: true }); const N = Math.round(END * 30);
  for (let i = 0; i < N; i++) { await pg.evaluate((x) => window.setT(x), i / 30); await pg.screenshot({ path: path.join(fr, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }); }
  await pg.evaluate(() => window.thumb()); await pg.waitForTimeout(200);
  await pg.screenshot({ path: path.join(outDir, `lively-${job.id}-thumb.jpg`), type: 'jpeg', quality: 92 });
  await b.close();
  const ev = [`thud@${V0}`, `ding@${(hk.start + 0.75).toFixed(2)}`, `thud@${(hk.start + 0.75).toFixed(2)}`, ...segs.slice(1).map((s) => `whoosh@${(s.start - 0.3).toFixed(2)}`),
    ...(at('date') ? [`thud@${(at('date').start + dayAt).toFixed(2)}`, `ding@${(at('date').start + dayAt).toFixed(2)}`] : []), `pop@${(at('cta').start + at('cta').dur * 0.55).toFixed(2)}`,
    `ding@${(at('cta').start + at('cta').dur * 0.6).toFixed(2)}`];
  if (at('who') && at('check')) {
    ['who', 'check'].forEach((n) => ev.push(`pop@${(at(n).start + (n === 'who' ? 0.6 : 0.25)).toFixed(2)}`));
    ev.push(`pop@${(at('check').start + at('check').dur * 0.62).toFixed(2)}`, `pop@${(at('check').start + at('check').dur * 0.86).toFixed(2)}`, `pop@${(at('who').start + 1.3).toFixed(2)}`);
  }
  segs.filter((s) => /^step\d/.test(s.scene)).forEach((s) => ev.push(`pop@${(s.start + 0.05).toFixed(2)}`, `pop@${(s.start + 0.5).toFixed(2)}`));
  if (at('docs')) ev.push(...[0.25, 0.4, 0.7].map((f, i) => `pop@${(at('docs').start + (i ? at('docs').dur * f : f)).toFixed(2)}`));
  sh('python3', [path.join(HERE, 'sfx.py'), sfx, String(END), ...ev]);
  // Mix: voice (cleaned and compressed) over music that ducks under it, plus the effects.
  const ins = segs.flatMap((s) => ['-i', s.wav]); const n = segs.length;
  const vv = segs.map((s, i) => `[${i + 3}]adelay=${Math.round(s.start * 1000)}|${Math.round(s.start * 1000)},aresample=44100[s${i}]`).join(';');
  const mp4 = path.join(outDir, `lively-${job.id}.mp4`);
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', path.join(fr, '%04d.jpg'), '-i', music, '-i', sfx, ...ins, '-filter_complex',
    `${vv};${segs.map((_, i) => `[s${i}]`).join('')}amix=inputs=${n}:normalize=0,pan=stereo|c0=c0|c1=c0,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.6,apad,asplit[v1][sc];` +
    `[1]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=450[duck];[2]aresample=44100,pan=stereo|c0=c0|c1=c0,volume=0.35[fx];` +
    `[duck][v1][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5,atrim=0:${END}[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(END), '-movflags', '+faststart', mp4]);
  fs.rmSync(fr, { recursive: true, force: true });
  console.log(`rendered ${mp4} (${END} s)`, segs.map((s) => `${s.scene}@${s.start.toFixed(2)}+${s.dur.toFixed(2)}`).join(' '));
})();
