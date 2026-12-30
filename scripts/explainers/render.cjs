// Long explainer videos, step 2: render each job in explainer-out/ to a 16:9 MP4 (4K by default) with the female
// voiceover and original music, plus a 1280x720 thumbnail and a .txt with the YouTube title, description, chapters and tags.
// Frames are drawn by explainer.html in headless Chromium, split between WORKERS processes, and piped straight into ffmpeg.
// Env: SCALE=2 (3840x2160) or 1 (1920x1080), WORKERS=4, ONLY=<topic id>, FPS=30.
const { chromium } = require('playwright');
const { orgFor } = require('../shorts/logos/logos.cjs');
const fs = require('fs'); const path = require('path'); const { execFileSync, spawn } = require('child_process');
const OUT = path.resolve(process.env.OUT || 'explainer-out'); const HERE = __dirname;
const SCALE = Number(process.env.SCALE || 2); const WORKERS = Number(process.env.WORKERS || 4); const FPS = Number(process.env.FPS || 30);
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26 }).toString().trim();
const dur = (f) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

async function renderRange(G, TL, from, to, file) {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: SCALE });
  await pg.addInitScript((d) => { window.G = d.G; window.TL = d.TL; }, { G, TL });
  await pg.goto('file://' + path.join(HERE, 'explainer.html'));
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(600);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', SCALE > 1 ? 'veryfast' : 'medium', '-crf', '16', '-tune', 'animation', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, bad) => ff.on('close', (c) => (c === 0 ? ok() : bad(new Error('ffmpeg exited ' + c)))));
  for (let i = from; i < to; i++) {
    await pg.evaluate((t) => window.setT(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once('drain', ok));
  }
  ff.stdin.end(); await done; await b.close();
}

async function thumbnail(job, cover, logo, file) {
  const T = job.thumb; const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const big = T.top.length > 11 ? 120 : 150;
  const tmp = file.replace(/\.jpg$/, '.html');
  fs.writeFileSync(tmp, `<html><head><link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:1280px;height:720px;overflow:hidden;background:#071a18;font-family:'Inter Display','Inter',sans-serif;color:#fff}
#bg{position:absolute;left:660px;top:0;width:620px;height:720px;background:url('${cover}') 50% 66%/cover}
#sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,20,18,1) 0%,rgba(5,20,18,1) 51%,rgba(5,20,18,.55) 60%,rgba(5,20,18,0) 72%)}
.t{position:absolute;left:56px;top:54px;width:860px}.k{display:flex;align-items:center;gap:16px;font-weight:900;font-size:42px}.k img{width:64px;height:64px;border-radius:16px}
h1{margin-top:44px;font-weight:900;font-size:${big}px;line-height:.95;letter-spacing:-4px;text-shadow:0 6px 30px rgba(0,0,0,.8)}
h2{display:inline-block;margin-top:26px;font-weight:900;font-size:84px;line-height:1;letter-spacing:-2px;color:#2a1800;background:linear-gradient(160deg,#fff1b8,#ffd567 40%,#f0a830);padding:10px 30px 16px;border-radius:22px;box-shadow:0 0 50px rgba(255,190,60,.55);transform:rotate(-2deg)}
</style></head><body><div id="bg"></div><div id="sh"></div><div class="t"><div class="k"><img src="${logo}">MargDisha</div><h1>${esc(T.top)}</h1><h2>${esc(T.bottom)}</h2>
</div></body></html>`);
  await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); fs.rmSync(tmp); await p.screenshot({ path: file, type: 'jpeg', quality: 92 }); await b.close();
}

// New thumbnail (Dec 2026, the user's JNVST style): a made-for-this-video photo with a smiling person on the right,
// a big yellow title, a white line, a red ribbon with one key fact and a framed inset photo (thumb-long.html).
// Falls back to the older thumbnail when the pictures cannot be made.
async function picture(idea, aspect, file) {
  if (!process.env.VERTEX_API_KEY || !idea) return false;
  const prompt = `Photorealistic ${aspect === '16:9' ? 'wide 16:9' : '4:3'} photo, bright natural daylight: ${idea}. ${aspect === '16:9' ? 'The top-left area is calm (sky, trees or a plain wall), slightly darker, with nothing important in it. ' : ''}Real place in India, natural people. No text, no letters, no signboards, no flags, no national emblem or Ashoka lion capital, no logos.`;
  // the last try uses a plain, safe idea in case the written one was refused
  const safe = aspect === '16:9' ? 'a bright Indian government office campus with green lawns and a clear sky, no people close to the camera'
    : 'young Indian candidates writing an exam at desks in a bright exam hall';
  for (let i = 0; i < 4; i++) {
    const pr = i < 3 ? prompt : prompt.replace(idea, safe);
    const r = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash-image:generateContent?key=${process.env.VERTEX_API_KEY}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(120000),
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: pr }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: aspect } } }) })
      .catch((e) => ({ status: 0, json: async () => ({ error: { message: e.message } }) }));
    const j = await r.json().catch(() => ({}));
    const img = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (img) { fs.writeFileSync(file, Buffer.from(img, 'base64')); return true; }
    console.log(`  thumbnail picture: ${r.status} ${JSON.stringify(j.error?.message ?? j.promptFeedback ?? j.candidates?.[0]?.finishReason ?? j.candidates?.[0]?.content?.parts?.[0]?.text ?? '').slice(0, 200)}`);
    await new Promise((d) => setTimeout(d, r.status === 429 ? 60000 : 5000));
  }
  return false;
}
async function thumbnailNew(job, dir, logo, file) {
  const T = job.thumb; const photo = path.join(dir, 'thumb-photo.png'), inset = path.join(dir, 'thumb-inset.png');
  if (!(await picture(T.photo, '16:9', photo))) return false;
  const hasInset = await picture(T.inset, '4:3', inset);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  // the "board" style (user, 10 Dec 2026, like the Telugu job channels) when the script gave a headline for it
  if (T.head) {
    await p.goto('file://' + path.resolve(HERE, '../shorts/lively/thumb-board.html'));
    const org = orgFor(T.top, job.title, job.topic); const F = (f) => (f ? 'file://' + path.resolve(f) : '');
    await p.evaluate((o) => window.setup(o), { org: org ? { img: F(org.img), seal: org.seal } : null, inset: F(org?.inset), wide: true, full: true, photo: 'file://' + photo, person: 'file://' + path.resolve(HERE, '../shorts/lively/photos/girl-cut.png'), lang: 'en', pal: 'electric', topic: T.top, head: T.head,
      value: T.value || T.bottom || '', unit: T.value ? (T.unit || 'Posts') : '', chips: T.chips?.length ? T.chips : (T.ribbon ? T.ribbon.split(' • ') : []), last: '' });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: file, type: 'jpeg', quality: 92 }); await b.close();
    return true;
  }
  await p.goto('file://' + path.join(HERE, 'thumb-long.html'));
  await p.evaluate((o) => window.setup(o), { photo: 'file://' + photo, inset: hasInset ? 'file://' + inset : '', logo, t1: T.top, t2: T.bottom || 'Complete Guide', ribbon: T.ribbon || '',
    rib: [40, 300], ins: [380, 392, 420, 300], maxw: 800 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: file, type: 'jpeg', quality: 92 }); await b.close();
  return true;
}

function description(job, TL) {
  // YouTube chapters: start at 0:00, at least 3, each at least 10 seconds long.
  const ch = [[0, 'Introduction']];
  job.scenes.forEach((s, i) => { if (s.type === 'title' || s.type === 'end') return; const at = Math.max(0, TL.v[i][0] - 0.45);
    if (at - ch[ch.length - 1][0] >= 10) ch.push([at, s.h]); });
  const lines = [job.summary, 'Subscribe for every new notification, explained free: https://www.youtube.com/@margdishaindia?sub_confirmation=1', ''];
  if (ch.length >= 3) lines.push('Chapters', ...ch.map(([t, h]) => `${mmss(t)} ${h}`), '');
  lines.push(`Official website: ${job.url}`);
  if (job.trigger) lines.push(`New official notice: ${job.trigger.title}`, job.trigger.url);
  const more = job.notices.filter((n) => !job.trigger || n.url !== job.trigger.url).slice(0, 4);
  if (more.length) lines.push('', 'Latest official notices', ...more.map((n) => `- ${n.title}: ${n.url}`));
  lines.push('', 'Free updates on exams, jobs, admissions and scholarships: https://margdisha.com', '',
    'MargDisha is free and links you to the official websites. Dates, fees and rules change every year, so always read the latest official notification before applying. We do not guarantee selection.', '',
    // YouTube shows the first three hashtags above the title, so the most specific ones go first.
    [...new Set([...(job.hashtags || []), 'MargDisha'])].map((h) => '#' + h).join(' '));
  return lines.join('\n');
}

(async () => {
  let made = JSON.parse(fs.readFileSync(path.join(OUT, 'made.json'), 'utf8'));
  if (process.env.ONLY) made = made.filter((m) => m === process.env.ONLY);
  if (!made.length) { console.log('Nothing to render.'); return; }
  const logo = 'file://' + path.resolve(HERE, '../shorts/logo.png');
  for (const id of made) {
    const dir = path.join(OUT, id); const job = JSON.parse(fs.readFileSync(path.join(dir, 'job.json'), 'utf8'));
    const bgf = path.resolve(HERE, '../shorts/bg', `${job.bg}.jpg`);
    const cover = 'file://' + (fs.existsSync(bgf) ? bgf : path.resolve(HERE, '../shorts/bg/bg-exam.jpg'));
    // Voice timings: each scene's line starts after the previous one plus a short pause.
    const v = []; let t = 0.35; // the narrator starts at once: the payoff is in the first seconds
    job.scenes.forEach((s, i) => { const d = dur(path.join(dir, `v${String(i + 1).padStart(2, '0')}.wav`)); v.push([+t.toFixed(3), +d.toFixed(3)]); t += d + (i === 0 ? 1.4 : 0.9); });
    const END = +(v[v.length - 1][0] + v[v.length - 1][1] + 7).toFixed(2); // the end screen needs the last 20 seconds
    const TL = { v, end: END };
    // A dark, blurred copy of the picture for the background (drawn once here; a CSS blur on every frame is slow).
    const blur = path.join(dir, 'blur.jpg');
    sh('ffmpeg', ['-v', 'error', '-y', '-i', cover.replace('file://', ''), '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,gblur=sigma=40,eq=brightness=-0.12:saturation=1.2,colorlevels=romax=0.42:gomax=0.42:bomax=0.42', '-q:v', '3', blur]);
    // Each part shows a different picture, so a long video does not sit on one image: the topic's own picture first,
    // then general exam and job pictures (school pictures for school admissions).
    const pool = [job.bg, ...(job.kind === 'school' ? ['bg-school', 'bg-school2', 'bg-exam', 'bg-result'] : ['bg-examhall', 'bg-job', 'bg-exam', 'bg-admit', 'bg-result', 'bg-answerkey'])]
      .filter((b, i, a) => a.indexOf(b) === i && fs.existsSync(path.resolve(HERE, '../shorts/bg', `${b}.jpg`)));
    let k = 0; job.scenes.forEach((s) => { if (s.type !== 'title' && s.type !== 'end') s.pic = 'file://' + path.resolve(HERE, '../shorts/bg', `${pool[k++ % pool.length]}.jpg`); });
    const G = { ...job, cover, logo, blur: 'file://' + blur };
    const N = Math.ceil(END * FPS); const per = Math.ceil(N / WORKERS);
    console.log(`${id}: ${mmss(END)} long, ${N} frames at ${1920 * SCALE}x${1080 * SCALE}, ${WORKERS} workers`);
    const t0 = Date.now();
    const segs = [...Array(WORKERS)].map((_, w) => path.join(dir, `seg${w}.mp4`));
    await Promise.all(segs.map((f, w) => renderRange(G, TL, w * per, Math.min(N, (w + 1) * per), f)));
    console.log(`  frames done in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
    // Music under the voice, ducked while she speaks.
    const music = path.join(dir, 'music.wav');
    sh('python3', [path.resolve(HERE, '../shorts/score.py'), String(Math.max(0.5, v[1][0] - 0.5)), String(v[v.length - 1][0] - 0.4), String(END), music]);
    const ins = [], f = []; let L = '';
    v.forEach(([st], i) => { ins.push('-i', path.join(dir, `v${String(i + 1).padStart(2, '0')}.wav`)); const ms = Math.round(st * 1000);
      f.push(`[${i + 1}:a]aresample=48000,adelay=${ms}|${ms},aformat=channel_layouts=stereo[d${i}]`); L += `[d${i}]`; });
    const audio = path.join(dir, 'audio.wav');
    sh('ffmpeg', ['-v', 'error', '-y', '-i', music, ...ins, '-filter_complex',
      `${f.join(';')};${L}amix=inputs=${v.length}:normalize=0,highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.5[vo];[vo]apad=whole_dur=${END},asplit[vo1][vo2];[0:a]aresample=48000,volume=0.3[mu];[mu][vo1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck];[duck][vo2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5,atrim=0:${END}[out]`,
      '-map', '[out]', '-ar', '48000', audio]);
    fs.writeFileSync(path.join(dir, 'segs.txt'), segs.map((s) => `file '${s}'`).join('\n'));
    const mp4 = path.join(OUT, `explainer-${id}.mp4`);
    sh('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'segs.txt'), '-i', audio, '-map', '0:v', '-map', '1:a',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
    segs.forEach((s) => fs.rmSync(s, { force: true }));
    const thumbFile = path.join(OUT, `explainer-${id}-thumb.jpg`);
    if (!(await thumbnailNew(job, dir, logo, thumbFile).catch((e) => { console.log(`  new thumbnail failed: ${e.message}`); return false; }))) await thumbnail(job, cover, logo, thumbFile);
    fs.writeFileSync(path.join(OUT, `explainer-${id}.txt`), `TITLE\n${job.title}\n\nDESCRIPTION\n${description(job, TL)}\n\nTAGS\n${job.tags.join(', ')}\n\nPINNED COMMENT (post it after uploading, then pin it)\n${job.pinned}\n\nEND SCREEN (YouTube Studio > Editor > End screen, last 20 seconds, ${mmss(Math.max(0, END - 20))} to ${mmss(END)})\nPut the Subscribe button and one video on the RIGHT half of the screen (the left half shows the MargDisha logo). Video: your newest Short or long video on ${job.name}, otherwise "Best for viewer".\n`);
    // The narration as plain text, to check the facts quickly before uploading.
    fs.writeFileSync(path.join(OUT, `explainer-${id}-script.txt`), job.scenes.map((s, i) => `[${mmss(Math.max(0, TL.v[i][0] - 0.45))}] ${s.h || (s.type === 'title' ? 'Introduction' : 'End')}\n${s.say}`).join('\n\n') + '\n');
    console.log(`  rendered ${mp4} (${mmss(dur(mp4))}, ${(fs.statSync(mp4).size / 1e6).toFixed(0)} MB) in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
