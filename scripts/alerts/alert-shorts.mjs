// Automatic Shorts for official job alerts (src/data/hot-alerts.ts), run by .github/workflows/alert-shorts.yml.
//  - "new":  a Short as soon as a new official alert is added (posted in the last 2 days).
//  - "last": a "last date tomorrow" Short the day before the alert's last date (or "last date today" on the day, if missed).
// Each Short is published as its own GitHub release (the owner gets an email) and is never uploaded to YouTube.
// Run with: node --experimental-strip-types scripts/alerts/alert-shorts.mjs
// Output: alert-out/made.json (release info) and alert-work/<name>/{en,te}/ for scripts/shorts/lively/render-jobs.cjs.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { HOT_ALERTS, apTgCanApply, homeState } from '../../src/data/hot-alerts.ts';
import { prepare, uploadText } from '../shorts/lively/build.mjs';
import { redditCard, redditPost, redditText } from './reddit.mjs';
import { shareText, telegramText } from './share.mjs';

const GH = process.env.GH_TOKEN, REPO = process.env.GITHUB_REPOSITORY || 'saicharan-dotnet/margdisha';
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
// `since` (yyyy-mm-dd): only a release made on or after that day counts (an older one was for an earlier last date).
async function released(tag, since = '') {
  if (DONE.has(tag)) return true;
  for (const [repo, tok] of PLACES) {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, { headers: { authorization: `Bearer ${tok}`, accept: 'application/vnd.github+json' } });
    // published_at, not created_at: created_at is the date of the commit the tag points at, which can be weeks older.
    if (r.status === 200 && (!since || ist(new Date((await r.json()).published_at)) >= since)) return true;
    // A Short held by the release gate is a draft "<tag>-held", which the tags address does not show: drafts come first in the list.
    const l = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, { headers: { authorization: `Bearer ${tok}`, accept: 'application/vnd.github+json' } });
    if (l.ok && (await l.json()).some((x) => x.draft && (x.tag_name === tag || x.tag_name === `${tag}-held`) && (!since || ist(new Date(x.created_at)) >= since))) return true;
  }
  return false;
}

// Release tag of a Short. "Last date" Shorts carry the last date, so an extended last date gets a new Short.
export const tagOf = (a, kind) => kind === 'last' ? `alertlast-${a.id}-${a.expires}` : `alert-${a.id}`;
// Made already? Older "last date" Shorts were tagged without the date: they count only if made close to this last date.
const madeAlready = (a, kind) => kind === 'last'
  ? released(tagOf(a, kind)).then((x) => x || released(`alertlast-${a.id}`, addDays(a.expires, -3)))
  : released(tagOf(a, kind));

// User rule (22 Dec 2026): last-date Shorts must be ready by 6 AM and nothing about a last date may go out after the
// form closes (UPSC closes at 6 PM). A "last date today" Short (only when the day-before one was missed) is made only
// by a run that starts before 7 AM IST; a later run makes nothing for that day, and posts nothing to Telegram.
export const TODAY_SHORT_UNTIL = 7; // IST hour
const istHour = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600e3).getUTCHours();

/** Which Shorts are due today. `hour` is the hour now in India (0-23). */
export function due(alerts, today, hour = 0) {
  const jobs = [];
  for (const a of alerts) {
    if (!a.official || a.expires < today) continue;
    // user rule (23 Dec 2026): no Short for a job outside AP/TG that Andhra Pradesh and Telangana candidates can't apply for
    if (!apTgCanApply(a)) continue;
    const last = a.expires;
    // an exam or result update (applications closed): one news Short when it is posted, no last-date Short
    if (a.update) { if (a.posted <= today && a.posted >= addDays(today, -2)) jobs.push({ a, kind: 'notice' }); continue; }
    if (a.posted <= today && a.posted >= addDays(today, -2) && last > addDays(today, 1)) jobs.push({ a, kind: 'new' });
    if (last === addDays(today, 1)) jobs.push({ a, kind: 'last', when: 'tomorrow' });
    else if (last === today && hour < TODAY_SHORT_UNTIL) jobs.push({ a, kind: 'last', when: 'today' });
  }
  return jobs;
}

const BGS = [[/police|constable|\bSI\b|warder|fire/i, 'police'], [/teacher|DSC|TET|school|lecturer/i, 'teacher'], [/rail|RRB|loco/i, 'railway'], [/bank|IBPS|SBI|RBI/i, 'bank'],
  [/army|navy|air force|agniveer|defence|CAPF/i, 'defence'], [/engineer|AEE|\bAE\b|JE\b/i, 'engineer'], [/scholarship|fellowship/i, 'scholarship']];
const bgFor = (a) => BGS.find(([re]) => re.test(a.company))?.[1] ?? 'job';

// The facts Gemini may use: the alert's own official details.
function factsOf(a, kind, when) {
  const roles = a.roles.map((r) => `${r.title}:\n${r.points.map((p) => '- ' + p).join('\n')}`).join('\n\n');
  return `Recruitment: ${a.company} (${a.location})
${openLine(a)}${/fellowship|scholarship/i.test(a.company) ? 'This is a student fellowship (money for students), not a job: never mention posts or vacancies.\n' : ''}${/\bTET\b|eligibility test/i.test(a.company) ? 'This is a teacher eligibility test (an exam), not a job: never mention posts or vacancies. Passing it lets people apply for teacher jobs.\n' : ''}${a.update ? 'This is an UPDATE for candidates who already applied: applications are closed. Never ask anyone to apply.' : `Last date to apply: ${nice(a.expires)} ${a.expires.slice(0, 4)}`}
${roles}`;
}

// Jobs outside AP/TG (user rule, 23 Dec 2026): the Short must say that AP and TG candidates can apply.
export const OPEN_TO_AP_TG = 'Candidates from Andhra Pradesh and Telangana can apply (open to candidates from all over India, no domicile of another state needed). Say this clearly in the who scene (who.say and the place) in both languages, e.g. "Andhra Pradesh and Telangana candidates can apply" / "ఆంధ్రప్రదేశ్, తెలంగాణ అభ్యర్థులు కూడా అప్లై చేయొచ్చు".';
const openLine = (a) => (homeState(a) || a.update ? '' : `${OPEN_TO_AP_TG}\n`);

const cut = (s, n) => { s = String(s ?? '').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };

// Lively Short in English and Telugu (scripts/shorts/lively): script from the facts, expressive voice, a photo of the workplace.
async function make({ a, kind, when }) {
  const name = `alert-${a.id}-${kind}`;
  const official = a.applyUrl?.url || a.source?.url;
  const guide = guideLink(a);
  const dir = `alert-work/${name}`;
  const res = await prepare({ id: name, dir, kind, when, topic: a.topic, facts: factsOf(a, kind, when), today: `${nice(TODAY)} ${TODAY.slice(0, 4)}`,
    fallbackBg: `scripts/shorts/bg/bg-${bgFor(a)}.jpg`,
    txt: (lang, g) => uploadText({ lang, g, related: kind === 'last' ? 'Pick the first Short you made about this recruitment.' : a.update ? 'Pick your first Short on this recruitment.' : 'Pick your newest Short on a similar job.',
      lines: [...(homeState(a) || a.update ? [] : ['✓ Andhra Pradesh and Telangana candidates can apply.', '']), ...a.roles.flatMap((r) => [`${r.title}:`, ...r.points.map((p) => `• ${p}`), '']),
        `Full details on MargDisha: https://margdisha.com/alert/${a.id}`,
        `${a.update ? 'Official website' : 'Apply on the official website'}: ${official}`, ...(guide ? [`Full guide (eligibility, exam pattern, how to apply): ${guide}`] : []), 'More free updates: https://margdisha.com'] }) });
  if (!res) { console.log(`  ${name}: script came back incomplete, skipped`); return null; }
  // Ready-to-paste Reddit post and WhatsApp/Telegram message, released with the Short (pasted by hand, never posted automatically).
  mkdirSync('alert-final', { recursive: true }); mkdirSync('alert-out', { recursive: true });
  writeFileSync(`alert-final/${name}-reddit.txt`, redditText(redditPost(a, kind, when)));
  writeFileSync(`alert-final/${name}-share.txt`, shareText(a, kind, when));
  if (!(a.telegramDone && kind === 'new')) writeFileSync(`alert-out/${name}-telegram.txt`, telegramText(a, kind, when));
  writeFileSync(`alert-final/${name}-card.json`, JSON.stringify(redditCard(a, kind, when)));
  const label = kind === 'last' ? `⏰ Last date ${when} Short: ${a.company}` : kind === 'notice' ? `📢 Exam update Short: ${a.company}` : `🆕 New job alert Short: ${a.company}`;
  return { name, tag: tagOf(a, kind), title: label, dir };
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
  let jobs = due(HOT_ALERTS, TODAY, process.env.TODAY ? 0 : istHour());
  if (ONLY.length) jobs = ONLY.map((x) => { const [id, kind] = x.split(':'); const a = HOT_ALERTS.find((h) => h.id === id); return a && { a, kind: kind || (a.update ? 'notice' : 'new'), when: a.expires === TODAY ? 'today' : 'tomorrow' }; }).filter(Boolean);
  const todo = [];
  for (const j of jobs) {
    const tag = tagOf(j.a, j.kind);
    if (!TEST && await madeAlready(j.a, j.kind)) { console.log(`- ${tag}: already made`); continue; }
    todo.push(j); console.log(`- ${tag}: to make`);
  }
  console.log(`${todo.length} alert Shorts to make (today ${TODAY}).`);
  if (DRY) process.exit(0);
  const made = [];
  for (const j of todo) { try { const m = await make(j); if (m) made.push(m); } catch (e) { console.log(`  failed: ${e.message}`); } }
  writeFileSync('alert-out/made.json', JSON.stringify(made, null, 1));
}
