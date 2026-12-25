// RRB NTPC UG (CEN 07/2026) exam dates Short, English only (user asked 25 Dec 2026). Facts from the official RRB notice
// of 8 Dec 2026: CBT 1 on 2, 4, 5, 6, 7, 8, 9 and 11 Jan 2027; city slip 10 days before the exam; admit card 4 days before.
// Usage: node scripts/shorts/rrb-dates/rrb.cjs <voice dir with seg-N.wav> <out dir>
// Writes <out>/rrb-ntpc-ug-exam-dates.mp4, -thumb.jpg and .txt. Voices come from record.mjs (scripts/shorts/lively/voice.mjs).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const [vdir, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
const HERE = __dirname; const LIVELY = path.join(HERE, '..', 'lively');
const data = JSON.parse(fs.readFileSync(path.join(HERE, 'short.json'), 'utf8')); const job = data.en;
const base = data.id; const photo = path.join(HERE, '..', 'bg', 'bg-railway.jpg');
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
const work = path.join(outDir, `work-${base}`); fs.mkdirSync(work, { recursive: true });
(async () => {
  // Trim the silence around each voice file, then lay the segments out one after another (voice starts at once: hook first).
  const V0 = 0.1, GAP = 0.3; let t = V0; const segs = [];
  job.segments.forEach((s, i) => {
    const w = path.join(work, `v${i}.wav`);
    sh('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(vdir, `seg-${i}.wav`), '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse' + (job.speed ? `,atempo=${job.speed}` : ''), w]);
    const dur = parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]));
    segs.push({ scene: s.scene, start: t, dur, wav: w }); t += dur + GAP;
  });
  const END = +(t - GAP + 0.9).toFixed(2); const at = (n) => segs.find((s) => s.scene === n);
  const music = path.join(work, 'music.wav'), sfx = path.join(work, 'sfx.wav');
  sh('python3', [path.join(HERE, '..', 'score.py'), String(segs[1].start), String(at('cta').start), String(END), music]);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => { throw e; });
  await pg.goto('file://' + path.join(HERE, 'rrb.html'));
  await pg.evaluate(async ([d, s, e, p]) => window.init(d, s, e, p), [data, segs.map(({ wav, ...s }) => s), END, 'file://' + photo]);
  await pg.waitForTimeout(300);
  const fr = path.join(work, 'fr'); fs.mkdirSync(fr, { recursive: true }); const N = Math.round(END * 30);
  for (let i = 0; i < N; i++) { await pg.evaluate((x) => window.setT(x), i / 30); await pg.screenshot({ path: path.join(fr, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }); }
  const days = at('days'); const pops = await pg.evaluate(([s, n]) => [...Array(n).keys()].map((i) => window.dayAt(s, i, n)), [{ start: days.start, dur: days.dur }, data.days.length]);
  await b.close();
  // Sounds: a thud on the first frame, a whoosh into each scene, a pop as each exam day lights up, a ding on Subscribe
  const ev = [`thud@${V0}`, `ding@0.9`];
  segs.slice(1).forEach((s) => ev.push(`whoosh@${Math.max(0, s.start - 0.3).toFixed(2)}`));
  pops.forEach((p) => ev.push(`pop@${p.toFixed(2)}`));
  const c = at('cta'); ev.push(`ding@${(c.start + Math.min(c.dur - 0.6, 2.2)).toFixed(2)}`);
  sh('python3', [path.join(LIVELY, 'sfx.py'), sfx, String(END), ...ev]);
  // Mix: voice over music that ducks under it, plus the effects (as in lively.cjs).
  const ins = segs.flatMap((s) => ['-i', s.wav]); const n = segs.length;
  const vv = segs.map((s, i) => `[${i + 3}]adelay=${Math.round(s.start * 1000)}|${Math.round(s.start * 1000)},aresample=44100[s${i}]`).join(';');
  fs.mkdirSync(outDir, { recursive: true });
  const mp4 = path.join(outDir, `${base}.mp4`);
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', path.join(fr, '%04d.jpg'), '-i', music, '-i', sfx, ...ins, '-filter_complex',
    `${vv};${segs.map((_, i) => `[s${i}]`).join('')}amix=inputs=${n}:normalize=0,pan=stereo|c0=c0|c1=c0,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.6,apad,asplit[v1][sc];` +
    `[1]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=450[duck];[2]aresample=44100,pan=stereo|c0=c0|c1=c0,volume=0.35[fx];` +
    `[duck][v1][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5,atrim=0:${END}[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(END), '-movflags', '+faststart', mp4]);
  // Cover in the "board" style (thumb-board.html): exam name, dates as the biggest text, chips, the cut-out girl.
  const spec = path.join(work, 'thumb.json');
  fs.writeFileSync(spec, JSON.stringify([{ name: `${base}-thumb`, photo, person: path.join(LIVELY, 'photos', 'girl-cut.png'), full: true, lang: 'en', pal: 'electric', ...job.thumb }]));
  sh('node', [path.join(LIVELY, 'thumb-board.cjs'), spec, outDir]);
  fs.rmSync(work, { recursive: true, force: true });
  fs.writeFileSync(path.join(outDir, `${base}.txt`), upload());
  console.log(`rendered ${mp4} (${END} s)`);
})();

function upload() {
  return [
    'TITLE', 'RRB NTPC UG Exam Date 2026 Out | CBT 1 from 2 Jan 2027 | CEN 07/2026', '',
    'DESCRIPTION',
    'RRB NTPC Undergraduate (CEN 07/2026) CBT 1 is on 2, 4, 5, 6, 7, 8, 9 and 11 January 2027. The exam city slip opens 10 days before your own exam date, and the admit card comes 4 days before the exam (official RRB notice of 8 December 2026).', '',
    'Check your exam city and date (official RRB Secunderabad website): https://rrb.indianrailways.gov.in/secunderabad',
    'More free updates: https://margdisha.com', '',
    'MargDisha collects official notices and links you to the official website for free. Always read the full official notice. We do not guarantee selection.', '',
    'Subscribe for a new official update every day: https://www.youtube.com/@margdishaindia?sub_confirmation=1', '',
    '#RRBNTPC #RRBNTPCExamDate #CEN072026 #MargDisha', '',
    'TAGS', 'MargDisha, rrb ntpc ug exam date, rrb ntpc exam date 2026, cen 07/2026 exam date, rrb ntpc undergraduate exam date, rrb ntpc city slip, rrb ntpc admit card, rrb ntpc latest news, rrb ntpc update today', '',
    'PINNED COMMENT (post it after uploading, then pin it)',
    'Which date is your RRB NTPC UG exam: 2, 4, 5, 6, 7, 8, 9 or 11 January? 👇',
    '🔔 Daily TG/AP and central job updates: subscribe to MargDisha and join our Telegram t.me/margdisha', '',
    'RELATED VIDEO (in the upload screen)', 'RRB NTPC UG Exam City Slip 2026 Out | CEN 07/2026 (the city slip Short).', ''].join('\n');
}
