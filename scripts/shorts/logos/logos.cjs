// Which organisation logo goes on a thumbnail (user, 30 Dec 2026: "show the logo of the particular notification or
// job"). Returns { img } for a logo file in png/, { seal } for a short name seal, or null. On 31 Dec 2026 the user
// sent screenshots of each site asking for the real logos instead of name seals for TGPSC, APPSC, UPSC, SSC, TGPRB,
// AP SLPRB and RBI (told that most of them contain the State Emblem).
// RRB/railways also get a framed train picture (inset), as the user asked.
const path = require('path');
const PNG = (n) => path.join(__dirname, 'png', `${n}.png`);
const TRAIN = path.join(__dirname, '../lively/photos/inset-train.jpg');
// first match wins, so the specific names come before the general ones
const RULES = [
  [/\buiic\b|united india insurance/i, { img: PNG('uiic') }],
  [/\blic\b|life insurance corporation/i, { img: PNG('lic') }],
  [/\bibps\b/i, { img: PNG('ibps') }],
  [/\bsbi\b|state bank of india/i, { img: PNG('sbi') }],
  [/\bnta\b|national testing agency|jee main|\bneet\b|\bcuet\b|ugc[ -]net|csir[ -]net/i, { img: PNG('nta') }],
  // NTPC Limited (power company, its own notice source) is not RRB NTPC: no railway logo or train for it
  [/^(?!.*\b(rrb|rrc|railways?)\b).*\bntpc\b.*\b(ltd|limited|executives?|eet|engineers?|trainees?|apprentices?|mining|officers?|chemists?|power)\b/is, null],
  [/\brrb\b|\brrc\b|railway|indian railways|\bntpc\b/i, { img: PNG('railways'), inset: TRAIN }],
  [/\btgpsc\b|\btspsc\b|telangana (state )?public service/i, { img: PNG('tgpsc') }],
  [/\bappsc\b|andhra pradesh public service/i, { img: PNG('appsc') }],
  [/\bupsc\b|union public service/i, { img: PNG('upsc') }],
  [/\bssc (cgl|chsl|gd|mts|je|cpo|steno|selection post)|^ssc\b(?! ?(10th|exams?|time ?table|board|results?|certificate))|staff selection commission/i, { img: PNG('ssc') }],
  [/\btgprb\b|\btslprb\b|tg police|telangana police/i, { img: PNG('tgprb') }],
  [/\bslprb\b|ap police/i, { img: PNG('apslprb') }],
  [/\baphc\b|high court of andhra|ap high court|ap (district )?courts?\b/i, { img: PNG('aphc') }],
  [/\brbi\b|reserve bank/i, { img: PNG('rbi') }],
];
function orgFor(...texts) {
  const t = texts.filter(Boolean).join(' ');
  for (const [re, v] of RULES) if (re.test(t)) return v ? { ...v } : null;
  return null;
}
module.exports = { orgFor };
