// Tells search engines about new or changed pages right after they go live, so nobody has to press
// "Request indexing" by hand.
// - IndexNow (Bing, Yandex, Seznam, Naver): every new/changed URL. The key file is public/42de36791e4b5af19a81956e2cdcf296.txt.
// - Google Indexing API: only job alert pages that carry JobPosting data (Google allows the API only for
//   job postings). Needs the secret INDEXING_SERVICE_ACCOUNT (or FIREBASE_SERVICE_ACCOUNT) whose
//   client_email is added as an Owner of margdisha.com in Search Console, with the Indexing API turned on.
//   Guide pages reach Google through the sitemap (lastmod), which Google reads on its own.
// Env: ALL=1 sends every sitemap URL; DAYS=n (default 2) sends URLs whose lastmod is within n days; DRY=1 prints only.
import { createSign } from 'node:crypto';

const SITE = 'https://margdisha.com';
const KEY = '42de36791e4b5af19a81956e2cdcf296';
const { ALL, DRY } = process.env;
const DAYS = Number(process.env.DAYS || 2);

const xml = await (await fetch(SITE + '/sitemap.xml', { headers: { 'cache-control': 'no-cache' } })).text();
const entries = [...xml.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => ({ url: m[1], lastmod: m[2] || '' }));
if (!entries.length) throw new Error('No URLs in the live sitemap');
const since = new Date(Date.now() - DAYS * 864e5).toISOString().slice(0, 10);
const urls = entries.filter((e) => ALL || e.lastmod >= since).map((e) => e.url);
console.log(`${urls.length} of ${entries.length} sitemap URLs to send (${ALL ? 'all' : 'lastmod since ' + since})`);
if (!urls.length) process.exit(0);
for (const u of urls) console.log('  ' + u);
if (DRY) process.exit(0);

// IndexNow: one POST for all URLs. The key file must be live first.
const keyLive = await fetch(`${SITE}/${KEY}.txt`).then((r) => r.ok && r.text()).catch(() => '');
if (keyLive?.trim() !== KEY) console.log('::warning::IndexNow key file is not live yet; skipping IndexNow.');
else {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'margdisha.com', key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
  });
  console.log(`IndexNow: ${r.status} ${r.status < 300 ? 'accepted' : await r.text()}`);
}

// Google Indexing API for job alert pages with JobPosting data.
const raw = process.env.INDEXING_SERVICE_ACCOUNT || process.env.FIREBASE_SERVICE_ACCOUNT;
if (!raw) { console.log('No service account secret: skipping Google Indexing API.'); process.exit(0); }
const jobs = [];
for (const u of urls.filter((u) => u.startsWith(SITE + '/alert/'))) {
  const html = await fetch(u).then((r) => r.text()).catch(() => '');
  if (html.includes('"JobPosting"')) jobs.push(u);
}
if (!jobs.length) { console.log('Google: no job posting pages among them.'); process.exit(0); }
const sa = JSON.parse(raw);
const now = Math.floor(Date.now() / 1000);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/indexing', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url');
const t = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
});
if (!t.ok) throw new Error(`Google sign-in failed: ${t.status} ${await t.text()}`);
const token = (await t.json()).access_token;
let failed = 0;
for (const u of jobs) {
  const r = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', {
    method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    body: JSON.stringify({ url: u, type: 'URL_UPDATED' }),
  });
  const body = await r.text();
  if (r.ok) console.log(`Google: sent ${u}`);
  else {
    failed++;
    console.log(`::warning::Google Indexing API ${r.status} for ${u}: ${body.slice(0, 300)}`);
    if (r.status === 403) console.log(`::warning::Add ${sa.client_email} as an Owner of margdisha.com in Search Console (Settings > Users and permissions) and turn on the Web Search Indexing API in Google Cloud.`);
  }
}
console.log(`Google: ${jobs.length - failed} of ${jobs.length} job pages sent`);
