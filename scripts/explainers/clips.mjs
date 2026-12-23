// Shorts cut from the long explainer videos: each long video gives 3 vertical Shorts (about 40 seconds),
// one part each (who can apply, how to apply, mistakes to avoid...), re-drawn in 9:16 with the same narration
// and a new hook. The end of each Short sends viewers to the full video. Nothing is uploaded to YouTube.
// Input:  explainer-out/made.json + explainer-out/<topic>/{job.json, v01.wav...} (right after a render), or
//         FROM=<release tag>,<release tag> to cut Shorts from long videos already published (narration re-recorded).
// Output: scripts/ad/guides/clip-<topic>-<n>.json, clips-work/clip-<topic>-<n>/ (voice, picture, .txt) and clips-out/made.json.
// Env: VERTEX_API_KEY, GOOGLE_TTS_API_KEY, GH_TOKEN (for FROM), COUNT (Shorts per video, default 3),
//      FAKE=1 for a local test without Google (simple hooks, silent voice).
import { mkdirSync, writeFileSync, readFileSync, existsSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pinnedComment, photo, themeFor } from '../shorts/lively/build.mjs';

const VKEY = process.env.VERTEX_API_KEY, TTS = process.env.GOOGLE_TTS_API_KEY, GH = process.env.GH_TOKEN;
const REPO = process.env.GITHUB_REPOSITORY || 'saicharan-dotnet/margdisha';
const VOICE = process.env.VOICE || 'en-IN-Chirp3-HD-Kore';
const COUNT = Number(process.env.COUNT || 3);
const FAKE = !!process.env.FAKE;
const OUT = 'explainer-out';
const TOPICS = JSON.parse(readFileSync(new URL('./topics.json', import.meta.url), 'utf8'));
const GUIDE_LINKS = JSON.parse(readFileSync(new URL('../shorts/guide-links.json', import.meta.url), 'utf8'));
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const cut = (s, n) => { s = String(s ?? '').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
const tidy = (s) => String(s).replace(/Marg Disha dot com/gi, 'margdisha.com').replace(/Marg Disha/g, 'MargDisha');

// Parts that make a good stand-alone Short, best first. "Latest notices" parts are left out: they date quickly.
const PRIORITY = [/who can apply|eligib|qualification/i, /mistake/i, /how to apply|apply online|step by step|application process|application/i, /age/i,
  /selection|stage|counsel|interview|physical/i, /subject|syllabus|pattern|conducted|paper/i, /tip|prepar|study/i, /document/i];
export function pickParts(scenes, n = COUNT) {
  const body = scenes.map((s, i) => ({ ...s, i })).filter((s) => s.type !== 'title' && s.type !== 'end' && s.h && !/latest|notice|update/i.test(s.h) && words(s.say) >= 25 && words(s.say) <= 130);
  const out = [];
  for (const re of PRIORITY) { const s = body.find((x) => re.test(x.h) && !out.includes(x)); if (s) out.push(s); if (out.length >= n) break; }
  for (const s of body) { if (out.length >= n) break; if (!out.includes(s)) out.push(s); }
  return out.slice(0, n).sort((a, b) => a.i - b.i);
}

// The long video's narration file (explainer-<topic>-script.txt) back into scenes.
export function parseScript(txt) {
  return txt.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => {
    const [head, ...rest] = b.split('\n'); const h = head.replace(/^\[[\d:]+\]\s*/, '').trim(); const say = rest.join(' ').trim();
    return { type: /^introduction$/i.test(h) ? 'title' : /^end$/i.test(h) ? 'end' : 'points', h, say };
  });
}

const MODELS = (process.env.TEXT_MODELS || 'gemini-3-flash-preview,gemini-3.0-flash,gemini-2.5-flash,gemini-2.5-flash-lite,gemini-2.0-flash-001').split(',');
async function gemini(prompt) {
  const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } };
  for (let i = 0; i < 6; i++) {
    const res = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/${MODELS[0]}:generateContent?key=${VKEY}`,
      { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (res.status === 404 && MODELS.length > 1) { MODELS.shift(); i--; continue; }
    const j = await res.json().catch(() => ({}));
    const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (txt) { try { return JSON.parse(txt.replace(/^```json|```$/g, '')); } catch { console.log('  bad JSON', txt.slice(0, 200)); } }
    else console.log('  gemini', res.status, JSON.stringify(j.error?.message ?? '').slice(0, 160));
    await new Promise((ok) => setTimeout(ok, res.status === 429 ? 30000 : 3000));
  }
  return null;
}

async function speak(text, file) {
  if (FAKE) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(Math.max(1.5, words(text) / 2.6)), file]); return; }
  const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${TTS}`, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: { languageCode: 'en-IN', name: VOICE }, audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 } }) });
  const j = await r.json().catch(() => ({}));
  if (!j.audioContent) throw new Error(`tts ${r.status} ${JSON.stringify(j.error?.message ?? '').slice(0, 160)}`);
  writeFileSync(file, Buffer.from(j.audioContent, 'base64'));
}

function prompt(job, parts) {
  return `You turn parts of a long YouTube explainer video about ${job.name} into vertical YouTube Shorts for MargDisha, a free Indian website for students and job seekers.
Each Short is: a hook (2 to 4 seconds), then the part's narration exactly as written below, then an ending that sends viewers to the full video.
Use ONLY the facts in each part's narration. Never invent numbers, dates, fees, vacancies or rules. Do not add a year unless the narration has it.
Today is ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}.

${parts.map((p, i) => `PART ${i + 1}: ${p.h}\n${p.say}`).join('\n\n')}

Return JSON {"clips": [...]} with one object per part, in the same order:
- hook_h: the opening headline on screen, at most 40 characters, naming ${job.name} and what the viewer will learn (a question or a sharp promise, e.g. "Can you apply for NEET UG?", "5 NEET mistakes that cost seats")
- hook_item: one line under it, at most 55 characters
- hook_say: the first spoken line, at most 16 words, starting with the hook; no greeting and no channel name
- card_h: the part's title on screen, at most 28 characters
- items: 3 or 4 short lines (at most 46 characters each) with the key facts of the part, in the order the narration says them
- youtube_title: at most 70 characters, starting with the exact words a student would search (e.g. "NEET UG Eligibility | Who Can Apply, Age and Subjects"); no hashtags, no emojis, no clickbait
- summary: two sentences for the description, facts only from the part
- pinned_comment: one friendly question, at most 110 characters, ending with 👇
- hashtags: exactly 3 hashtags without #, most specific first
- tags: 6 to 10 short search tags without #, including MargDisha
- thumb_big: the thumbnail's big words, 1 to 3 words, at most 14 characters, naming what the Short covers (e.g. "WHO CAN APPLY", "5 MISTAKES", "HOW TO APPLY")
- thumb_chips: 2 or 3 thumbnail labels, at most 16 characters each, with key facts from the part (e.g. "Any degree", "Age 21-44"); numbers only if the narration has them
Also return, outside "clips", "photo": one sentence describing a real workplace or exam scene for ${job.name} in India for a background photo (people at work or candidates, no text).`;
}

function guideFor(job) {
  // the topic's own page first: a title rule alone sent APPSC Group 2 to the TGPSC Group 2 page
  const r = GUIDE_LINKS.find((x) => x.route.endsWith('/' + job.id)) || GUIDE_LINKS.find((x) => x.title && new RegExp(x.title, 'i').test(job.name));
  return r ? `https://margdisha.com/${r.route}` : '';
}

// A file from a long video's release, in this repo (older ones) or the private videos repo (VIDEO_REPO, VIDEOS_TOKEN).
async function ghAsset(tag, suffix) {
  for (const [repo, tok] of [[REPO, GH], [process.env.VIDEO_REPO, process.env.VIDEOS_TOKEN]].filter(([r, t]) => r && t)) {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, { headers: { authorization: `Bearer ${tok}`, accept: 'application/vnd.github+json' } });
    if (!r.ok) continue;
    const rel = await r.json(); const a = (rel.assets || []).find((x) => x.name.endsWith(suffix));
    if (!a) continue;
    const d = await fetch(a.url, { headers: { authorization: `Bearer ${tok}`, accept: 'application/octet-stream' } });
    return d.ok ? d.text() : '';
  }
  return '';
}

// A long video already published: its scenes from the narration file, the rest from topics.json and the .txt.
export async function jobFromRelease(tag) {
  const id = tag.replace(/^explainer-/, '').replace(/-\d{8}-\d{4}$/, '');
  const t = TOPICS.find((x) => x.id === id); if (!t) throw new Error(`unknown topic ${id}`);
  const script = await ghAsset(tag, '-script.txt'); if (!script) throw new Error(`${tag} has no -script.txt`);
  const txt = await ghAsset(tag, `explainer-${id}.txt`);
  const url = /Official website: (\S+)/.exec(txt)?.[1] || '';
  return { id, name: t.name, bg: t.bg, url, scenes: parseScript(script), wavDir: null };
}

export async function makeTopic(job) {
  const parts = pickParts(job.scenes);
  if (!parts.length) { console.log(`- ${job.id}: no part fits a Short`); return null; }
  console.log(`- ${job.id}: ${parts.map((p) => p.h).join(' / ')}`);
  const g = FAKE ? { clips: parts.map((p) => ({ hook_h: `${job.name}: ${p.h}`, hook_item: 'Explained in 40 seconds', hook_say: `${job.name}: ${p.h}, explained in forty seconds.`, card_h: p.h, items: (p.items?.length ? p.items : p.say.split(/(?<=\.)\s+/).slice(0, 3)), youtube_title: `${job.name} ${p.h}`, summary: p.say.split(/(?<=\.)\s+/).slice(0, 2).join(' '), pinned_comment: 'Any doubts? Ask below 👇', hashtags: ['Test'], tags: ['MargDisha'] })) } : await gemini(prompt(job, parts));
  if (!Array.isArray(g?.clips) || g.clips.length < parts.length) { console.log('  script came back incomplete, skipped'); return null; }
  const bg = String(job.bg || 'bg-exam').replace(/^bg-/, '');
  const guide = guideFor(job);
  // Board thumbnails like the daily Shorts (user, 23 Dec 2026: clip thumbnails still had the old style):
  // a scene photo for the exam on top, the cut-out girl below, topic badge, headline, big words and chips.
  mkdirSync('clips-work', { recursive: true });
  const scene = path.resolve(`clips-work/${job.id}-scene.png`);
  if (FAKE || !VKEY || !(g.photo && await photo(g.photo, scene).catch(() => false))) copyFileSync(`scripts/shorts/bg/bg-${bg}.jpg`, scene);
  const topic = cut(String(job.name || '').replace(/^APPSC\b/i, 'AP').replace(/^TGPSC\b/i, 'TG').replace(/^TSPSC\b/i, 'TS').toUpperCase(), 16);
  const LIVELY = path.resolve('scripts/shorts/lively/photos');
  const clips = [];
  for (const [k, p] of parts.entries()) {
    const c = g.clips[k]; if (!c?.hook_h || !c?.hook_say) continue;
    const name = `clip-${job.id}-${k + 1}`;
    const items = (Array.isArray(c.items) && c.items.length >= 2 ? c.items : p.items || []).slice(0, 4).map((x) => cut(x, 50));
    const endSay = `Watch the full ${job.name} guide on our channel. Subscribe to Marg Disha for every new notification.`;
    const script = {
      title: cut(c.youtube_title, 70), short: true, icon: '🎓',
      scenes: [
        { type: 'hook', bg, h: cut(c.hook_h, 44), items: [cut(c.hook_item, 60)], say: c.hook_say, sub: tidy(c.hook_say), tag: cut(job.name, 20) },
        { type: 'card', bg, flag: '📋', num: '💡', h: cut(c.card_h || p.h, 28), items, say: p.say, sub: tidy(p.say) },
        { type: 'end', bg, h: 'Full video on our channel', items: ['Subscribe for every new notification'], say: endSay, sub: tidy(endSay) },
      ],
    };
    writeFileSync(`scripts/ad/guides/${name}.json`, JSON.stringify(script, null, 1));
    const W = `clips-work/${name}`; mkdirSync(`${W}/bg`, { recursive: true });
    await speak(script.scenes[0].say, `${W}/v01-f.wav`);
    const longWav = job.wavDir && `${job.wavDir}/v${String(p.i + 1).padStart(2, '0')}.wav`;
    if (longWav && existsSync(longWav)) copyFileSync(longWav, `${W}/v02-f.wav`); else await speak(p.say, `${W}/v02-f.wav`);
    await speak(endSay, `${W}/v03-f.wav`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `scripts/shorts/bg/bg-${bg}.jpg`, `${W}/bg/${bg}.png`]);
    const tags = ['MargDisha', ...(c.tags || []).filter((t) => !/^margdisha$/i.test(t))].slice(0, 10).join(', ');
    const hashtags = [...new Set([...(c.hashtags || []).map((h) => String(h).replace(/[^A-Za-z0-9]/g, '')).filter((h) => h && !/^margdisha$/i.test(h)).slice(0, 3), 'MargDisha'])].map((h) => '#' + h).join(' ');
    writeFileSync(`${W}/${name}.txt`, ['TITLE', cut(c.youtube_title, 70), '', 'DESCRIPTION', cut(c.summary, 450), '',
      `Watch the full ${job.name} guide (eligibility, exam pattern, how to apply) on our channel: https://www.youtube.com/@margdishaindia/videos`,
      ...(guide ? [`Read the full guide: ${guide}`] : []), ...(job.url ? [`Official website: ${job.url}`] : []), 'More free updates: https://margdisha.com', '',
      'MargDisha is free and links you to the official websites. Rules change every year, so always read the latest official notification. We do not guarantee selection or admission.', '',
      'Subscribe for every new notification, explained free: https://www.youtube.com/@margdishaindia?sub_confirmation=1', '', hashtags, '',
      'TAGS', tags, '', 'PINNED COMMENT (post it after uploading, then pin it)', pinnedComment(c.pinned_comment), '',
      'RELATED VIDEO (in the upload screen)', `Pick the long ${job.name} explainer video, so viewers can go from this Short to the full video.`, ''].join('\n'));
    writeFileSync(`${W}/thumb-spec.json`, JSON.stringify([{ name: `${name}-thumb`, style: 'board', photo: scene, person: `${LIVELY}/girl-cut.png`, full: true, lang: 'en',
      pal: themeFor(job.id), topic, head: cut(c.hook_h, 40), value: cut(String(c.thumb_big || c.card_h || p.h).toUpperCase(), 14), unit: '',
      chips: (Array.isArray(c.thumb_chips) ? c.thumb_chips : []).map((x) => cut(x, 16)).filter(Boolean).slice(0, 3), last: '' }]));
    clips.push({ name, work: W, title: script.title });
  }
  return clips.length ? { topic: job.id, name: job.name, clips } : null;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  mkdirSync('clips-out', { recursive: true }); mkdirSync('scripts/ad/guides', { recursive: true });
  const jobs = [];
  if (process.env.FROM) {
    for (const tag of process.env.FROM.split(',').map((x) => x.trim()).filter(Boolean)) {
      try { jobs.push(await jobFromRelease(tag)); } catch (e) { console.log(`- ${tag}: ${e.message}`); }
    }
  } else if (existsSync(`${OUT}/made.json`)) {
    for (const id of JSON.parse(readFileSync(`${OUT}/made.json`, 'utf8'))) {
      const f = `${OUT}/${id}/job.json`; if (!existsSync(f) || !existsSync(`${OUT}/explainer-${id}.mp4`)) continue;
      jobs.push({ ...JSON.parse(readFileSync(f, 'utf8')), wavDir: `${OUT}/${id}` });
    }
  }
  const made = [];
  for (const j of jobs) { try { const m = await makeTopic(j); if (m) made.push(m); } catch (e) { console.log(`  failed: ${e.message}`); } }
  writeFileSync('clips-out/made.json', JSON.stringify(made, null, 1));
  console.log(`${made.reduce((n, m) => n + m.clips.length, 0)} Shorts to render from ${made.length} long videos.`);
}
