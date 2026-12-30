// Lively Shorts, step 1 (shared by the job alert Shorts and the daily notice Shorts):
//  1. Gemini writes the script from the official facts, in English and in Telugu, in the lively scene order
//     ask (surprise or worry hook) -> hook (number or big word) -> who -> check (3 rows) -> date (if any) -> cta;
//  2. a photo of the job's real workplace is made for the background (Gemini image model);
//  3. each scene's line is recorded with the expressive voice (voice.mjs: surprise, excitement, worry...).
// Output: <dir>/<lang>/script.json + seg-N.wav + thumb.json + upload.txt, ready for render-jobs.cjs.
import { mkdirSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { record } from './voice.mjs';
import { gate } from '../../gate/gate.mjs';
import { createRequire } from 'node:module';
const { orgFor } = createRequire(import.meta.url)('../logos/logos.cjs');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VKEY = process.env.VERTEX_API_KEY;
export const LANGS = ['en', 'te'];
const HOOKS = {
  en: ['Did you know?', 'Is it real?!', 'Applied yet?', "Haven't applied yet?", "Don't make this mistake!"],
  te: ['మీకు తెలుసా?', 'నిజమేనా?!', 'అప్లై చేశారా?', 'ఇంకా అప్లై చేయలేదా?', 'ఈ తప్పు చేయకండి!'],
};
const BUBBLES = { en: ['DID YOU KNOW?', "DON'T MISS!", 'HURRY UP!', 'APPLIED YET?', 'IS IT REAL?!'], te: ['మీకు తెలుసా?', 'మిస్ అవ్వకండి!', 'త్వరపడండి!', 'అప్లై చేశారా?', 'నిజమేనా?!'] };
const CTA = {
  en: { say: 'Official link in the description. Subscribe to Marg Disha for daily updates.', sub: 'SUBSCRIBE', subd: 'SUBSCRIBED ✓', desc: 'Official link in the description' },
  te: { say: 'లింక్ డిస్క్రిప్షన్‌లో ఉంది. రోజూ అప్‌డేట్స్ కోసం మార్గ్‌దిశను సబ్‌స్క్రైబ్ చేయండి.', sub: 'సబ్‌స్క్రైబ్', subd: 'సబ్‌స్క్రైబ్ అయ్యారు ✓', desc: 'అఫీషియల్ లింక్ డిస్క్రిప్షన్‌లో' },
};
// Shorts next to a long video send viewers to the full guide instead.
const CTA_GUIDE = {
  en: { ...CTA.en, say: 'Watch the full guide on our channel. Subscribe to Marg Disha for daily updates.', desc: 'Full guide on our channel' },
  te: { ...CTA.te, say: 'పూర్తి గైడ్ మా ఛానెల్‌లో చూడండి. రోజూ అప్‌డేట్స్ కోసం మార్గ్‌దిశను సబ్‌స్క్రైబ్ చేయండి.', desc: 'పూర్తి గైడ్ మా ఛానెల్‌లో' },
};
// How-to Shorts (exam day rules, marks...) end quickly and point to the free tools on the guide page.
const CTA_HOWTO = {
  en: { ...CTA.en, say: 'Free score calculator on Marg Disha. Subscribe for more tips.', desc: 'Free calculator + checklist' },
  te: { ...CTA.te, say: 'ఫ్రీ స్కోర్ కాలిక్యులేటర్ మార్గ్‌దిశలో ఉంది. ఇలాంటి టిప్స్ కోసం సబ్‌స్క్రైబ్ చేయండి.', desc: 'ఫ్రీ కాలిక్యులేటర్ + చెక్‌లిస్ట్' },
};
// Exam-eve Shorts (user, 21 Dec 2026: "one day before any exam, post a Short: all the best and precautions"):
// a worried hook, the official exam-day precautions as steps, then a warm "All the best".
const EVE = {
  ask: { en: 'Exam tomorrow?', te: 'రేపే ఎగ్జామ్?!' },
  bubble: { en: 'EXAM TOMORROW?', te: 'రేపే ఎగ్జామ్?!' },
  wish: { en: 'ALL THE BEST', te: 'ఆల్ ది బెస్ట్' },
};
const CTA_EVE = {
  en: { ...CTA.en, say: 'All the best for your exam tomorrow! Subscribe to Marg Disha for more exam tips.', desc: 'All the best! 👍' },
  te: { ...CTA.te, say: 'రేపటి ఎగ్జామ్‌కి ఆల్ ది బెస్ట్! ఇలాంటి టిప్స్ కోసం మార్గ్‌దిశను సబ్‌స్క్రైబ్ చేయండి.', desc: 'ఆల్ ది బెస్ట్! 👍' },
};
// Instagram Reels (user, 28 Dec 2026: "from now on youtube videos and instagram videos in the mail"): every lively Short
// also gets an Instagram copy in <dir>/<lang>-ig: the same video and voice, but the end says "Follow" and "link in bio"
// (links in Reel captions can't be tapped), plus an Instagram caption. REELS=0 turns it off.
export const REELS = process.env.REELS !== '0';
let reelMode = false;
const IG_CTA = {
  en: { say: 'Official link is in our bio. Follow Marg Disha for daily job updates.', sub: 'FOLLOW', subd: 'FOLLOWING ✓', desc: 'Link in bio' },
  te: { say: 'అఫీషియల్ లింక్ మా బయోలో ఉంది. రోజూ జాబ్ అప్‌డేట్స్ కోసం మార్గ్‌దిశను ఫాలో అవ్వండి.', sub: 'ఫాలో', subd: 'ఫాలో అయ్యారు ✓', desc: 'లింక్ బయోలో' },
};
const IG_EVE = {
  en: { ...IG_CTA.en, say: 'All the best for your exam tomorrow! Follow Marg Disha for more exam tips.', desc: 'All the best! 👍' },
  te: { ...IG_CTA.te, say: 'రేపటి ఎగ్జామ్‌కి ఆల్ ది బెస్ట్! ఇలాంటి టిప్స్ కోసం మార్గ్‌దిశను ఫాలో అవ్వండి.', desc: 'ఆల్ ది బెస్ట్! 👍' },
};
// The three colour styles the user picked (Dec 2026). A last-date reminder is always red (urgent).
export const THEMES = ['electric', 'lime', 'fire'];
export const themeFor = (id, kind) => (kind === 'last' ? 'fire' : THEMES[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % THEMES.length]);

const MODELS = (process.env.TEXT_MODELS || 'gemini-3-flash-preview,gemini-2.5-flash,gemini-2.5-pro,gemini-2.5-flash-lite').split(',');
async function gemini(prompt) {
  const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } };
  for (let i = 0; i < 6; i++) {
    const res = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/${MODELS[0]}:generateContent?key=${VKEY}`,
      { method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch((e) => ({ status: 0, json: async () => ({ error: { message: e.message } }) }));
    if ((res.status === 404 || res.status === 400) && MODELS.length > 1) { console.log(`  ${MODELS[0]} not available, trying ${MODELS[1]}`); MODELS.shift(); i--; continue; }
    const j = await res.json().catch(() => ({}));
    const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (txt) { try { return JSON.parse(txt.replace(/^```json|```$/g, '')); } catch { console.log('  bad JSON', txt.slice(0, 200)); } }
    else console.log('  gemini', res.status, JSON.stringify(j.error?.message ?? '').slice(0, 160));
    await new Promise((ok) => setTimeout(ok, res.status === 429 ? 30000 : 3000));
  }
  return null;
}

/** The script prompt. kind: 'new' (new recruitment), 'last' (last date reminder), 'notice' (an official notice, title only), 'guide' (next to a long video; focus = the one part it covers). */
// User rule (24 Dec 2026, after a TGPSC Short named no qualification and a viewer had to correct it): every job Short says
// who can apply, from the official notice, in English and Telugu (new recruitment, last date and notice Shorts).
const WHO_CAN_APPLY = ` WHO CAN APPLY (must, when the facts give a qualification): for a job or recruitment, check.qt is "Who can apply?" / "ఎవరు అప్లై చేయొచ్చు?"; row 1 is the educational qualification exactly as the facts give it (per post if posts differ, e.g. "ITI Draughtsman Civil", "Diploma in Civil"); row 2 is the age limit if the facts give it; check.say says the qualification aloud. One thumbnail chip shows the main qualification (e.g. "ITI Pass", "Diploma", "Any Degree"). Never name a qualification that is not in the facts, never say "any degree" or that graduates or B.Tech holders can apply unless the facts say so, and if the facts say a degree such as B.Tech is not listed, say "B.Tech not listed" rather than leaving viewers to guess. For a result, admit card or schedule notice (no applications open), skip this.`;
export function scriptPrompt({ facts, kind, when, today, focus, topic, mode, eve }) {
  if (kind === 'howto') return howtoPrompt({ facts, today, focus, topic, mode, eve });
  const angle = {
    new: 'A NEW recruitment or scheme. Make viewers feel they must not miss it.',
    last: `A LAST DATE reminder: the last date to apply is in the facts. Make viewers worried about missing it; the ask hook must be "Haven't applied yet?" / "ఇంకా అప్లై చేయలేదా?". People watch this Short for days after it is uploaded, so NEVER say today, tomorrow, tonight, this evening, now closing, ఈరోజు, ఈరోజే, రేపు, రేపే, ఈ రాత్రి or ఈ సాయంత్రం anywhere (speech, screen text, stamp, thumbnail, title, summary, pinned comment): always say the actual date, e.g. "Last date: 24 December" / "చివరి తేదీ: డిసెంబర్ 24", with the closing time if the facts give one.`,
    notice: 'A new official notice. Tell viewers what happened and what to do now.',
    guide: 'A quick guide to this exam or job (made next to our full long video on it): what it is and what you get, who can apply, how selection works. Surprise viewers with the most useful fact. No last date unless the facts give one that is today or later. TITLE RULE for this guide: never use the words Notification, Released, Apply Now, Out, నోటిఫికేషన్ or విడుదల, and no year, unless the facts show applications open today; use guide words people search instead (e.g. "Eligibility", "Age Limit", "How to Apply", "Selection Process", "Mistakes to Avoid", "Complete Guide"). The same goes for screen text: hook.stamp and hook.big must never say NEW, LATEST, OUT, APPLY NOW, కొత్త or విడుదల; use a guide word (e.g. "MUST KNOW", "GUIDE" / "తెలుసుకోండి"). The youtube_title must name what this Short covers (its focus), not "Complete Guide".',
  }[kind];
  return `You write a 22 to 28 second vertical YouTube Short for MargDisha (free Indian website for exams, jobs, admissions and scholarships), in ENGLISH and in TELUGU. ${angle}
Today is ${today}. Use ONLY the facts below from the official notification. Never invent numbers, dates, fees, age limits or eligibility. A number may appear only if it is in the facts, and the Telugu numbers must be exactly the English ones. Never describe the total number of posts with a word that fits only some of them (e.g. not "720 executive jobs" when only 471 are executive). Never say "today" or "just now" unless the facts say so. Never promise selection or a job. People apply or download on the OFFICIAL website, never on Marg Disha: never say "apply on Marg Disha" or "check Marg Disha".

NOT OPEN YET (user rule, 30 Dec 2026: a wrong "apply now" breaks subscribers' trust): if the facts say applications (or registration) start on a date after today, the Short is about getting ready: say the start date (e.g. "Apply from 18 January" / "జనవరి 18 నుంచి అప్లై") and NEVER say or show Apply Now, open now, apply today, Applied yet?, Haven't applied yet?, HURRY UP!, అప్లై చేశారా?, ఇంకా అప్లై చేయలేదా? or త్వరపడండి! anywhere (speech, screen text, stamp, badge, thumbnail, title, summary, pinned comment). Use "Did you know?" or "Is it real?!" as the ask hook and a stamp like "COMING SOON" or "GET READY". If the facts give no application start date, do not claim applications are open unless the facts say so.

FACTS:
${facts}
${focus ? `\nTHIS SHORT IS ONLY ABOUT: ${focus}\nBuild every scene around this one part (the hook, the big word, the cards and the 3 rows), using the facts above.\n` : ''}
The Short has these scenes, each with words on screen and one spoken line:
1. ask: the hook on the first frame. ask1 MUST be one of: ${HOOKS.en.map((h) => `"${h}"`).join(', ')} (Telugu: ${HOOKS.te.map((h) => `"${h}"`).join(', ')}), chosen to fit the news (surprise or worry): "Applied yet?" and "Haven't applied yet?" ONLY when applications are open now; for results, admit cards, interviews, answer keys and schedules use "Did you know?" or "Is it real?!"; for a rule or a common error use "Don't make this mistake!". ask2: the news in at most 34 characters. say: ask1 then ask2, at most 12 words.
2. hook: total: the total number of posts/vacancies/seats ONLY if the facts give it, else null. big: if total is null, the update in 1 to 3 words, at most 14 characters (e.g. "RESULT OUT", "ADMIT CARD", "APPLY NOW"). kw1: at most 18 characters under it (e.g. "Government jobs"). kw2: 2 or 3 short words, at most 22 characters (e.g. "are open now"). stamp: at most 12 characters (e.g. "RIGHT NOW", "NEW"). say: at most 14 words, stressing the number or the update.
3. who: org: the short name, at most 10 characters. orgFull: full name, at most 48 characters. cards: 1 or 2 cards {t: two short lines joined by "|", each at most 26 characters (post name | where), n: posts for that card ONLY if in the facts, else null}. place: where the jobs are, at most 22 characters, or "". say: at most 22 words.
4. check: qt: a question at most 24 characters (e.g. "Who can apply?", "What to do now?"). rows: exactly 3 {b: at most 20 characters, s: at most 40 characters} (eligibility, age, how to apply, or steps to download / check). say: at most 22 words.${['new', 'last', 'notice'].includes(kind) ? WHO_CAN_APPLY : ''}
4b. docs: ONLY if the facts list the documents or certificates needed to apply (a "Documents needed" line), else null. {qt: at most 24 characters (e.g. "Keep these ready", "ఇవి రెడీగా ఉంచుకోండి"), rows: 1 to 3 {b: a document name at most 22 characters, s: at most 40 characters (what it is for or a tip from the facts)}, say: at most 24 words}. Name only documents the facts list; never add a document that is not in the facts.
5. date: ONLY if the facts give a last date or exam date that is today or later, else null. {lt: at most 16 characters ("Last date"/"Exam date"), mon: the month (English: 3 capital letters like "DEC"; Telugu: the month name), day: the day number, yr: the full date at most 30 characters, say: at most 8 words}.
Also per language: tag: at most 12 characters for a corner badge (e.g. "JOB ALERT", "RESULT", "LAST DATE"). thumb: {topic: the main exam, job or organisation as people search it, with the state for a state job, in English capital letters, at most 14 characters (e.g. "AP GROUP 2", "TG GROUP 1", "AP POLICE SI", "RRB NTPC", "SSC CGL"; the same in both languages)${topic ? `, here exactly "${topic}"` : ''}, big: the total posts with commas (e.g. "1,393") or 1 word at most 8 characters, mid: at most 18 characters (e.g. "Govt jobs"), big and mid must not repeat the topic, head: the headline banner, at most 28 characters: the department or recruiting body with what happened, as Telugu job channels write it (e.g. "Revenue Dept New Jobs", "రెవెన్యూ శాఖలో ఉద్యోగాలు", "విద్యా శాఖ కొత్త నోటిఫికేషన్", "Group 2 Result Out"), value: the most attractive number: the monthly salary (the starting figure of the pay, e.g. "65,360") if the facts give pay, else the total posts (e.g. "1,393"), else null; never a number that is not in the facts, unit: what value is, at most 10 characters ("Salary"/"జీతం" or "Posts"/"పోస్టులు"), chips: 1 to 3 short eligibility or ease facts from the facts only, each at most 16 characters (e.g. "10th Pass", "Any Degree", "Age 18-44", "No Exam", "No Interview", "No Fee", "Women only"); never say No Exam, No Interview, No Fee or No Experience unless the facts say so, hook: at most 16 characters, one of ${BUBBLES.en.map((h) => `"${h}"`).join(', ')} (Telugu: ${BUBBLES.te.map((h) => `"${h}"`).join(', ')}); "HURRY UP!" and "APPLIED YET?" only when applications are open}.
youtube_title: at most 80 characters, start with the search words (exam or organisation, the year only if in the facts, then "Notification"/"Last Date"/"Result Out"/"Admit Card" etc.), then " | " and the department and qualification (e.g. "Revenue Dept", "10th Pass", "Any Degree") and the salary or posts if the facts give them (e.g. "₹65,360 Salary", "160 Posts"), no hashtags, no emojis. Use the short name people type in YouTube search (e.g. "APHC", "MHSRB", "TGPSC", "APPSC", "AP DSC"), not only the full name; most viewers find these Shorts by search. summary: two sentences for the description, facts only. pinned_comment: one friendly question, at most 110 characters, ending with 👇.

TELUGU: natural spoken Telugu as Telugu news YouTube channels speak, not a word-for-word translation. Keep exam names, post names and abbreviations in English letters as Telugu viewers say them (SSC, TGPSC, Group 2, ICAR, online, apply). Numbers as digits. The Telugu youtube_title mixes Telugu with the English search words (e.g. "TGPSC Group 2 నోటిఫికేషన్ | 783 పోస్టులు").
In "say" lines: no emojis, no brackets, no web addresses; write "Marg Disha" for the site.

Return JSON: {"en": {tag, ask1, ask2, ask_say, hook: {total, big, kw1, kw2, stamp, say}, who: {org, orgFull, cards, place, say}, check: {qt, rows, say}, docs, date, thumb: {topic, big, mid, head, value, unit, chips, hook}, youtube_title, summary, pinned_comment}, "te": {same keys}, "hashtags": [3 hashtags without #, most specific first], "tags": [6 to 10 search tags written as students type them in YouTube search, in lowercase, including "<short name> latest news" and "<short name> update today" (e.g. "mhsrb update today", "ap dsc latest news")], "photo": "a photo idea for the background: the real workplace or scene of these jobs or this exam in India, at most 35 words (e.g. 'Indian police constables on duty at a busy city junction'), no text or logos"}`;
}

/** How-to Short (user, 14 Dec 2026: "small info but the opening is so long; focus on how, like instructions for
 *  first-time students"): a 2-second hook, then 4 or 5 numbered steps that each teach one thing, then a short end. */
export function howtoPrompt({ facts, today, focus, topic, mode, eve }) {
  if (eve) return evePrompt({ facts, today, focus, topic, eve, mode });
  return `You write a 28 to 34 second vertical YouTube Short for MargDisha (free Indian website for exams and jobs), in ENGLISH and in TELUGU.
It is a HOW-TO for students writing this exam for the FIRST time: almost the whole Short is clear instructions, like a senior telling a junior exactly what to do. No news intro, no talk about the number of posts, no "who is recruiting".
Today is ${today}. Use ONLY the facts below from the official notification and press note. Never invent numbers, times, rules or marks. A number may appear only if it is in the facts, and the Telugu numbers must be exactly the English ones. Never promise selection.

FACTS:
${facts}

THIS SHORT TEACHES: ${focus}

Scenes:
1. ask: the hook, spoken in about 2 seconds. ask1 MUST be one of: ${HOOKS.en.map((h) => `"${h}"`).join(', ')} (Telugu: ${HOOKS.te.map((h) => `"${h}"`).join(', ')}); for rules and mistakes use "Don't make this mistake!", for marks use "Did you know?". ask2: what this Short teaches, at most 30 characters (e.g. "5 exam day rules", "Calculate your marks"). ask_say: at most 9 words.
2. steps: 4 or 5 steps, in the order a student does them. Each step {t: the instruction as a short command, at most 24 characters (e.g. "Paste your photo", "Reach by 9 AM"), s: the exact detail from the facts, at most 46 characters (e.g. "Bottom left of page 1, with gum, no pins"), say: one spoken line of 10 to 16 words that tells the student exactly what to do and why}. For marks, the steps walk through the calculation with the example numbers from the facts.${mode === 'omr' || mode === 'cbt' ? `
   This exam is ${mode === 'omr' ? 'written on an OMR sheet with a pen' : 'a computer-based test'}. ${mode === 'omr'
    ? 'The step about answering on the OMR sheet gets v: "omr" (the screen shows a real-looking OMR sheet being filled with a pen). If the facts say which marks are read, one more step gets v: "omrcheck" (the screen shows the same answer marked 6 ways: fully filled is COUNTED; half filled, tick, cross, two circles and a dot are NOT COUNTED); its say line explains that. '
    : 'The step about answering on the computer gets v: "cbt" (the screen shows an option being clicked and Save & Next pressed). '}every other step has v: null.` : ''}
Also per language: tag: at most 12 characters (e.g. "EXAM TIPS", "MARKS"). thumb: {topic: ${topic ? `exactly "${topic}"` : 'the exam in English capital letters, at most 14 characters'}, big: 1 word or number at most 8 characters, mid: at most 18 characters, head: the headline banner, at most 28 characters (e.g. "Exam Day Rules", "ఎగ్జామ్ డే రూల్స్"), value: a number from the facts that fits the topic or null, unit: what value is, at most 10 characters, chips: 1 to 3 short facts from the facts, each at most 16 characters, hook: at most 16 characters, one of ${BUBBLES.en.map((h) => `"${h}"`).join(', ')} (Telugu: ${BUBBLES.te.map((h) => `"${h}"`).join(', ')}) but never "HURRY UP!" or "APPLIED YET?"}.
youtube_title: at most 80 characters, start with the search words people type (e.g. "TS Police Constable Exam Day Rules 2026", "TG Police Constable Marks Calculation"), no hashtags or emojis. summary: two sentences for the description, facts only. pinned_comment: one friendly question, at most 110 characters, ending with 👇.

TELUGU: natural spoken Telugu as Telugu exam-tips channels speak, not word-for-word. Keep exam words in English letters as students say them (hall ticket, OMR, negative marking, OC, BC). Numbers as digits.
In "say" lines: no emojis, no brackets, no web addresses; write "Marg Disha" for the site.

Return JSON: {"en": {tag, ask1, ask2, ask_say, steps: [{t, s, say, v}], thumb: {topic, big, mid, head, value, unit, chips, hook}, youtube_title, summary, pinned_comment}, "te": {same keys, the same number of steps}, "hashtags": [3 hashtags without #, most specific first], "tags": [6 to 10 search tags in lowercase as students type them], "photo": "a photo idea for the background: the real scene of this exam in India, at most 35 words (e.g. 'Indian students checking their hall tickets outside an exam centre in the morning'), no text or logos"}`;
}

/** Exam-eve Short: posted the day before the exam. "All the best" plus the official exam-day precautions, as steps. */
export function evePrompt({ facts, today, focus, topic, eve, mode }) {
  return `You write a 28 to 34 second vertical YouTube Short for MargDisha (free Indian website for exams and jobs), in ENGLISH and in TELUGU.
It goes out the DAY BEFORE the exam (exam day: ${eve}). It wishes every candidate "All the best" and gives the precautions for tomorrow, like a caring senior speaking to a nervous junior the night before. No news intro, no number of posts, no "who is recruiting", no syllabus or study tips.
Today is ${today}. Use ONLY the facts below from the official notification, information bulletin and hall ticket. Never invent times, rules, items or numbers. A number may appear only if it is in the facts, and the Telugu numbers must be exactly the English ones. Never promise selection.

FACTS:
${facts}

THIS SHORT COVERS: ${focus || 'the most important exam-day precautions in the order a candidate meets them: what to carry, when to reach, what is not allowed, the rules inside the hall'}

Scenes:
1. ask: the hook, spoken in about 2 seconds. ask1 MUST be exactly "${EVE.ask.en}" (Telugu: exactly "${EVE.ask.te}"). ask2: at most 30 characters, e.g. "All the best + 5 checks" / "ఆల్ ది బెస్ట్ + 5 జాగ్రత్తలు". ask_say: at most 10 words and it wishes all the best (e.g. "Exam tomorrow? All the best! Check these 5 things.").
2. steps: 4 or 5 precautions, in the order the candidate meets them tomorrow (night before / leaving home, at the gate, inside the hall). Each step {t: a short command, at most 24 characters (e.g. "Print the hall ticket", "Reach by 8:30 AM", "No phone, no watch"), s: the exact detail from the facts, at most 46 characters, say: one spoken line of 10 to 16 words that says what to do and why, v: null}. Pick the precautions where a mistake costs the exam (late entry, missing ID or photo, banned items, biometrics) first.${mode === 'cbt' ? ' If one step is about answering on the computer, it gets v: "cbt" (the screen shows an option being clicked and Save & Next pressed).' : mode === 'omr' ? ' If one step is about filling the OMR sheet, it gets v: "omr" (the screen shows a real-looking OMR sheet being filled with a pen).' : ''}
Also per language: tag: at most 12 characters (e.g. "EXAM TOMORROW", "రేపే ఎగ్జామ్"). thumb: {topic: ${topic ? `exactly "${topic}"` : 'the exam in English capital letters, at most 14 characters'}, big: "ALL THE BEST" in English and "ఆల్ ది బెస్ట్" in Telugu, mid: at most 18 characters (e.g. "Exam tomorrow"), head: the headline banner, at most 28 characters (e.g. "Exam Tomorrow: 5 Checks", "రేపే ఎగ్జామ్: 5 జాగ్రత్తలు"), value: null, unit: null, chips: 1 to 3 short precautions from the facts, each at most 16 characters (e.g. "Reach by 8:30", "Photo ID", "No phone"), hook: exactly "${EVE.bubble.en}" (Telugu: exactly "${EVE.bubble.te}")}.
youtube_title: at most 80 characters, start with the search words people type the day before (e.g. "TG TET Exam Tomorrow: Exam Day Rules and Instructions 2027", "TG TET రేపే ఎగ్జామ్: All the best, ఈ జాగ్రత్తలు తీసుకోండి"), no hashtags or emojis. summary: two sentences for the description, wishing all the best and naming the key precautions, facts only. pinned_comment: a warm wish and one question, at most 110 characters, ending with 👇 (e.g. "All the best for tomorrow! Which centre did you get? 👇").

TELUGU: natural spoken Telugu as Telugu exam-tips channels speak, not word-for-word. Keep exam words in English letters as students say them (hall ticket, ID proof, biometric, CBT, OMR). Numbers and times as digits.
In "say" lines: no emojis, no brackets, no web addresses; write "Marg Disha" for the site.

Return JSON: {"en": {tag, ask1, ask2, ask_say, steps: [{t, s, say, v}], thumb: {topic, big, mid, head, value, unit, chips, hook}, youtube_title, summary, pinned_comment}, "te": {same keys, the same number of steps}, "hashtags": [3 hashtags without #, most specific first], "tags": [6 to 10 search tags in lowercase as students type them, including "<exam> exam tomorrow" and "<exam> exam day instructions"], "photo": "a photo idea for the background: hopeful candidates outside an exam centre in India the morning of this exam, at most 35 words, no text or logos"}`;
}

/** How-to script -> lively job: ask, step1..stepN, cta. */
function howtoJob(g, lang, { id, theme, bgs, mode, eve }) {
  const L = g[lang]; const c = (eve ? CTA_EVE : CTA_HOWTO)[lang];
  // the eve hook is fixed (worry first, then the wish), whatever the script says
  if (eve) { L.ask1 = EVE.ask[lang]; L.thumb = { ...(L.thumb || {}), hook: EVE.bubble[lang], value: null, unit: null, wish: EVE.wish[lang] }; }
  const steps = (L.steps || []).filter((x) => x?.t && x?.say).slice(0, 5);
  if (steps.length < 3 || steps.length !== Math.min(5, (g.en.steps || []).filter((x) => x?.t && x?.say).length)) throw new Error(`${lang}: steps missing`);
  const segments = [{ scene: 'ask', text: L.ask_say || `${L.ask1} ${L.ask2}` },
    ...steps.map((x, i) => ({ scene: `step${i + 1}`, text: x.say, mood: 'Speak clearly and warmly, like a caring senior giving an important tip. Not too slow.' })),
    { scene: 'cta', text: c.say, ...(eve ? { mood: 'Warm, happy and encouraging, like wishing a younger sibling luck the night before.' } : {}) }];
  if (segments.some((x) => !String(x.text || '').trim())) throw new Error(`${lang}: a spoken line is missing`);
  return {
    id: `${id}-${lang}`, lang, theme, bg: 'scenes', bgs, emotion: true, languageCode: lang === 'te' ? 'te-IN' : 'en-IN',
    voices: lang === 'te' ? ['te-IN-Chirp3-HD-Kore', 'te-IN-Standard-A'] : ['en-IN-Chirp3-HD-Kore'], speed: lang === 'te' ? 1.12 : 1.05,
    nums: { total: null, p1: null, p2: null, day: null }, segments,
    ui: { tag: cut(L.tag, 14), ask1: cut(L.ask1, 26), stop: '?', icon: 'q', ask2: cut(L.ask2, 36),
      // a visual step (OMR sheet or computer screen) only when the plan says how the exam is written
      steps: steps.map((x, i) => ({ t: cut(x.t, 28), s: cut(x.s, 52), v: mode && [mode, ...(mode === 'omr' ? ['omrcheck'] : [])].includes(g.en.steps?.[i]?.v) ? g.en.steps[i].v : null })),
      of: lang === 'te' ? 'స్టెప్' : 'STEP', sub: c.sub, subd: c.subd, desc: c.desc },
  };
}

// A number may be shown only if the facts contain it (Gemini sometimes adds one).
const digits = (s) => String(s).replace(/[^\d]/g, '');
const inFacts = (n, facts) => n != null && digits(n) !== '' && digits(facts.replace(/,/g, '')).length > 0 && new RegExp(`(^|[^\\d])${digits(n)}([^\\d]|$)`).test(facts.replace(/(\d),(?=\d)/g, '$1'));
const cut = (s, n) => { s = String(s ?? '').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
const num = (v, facts) => { const n = v == null ? null : Number(digits(v)); return n && inFacts(n, facts) ? n : null; };

/** Gemini's answer for one language -> the lively template's job (segments, ui, nums). */
export function toJob(g, lang, { id, theme, facts, bgs, kind }) {
  const L = g[lang]; const c = (kind === 'guide' ? CTA_GUIDE : CTA)[lang]; const E = g.en;
  const cards = (L.who?.cards || []).slice(0, 2); const ecards = (E.who?.cards || []).slice(0, 2);
  const total = num(E.hook?.total, facts);
  const eday = E.date && E.date.day && inFacts(E.date.day, facts) ? Number(digits(E.date.day)) : null;
  const date = eday && L.date ? L.date : null;
  // People apply on the official website: a line that sends them to MargDisha instead is corrected.
  const off = (t) => String(t || '').replace(/\b(check|visit|see|read)\s+(the\s+)?Marg\s?Disha(\s+website)?\b/gi, '$1 the official notification').replace(/\s*\b(on|at|from|via|through|in)\s+(the\s+)?Marg\s?Disha(\s+website)?\b/gi, ' on the official website')
    .replace(/Marg\s?Disha\s*(ద్వారా|లో|వెబ్‌సైట్‌లో|వెబ్‌సైట్)/g, 'అఫీషియల్ వెబ్‌సైట్‌లో').replace(/మార్గ్\s?దిశ\s*(ద్వారా|లో)/g, 'అఫీషియల్ వెబ్‌సైట్‌లో');
  for (const k of ['hook', 'who', 'check', 'docs', 'date']) if (L[k]?.say) L[k].say = off(L[k].say);
  // documents only when the facts list them (the official notice's own list)
  const docs = /documents? needed/i.test(facts) && L.docs?.rows?.length && L.docs.say ? L.docs : null;
  if (L.ask_say) L.ask_say = off(L.ask_say);
  const segments = [
    { scene: 'ask', text: L.ask_say || `${L.ask1} ${L.ask2}` },
    { scene: 'hook', text: L.hook?.say },
    { scene: 'who', text: L.who?.say },
    { scene: 'check', text: L.check?.say },
    ...(docs ? [{ scene: 'docs', text: docs.say }] : []),
    ...(date ? [{ scene: 'date', text: date.say }] : []),
    { scene: 'cta', text: c.say },
  ];
  if (segments.some((s) => !String(s.text || '').trim())) throw new Error(`${lang}: a spoken line is missing`);
  const rows = (L.check?.rows || []).slice(0, 3); while (rows.length < 3) rows.push({ b: '', s: '' });
  const ui = {
    tag: cut(L.tag, 14), ask1: cut(L.ask1, 26), stop: '?', icon: 'q', ask2: cut(L.ask2, 40),
    big: cut(L.hook?.big, 16), kw1: cut(L.hook?.kw1, 20), kw2: cut(L.hook?.kw2, 24), stamp: cut(L.hook?.stamp, 14),
    org: cut(L.who?.org, 12), orgFull: cut(L.who?.orgFull, 52), c1: cut(cards[0]?.t, 56), c2: cut(cards[1]?.t, 56), posts: lang === 'te' ? 'పోస్టులు' : 'posts', india: cut(L.who?.place, 24),
    qt: cut(L.check?.qt, 26), ...Object.fromEntries(rows.flatMap((r, i) => [[`r${i + 1}b`, cut(r.b, 22)], [`r${i + 1}s`, cut(r.s, 44)]])),
    dq: cut(docs?.qt, 26), ...Object.fromEntries((docs?.rows || []).slice(0, 3).flatMap((r, i) => [[`d${i + 1}b`, cut(r.b, 24)], [`d${i + 1}s`, cut(r.s, 44)]])),
    lt: cut(date?.lt, 18), mon: cut(date?.mon, 12), yr: cut(date?.yr, 32), sub: c.sub, subd: c.subd, desc: c.desc,
  };
  return {
    id: `${id}-${lang}`, lang, theme, bg: 'scenes', bgs, emotion: true, languageCode: lang === 'te' ? 'te-IN' : 'en-IN',
    voices: lang === 'te' ? ['te-IN-Chirp3-HD-Kore', 'te-IN-Standard-A'] : ['en-IN-Chirp3-HD-Kore'], ...(lang === 'te' ? { speed: 1.08 } : {}),
    nums: { total, p1: num(ecards[0]?.n, facts), p2: cards[1] ? num(ecards[1]?.n, facts) : null, day: date ? eday : null },
    segments, ui,
  };
}

/** The "board" thumbnail (user, 10 Dec 2026, from Telugu job channels): headline banner, salary or posts as the
 *  biggest text, eligibility chips, a small last-date tag. Numbers only when the facts contain them. */
// The big thumbnail word: whole, or not at all (a cut Telugu word like "పూర్తి…" says nothing). Counts letters as
// people see them, so Telugu vowel signs don't count as extra characters.
const seg = new Intl.Segmenter('te', { granularity: 'grapheme' });
const fit = (s, n = 16) => { s = String(s ?? '').trim(); return s && [...seg.segment(s)].length <= n ? s : ''; };
export function board(L, E, lang, job, facts) {
  const T = L.thumb || {}; const ET = E?.thumb || {};
  const v = ET.value != null && inFacts(ET.value, facts) ? String(T.value && digits(T.value) === digits(ET.value) ? T.value : ET.value).replace(/[^\d,]/g, '') : '';
  const unit = v ? cut(T.unit || (lang === 'te' ? 'పోస్టులు' : 'Posts'), 12) : '';
  const last = job.nums.day && job.ui.lt ? `${job.ui.lt}: ${job.nums.day} ${String(E?.date?.mon || '').toUpperCase().slice(0, 3)}` : '';
  return { style: 'board', head: cut(T.head || L.hook?.kw1 || '', 40), value: v || T.wish || fit(L.hook?.big) || fit(E?.hook?.big) || cut(L.hook?.big, 12), unit, chips: (T.chips || []).map((c) => cut(c, 18)).filter(Boolean).slice(0, 3),
    last };
}

/** A 9:16 photo of the job's workplace for the background (no text). Returns false if no picture came back. */
export async function photo(idea, file) {
  const prompt = `Photorealistic vertical 9:16 photo: ${idea}. Real place in India, natural people, cinematic light, shallow depth of field, calm and uncluttered, darker at the top and bottom. No text, no letters, no signboards, no logos, no national emblem or Ashoka lion capital, no flags.`;
  for (let i = 0; i < 3; i++) {
    const r = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash-image:generateContent?key=${VKEY}`, {
      method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: '9:16' } } }) })
      .catch((e) => ({ status: 0, json: async () => ({ error: { message: e.message } }) }));
    const j = await r.json().catch(() => ({}));
    const img = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (img) { writeFileSync(file, Buffer.from(img, 'base64')); return true; }
    console.log(`  photo: ${r.status} ${JSON.stringify(j.error?.message ?? j.promptFeedback ?? j.candidates?.[0]?.finishReason ?? j.candidates?.[0]?.content?.parts?.[0]?.text ?? '').slice(0, 200)}`);
    await new Promise((d) => setTimeout(d, r.status === 429 ? 40000 : 3000));
  }
  return false;
}

/**
 * Writes everything one Short needs, in both languages.
 * o: { id, dir, facts, kind, when?, today, fallbackBg (a 9:16 picture if the photo fails), txt(lang, g, job) -> upload text }
 * Returns { g, theme } or null when the script failed.
 */
// Words that go stale: a last-date Short is watched for days, so it names the date instead (user, 22 Dec 2026).
export const RELATIVE_DAY = /\b(today|tomorrow|tonight|this evening)\b|ఈరోజు|ఈరోజే|ఈ రోజు|రేపు|రేపే|ఈ రాత్రి|ఈ సాయంత్రం/i;

// Everything viewers see or hear; search tags (e.g. "rbi update today") are only typed searches, so they may keep it.
const seen = (g) => JSON.stringify(g, (k, v) => (k === 'tags' ? undefined : v));

export async function prepare(o) {
  let g = await gemini(scriptPrompt(o));
  for (let i = 0; o.kind === 'last' && g && RELATIVE_DAY.test(seen(g)) && i < 3; i++) {
    const s = seen(g), m = s.match(RELATIVE_DAY);
    console.log(`  script says "${m[0]}" instead of the date (…${s.slice(Math.max(0, m.index - 60), m.index + 30)}…), asking again`);
    g = await gemini(scriptPrompt(o) + '\n\nYour last answer said today/tomorrow (or ఈరోజే/రేపే). Write it again with the actual date instead, everywhere.');
  }
  if (o.kind === 'last' && g && RELATIVE_DAY.test(seen(g))) { console.log('  script still says today/tomorrow, skipped'); return null; }
  // A cut-off answer once lost a Telugu Short (IBPS Clerk part 1, 27 Dec 2026), so ask one more time first.
  if (!g?.en || !g?.te) { console.log('  script came back incomplete, asking again'); g = await gemini(scriptPrompt(o)); }
  if (o.kind === 'last' && g && RELATIVE_DAY.test(seen(g))) { console.log('  script says today/tomorrow, skipped'); return null; }
  if (!g?.en || !g?.te) { console.log('  script came back incomplete'); return null; }
  o = { ...o, dir: path.resolve(o.dir) }; mkdirSync(o.dir, { recursive: true });
  const theme = themeFor(o.id, o.kind);
  const scene = path.join(o.dir, 'scene.png');
  if (!(g.photo && await photo(g.photo, scene))) copyFileSync(path.resolve(o.fallbackBg), scene);
  const P = (n) => path.join(HERE, 'photos', n);
  const bgs = { ask: scene, hook: scene, who: scene, check: P('bg-apply.jpg'), date: P('bg-calendar.jpg'), cta: scene };
  if (o.kind === 'howto') for (let i = 1; i <= 5; i++) bgs[`step${i}`] = i % 2 ? scene : P('bg-apply.jpg');
  if (o.kind === 'notice') bgs.check = scene;
  for (const lang of o.langs || LANGS) {
    const d = path.join(o.dir, lang); mkdirSync(d, { recursive: true });
    let job; try { job = o.kind === 'howto' ? howtoJob(g, lang, { id: o.id, theme, bgs, mode: o.mode, eve: o.eve }) : toJob(g, lang, { id: o.id, theme, facts: o.facts, bgs, kind: o.kind }); } catch (e) { console.log(`  ${e.message}`); return null; }
    if (o.kind === 'last') job.moods = { ask: 'Sound worried and urgent, like warning a friend who has not applied yet.' };
    writeFileSync(path.join(d, 'script.json'), JSON.stringify(job, null, 1));
    await record(job, d);
    const L = g[lang];
    // the main exam or job on every thumbnail (user, 4 Dec 2026: "add main theme like AP Group 2"), the same in both languages
    const topic = cut(String(o.topic || g.en?.thumb?.topic || L.thumb?.topic || '').toUpperCase(), 16);
    // the organisation's logo (or a name seal for emblem bodies) and, for railways, a framed train (user, 30 Dec 2026)
    const org = orgFor(topic, o.topic, o.id);
    writeFileSync(path.join(d, 'thumb.json'), JSON.stringify({ ...board(L, g.en, lang, job, o.facts), ...(org ? { org: { img: org.img, seal: org.seal }, inset: org.inset } : {}), photo: P(`girl-shock-${theme}.jpg`), scene, person: P('girl-cut.png'), full: true, lang, pal: theme, topic,
      big: cut(L.thumb?.big || (job.nums.total ? job.nums.total.toLocaleString('en-IN') : L.hook?.big), 10), mid: cut(L.thumb?.mid || L.hook?.kw1, 20),
      hook: cut(L.thumb?.hook || BUBBLES[lang][0], 18), mon: job.nums.day ? job.ui.mon : '', day: job.nums.day ? String(job.nums.day) : '', lbl: job.nums.day ? job.ui.lt : '', arrow: [348, 398] }));
    writeFileSync(path.join(d, 'upload.txt'), o.txt(lang, g, job));
    if (REELS) await reel(o, g, lang, job, d).catch((e) => console.log(`  Instagram copy failed (${lang}): ${e.message}`));
  }
  // The release gate: a Short that fails the last check is published only as a draft, with no mail (scripts/gate).
  const langs = o.langs || LANGS;
  await gate({ name: o.id, kind: o.eve ? 'eve' : o.kind, facts: o.facts, today: o.today, failOpen: o.kind === 'last' || !!o.eve,
    video: Object.fromEntries(langs.map((l) => [l, g[l]])) });
  return { g, theme };
}

/** The Instagram copy of one language: earlier voice files reused, only the last (cta) line recorded again. */
async function reel(o, g, lang, job, d) {
  const di = `${d}-ig`; mkdirSync(di, { recursive: true });
  const c = (o.eve ? IG_EVE : IG_CTA)[lang]; const last = job.segments.length - 1;
  if (job.segments[last]?.scene !== 'cta') throw new Error('no cta scene');
  const ij = { ...job, id: `${job.id}-ig`, segments: job.segments.map((x, i) => (i === last ? { ...x, text: c.say } : x)), ui: { ...job.ui, sub: c.sub, subd: c.subd, desc: c.desc, ig: true } };
  for (let i = 0; i < last; i++) copyFileSync(path.join(d, `seg-${i}.wav`), path.join(di, `seg-${i}.wav`));
  const tmp = path.join(di, 'cta'); await record({ ...ij, segments: [ij.segments[last]] }, tmp);
  copyFileSync(path.join(tmp, 'seg-0.wav'), path.join(di, `seg-${last}.wav`));
  writeFileSync(path.join(di, 'script.json'), JSON.stringify(ij, null, 1));
  copyFileSync(path.join(d, 'thumb.json'), path.join(di, 'thumb.json'));
  reelMode = true; try { writeFileSync(path.join(di, 'upload.txt'), o.txt(lang, g, ij)); } finally { reelMode = false; }
}

/** Every pinned comment ends with a subscribe + Telegram line: most viewers come from search, get their answer and leave without following. */
export const FOLLOW = {
  en: '🔔 Daily TG/AP and central job updates: subscribe to MargDisha and join our Telegram t.me/margdisha',
  te: '🔔 రోజూ TG/AP & central జాబ్ అప్‌డేట్స్ కోసం MargDisha ని Subscribe చేయండి, Telegram: t.me/margdisha',
};
export function pinnedComment(q, lang = 'en') {
  return `${cut(q, 130) || 'Which exam are you preparing for? Tell us in the comments 👇'}\n${FOLLOW[lang] || FOLLOW.en}`;
}

/** Upload text (.txt) in the same layout as before: TITLE, DESCRIPTION, TAGS, PINNED COMMENT, RELATED VIDEO. */
export function uploadText({ lang, g, lines, related }) {
  if (reelMode) return reelText({ lang, g, lines });
  const L = g[lang];
  const tags = [...new Set(['MargDisha', ...(g.tags || []).map((t) => String(t).replace(/^#/, '').trim()).filter(Boolean)])].slice(0, 12).join(', ');
  const hashtags = [...new Set([...(g.hashtags || []).map((h) => String(h).replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean).slice(0, 3), 'MargDisha'])].map((h) => '#' + h).join(' ');
  return ['TITLE', cut(String(L.youtube_title || '').replace(/\s*#\S+/g, ''), 90), '', 'DESCRIPTION', cut(L.summary, 450), '', ...lines, '',
    'MargDisha collects official notices and links you to the official website for free. Always read the full official notification before applying. We do not guarantee selection or admission.', '',
    'Subscribe for a new official update every day: https://www.youtube.com/@margdishaindia?sub_confirmation=1', '', hashtags, '',
    'TAGS', tags, '', 'PINNED COMMENT (post it after uploading, then pin it)', pinnedComment(L.pinned_comment, lang), '',
    'RELATED VIDEO (in the upload screen)', related, ''].join('\n');
}

/** Instagram Reel caption (.txt): links can't be tapped in a caption, so it points to the bio; up to 8 hashtags. */
export function reelText({ lang, g, lines }) {
  const L = g[lang];
  const seenTag = new Set();
  const tags = [...(g.hashtags || []).map((h) => String(h).replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean).slice(0, 3),
    'MargDisha', 'GovtJobs', lang === 'te' ? 'TeluguJobs' : 'JobAlert', 'Telangana', 'AndhraPradesh']
    .filter((h) => !seenTag.has(h.toLowerCase()) && seenTag.add(h.toLowerCase())).slice(0, 8).map((h) => '#' + h).join(' ');
  const follow = lang === 'te' ? '🔔 రోజూ TG/AP & central జాబ్ అప్‌డేట్స్ కోసం @margdishaindia ని ఫాలో అవ్వండి' : '🔔 Follow @margdishaindia for daily TG/AP and central job updates';
  const body = (lines || []).map((l) => String(l).replace(/https?:\/\/\S+/g, (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, ''))).filter((l) => !/^(More free updates|Full details on MargDisha|Full guide)/i.test(l)); // MargDisha's own links: the bio has it
  // Instagram allows 2,200 characters: keep the fact lines that fit
  let room = 1500; const keep = body.filter((l) => (room -= l.length + 1) > 0);
  return ['CAPTION (paste into Instagram)', cut(String(L.youtube_title || '').replace(/\s*#\S+/g, ''), 90), '', cut(L.summary, 450), '', ...keep, '',
    lang === 'te' ? '👉 అఫీషియల్ లింక్ మా బయోలో (margdisha.com)' : '👉 Official link in our bio (margdisha.com)', follow, '',
    'Always read the full official notification before applying.', '', tags, '',
    'COVER', 'Use the -thumb.jpg as the cover (Edit cover > Add from camera roll).', '',
    'FIRST COMMENT (optional)', cut(L.pinned_comment, 130) || 'Which exam are you preparing for? 👇', ''].join('\n');
}
