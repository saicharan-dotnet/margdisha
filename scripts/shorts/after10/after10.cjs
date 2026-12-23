// "After 10th in the AI era" Short (user asked 23 Dec 2026: tell the after-10th paths visually, as on margdisha.com/after-10th).
// Usage: node scripts/shorts/after10/after10.cjs <en|te> <voice dir with seg-N.wav> <out dir>
// Writes <out>/after10-ai[-te].mp4, -thumb.jpg and .txt. Voices come from scripts/shorts/lively/voice.mjs (see record.mjs).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const [lang, vdir, outDir] = [process.argv[2], ...process.argv.slice(3).map((p) => path.resolve(p))];
const HERE = __dirname; const LIVELY = path.join(HERE, '..', 'lively');
const data = JSON.parse(fs.readFileSync(path.join(HERE, 'short.json'), 'utf8')); const job = data[lang];
const base = data.id + (lang === 'en' ? '' : '-te');
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
const work = path.join(outDir, `work-${base}`); fs.mkdirSync(work, { recursive: true });
(async () => {
  // Trim the silence around each voice file, then lay the segments out one after another.
  const V0 = 0.15, GAP = 0.35; let t = V0; const segs = [];
  job.segments.forEach((s, i) => {
    const w = path.join(work, `v${i}.wav`);
    sh('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(vdir, `seg-${i}.wav`), '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse' + (job.speed ? `,atempo=${job.speed}` : ''), w]);
    const dur = parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]));
    segs.push({ scene: s.scene, start: t, dur, wav: w }); t += dur + GAP;
  });
  const END = +(t - GAP + 1.0).toFixed(2); const at = (n) => segs.find((s) => s.scene === n);
  const music = path.join(work, 'music.wav'), sfx = path.join(work, 'sfx.wav');
  sh('python3', [path.join(HERE, '..', 'score.py'), String(segs[1].start), String(at('cta').start), String(END), music]);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => { throw e; });
  await pg.goto('file://' + path.join(HERE, 'after10.html'));
  await pg.evaluate(async ([d, l, s, e]) => window.init(d, l, s, e), [data, lang, segs.map(({ wav, ...s }) => s), END]);
  await pg.waitForTimeout(300);
  const fr = path.join(work, 'fr'); fs.mkdirSync(fr, { recursive: true }); const N = Math.round(END * 30);
  for (let i = 0; i < N; i++) { await pg.evaluate((x) => window.setT(x), i / 30); await pg.screenshot({ path: path.join(fr, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }); }
  await pg.evaluate(() => window.thumb()); await pg.waitForTimeout(200);
  fs.mkdirSync(outDir, { recursive: true });
  await pg.screenshot({ path: path.join(outDir, `${base}-thumb.jpg`), type: 'jpeg', quality: 92 });
  await b.close();
  // Sounds: a whoosh into each path, a pop as each job appears (same timing as after10.html)
  const ev = [`thud@${V0}`, `ding@${(V0 + 1.2).toFixed(2)}`];
  segs.slice(1).forEach((s) => ev.push(`whoosh@${(s.start - 0.3).toFixed(2)}`));
  segs.filter((s) => data.lanes.some((l) => l.id === s.scene)).forEach((s) => [0, 1, 2].forEach((j) =>
    ev.push(`pop@${(s.start + Math.min(0.6 + j * Math.max(0.5, (s.dur - 1.4) / 3), s.dur - 0.3)).toFixed(2)}`)));
  ev.push(`ding@${(at('cta').start + 0.9).toFixed(2)}`, `pop@${(at('cta').start + 1.0).toFixed(2)}`);
  sh('python3', [path.join(LIVELY, 'sfx.py'), sfx, String(END), ...ev]);
  // Mix: voice over music that ducks under it, plus the effects (as in lively.cjs).
  const ins = segs.flatMap((s) => ['-i', s.wav]); const n = segs.length;
  const vv = segs.map((s, i) => `[${i + 3}]adelay=${Math.round(s.start * 1000)}|${Math.round(s.start * 1000)},aresample=44100[s${i}]`).join(';');
  const mp4 = path.join(outDir, `${base}.mp4`);
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', path.join(fr, '%04d.jpg'), '-i', music, '-i', sfx, ...ins, '-filter_complex',
    `${vv};${segs.map((_, i) => `[s${i}]`).join('')}amix=inputs=${n}:normalize=0,pan=stereo|c0=c0|c1=c0,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.6,apad,asplit[v1][sc];` +
    `[1]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=450[duck];[2]aresample=44100,pan=stereo|c0=c0|c1=c0,volume=0.35[fx];` +
    `[duck][v1][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5,atrim=0:${END}[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(END), '-movflags', '+faststart', mp4]);
  fs.rmSync(work, { recursive: true, force: true });
  fs.writeFileSync(path.join(outDir, `${base}.txt`), upload(lang));
  console.log(`rendered ${mp4} (${END} s)`);
})();

function upload(l) {
  const te = l === 'te';
  return [
    'TITLE', te ? '10th తర్వాత ఏ కోర్సు బెస్ట్? AI యుగంలో Inter, IIIT, Polytechnic, ITI' : 'After 10th which course is best in the AI era? Inter MPC, BiPC, IIIT, Polytechnic, ITI', '',
    'DESCRIPTION',
    te ? 'టెన్త్ తర్వాత 7 దారులు: ఇంటర్ MPC, BiPC, MEC/CEC, HEC, RGUKT IIIT, పాలిటెక్నిక్, ITI. ప్రతి దారి ఎక్కడికి వెళ్తుంది, AI వల్ల ఏ ఉద్యోగాలు పెరుగుతున్నాయి, ఏవి తగ్గుతున్నాయి అనేది ఒకే మ్యాప్‌లో.'
      : 'The 7 paths after 10th on one map: Inter MPC, BiPC, MEC/CEC, HEC, RGUKT IIIT, Polytechnic and ITI. Where each leads, and which jobs AI is growing, changing or shrinking (World Economic Forum Future of Jobs Report 2025).', '',
    `Full free map with skills to learn for each path: https://margdisha.com/after-10th`,
    'More free updates: https://margdisha.com', '',
    'MargDisha is free guidance. Always check the official admission notification before applying.', '',
    'Subscribe for a new official update every day: https://www.youtube.com/@margdishaindia?sub_confirmation=1', '',
    te ? '#After10th #CareerGuidanceTelugu #MargDisha' : '#After10th #CareerGuidance #MargDisha', '',
    'TAGS', 'MargDisha, after 10th, after 10th courses, career after 10th, AI jobs, Inter MPC, BiPC, polytechnic, ITI, RGUKT IIIT, POLYCET, career guidance Telugu', '',
    'PINNED COMMENT (post it after uploading, then pin it)',
    te ? 'మీరు ఏ దారి ఎంచుకున్నారు? కామెంట్ చేయండి 👇 పూర్తి మ్యాప్: https://margdisha.com/after-10th'
      : 'Which path are you choosing? Comment below 👇 Full map: https://margdisha.com/after-10th', '',
    'RELATED VIDEO (in the upload screen)', 'Your after-10th route map long video (route10).', ''].join('\n');
}
