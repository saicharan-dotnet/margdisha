// Which organisation logo goes on a thumbnail (user, 30 Dec 2026: "show the logo of the particular notification or
// job"). Returns { img } for a logo file in png/, { seal } for a body whose logo is the State Emblem of India or a
// state emblem (shown as a name seal instead, State Emblem of India (Prohibition of Improper Use) Act 2005), or null.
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
  [/\brrb\b|\brrc\b|railway|indian railways|\bntpc\b/i, { img: PNG('railways'), inset: TRAIN }],
  [/\btgpsc\b|\btspsc\b|telangana (state )?public service/i, { seal: 'TGPSC' }],
  [/\bappsc\b|andhra pradesh public service/i, { seal: 'APPSC' }],
  [/\bupsc\b|union public service/i, { seal: 'UPSC' }],
  [/\bssc (cgl|chsl|gd|mts|je|cpo|steno|selection post)|^ssc\b(?! ?(10th|exams?|time ?table|board|results?|certificate))|staff selection commission/i, { seal: 'SSC' }],
  [/\btgprb\b|\btslprb\b|tg police|telangana police/i, { seal: 'TGPRB' }],
  [/\bslprb\b|ap police/i, { seal: 'AP SLPRB' }],
  [/\brbi\b|reserve bank/i, { seal: 'RBI' }],
];
function orgFor(...texts) {
  const t = texts.filter(Boolean).join(' ');
  for (const [re, v] of RULES) if (re.test(t)) return { ...v };
  return null;
}
module.exports = { orgFor };
