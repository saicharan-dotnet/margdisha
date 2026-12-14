// Exam-guide Shorts (user asked 14 Dec 2026: exam pattern, exam day, how to calculate marks, what happens after).
// kind "howto" (default for new plans): a 2-second hook, then numbered steps, a short end (user: openings were too long).
// A plan file in this folder holds the official facts and one "part" per Short; each part becomes an English and a
// Telugu lively Short (scripts/shorts/lively). Run by .github/workflows/guide-shorts.yml with PLAN=<plan id>.
// Output: guide-out/made.json for scripts/shorts/lively/render-jobs.cjs.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { prepare, uploadText } from '../lively/build.mjs';

const plan = JSON.parse(readFileSync(new URL(`./${process.env.PLAN}.json`, import.meta.url), 'utf8'));
const only = (process.env.PARTS || '').split(',').map((x) => Number(x.trim())).filter(Boolean);
const istToday = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
if (plan.until && istToday > plan.until) { console.log(`${plan.id}: over on ${plan.until}, no Shorts (never post outdated news).`); process.exit(0); }
const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
const facts = plan.facts.join('\n');
const guide = `https://margdisha.com/${plan.guide}`;
mkdirSync('guide-out', { recursive: true });
const made = [];
for (const [k, part] of plan.parts.entries()) {
  if (only.length && !only.includes(k + 1)) continue;
  const id = `guide-${plan.id}-${k + 1}`;
  console.log(`- ${id}: ${part}`);
  try {
    const res = await prepare({ id, dir: `guide-work/${id}`, kind: plan.kind || 'notice', today, facts, focus: part, topic: plan.topic,
      fallbackBg: 'scripts/shorts/bg/bg-police.jpg',
      txt: (lang, g) => uploadText({ lang, g, related: `Pick your newest ${plan.name} Short.`,
        lines: [`Score calculator, exam-day checklist and full guide (free): ${guide}`, `Official website: ${plan.official}`, 'More free updates: https://margdisha.com'] }) });
    if (res) made.push({ dir: `guide-work/${id}`, out: id, outDir: 'guide-final' });
    else console.log(`  ${id}: script came back incomplete, skipped`);
  } catch (e) { console.log(`  ${id} failed: ${e.message}`); }
}
writeFileSync('guide-out/made.json', JSON.stringify(made, null, 1));
console.log(`${made.length} guide Shorts prepared.`);
