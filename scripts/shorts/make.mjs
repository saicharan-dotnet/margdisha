// Daily notice Shorts, step 1: pick the newest official notices, check with Gemini that each is worth a Short,
// then prepare a lively Short in English and Telugu (scripts/shorts/lively/build.mjs). Output: shorts-out/<id>/{en,te}/.
// Facts come only from the notice title and source, plus, for a new recruitment, what the notice itself says (who can apply,
// pay, dates, documents); the script never adds dates, numbers or promises.
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { prepare, uploadText } from './lively/build.mjs';

const SB = 'https://rimsuaeqnxntgfmbicyb.supabase.co';
const PUB = 'sb_publishable_DsgrdpIRi7RHuOwtqi6RWw_vC7uRw91'; // public read key, same one the website uses
const VKEY = process.env.VERTEX_API_KEY, TTS = process.env.GOOGLE_TTS_API_KEY;
const COUNT = Number(process.env.COUNT || 3);
const DAYS = Number(process.env.DAYS || 3);
const VOICE = process.env.VOICE || 'en-IN-Chirp3-HD-Kore';
const STATE = process.env.STATE || 'state/processed.json';
const OUT = 'shorts-out'; mkdirSync(OUT, { recursive: true });
const done = new Set(existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : []);
// The common RRB website rejects direct visits to its inner getdata pages: link the RRB's own page instead (as on the site).
const openUrl = (u) => { const m = /^https:\/\/rrb\.indianrailways\.gov\.in\/getdata\?.*\bloc=([a-z]+)/i.exec(u); return m ? `https://rrb.indianrailways.gov.in/${m[1].toLowerCase()}` : u; };
const AREA = { job: 'Government jobs', school: 'School admissions', exam: 'Entrance exams', scholarship: 'Scholarships' };

const r = await fetch(`${SB}/rest/v1/official_notices?select=id,url,title,source_id,source_name,sector,area,first_seen,status&status=neq.ignored&order=first_seen.desc&limit=80`,
  { headers: { apikey: PUB, Authorization: `Bearer ${PUB}` } });
const all = r.ok ? await r.json() : [];
if (!r.ok) console.log('Could not read notices:', r.status, await r.text());
const since = Date.now() - DAYS * 864e5;
const JUNK = /^(click here|notice|notices|read more|more|download|view|new|details|apply online|login|home)\b.{0,12}$/i;
// MAIN=1: only new notices from the big exam bodies, made as soon as they appear (the notices job starts this).
const MAIN = process.env.MAIN === '1' || process.env.MAIN === 'true';
const MAIN_IDS = new Set(JSON.parse(readFileSync(new URL('../../src/notices/main-sources.json', import.meta.url), 'utf8')));
const MAIN_SINCE = Date.now() - Number(process.env.MAIN_HOURS || 12) * 36e5;
// Old news must not become a Short. A website added recently lists months of old notices that look new to us, so skip:
// - a notice whose title only mentions dates that have passed (a deadline or exam date already over),
// - a notice whose address carries an upload time (many sites name files by Unix time) more than 3 weeks ago,
// - the first batch a new source listed (src/notices/shorts-skip-before.json: source id -> time of that first run).
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
function titleDates(t) {
  const out = [];
  for (const m of t.matchAll(/\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\b/g)) out.push(Date.UTC(+m[3], +m[2] - 1, +m[1]));
  for (const m of t.matchAll(/(?:^|[^\d])([0-3]\d)([01]\d)(20\d{2})(?!\d)/g)) if (+m[2] >= 1 && +m[2] <= 12) out.push(Date.UTC(+m[3], +m[2] - 1, +m[1]));
  for (const m of t.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3})[a-z]*\.?,?\s+(20\d{2})\b/gi)) { const i = MONTHS.indexOf(m[2].toLowerCase()); if (i >= 0) out.push(Date.UTC(+m[3], i, +m[1])); }
  for (const m of t.matchAll(/\b([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(20\d{2})\b/gi)) { const i = MONTHS.indexOf(m[1].toLowerCase()); if (i >= 0) out.push(Date.UTC(+m[3], i, +m[2])); }
  return out.filter((d) => !Number.isNaN(d));
}
const DAY = 864e5;
// Three days' grace, so a press note dated yesterday is still news.
const pastOnly = (t) => { const d = titleDates(t); return d.length > 0 && d.every((x) => x < Date.now() - 3 * DAY); };
const oldFile = (u) => { const m = /(?:^|[^\d])(1[5-9]\d{8})(?!\d)/.exec(u); return !!m && +m[1] * 1000 < Date.now() - 21 * DAY && +m[1] * 1000 > Date.UTC(2017, 0, 1); };
const SKIP_BEFORE = JSON.parse(readFileSync(new URL('../../src/notices/shorts-skip-before.json', import.meta.url), 'utf8'));
const backlog = (n) => SKIP_BEFORE[n.source_id] && Date.parse(n.first_seen) <= Date.parse(SKIP_BEFORE[n.source_id]);
// How-to-fill guides and manuals are not news; they repeat the notification they belong to.
const howTo = (n) => /user[\s_-]*guide|user[\s_-]*manual|guidelines?[\s_-]*for[\s_-]*filling|how[\s_-]*to[\s_-]*apply/i.test(`${n.title} ${n.url}`);
// A MargDisha guide page for the notice's exam or job (scripts/shorts/guide-links.json, first match wins).
const GUIDE_LINKS = JSON.parse(readFileSync(new URL('./guide-links.json', import.meta.url), 'utf8'));
const guideLink = (n) => {
  const r = GUIDE_LINKS.find((x) => (!x.sources || x.sources.includes(n.source_id)) && (!x.title || new RegExp(x.title, 'i').test(n.title)));
  return r ? `https://margdisha.com/${r.route}` : '';
};
// Small notices most viewers skip (user's choice, 30 Nov 2026): corrigenda, wait lists, interaction or
// medical rules, centre changes. Shorts are kept for bigger news that many students can act on.
const minor = (n) => /corrigend|addend|errat|wait(ing)?[\s_-]*list|interaction|medical[\s_-]*exam|change[\s_-]*of[\s_-]*(exam[\s_-]*)?(centre|center|venue)|(centre|center|venue)[\s_-]*change|designation[\s_-]*of[\s_-]*senior|interview|identity[\s_-]*verification|senior[\s_-]*resident|retired[\s_-]*(engineers?|officers?|personnel|employees)|engagement[\s_-]*of[\s_-]*retired|appointment[\s_-]*orders?|posting[\s_-]*orders?|offers?[\s_-]*of[\s_-]*appointment|course[\s_-]*code|\bcourse[\s_-]*[A-Z]{2,}\d{2}_[A-Z]{2}\d+/i.test(n.title);
// (2 Jan 2027: a SWAYAM admit card for one course code got a Short twice in a week; one course is a small notice.)
// (25 Dec 2026: interview schedules for single posts, identity verification lists and contract doctor results made 4 Shorts in a day.)
// User rule (23 Dec 2026): a Short about anything outside AP and TG is made only if Andhra Pradesh and Telangana
// candidates can apply, and it must say so. 'home': an AP/TG body; 'india': a central body (open to all states);
// 'other': another state's board (KCET, MHT CET, WBJEE...), made only when Gemini says AP/TG people can apply.
const HOME_RE = /Telangana|Andhra|\b(TG|AP|TS)\b|APPSC|TGPSC/;
const CENTRAL = new Set(['UPSC', 'SSC', 'Railways', 'Banking', 'Insurance', 'PSU', 'Departments', 'Defence', 'Apprenticeship',
  'Navodaya', 'Kendriya Vidyalaya', 'Sainik', 'Military School', 'EMRS', 'School scholarship']);
const reach = (n) => ['Telangana', 'Andhra Pradesh'].includes(n.sector) || HOME_RE.test(n.source_name || '') ? 'home'
  : CENTRAL.has(n.sector) || n.source_id === 'nta' ? 'india' : 'other';
const OPEN_LINE = 'Candidates from Andhra Pradesh and Telangana can apply (open to candidates from all over India). If this notice opens applications, registrations or recruitment, say this clearly in the who scene (who.say and the place) in both languages, e.g. "Andhra Pradesh and Telangana candidates can apply" / "ఆంధ్రప్రదేశ్, తెలంగాణ అభ్యర్థులు కూడా అప్లై చేయొచ్చు".';
const stale = (n) => pastOnly(n.title) || oldFile(n.url) || backlog(n) || howTo(n) || minor(n);
// The same notice under a new link (sites like CISF change links on every visit): one Short per title per source.
// Older copies are looked up in any status, so a notice from a source's first (seeded) batch never comes back.
const tkey = (n) => `t:${n.source_id}:${(n.title || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\u0c00-\u0c7f]+/g, ' ').trim()}`;
const olderCopy = new Set();
// A burst: one source saving many notices at once means its website changed or came back after an outage
// (23 Dec 2026: joinindianarmy.nic.in returned after 4 days of errors on a new site, all 25 menu pages looked new,
// and about 12 "Important exam" releases of SSB guides and old merit lists followed). Those never become Shorts or
// app alerts; they are logged as HELD so the daily job check adds any real open recruitment among them as an alert.
const BURST = Number(process.env.BURST || 8);
const burst = new Set();
const findBursts = (rows) => {
  const bySrc = {}; for (const x of rows) (bySrc[x.source_id] ??= []).push(Date.parse(x.first_seen));
  for (const n of all) { const t = Date.parse(n.first_seen); if ((bySrc[n.source_id] || []).filter((u) => Math.abs(u - t) <= 15 * 60e3).length >= BURST) burst.add(n.id); }
};
{
  const rr = await fetch(`${SB}/rest/v1/official_notices?select=id,title,source_id,first_seen&order=first_seen.desc&limit=1500`,
    { headers: { apikey: PUB, Authorization: `Bearer ${PUB}` } }).catch(() => null);
  const rows = rr && rr.ok ? await rr.json() : [];
  const first = new Map();
  for (const x of rows) { const k = tkey(x); const f = first.get(k); if (!f || Date.parse(x.first_seen) < Date.parse(f.first_seen)) first.set(k, x); }
  for (const n of all) { const f = first.get(tkey(n)); if (f && f.id !== n.id) olderCopy.add(n.id); }
  findBursts(rows.length ? rows : all);
}
const seenTitle = new Set();
const fresh = all.filter((n) => !stale(n) && !olderCopy.has(n.id) && !burst.has(n.id) && !done.has(tkey(n)) && (!MAIN || (MAIN_IDS.has(n.source_id) && Date.parse(n.first_seen) >= MAIN_SINCE)) && !done.has(n.id) && Date.parse(n.first_seen) >= since && /^https?:\/\//.test(n.url)
  && n.title && n.title.length >= 20 && n.title.length <= 260 && !JUNK.test(n.title.trim()))
  .filter((n) => !seenTitle.has(tkey(n)) && seenTitle.add(tkey(n)));
// One per area in turn, so a day's Shorts are not all from the same site.
const byArea = {}; for (const n of fresh) (byArea[n.area] ??= []).push(n);
const picks = []; const areas = Object.keys(byArea);
while (picks.length < COUNT && areas.some((a) => byArea[a].length)) for (const a of areas) if (byArea[a].length && picks.length < COUNT) picks.push(byArea[a].shift());
// REDO=id,id remakes those notices' Shorts (for example after a design change), even if already made.
const REDO = (process.env.REDO || '').split(',').map((x) => x.trim()).filter(Boolean);
if (REDO.length) picks.splice(0, picks.length, ...all.filter((n) => REDO.includes(String(n.id))));
// CHECK=<file>: only write how many Shorts would be made, and stop (no Gemini or voice calls).
// PICKS=<file>: also save the picked notices, for the app's push alerts (scripts/app/push.mjs notices).
if (process.env.PICKS) writeFileSync(process.env.PICKS, JSON.stringify(picks));
if (process.env.CHECK) { writeFileSync(process.env.CHECK, String(picks.length)); console.log(`${picks.length} to make.`); process.exit(0); }
console.log(`${all.length} notices read, ${fresh.length} new and usable, making ${picks.length}.`);
for (const n of all.filter((x) => burst.has(x.id) && Date.parse(x.first_seen) >= Date.now() - 26 * 36e5 && x.area === 'job'))
  console.log(`- [job] ${n.title} (${n.source_name})\n  HELD (burst: ${n.source_name} saved ${BURST}+ notices at once, so its site changed or came back after an outage; add it as an official alert only if it is a real open recruitment)`);

const RULES = `You write scripts for 15-second vertical YouTube Shorts for MargDisha.com, a free Indian website that helps students and parents find school admissions, entrance exams, scholarships and government and private jobs, and links to official notices.
Use ONLY the facts in the notice title and source below. Never invent dates, numbers of posts, fees, eligibility or deadlines. Never promise selection, admission or a job. Today is ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}. Expand common abbreviations only if certain (for example SSC = Staff Selection Commission). Keep it energetic, clear Indian English.
Return JSON with:
- usable: false if the notice is about something already over (an exam, interview, deadline or event whose date in the title is before today). Otherwise true ONLY if the notice is something a student, parent or job seeker can act on: an application or registration opening, recruitment, admission, admit card, exam date or schedule, result, answer key, merit list, counselling, cut-off or scholarship. false for news stories, events, speeches, visits, awards, tenders, RTI, court cases, internal circulars, user guides or manuals on how to fill a form, menu links or unclear text. Also false for small notices most viewers would skip: corrigenda and addenda, wait lists, small changes of venue, centre or timing, and lists for a tiny group (for example senior advocate designation, departmental promotions). Results, merit lists, selection lists and answer keys from Telangana and Andhra Pradesh recruitment boards, courts and commissions (TGPSC, APPSC, TGPRB, APSLPRB, MHSRB, AP/TG High Court and district courts, DSC) ARE usable even for a few posts, because many viewers search for them
- recruitment: true if the notice announces new posts or opens applications for a job recruitment (a notification, advertisement or online application for posts); false for results, admit cards, answer keys, schedules, admissions, scholarships and everything else
- ap_tg: true if candidates or students living in Andhra Pradesh or Telangana can apply for or use this (a Telangana or Andhra Pradesh body, or an all-India recruitment, exam, admission or scholarship); false if it is only for residents, domicile holders or local-language speakers of another state, or (for another state's board) the title does not make clear that people from other states can apply
- name: the exam, scheme or organisation in at most 22 characters (for example "NVS", "SSC CGL 2026", "TS ePASS")
- badge: what happened in at most 18 characters, chosen from words in the title (for example "Result Out", "Admit Card", "Apply Now", "Answer Key", "New Notice")
- hook: a punchy hook of at most 34 characters
- update: the key update in at most 70 characters, using only the title's facts
- voiceover: at most 38 words; the very first words are the hook (viewers decide to stay or swipe in the first two seconds, so no greeting and no channel name first), then the update, and end exactly with "Official link in the description. Subscribe to Marg Disha for daily updates."
- youtube_title: at most 70 characters, truthful, without hashtags. Most viewers find these videos by searching, so start with the exact words a student would type: the exam or organisation short name as people search it (for example APHC, MHSRB, TGPSC, APPSC), then the year ONLY if it is in the notice title, then the update in plain search words (Admit Card Out, Result Out, Apply Online, Notification, Answer Key, Exam Date, Interview Schedule, Merit List). After that, a few words of detail may follow a " | ". No clickbait words, no emojis, no ALL CAPS sentences. Examples: "SSC CGL 2026 Admit Card Out | Download Steps", "NTPC Deputy Manager Interview Schedule ", "UPSC Online Application Open | ORA Portal "
- summary: two sentences summarising the notice for the video description, only from the title and source; the first sentence starts with the same search words as youtube_title
- pinned_comment: one friendly question (at most 110 characters) that invites viewers to comment, about this exam or update, for example "Which post are you applying for? Tell us in the comments 👇". No promises, no links
- hashtags: exactly 3 hashtags without #, most specific first: the exam or organisation with the update (for example "SSCCHSLAdmitCard"), the exam or organisation (for example "SSCCHSL"), and the broad area (for example "GovernmentJobs")
- tags: 6 to 10 short tags without # (include MargDisha, the exam or organisation name, and 2 or 3 phrases students would search, for example "ssc cgl admit card", "mhsrb update today", "ap dsc latest news")`;

// Text models to try, newest first; the first one this Google project can use is kept.
const MODELS = (process.env.TEXT_MODELS || 'gemini-3-flash-preview,gemini-3.0-flash,gemini-2.5-flash,gemini-2.5-flash-lite,gemini-2.0-flash-001,gemini-flash-latest').split(',');
async function gemini(n, prompt) {
  const body = { contents: [{ role: 'user', parts: [{ text: prompt || `${RULES}\n\nNotice title: ${n.title}\nSource: ${n.source_name}\nArea: ${AREA[n.area] || n.area}\nOfficial link: ${n.url}` }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } };
  for (let i = 0; i < 6; i++) {
    const model = MODELS[0];
    const res = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${VKEY}`,
      { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (res.status === 404 && MODELS.length > 1) { console.log(`  ${model} not available, trying ${MODELS[1]}`); MODELS.shift(); i--; continue; }
    const j = await res.json().catch(() => ({}));
    const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (txt) { try { return JSON.parse(txt.replace(/^```json|```$/g, '')); } catch { console.log('  bad JSON', txt.slice(0, 200)); } }
    else console.log('  gemini', res.status, JSON.stringify(j.error?.message ?? '').slice(0, 160));
    await new Promise((ok) => setTimeout(ok, res.status === 429 ? 30000 : 3000));
  }
  return null;
}
// User rule (10 Dec 2026, asked again 24 Dec after a TGPSC Short named no qualification): a job Short says who can apply,
// taken from the official notification. A notice title almost never says it, so for a new recruitment read the notice itself
// (a PDF, or the page text). If who can apply cannot be read from it, the Short is held (no title-only job Short): the daily
// job check adds the job as an official alert in src/data/hot-alerts.ts, whose Short has eligibility, pay and documents.
async function noticeText(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(25000), redirect: 'follow' });
    if (!res.ok) { console.log(`  notice not readable (HTTP ${res.status})`); return ''; }
    const buf = Buffer.from(await res.arrayBuffer());
    let text;
    if (/pdf/i.test(res.headers.get('content-type') || '') || buf.subarray(0, 5).toString() === '%PDF-') {
      writeFileSync('/tmp/notice.pdf', buf);
      text = execFileSync('pdftotext', ['-layout', '-l', '20', '/tmp/notice.pdf', '-'], { maxBuffer: 5e7, timeout: 60000 }).toString();
      if (text.replace(/\s+/g, '').length < 300) text = ocr() || text;
    } else text = buf.toString('utf8').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
    return text.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim().slice(0, 40000);
  } catch (e) { console.log(`  notice not readable (${e.message})`); return ''; }
}
// Scanned notices (e.g. the AP High Court's district court PDFs, 30 Dec 2026) have no text layer, so pdftotext gives nothing
// and the Short was held. Read the first 12 pages with OCR (tesseract, installed in shorts.yml) instead.
function ocr() {
  try {
    rmSync('/tmp/notice-ocr', { recursive: true, force: true }); mkdirSync('/tmp/notice-ocr');
    execFileSync('pdftoppm', ['-r', '200', '-l', '12', '-gray', '-png', '/tmp/notice.pdf', '/tmp/notice-ocr/p'], { timeout: 120000 });
    const pages = readdirSync('/tmp/notice-ocr').filter((f) => f.endsWith('.png')).sort();
    const text = pages.map((f) => execFileSync('tesseract', [`/tmp/notice-ocr/${f}`, '-', '--psm', '6'], { maxBuffer: 5e7, timeout: 90000, stdio: ['ignore', 'pipe', 'ignore'] }).toString()).join('\n');
    console.log(`  scanned PDF: read ${pages.length} pages with OCR (${text.length} characters)`);
    return text;
  } catch (e) { console.log(`  scanned PDF, OCR failed (${e.message.slice(0, 120)})`); return ''; }
}
const FACT_RULES = `Below is the text of an official recruitment notice (it may be messy text from a PDF or web page). Copy facts ONLY from this text, word for word where you can; never guess, never use outside knowledge. Return JSON:
- is_notification: true only if this text is the recruitment notification itself (it lists the posts and the qualifications), false for an application form, login page, menu or unrelated text
- posts: the posts and number of vacancies in one line (at most 200 characters), or ""
- who_can_apply: a list of 1 to 5 short lines with the educational qualification for each post (as the notice says it), and the age limit with its reckoning date; [] if the text does not say
- pay: the pay scale or salary per post in one line, or ""
- dates: when and where to apply (start and last date, closing time, website) in one line, or ""
- fee: the application fee in one line, or ""
- exam: the selection process or exam in one line, or ""
- documents: a list of the documents or certificates the notice says candidates must upload or produce, or []`;
async function noticeFacts(n, text) {
  const g = await gemini(n, `${FACT_RULES}\n\nNotice title: ${n.title}\nNotice text:\n${text}`);
  if (!g || g.is_notification !== true || !list(g.who_can_apply).length) return null;
  const L = (k, v) => (v && String(v).trim() ? `${k}: ${String(v).trim()}\n` : '');
  return L('Posts', g.posts) + `Who can apply (official notification):\n${(Array.isArray(g.who_can_apply) ? g.who_can_apply : list(g.who_can_apply)).map((x) => `- ${x}`).join('\n')}\n`
    + L('Pay', g.pay) + L('How and when to apply', g.dates) + L('Fee', g.fee) + L('Selection', g.exam)
    + (Array.isArray(g.documents) && g.documents.length ? `Documents needed: ${g.documents.join('; ')}\n` : '');
}
// Gemini sometimes returns a list as one string ("a, b, c"): accept both.
const list = (v) => (Array.isArray(v) ? v : String(v ?? '').split(/[,\n]+|\s+(?=#)/)).map((x) => String(x).replace(/^#/, '').trim()).filter(Boolean);
// The Short itself is a lively Short in English and Telugu (scripts/shorts/lively/build.mjs): script from the notice,
// expressive voice, a photo of the workplace or exam. This first Gemini call only decides if the notice is worth a Short.
const BG = [[/admit|hall ?ticket/i, 'admit'], [/answer ?key/i, 'answerkey'], [/result|merit|selected|marks/i, 'result'], [/police|constable/i, 'police'], [/rail|rrb/i, 'railway'], [/bank|ibps|sbi/i, 'bank']];
const bgOf = (n) => BG.find(([re]) => re.test(n.title))?.[1] ?? ({ job: 'job', school: 'school', exam: 'exam', scholarship: 'scholarship' }[n.area] || 'job');
const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
const made = [], held = [];
for (const n of picks) try {
  console.log(`- [${n.area}] ${n.title} (${n.source_name})`);
  const g = await gemini(n);
  if (!g) { console.log('  skipped (script failed, will retry next run)'); continue; }
  if (g.usable === false) { console.log('  skipped (not a useful notice)'); done.add(n.id); done.add(tkey(n)); continue; }
  const where = reach(n);
  if (where !== 'home' && g.ap_tg !== true && (where === 'other' || g.ap_tg === false)) { console.log('  skipped (Andhra Pradesh and Telangana candidates cannot apply)'); done.add(n.id); done.add(tkey(n)); continue; }
  let details = '';
  if (g.recruitment === true || (g.recruitment == null && n.area === 'job' && /recruit|notification|advt|advertisement|vacanc|application for/i.test(n.title))) {
    const text = await noticeText(n.url);
    details = text.length > 300 ? (await noticeFacts(n, text)) || '' : '';
    if (!details) {
      console.log('  HELD (new recruitment, but who can apply could not be read from the notice; add it as an official alert in src/data/hot-alerts.ts)');
      held.push({ id: n.id, title: n.title, url: n.url, source: n.source_name }); done.add(n.id); done.add(tkey(n)); continue;
    }
    console.log(`  read from the notice:\n${details.replace(/^/gm, '    ')}`);
  }
  const guide = guideLink(n);
  const res = await prepare({ id: `short-${n.id}`, dir: `${OUT}/${n.id}`, kind: 'notice', today, fallbackBg: `scripts/shorts/bg/bg-${bgOf(n)}.jpg`,
    facts: `Official notice title: ${n.title}\nPublished by: ${n.source_name}\nArea: ${AREA[n.area] || n.area}\n${where === 'home' ? '' : OPEN_LINE + '\n'}First seen on the official website: ${new Date(n.first_seen).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}\n${details}`,
    txt: (lang, s) => uploadText({ lang, g: { ...s, hashtags: s.hashtags?.length ? s.hashtags : list(g.hashtags) }, related: 'Pick your newest Short on a similar exam or job.',
      lines: [`Official notice (${n.source_name}): ${openUrl(n.url)}`, ...(guide ? [`Full guide (eligibility, exam pattern, how to apply): ${guide}`] : []), 'More free updates: https://margdisha.com'] }) });
  if (!res) { console.log('  skipped (lively script failed, will retry next run)'); continue; }
  console.log(`  ok: ${res.g.en.youtube_title}`); made.push(n.id); done.add(n.id); done.add(tkey(n));
} catch (e) { console.log(`  failed (${e.message}), will retry next run`); }
mkdirSync(STATE.replace(/\/[^/]+$/, ''), { recursive: true });
writeFileSync(STATE, JSON.stringify([...done].slice(-2000)));
writeFileSync(`${OUT}/made.json`, JSON.stringify(made));
writeFileSync(`${OUT}/held.json`, JSON.stringify(held));
