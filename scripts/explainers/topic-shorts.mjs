// English and Telugu lively Shorts on each new long video's topic (user's choice, Dec 2026), made from the same facts
// as the long video (job.json "facts"). They end by sending viewers to the full guide on the channel.
// Output: topic-out/made.json [{ dir, out, outDir, topic, name }] for scripts/shorts/lively/render-jobs.cjs.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { prepare, uploadText } from '../shorts/lively/build.mjs';

mkdirSync('topic-out', { recursive: true });
const ids = existsSync('explainer-out/made.json') ? JSON.parse(readFileSync('explainer-out/made.json', 'utf8')) : [];
const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
const made = [];
for (const id of ids) {
  const f = `explainer-out/${id}/job.json`;
  if (!existsSync(f) || !existsSync(`explainer-out/explainer-${id}.mp4`)) continue;
  const job = JSON.parse(readFileSync(f, 'utf8'));
  if (!job.facts) { console.log(`- ${id}: no facts saved, skipped`); continue; }
  console.log(`- ${id}: ${job.name}`);
  const bg = `scripts/shorts/bg/${job.bg}.jpg`;
  try {
    const res = await prepare({ id: `guide-${id}`, dir: `topic-work/${id}`, kind: 'guide', today, facts: job.facts,
      fallbackBg: existsSync(bg) ? bg : 'scripts/shorts/bg/bg-exam.jpg',
      txt: (lang, g) => uploadText({ lang, g, related: `Set it to the long ${job.name} video (uploaded with this one).`,
        lines: [`Full ${job.name} guide video: on our channel (see Related video above).`, `Official website: ${job.url}`, 'More free updates: https://margdisha.com'] }) });
    if (res) made.push({ dir: `topic-work/${id}`, out: `guide-${id}`, outDir: 'topic-final', topic: id, name: job.name });
  } catch (e) { console.log(`  failed: ${e.message}`); }
}
writeFileSync('topic-out/made.json', JSON.stringify(made, null, 1));
console.log(`${made.length} topic Shorts prepared.`);
