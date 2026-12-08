// Push alerts for the MargDisha app (app/), sent through Firebase Cloud Messaging to topics.
// Phones subscribe to topics (tg, ap, central, exams, scholarships, all); we never store anything per user.
//
//   node scripts/app/push.mjs alerts            new job alerts added in the last commit (src/data/hot-alerts.ts)
//   node scripts/app/push.mjs guides            new written guides added in the last commit (src/data/articles/)
//   node scripts/app/push.mjs notices <file>    new notices from the big exam bodies (file written by scripts/shorts/make.mjs)
//   TITLE=.. BODY=.. TOPIC=.. ROUTE=.. node scripts/app/push.mjs custom
//
// Needs the secret FIREBASE_SERVICE_ACCOUNT (the service account JSON from Firebase). Without it, it only
// prints what it would send. Rules (user's choice, plan of 30 Nov 2026): at most 3 alerts per run,
// none between 10 PM and 7 AM IST, nothing about things already over. DRY=1 prints without sending.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createSign } from 'node:crypto';

const MAX = 3;
const SITE = 'https://margdisha.com';
const [mode, file] = process.argv.slice(2);
const states = JSON.parse(readFileSync(new URL('../../src/notices/state-sources.json', import.meta.url), 'utf8'));
const TG = new Set(states['Telangana'] ?? []), AP = new Set(states['Andhra Pradesh'] ?? []);

/** Hour in India now (UTC+5:30). */
export const istHour = (d = new Date()) => new Date(d.getTime() + 330 * 60e3).getUTCHours();
export const quiet = (d = new Date()) => { const h = istHour(d); return h >= 22 || h < 7; };

/** Topic for a notice: its state, or its area for exams and scholarships, else central jobs. */
export function noticeTopic(n) {
  if (TG.has(n.source_id) || /^t[gs]/.test(n.source_id)) return 'tg';
  if (AP.has(n.source_id) || /^ap/.test(n.source_id)) return 'ap';
  if (n.area === 'exam') return 'exams';
  if (n.area === 'scholarship') return 'scholarships';
  return 'central';
}

/** Topic for a job alert from its location. */
export const alertTopic = (a) => /telangana|hyderabad/i.test(a.location) ? 'tg' : /andhra/i.test(a.location) ? 'ap' : 'central';
const guideTopic = (route) => route.startsWith('exam/') ? 'exams' : route.startsWith('scholarship/') ? 'scholarships' : 'all';

const previous = (path) => { try { return execFileSync('git', ['show', `HEAD~1:${path}`], { encoding: 'utf8' }); } catch { return ''; } };
const ids = (src, re) => new Set([...src.matchAll(re)].map((m) => m[1]));
const today = new Date(Date.now() + 330 * 60e3).toISOString().slice(0, 10);

async function collect() {
  if (mode === 'alerts') {
    const { HOT_ALERTS } = await import('../../src/data/hot-alerts.ts');
    const before = ids(previous('src/data/hot-alerts.ts'), /\bid:\s*'([^']+)'/g);
    return HOT_ALERTS.filter((a) => !before.has(a.id) && a.expires >= today).map((a) => ({
      topic: alertTopic(a), title: `New: ${a.company}`.slice(0, 90),
      body: `${a.location} · Last date ${new Date(a.expires + 'T00:00:00Z').toUTCString().slice(5, 16)}. Tap for details.`,
      data: { alert: a.id, url: a.guide ? `${SITE}/${a.guide}` : SITE },
    }));
  }
  if (mode === 'guides') {
    const FILES = ['jobs', 'jobs2', 'exams', 'exams2', 'scholarships'];
    const ARTICLES = {};
    for (const f of FILES) for (const v of Object.values(await import(`../../src/data/articles/${f}.ts`))) Object.assign(ARTICLES, v);
    const before = new Set();
    for (const f of FILES) for (const id of ids(previous(`src/data/articles/${f}.ts`), /'((?:job|exam|scholarship)\/[a-z0-9-]+)':\s*\{/g)) before.add(id);
    if (before.size === 0) return []; // first run or history missing: do not announce every guide at once
    return Object.entries(ARTICLES).filter(([route]) => !before.has(route)).map(([route, a]) => ({
      topic: guideTopic(route), title: 'New guide on MargDisha', body: a.summary.slice(0, 150), data: { route, url: `${SITE}/${route}` },
    }));
  }
  if (mode === 'notices') {
    if (!file || !existsSync(file)) return [];
    const since = Date.now() - 40 * 60e3; // the notices job runs every 30 minutes
    return JSON.parse(readFileSync(file, 'utf8')).filter((n) => Date.parse(n.first_seen) >= since).map((n) => ({
      topic: noticeTopic(n), title: `New from ${n.source_name}`.slice(0, 90), body: n.title.slice(0, 160), data: { url: n.url },
    }));
  }
  if (mode === 'custom') {
    const { TITLE, BODY, TOPIC = 'all', ROUTE = '', TOKEN = '' } = process.env;
    if (!TITLE || !BODY) throw new Error('TITLE and BODY are needed');
    // TOKEN: one phone's code from the app's Settings > Alert check, to test that phone alone
    return [{ topic: TOPIC, token: TOKEN.trim() || undefined, title: TITLE, body: BODY, data: ROUTE ? { route: ROUTE, url: `${SITE}/${ROUTE}` } : { url: SITE } }];
  }
  throw new Error('Unknown mode: ' + mode);
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
  });
  if (!r.ok) throw new Error(`Google sign-in failed: ${r.status} ${await r.text()}`);
  return (await r.json()).access_token;
}

async function main() {
  const items = (await collect()).slice(0, MAX);
  if (!items.length) return console.log('Nothing new to send.');
  if (mode !== 'custom' && quiet()) return console.log(`Quiet hours (10 PM to 7 AM IST): not sending ${items.length} alert(s).`);
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw || process.env.DRY) { for (const i of items) console.log('Would send:', JSON.stringify(i)); return; }
  const sa = JSON.parse(raw);
  const token = await accessToken(sa);
  for (const i of items) {
    const r = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
      method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ message: {
        ...(i.token ? { token: i.token } : { topic: i.topic }), notification: { title: i.title, body: i.body }, data: i.data,
        // Android: the app's "Job alerts" channel with the MargDisha chime (app/android/.../MainActivity.kt).
        android: { priority: 'high', notification: { channel_id: 'job_alerts_sunrise', sound: 'margdisha_sunrise', default_vibrate_timings: true, notification_priority: 'PRIORITY_HIGH' } },
        apns: { headers: { 'apns-priority': '10' }, payload: { aps: { sound: 'default' } } },
      } }),
    });
    console.log(r.ok ? `Sent to ${i.token ? 'one phone' : `"${i.topic}"`}: ${i.title}` : `Failed (${r.status}): ${await r.text()}`);
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) await main();
