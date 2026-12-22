// Ready-to-forward message for the MargDisha WhatsApp Channel and Telegram channel, one per alert (src/data/hot-alerts.ts).
// Sent by hand with the image card (<name>-card.png); nothing is posted automatically.
// Labels are in English and Telugu; the facts stay as written in hot-alerts.ts (no machine translation of numbers or dates).
// alert-shorts.mjs adds <name>-share.txt to each alert Short release.
import { YT } from './reddit.mjs';

const TE_MON = ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జులై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'];
/** "24 Dec" and "డిసెంబర్ 24": last-date posts name the date, never "today"/"tomorrow" (people read them days later). */
export const dayMon = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const teDate = (iso) => `${TE_MON[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}`;
const nice = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Message text; b wraps bold text (WhatsApp *x*, Telegram **x**). kind is new | last | notice (when is kept for callers but no longer printed). */
export function shareMessage(a, kind = a.update ? 'notice' : 'new', when = 'tomorrow', b = (t) => `*${t}*`) {
  const official = a.applyUrl ?? a.source;
  const fellowship = /fellowship|scholarship/i.test(a.company);
  const head = kind === 'last' ? `⏰ ${b(`Last date: ${dayMon(a.expires)}!`)} | చివరి తేదీ: ${teDate(a.expires)}!`
    : kind === 'notice' ? `📢 ${b('Exam update')} | పరీక్ష అప్‌డేట్`
      : fellowship ? `🎓 ${b('New fellowship')} | కొత్త ఫెలోషిప్`
      : /\bTET\b|eligibility test/i.test(a.company) ? `📝 ${b('Exam alert')} | పరీక్ష అలర్ట్` : `🆕 ${b('New job alert')} | కొత్త ఉద్యోగ ప్రకటన`;
  return [
    head,
    `${b(a.company)} (${a.location})`,
    '',
    ...a.roles.flatMap((r) => [b(r.title), ...r.points.map((p) => `• ${p}`), '']),
    ...(kind === 'notice' ? [] : [`🗓️ ${b(`Last date | చివరి తేదీ: ${nice(a.expires)}`)}`, '']),
    ...(official ? [`✅ ${a.update ? 'Official website' : 'Apply here (official)'} | అధికారిక వెబ్‌సైట్: ${official.url}`] : []),
    `📄 Full details | పూర్తి వివరాలు: https://margdisha.com/alert/${a.id}`,
    `▶️ 1-min video | వీడియో: ${YT}`,
    '',
    '⚠️ Apply only on the official website. Never pay anyone for a job.',
    'అధికారిక వెబ్‌సైట్‌లో మాత్రమే అప్లై చేయండి. ఉద్యోగం కోసం ఎవరికీ డబ్బులు ఇవ్వకండి.',
  ].join('\n');
}

/** Plain text for the Telegram bot post (no Markdown marks, since the bot sends plain text). */
export const telegramText = (a, kind, when) => shareMessage(a, kind, when, (t) => t);

export const shareText = (a, kind, when) => [
  'HOW TO POST',
  'WhatsApp Channel: attach the image card (-card.png) and paste the WhatsApp text as its caption.',
  'Telegram channel: send the image card first, then paste the Telegram text as a second message (Telegram captions stop at 1,024 characters).',
  '',
  '===== WHATSAPP CHANNEL =====',
  shareMessage(a, kind, when),
  '',
  '===== TELEGRAM CHANNEL =====',
  shareMessage(a, kind, when, (t) => `**${t}**`),
  '',
].join('\n');
