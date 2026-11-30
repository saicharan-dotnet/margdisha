// Weekly YouTube channel report, read-only, through YouTube's official Data and Analytics APIs.
// Needs GitHub secrets YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN (scopes youtube.readonly and
// yt-analytics.readonly only, so it can never upload, edit or delete anything).
// Writes yt-out/report.md (shown in the release and the email) and yt-out/stats.json.
// SAMPLE=<file.json> renders the report from a saved stats.json without calling Google (for testing).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = 'yt-out';
const DAY = 864e5;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

async function token() {
  const { YT_CLIENT_ID: id, YT_CLIENT_SECRET: secret, YT_REFRESH_TOKEN: refresh } = process.env;
  if (!id || !secret || !refresh) throw new Error('YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN secrets are not set yet.');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: 'refresh_token' }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Google sign-in failed: ${j.error || r.status} ${j.error_description || ''}`.trim());
  return j.access_token;
}

async function collect() {
  const tok = await token();
  const get = async (url) => {
    const r = await fetch(url, { headers: { authorization: `Bearer ${tok}` } });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || `HTTP ${r.status}`);
    return j;
  };
  const end = iso(Date.now() - 2 * DAY); // Analytics lags about two days.
  const start = iso(Date.now() - 29 * DAY);
  const prevEnd = iso(Date.now() - 30 * DAY);
  const prevStart = iso(Date.now() - 57 * DAY);
  const report = async (params) => {
    const q = new URLSearchParams({ ids: 'channel==MINE', startDate: start, endDate: end, ...params });
    const j = await get(`https://youtubeanalytics.googleapis.com/v2/reports?${q}`);
    const cols = j.columnHeaders.map((c) => c.name);
    return (j.rows || []).map((row) => Object.fromEntries(row.map((v, i) => [cols[i], v])));
  };
  const s = { made: new Date().toISOString(), start, end, errors: {} };
  const tryPart = async (key, fn) => { try { s[key] = await fn(); } catch (e) { s.errors[key] = String(e.message || e); } };

  await tryPart('channel', async () => {
    const c = (await get('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true')).items[0];
    return { title: c.snippet.title, subscribers: +c.statistics.subscriberCount, views: +c.statistics.viewCount, videos: +c.statistics.videoCount, uploads: c.contentDetails.relatedPlaylists.uploads };
  });
  await tryPart('videos', async () => {
    const ids = []; let page = '';
    for (let i = 0; i < 4 && s.channel; i++) {
      const j = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${s.channel.uploads}${page ? `&pageToken=${page}` : ''}`);
      ids.push(...j.items.map((x) => x.contentDetails.videoId));
      if (!(page = j.nextPageToken)) break;
    }
    const out = [];
    for (let i = 0; i < ids.length; i += 50) {
      const j = await get(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${ids.slice(i, i + 50).join(',')}`);
      for (const v of j.items) {
        const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(v.contentDetails.duration) || [];
        out.push({ id: v.id, title: v.snippet.title, published: v.snippet.publishedAt, seconds: (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0), views: +(v.statistics.viewCount || 0), likes: +(v.statistics.likeCount || 0), comments: +(v.statistics.commentCount || 0) });
      }
    }
    return out;
  });
  const METRICS = 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost,likes,comments,shares';
  await tryPart('overview', async () => (await report({ metrics: METRICS }))[0] || {});
  await tryPart('previous', async () => {
    const q = new URLSearchParams({ ids: 'channel==MINE', startDate: prevStart, endDate: prevEnd, metrics: METRICS });
    const j = await get(`https://youtubeanalytics.googleapis.com/v2/reports?${q}`);
    const cols = j.columnHeaders.map((c) => c.name);
    return j.rows?.[0] ? Object.fromEntries(j.rows[0].map((v, i) => [cols[i], v])) : {};
  });
  await tryPart('daily', () => report({ dimensions: 'day', metrics: 'views,subscribersGained', sort: 'day' }));
  await tryPart('top', () => report({ dimensions: 'video', metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,likes,shares', sort: '-views', maxResults: '50' }));
  await tryPart('contentType', () => report({ dimensions: 'creatorContentType', metrics: 'views,estimatedMinutesWatched,averageViewDuration,subscribersGained' }));
  await tryPart('traffic', () => report({ dimensions: 'insightTrafficSourceType', metrics: 'views,estimatedMinutesWatched', sort: '-views' }));
  await tryPart('search', () => report({ dimensions: 'insightTrafficSourceDetail', filters: 'insightTrafficSourceType==YT_SEARCH', metrics: 'views', sort: '-views', maxResults: '15' }));
  await tryPart('subscribed', () => report({ dimensions: 'subscribedStatus', metrics: 'views,averageViewDuration' }));
  await tryPart('demographics', () => report({ dimensions: 'ageGroup,gender', metrics: 'viewerPercentage', sort: 'ageGroup' }));
  await tryPart('geography', () => report({ dimensions: 'country', metrics: 'views,estimatedMinutesWatched', sort: '-views', maxResults: '10' }));
  await tryPart('devices', () => report({ dimensions: 'deviceType', metrics: 'views', sort: '-views' }));
  return s;
}

const n = (x) => (x == null ? '-' : Math.round(x).toLocaleString('en-IN'));
const pct = (x) => (x == null ? '-' : `${(+x).toFixed(1)}%`);
const secs = (x) => (x == null ? '-' : `${Math.round(x)}s`);
const change = (a, b) => (a == null || !b ? '' : ` (${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}% vs previous 28 days)`);
const cell = (t) => String(t ?? '').replace(/\|/g, '/').slice(0, 70);
const TRAFFIC = { SHORTS: 'Shorts feed', YT_SEARCH: 'YouTube search', SUBSCRIBER: 'Subscribers', EXT_URL: 'Outside links (WhatsApp, website...)', YT_CHANNEL: 'Channel page', RELATED_VIDEO: 'Suggested videos', YT_OTHER_PAGE: 'Other YouTube pages', NO_LINK_OTHER: 'Direct or unknown', PLAYLIST: 'Playlists', NOTIFICATION: 'Notifications', HASHTAGS: 'Hashtag pages', END_SCREEN: 'End screens', ANNOTATION: 'Cards', SOUND_PAGE: 'Sound pages', YT_PLAYLIST_PAGE: 'Playlist page', ADVERTISING: 'Ads', CAMPAIGN_CARD: 'Campaign cards', VIDEO_REMIXES: 'Remixes', LIVE_REDIRECT: 'Live redirect', IMMERSIVE_LIVE: 'Live' };

function render(s) {
  const L = [];
  const o = s.overview || {}, p = s.previous || {};
  const vids = Object.fromEntries((s.videos || []).map((v) => [v.id, v]));
  L.push(`# YouTube channel report: ${s.start} to ${s.end}`, '');
  if (s.channel) L.push(`**${s.channel.title}**: ${n(s.channel.subscribers)} subscribers, ${n(s.channel.videos)} videos, ${n(s.channel.views)} views in total.`, '');
  L.push('## Last 28 days', '');
  L.push(`- Views: **${n(o.views)}**${change(o.views, p.views)}`);
  L.push(`- Watch time: ${n(o.estimatedMinutesWatched)} minutes${change(o.estimatedMinutesWatched, p.estimatedMinutesWatched)}`);
  L.push(`- Average watch: ${secs(o.averageViewDuration)} per view, ${pct(o.averageViewPercentage)} of each video`);
  L.push(`- Subscribers: +${n(o.subscribersGained)} / -${n(o.subscribersLost)}`);
  L.push(`- Likes ${n(o.likes)}, comments ${n(o.comments)}, shares ${n(o.shares)}`, '');
  if (s.contentType?.length) {
    L.push('## Shorts vs long videos', '', '| Type | Views | Avg watch | Subs gained |', '|---|---|---|---|');
    for (const r of s.contentType) L.push(`| ${cell(r.creatorContentType)} | ${n(r.views)} | ${secs(r.averageViewDuration)} | ${n(r.subscribersGained)} |`);
    L.push('');
  }
  if (s.top?.length) {
    const rows = s.top.map((r) => ({ ...r, v: vids[r.video] || {} }));
    const table = (title, list) => {
      L.push(`## ${title}`, '', '| Video | Length | Views | Avg watch | Watched | Subs |', '|---|---|---|---|---|---|');
      for (const r of list) L.push(`| [${cell(r.v.title || r.video)}](https://youtu.be/${r.video}) | ${r.v.seconds ? `${r.v.seconds}s` : '-'} | ${n(r.views)} | ${secs(r.averageViewDuration)} | ${pct(r.averageViewPercentage)} | ${n(r.subscribersGained)} |`);
      L.push('');
    };
    table('Most viewed (last 28 days)', rows.slice(0, 15));
    const kept = rows.filter((r) => r.views >= 20).sort((a, b) => b.averageViewPercentage - a.averageViewPercentage);
    if (kept.length >= 6) { table('Best kept viewers (20+ views)', kept.slice(0, 5)); table('Most skipped (20+ views)', kept.slice(-5).reverse()); }
  }
  if (s.traffic?.length) {
    const tot = s.traffic.reduce((a, r) => a + r.views, 0) || 1;
    L.push('## Where viewers came from', '');
    for (const r of s.traffic.slice(0, 8)) L.push(`- ${TRAFFIC[r.insightTrafficSourceType] || r.insightTrafficSourceType}: ${n(r.views)} views (${pct((r.views / tot) * 100)})`);
    L.push('');
  }
  if (s.search?.length) { L.push('## Top YouTube searches that found you', ''); for (const r of s.search) L.push(`- "${cell(r.insightTrafficSourceDetail)}": ${n(r.views)} views`); L.push(''); }
  if (s.subscribed?.length) { L.push('## Subscribers vs new viewers', ''); for (const r of s.subscribed) L.push(`- ${r.subscribedStatus === 'SUBSCRIBED' ? 'Subscribers' : 'Not subscribed'}: ${n(r.views)} views, ${secs(r.averageViewDuration)} average watch`); L.push(''); }
  if (s.demographics?.length) {
    const age = {}; const sex = {};
    for (const r of s.demographics) { age[r.ageGroup] = (age[r.ageGroup] || 0) + r.viewerPercentage; sex[r.gender] = (sex[r.gender] || 0) + r.viewerPercentage; }
    L.push('## Viewers', '', `- Age: ${Object.entries(age).map(([k, v]) => `${k.replace('age', '')} ${pct(v)}`).join(', ')}`, `- ${Object.entries(sex).map(([k, v]) => `${k} ${pct(v)}`).join(', ')}`, '');
  }
  if (s.geography?.length) { L.push('## Countries', ''); L.push(s.geography.map((r) => `${r.country} ${n(r.views)}`).join(', '), ''); }
  if (s.devices?.length) { L.push('## Devices', ''); L.push(s.devices.map((r) => `${r.deviceType.toLowerCase()} ${n(r.views)}`).join(', '), ''); }
  if (s.daily?.length) {
    const best = [...s.daily].sort((a, b) => b.views - a.views)[0];
    L.push('## Daily views', '', `Best day: ${best.day} (${n(best.views)} views).`, '', s.daily.map((r) => `${r.day.slice(5)}: ${n(r.views)}`).join(' · '), '');
  }
  const errs = Object.entries(s.errors || {});
  if (errs.length) { L.push('## Parts that could not be read', ''); for (const [k, e] of errs) L.push(`- ${k}: ${cell(e)}`); L.push(''); }
  L.push('_Read-only report from the YouTube Analytics API. Totals only, no viewer names._');
  return L.join('\n');
}

const s = process.env.SAMPLE ? JSON.parse(readFileSync(process.env.SAMPLE, 'utf8')) : await collect();
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/stats.json`, JSON.stringify(s, null, 1));
writeFileSync(`${OUT}/report.md`, render(s));
console.log(render(s));
