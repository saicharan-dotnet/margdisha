// Ready-to-paste Reddit post for a job alert (src/data/hot-alerts.ts). Nothing is posted automatically:
// Reddit bans accounts that post their own links by bot, so the owner pastes it into r/MargDisha by hand.
// alert-shorts.mjs adds <name>-reddit.txt to each alert Short release.
// Run alone to write drafts for every open alert: node --experimental-strip-types scripts/alerts/reddit.mjs [outDir]
import { mkdirSync, writeFileSync } from 'node:fs';
import { shareText, telegramText } from './share.mjs';

const nice = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const SUBS = [[/Telangana|\bTG\b/, 'r/telangana, r/hyderabad'], [/Andhra|\bAP\b/, 'r/andhra_pradesh']];

/** MargDisha YouTube Shorts (the user uploads each alert Short by hand, so the video's own link isn't known here). */
export const YT = 'https://www.youtube.com/@margdishaindia/shorts';

/** Post flair (Reddit's "Add tags"): create these once in Mod tools > Post flair. */
export const FLAIRS = ['Job Alert', 'Last Date', 'Exam Update', 'Scholarship'];

/** { title, body, where, flair } for one alert; kind is new | last | notice, when is today | tomorrow. */
export function redditPost(a, kind = a.update ? 'notice' : 'new', when = 'tomorrow') {
  const name = a.company.split(' · ')[0];
  const extra = a.company.split(' · ').slice(1).join(' · ');
  const title = kind === 'last'
    ? `Last date ${when}: ${a.company} (${a.location}) – apply before ${nice(a.expires)}`
    : kind === 'notice'
      ? `${a.company} (${a.location}): ${a.roles[0]?.points[0] ?? 'update'}`
      : `${name}${extra ? ` – ${extra}` : ''} (${a.location}): who can apply, dates and how to apply. Last date ${nice(a.expires)}`;
  const official = a.applyUrl ?? a.source;
  const body = [
    `**${a.company}** (${a.location})`,
    '',
    ...a.roles.flatMap((r) => [`**${r.title}**`, '', ...r.points.map((p) => `- ${p}`), '']),
    official ? `**${a.update ? 'Official website' : 'Apply on the official website'}:** ${official.url}` : '',
    '',
    `**All details in one page:** https://margdisha.com/alert/${a.id}`,
    '',
    `**Watch it as a 1-minute Short (English and Telugu):** ${YT}`,
    '',
    `*Please read the official notification before you apply. Applying is only on the official website, and nobody should ask you for money. I share these on MargDisha (free, not linked to the recruiter); corrections welcome in the comments.*`,
  ].filter((l, i, all) => l !== '' || all[i - 1] !== '').join('\n');
  const local = SUBS.filter(([re]) => re.test(a.location + ' ' + a.company)).map(([, s]) => s);
  const where = `Post in r/MargDisha.${local.length ? ` Also fits ${local.join(', ')}: read each subreddit's rules first and share there only now and then, as useful news.` : ''}`;
  const flair = kind === 'last' ? 'Last Date' : /fellowship|scholarship/i.test(a.company) ? 'Scholarship' : kind === 'notice' ? 'Exam Update' : 'Job Alert';
  return { title, body, where, flair };
}

/** Facts for the alert's image card (used on Reddit, WhatsApp and Telegram) (scripts/alerts/reddit-card.cjs draws it). */
export function redditCard(a, kind = a.update ? 'notice' : 'new', when = 'tomorrow') {
  const cut = (t, n) => { t = String(t ?? '').trim(); return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
  const [name, ...extra] = a.company.split(' · ');
  const short = name.replace(/\b(Telangana|Andhra Pradesh)\b/, (m) => (m[0] === 'T' ? 'TG' : 'AP'));
  return {
    topic: a.topic ?? (/fellowship|scholarship/i.test(a.company) ? 'Fellowship' : /^([A-Z]{2,}(?:\s[A-Z0-9]{2,})?)\b/.exec(short)?.[1] ?? 'Job alert'),
    kicker: kind === 'last' ? `Last date ${when}!` : kind === 'notice' ? 'Exam update' : /fellowship|scholarship/i.test(a.company) ? 'New fellowship' : 'New job alert',
    title: cut(name, 46), sub: [extra.join(' · '), a.location].filter(Boolean).join(' · '),
    rows: a.roles.slice(0, 3).map((r) => ({ h: cut(r.title, 70), t: cut(r.points[0], 92) })),
    date: kind === 'notice' ? null : { label: kind === 'last' ? `Last date ${when}` : 'Last date', value: nice(a.expires) },
    fire: kind === 'last', url: `margdisha.com/alert/${a.id}`,
  };
}

export const redditText = (p) => `WHERE: ${p.where}\n\nTAG (Add tags > flair): ${p.flair}\n\nTITLE (copy into the title box):\n${p.title}\n\nIMAGE: pick the "Images & Video" tab, upload the -card.png, then fill the title and the text box below it.\n\nPOST (first click ... > Switch to Markdown editor, then paste):\n${p.body}\n\nTIP: after you upload this alert's Short, you can swap the YouTube link above for the Short's own link.\n`;

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const { HOT_ALERTS } = await import('../../src/data/hot-alerts.ts');
  const out = process.argv[2] || 'reddit-out';
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  mkdirSync(out, { recursive: true });
  const cards = [];
  for (const a of HOT_ALERTS.filter((x) => x.expires >= today)) {
    writeFileSync(`${out}/${a.id}-reddit.txt`, redditText(redditPost(a)));
    writeFileSync(`${out}/${a.id}-share.txt`, shareText(a));
    writeFileSync(`${out}/${a.id}-telegram.txt`, telegramText(a));
    cards.push({ out: `${out}/${a.id}-card.png`, card: redditCard(a) });
    console.log(`${out}/${a.id}-reddit.txt`);
  }
  writeFileSync(`${out}/cards.json`, JSON.stringify(cards, null, 1)); // then: node scripts/alerts/reddit-card.cjs <out>/cards.json
}
