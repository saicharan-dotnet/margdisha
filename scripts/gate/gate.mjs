// Release gate (user, 28 Dec 2026: "what ever i get mails i uploaded all"). A release mail must mean the video was
// checked and is worth uploading, so every finished script is checked once more, by a separate Gemini call, against
// the facts it was written from (the official notice, MargDisha's checked alert or guide). A video that fails is still
// made, but scripts/gate/hold.sh moves it into a DRAFT release (drafts send no mail) with the reasons, and the morning
// upload list tells the user about it.
// Results are appended to $GATE_OUT (default gate-held.json): [{ name, pass, problems, kind }].
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const VKEY = process.env.VERTEX_API_KEY;
const OUT = process.env.GATE_OUT || 'gate-held.json';
const MODELS = (process.env.GATE_MODELS || 'gemini-3-flash-preview,gemini-2.5-pro').split(',');

export const GATE_RULES = `You are the strict last check before a MargDisha YouTube video is sent to the channel owner, who uploads every video she receives without reading it. MargDisha is a free website for students and job seekers in Andhra Pradesh and Telangana.
Compare the VIDEO (its title, description, on-screen text and narration, in English and sometimes Telugu) with the FACTS it was written from. Return JSON: {"pass": true or false, "problems": ["one short plain-English line per problem"]}.
Set pass to false if ANY of these is true:
1. A number, date, age limit, fee, salary, number of posts, qualification, subject, exam stage, website or document in the video is not in the FACTS, or differs from them. Rounding, translation into Telugu and plain-word rewording are fine, but a range or choice in the FACTS (e.g. "18 to 33 or 36 depending on the notice", "10th or ITI or NAC") must not become one fixed value or a different condition (e.g. "18 to 33", "10th and ITI", "some posts need ITI"). General advice (read the official notice, apply early, keep documents ready, check the website) is fine.
2. The video is about something already over on TODAY (a last date, exam, interview or event that the FACTS date before today), or the title, hook or stamp says new, out, released, apply now, applications open or notification while the FACTS do not show it is new or open now. A general guide about a yearly exam or job is fine if it does not claim that applications are open. A notification that the FACTS show was issued recently (or a new job alert) may be called new, out or released even when applications start on a later date; then it fails only if it says apply now, applications open now or applied yet.
3. It is about a job recruitment and does not say who can apply (the qualification).
4. The English and Telugu versions give different values for the same fact (one version leaving a detail out is fine).
5. It is ONLY one of these small notices: one course or one subject, an interview or document-verification schedule, identity verification, engagement of retired staff, appointment or posting orders, a corrigendum or a wait list, or a result or selection list for a few specialist doctor or faculty posts in one region. Nothing else counts as small: admit cards, exam dates, results, selection lists, merit lists, answer keys and recruitments are NOT small, for any board (whether a notice is worth a video was already decided before this check).
Do not fail a video for style, for leaving facts out (in one language or both), or for its subscribe line. Fail only for a real problem you can point to. Never use outside knowledge: judge only by the FACTS and TODAY.`;

async function ask(prompt) {
  // Gemini 3 thinks for minutes on a strict check unless told to keep it short (every call timed out on 28 Dec 2026).
  const cfg = () => ({ responseMimeType: 'application/json', temperature: 0, ...(/gemini-3/.test(MODELS[0]) ? { thinkingConfig: { thinkingLevel: 'low' } } : {}) });
  for (let i = 0; i < 5; i++) {
    const res = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/${MODELS[0]}:generateContent?key=${VKEY}`,
      { method: 'POST', signal: AbortSignal.timeout(240000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: cfg() }) })
      .catch((e) => ({ status: 0, json: async () => ({ error: { message: e.message } }) }));
    if ((res.status === 404 || res.status === 400) && MODELS.length > 1) { console.log(`  gate: ${MODELS[0]} not available, trying ${MODELS[1]}`); MODELS.shift(); i--; continue; }
    const j = await res.json().catch(() => ({}));
    const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (txt) { try { const r = JSON.parse(txt.replace(/^```json|```$/g, '')); if (typeof r.pass === 'boolean') return r; } catch { /* asked again below */ } }
    console.log('  gate: no answer', res.status, JSON.stringify(j.error?.message ?? '').slice(0, 160));
    if (res.status === 0 && MODELS.length > 1) MODELS.push(MODELS.shift()); // a timeout: try the next model
    await new Promise((ok) => setTimeout(ok, res.status === 429 ? 30000 : 4000));
  }
  return null;
}

/**
 * name: the output file name the publish step uses (short-<id>, alert-<id>, guide-<topic>-1, explainer-<topic>);
 * kind: notice | new | last | guide | howto | eve | long; facts: the text the video was written from; video: what viewers see and hear.
 * failOpen: a video that must not be late (last-date and exam-eve Shorts, written from hand-checked facts) passes if the
 * checker itself cannot answer; every other video is held then.
 */
export async function gate({ name, kind, facts, video, today, failOpen = false }) {
  if (process.env.GATE === '0') return { pass: true, problems: [] };
  const shown = JSON.stringify(video, (k, v) => (['tags', 'photo', 'inset', 'moods', 'bgs'].includes(k) ? undefined : v));
  const r = await ask(`${GATE_RULES}\n\nTODAY: ${today}\nKIND: ${kind}\n\nFACTS\n${facts}\n\nVIDEO\n${shown.slice(0, 60000)}`);
  const res = r ? { pass: r.pass, problems: (Array.isArray(r.problems) ? r.problems : [String(r.problems || '')]).map(String).filter(Boolean).slice(0, 6) }
    : failOpen ? { pass: true, problems: ['the check could not run (Gemini did not answer); sent anyway because this Short must not be late'] }
      : { pass: false, problems: ['the check could not run (Gemini did not answer)'] };
  if (!res.pass && !res.problems.length) res.problems.push('the checker gave no reason');
  console.log(`  gate: ${res.pass ? 'passed' : 'HELD as a draft'}${res.problems.length ? ` (${res.problems.join('; ')})` : ''}`);
  const all = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
  writeFileSync(OUT, JSON.stringify([...all.filter((x) => x.name !== name), { name, kind, ...res }], null, 1));
  return res;
}
