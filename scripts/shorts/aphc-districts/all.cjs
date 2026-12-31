// All AP district court Shorts: the two hand-written ones in shorts.json (district-wise 2,060 and Kurnool) plus one
// per other judicial district, built from district-posts.json in the Kurnool style the user approved (31 Dec 2026:
// "make all district videos in aphc posts related"). Used by districts.cjs and record.mjs.
const fs = require('fs'); const path = require('path');
const common = JSON.parse(fs.readFileSync(path.join(__dirname, 'shorts.json'), 'utf8'));
const DP = JSON.parse(fs.readFileSync(path.join(__dirname, 'district-posts.json'), 'utf8'));
const fmt = (n) => n.toLocaleString('en-IN');

function districtShort(d) {
  const rows = Object.entries(d.posts).map(([k, n]) => ({ ...DP.posts[k], n }));
  const total = rows.reduce((a, r) => a + r.n, 0);
  const types = rows.length; const split = Math.ceil(rows.length / 2);
  const say = (r, l) => `${r.name ? r.name[l] : r[l]} ${r.n}, ${r.say[l]}.`;
  const part = (l, a, b) => rows.slice(a, b).map((r) => say(r, l)).join(' ');
  const H = (l) => l === 'te' ? d.te : d.en;
  const mk = (l) => {
    const te = l === 'te'; const D = H(l);
    return {
      badge: te ? `${D} కోర్టు ఉద్యోగాలు` : `${D.toUpperCase()} COURT JOBS`,
      hook: te ? [`${D} వాళ్ళకి!`, `${total} కోర్టు ఉద్యోగాలు`, 'మీకు ఏ పోస్ట్ సరిపోతుంది?'] : [`${D} people!`, `${total} court jobs`, 'Which post fits you?'],
      title: te ? `${D}: పోస్టులు & అర్హతలు` : `${D}: posts & qualification`,
      note: te ? 'టైపింగ్ హయ్యర్ గ్రేడ్ = A.P. ప్రభుత్వ టెక్నికల్ పరీక్ష. హయ్యర్ గ్రేడ్ వాళ్ళు సరిపోకపోతేనే లోయర్ గ్రేడ్.'
        : 'Typing Higher Grade = A.P. Govt Technical Exam. Lower Grade only if not enough Higher Grade candidates.',
      rules: te ? [
        ['📍', `95% పోస్టులు ${D} జిల్లా లోకల్ అభ్యర్థులకే`],
        ['📜', 'లోకల్ = 4 నుంచి 7వ తరగతి ఆ జిల్లాలో చదివినవారు (లేదా రెసిడెన్స్ సర్టిఫికెట్)'],
        ['🗣️', `జిల్లా భాష: ${d.lang.te}`],
        ['🎂', 'వయసు 18 నుంచి 44 (SC, ST, BC, EWS కు +5 ఏళ్ళు)'],
        ['💰', 'ఫీజు ₹800; SC, ST, PwBD కు ₹400'],
      ] : [
        ['📍', `95% of the posts are for local candidates of ${D} district`],
        ['📜', 'Local = studied classes 4 to 7 in the district (or residence certificate)'],
        ['🗣️', `District language: ${d.lang.en}`],
        ['🎂', 'Age 18 to 44 (SC, ST, BC, EWS +5 years)'],
        ['💰', 'Fee ₹800; SC, ST, PwBD ₹400'],
      ],
      cta: te ? ['ఆన్‌లైన్‌లో అప్లై చేయండి', 'సబ్‌స్క్రైబ్ చేయండి'] : ['Apply online', 'Subscribe for more'],
      segments: [
        { scene: 'hook', mood: 'Sound genuinely surprised and excited, like telling a friend big news. Lift your voice on the question.',
          text: te ? `${D} వాళ్ళకి గుడ్ న్యూస్! ${D} జిల్లా కోర్టుల్లో ${total} ఉద్యోగాలు. మీకు ఏ పోస్ట్ సరిపోతుంది?` : `${D} people, did you know? ${D} district courts have ${total} jobs. Which post fits you?` },
        { scene: 'bars', rows: [0, split - 1], text: part(l, 0, split) },
        { scene: 'bars', rows: [split, rows.length - 1], text: part(l, split, rows.length) },
        { scene: 'rules', text: te ? `ఈ పోస్టుల్లో 95 శాతం ${D} జిల్లా లోకల్ అభ్యర్థులకే. వయసు 18 నుంచి 44.` : `95 percent of these posts are for local candidates of ${D} district. Age 18 to 44.` },
        { scene: 'cta', mood: 'Sound warm and encouraging.', text: te ? 'జనవరి 18 నుంచి ఫిబ్రవరి 8 వరకు aphc.gov.in లో అప్లై చేయండి. మరిన్ని అప్‌డేట్స్ కోసం MargDisha ని సబ్‌స్క్రైబ్ చేయండి.'
          : 'Apply online on aphc.gov.in from 18 January to 8 February 2027. Subscribe to MargDisha for more.' },
      ],
    };
  };
  const list = (l) => rows.map((r) => `${l === 'te' ? r.te : r.en} ${r.n}: ${r.q[l]}`).join('; ');
  const tag = d.en.replace(/\s+/g, '');
  return {
    id: `aphc-${d.id}`, big: fmt(total), rows, en: mk('en'), te: mk('te'),
    thumb: {
      en: { head: `${d.en} Court Jobs`, value: fmt(total), unit: 'Posts', chips: ['7th Pass to Degree', `${types} Types of Posts`, 'Age 18-44'] },
      te: { head: `${d.te} కోర్టుల్లో ఉద్యోగాలు`, value: fmt(total), unit: 'పోస్టులు', chips: ['7th నుంచి డిగ్రీ', `${types} రకాల పోస్టులు`, 'వయసు 18-44'] },
    },
    upload: {
      en: { title: `${d.en} District Court Jobs 2027 | ${fmt(total)} Posts, 7th Pass to Degree, APHC`,
        summary: `${d.en} judicial district has ${fmt(total)} of the 2,060 AP district court posts: ${list('en')}. 95% of the posts are for local candidates of ${d.en} district; apply online from 18 Jan to 8 Feb 2027.`,
        pinned: 'Which post are you applying for? Comment below 👇', hashtags: `#${tag}Jobs #APCourtJobs #APHighCourt` },
      te: { title: `${d.te} జిల్లా కోర్టు ఉద్యోగాలు 2027 | ${fmt(total)} పోస్టులు, 7th to Degree`,
        summary: `AP లోని 2,060 జిల్లా కోర్టు పోస్టుల్లో ${d.te} జిల్లాకు ${fmt(total)}: ${list('te')}. 95% పోస్టులు ${d.te} జిల్లా లోకల్ అభ్యర్థులకే; 18 జనవరి నుంచి 8 ఫిబ్రవరి 2027 వరకు అప్లై చేయాలి.`,
        pinned: 'మీరు ఏ పోస్ట్ కి అప్లై చేస్తున్నారు? కామెంట్ చేయండి 👇', hashtags: `#${tag}Jobs #APCourtJobs #APJobsTelugu` },
    },
    district: d.en,
  };
}

const shorts = [...common.shorts, ...DP.districts.map(districtShort)];
module.exports = { common, shorts };
