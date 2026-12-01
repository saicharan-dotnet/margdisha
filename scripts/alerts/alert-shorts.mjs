// Automatic Shorts for official job alerts (src/data/hot-alerts.ts), run by .github/workflows/alert-shorts.yml.
//  - "new":  a Short as soon as a new official alert is added (posted in the last 2 days).
//  - "last": a "last date tomorrow" Short the day before the alert's last date (or "last date today" on the day, if missed).
// Each Short is published as its own GitHub release (the owner gets an email) and is never uploaded to YouTube.
// Run with: node --experimental-strip-types scripts/alerts/alert-shorts.mjs
// Output: alert-out/<name>.json (release info) and scripts/ad/guides/<name>.json + alert-work/<name>/ for the renderer.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { HOT_ALERTS } from '../../src/data/hot-alerts.ts';

const VKEY = process.env.VERTEX_API_KEY, TTS = process.env.GOOGLE_TTS_API_KEY, GH = process.env.GH_TOKEN, REPO = process.env.GITHUB_REPOSITORY || 'saicharan-dotnet/margdisha';
const VOICE = process.env.VOICE || 'en-IN-Chirp3-HD-Kore';
const ONLY = (process.env.ONLY || '').split(',').map((x) => x.trim()).filter(Boolean); // "id:kind" to force one, e.g. ap-police-si-constable-2026:last
const DRY = !!process.env.DRY;

// Today in India, as yyyy-mm-dd.
const ist = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
const TODAY = process.env.TODAY || ist();
const TEST = !!process.env.TODAY || !!process.env.ONLY;
const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const nice = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'UTC' });

// Shorts made by hand before this automation existed.
const DONE = new Set(JSON.parse(readFileSync(new URL('./done.json', import.meta.url), 'utf8')));
// Releases are in this repo (older ones) or in the private videos repo (VIDEO_REPO, with VIDEOS_TOKEN).
const PLACES = [[REPO, GH], [process.env.VIDEO_REPO, process.env.VIDEOS_TOKEN]].filter(([r, t]) => r && t);
async function released(tag) {
  if (DONE.has(tag)) return true;
  for (const [repo, tok] of PLACES) {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, { headers: { authorization: `Bearer ${tok}`, accept: 'application/vnd.github+json' } });
    if (r.status === 200) return true;
  }
  return false;
}

/** Which Shorts are due today. */
export function due(alerts, today) {
  const jobs = [];
  for (const a of alerts) {
    if (!a.official || a.expires < today) continue;
    const last = a.expires;
    if (a.posted <= today && a.posted >= addDays(today, -2) && last > addDays(today, 1)) jobs.push({ a, kind: 'new' });
    if (last === addDays(today, 1) || last === today) jobs.push({ a, kind: 'last', when: last === today ? 'today' : 'tomorrow' });
  }
  return jobs;
}

const BGS = [[/police|constable|\bSI\b|warder|fire/i, 'police'], [/teacher|DSC|TET|school|lecturer/i, 'teacher'], [/rail|RRB|loco/i, 'railway'], [/bank|IBPS|SBI|RBI/i, 'bank'],
  [/army|navy|air force|agniveer|defence|CAPF/i, 'defence'], [/engineer|AEE|\bAE\b|JE\b/i, 'engineer'], [/scholarship/i, 'scholarship']];
const bgFor = (a) => BGS.find(([re]) => re.test(a.company))?.[1] ?? 'job';

const MODELS = (process.env.TEXT_MODELS || 'gemini-3-flash-preview,gemini-3.0-flash,gemini-2.5-flash,gemini-2.5-flash-lite,gemini-2.0-flash-001').split(',');
async function gemini(prompt) {
  const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.3 } };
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

function prompt(a, kind, when) {
  const facts = a.roles.map((r) => `${r.title}:\n${r.points.map((p) => '- ' + p).join('\n')}`).join('\n\n');
  const angle = kind === 'last'
    ? `This is a LAST DATE reminder: the last date to apply is ${when} (${nice(a.expires)}). The hook must say the last date is ${when}. Urge viewers to apply ${when === 'today' ? 'today' : 'by tomorrow'}.`
    : `This is a NEW recruitment alert: applications are open until ${nice(a.expires)}.`;
  return `You write a 45 to 60 second vertical YouTube Short for MargDisha, a free website for Indian job seekers. ${angle}
Use ONLY these facts from the official notification. Never invent numbers, dates, fees or eligibility. Never describe the total number of posts with a word that fits only some of them (e.g. not "720 executive posts" when only 471 are executive). Today is ${nice(TODAY)} ${TODAY.slice(0, 4)}.

Recruitment: ${a.company} (${a.location})
${/fellowship|scholarship/i.test(a.company) ? 'This is a student fellowship (money for students), not a job: never mention posts or vacancies; say "fellowship" and cover the money, who can apply and how to apply.\n' : ''}${facts}

Return JSON:
- name: the recruitment in at most 20 characters (e.g. "AP DSC 2026", "AP Police 2026")
- hook_h: the opening headline, at most 40 characters${kind === 'last' ? `, containing "last date ${when}"` : ''}
- hook_item: one line under it, at most 55 characters (posts and the last date)
- hook_say: the first spoken line, at most 30 words, starting with the hook (no greeting)
- cards: 2 or 3 cards, each { h: title at most 26 characters, items: 3 or 4 lines of at most 42 characters each, say: at most 45 spoken words }, covering posts, who can apply (qualification, age, fee) and dates
- end_say: exactly "Apply on the official website, linked in the description. Subscribe to Marg Disha for daily job updates."
For every "say" field also give a matching "sub" field (hook_sub, cards[].sub, end_sub) with the same words but numbers as digits (e.g. "2,721", "₹1,000", "30 November").
In "say" fields write numbers so a voice reads them well (e.g. "two thousand seven hundred and twenty one", "one thousand rupees", "the thirtieth of November") and spell abbreviations with spaces (S G T, S C, S T, B C).
- youtube_title: at most 70 characters, starting with the search words (e.g. "AP DSC 2026 Last Date 30 November | 2,721 Teacher Posts"), no hashtags
- summary: two sentences for the description, facts only
- pinned_comment: one friendly question at most 110 characters ending with 👇
- hashtags: exactly 3 hashtags without #, most specific first
- tags: 6 to 10 short search tags without #, including MargDisha`;
}

async function speak(text) {
  const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${TTS}`, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: { languageCode: 'en-IN', name: VOICE }, audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 } }) });
  const j = await r.json().catch(() => ({}));
  if (!j.audioContent) throw new Error(`tts ${r.status} ${JSON.stringify(j.error?.message ?? '').slice(0, 160)}`);
  return Buffer.from(j.audioContent, 'base64');
}

const cut = (s, n) => { s = String(s ?? '').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };

async function make({ a, kind, when }) {
  const name = `alert-${a.id}-${kind}`;
  const g = await gemini(prompt(a, kind, when));
  if (!g?.cards?.length || !g.hook_say) { console.log(`  ${name}: script came back incomplete, skipped`); return null; }
  const bg = bgFor(a);
  const flags = ['📋', '🧑‍💼', '📅'];
  const script = {
    title: g.youtube_title, short: true, icon: kind === 'last' ? '⏰' : '🆕',
    scenes: [
      { type: 'hook', bg, h: cut(g.hook_h, 44), items: [cut(g.hook_item, 60)], say: g.hook_say, sub: g.hook_sub || g.hook_say, tag: cut(g.name, 20) },
      ...g.cards.slice(0, 3).map((c, i) => ({ type: 'card', bg, flag: flags[i], num: i + 1, h: cut(c.h, 28), items: (c.items || []).slice(0, 4).map((x) => cut(x, 46)), say: c.say, sub: c.sub || c.say })),
      { type: 'end', bg, h: 'Official link in the description', items: ['Subscribe for daily job updates'],
        say: 'Apply on the official website, linked in the description. Subscribe to Marg Disha for daily job updates.',
        sub: 'Apply on the official website, linked in the description. Subscribe to MargDisha for daily job updates.' },
    ],
  };
  writeFileSync(`scripts/ad/guides/${name}.json`, JSON.stringify(script, null, 1));
  const W = `alert-work/${name}`; mkdirSync(`${W}/bg`, { recursive: true });
  for (const [i, sc] of script.scenes.entries()) writeFileSync(`${W}/v${String(i + 1).padStart(2, '0')}-f.wav`, await speak(sc.say));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `scripts/shorts/bg/bg-${bg}.jpg`, `${W}/bg/${bg}.png`]);

  const official = a.applyUrl?.url || a.source?.url;
  const guide = guideLink(a);
  const tags = ['MargDisha', ...(g.tags || []).filter((t) => !/^margdisha$/i.test(t))].slice(0, 10).join(', ');
  const txt = ['TITLE', cut(g.youtube_title, 70), '', 'DESCRIPTION', cut(g.summary, 450), '',
    ...a.roles.flatMap((r) => [`${r.title}:`, ...r.points.map((p) => `• ${p}`), '']),
    `Apply on the official website: ${official}`, ...(guide ? [`Full guide (eligibility, exam pattern, how to apply): ${guide}`] : []), 'More free updates: https://margdisha.com', '',
    'MargDisha collects official notices and links you to the official website for free. Always read the full official notification before applying. We do not guarantee selection or admission.', '',
    'Subscribe for a new official update every day: https://www.youtube.com/@margdishaindia?sub_confirmation=1', '',
    [...new Set([...(g.hashtags || []).map((h) => String(h).replace(/[^A-Za-z0-9]/g, '')).filter((h) => h && !/^margdisha$/i.test(h)).slice(0, 3), 'MargDisha'])].map((h) => '#' + h).join(' '), '',
    'TAGS', tags, '', 'PINNED COMMENT (post it after uploading, then pin it)', cut(g.pinned_comment, 120), '',
    'RELATED VIDEO (in the upload screen)', kind === 'last' ? 'Pick the first Short you made about this recruitment.' : 'Pick your newest Short on a similar job.', ''].join('\n');
  writeFileSync(`${W}/${name}.txt`, txt);
  const label = kind === 'last' ? `⏰ Last date ${when} Short: ${a.company}` : `🆕 New job alert Short: ${a.company}`;
  return { name, tag: `${kind === 'last' ? 'alertlast' : 'alert'}-${a.id}`, title: label, work: W };
}

// Guide page for an alert: its own "guide" field, else the first title rule the notice Shorts use that matches.
const GUIDE_LINKS = JSON.parse(readFileSync(new URL('../shorts/guide-links.json', import.meta.url), 'utf8'));
function guideLink(a) {
  if (a.guide) return `https://margdisha.com/${a.guide}`;
  const r = GUIDE_LINKS.find((x) => x.title && new RegExp(x.title, 'i').test(a.company));
  return r ? `https://margdisha.com/${r.route}` : '';
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  mkdirSync('alert-out', { recursive: true });
  let jobs = due(HOT_ALERTS, TODAY);
  if (ONLY.length) jobs = ONLY.map((x) => { const [id, kind] = x.split(':'); const a = HOT_ALERTS.find((h) => h.id === id); return a && { a, kind: kind || 'new', when: a.expires === TODAY ? 'today' : 'tomorrow' }; }).filter(Boolean);
  const todo = [];
  for (const j of jobs) {
    const tag = `${j.kind === 'last' ? 'alertlast' : 'alert'}-${j.a.id}`;
    if (!TEST && await released(tag)) { console.log(`- ${tag}: already made`); continue; }
    todo.push(j); console.log(`- ${tag}: to make`);
  }
  console.log(`${todo.length} alert Shorts to make (today ${TODAY}).`);
  if (DRY) process.exit(0);
  const made = [];
  for (const j of todo) { try { const m = await make(j); if (m) made.push(m); } catch (e) { console.log(`  failed: ${e.message}`); } }
  writeFileSync('alert-out/made.json', JSON.stringify(made, null, 1));
}
