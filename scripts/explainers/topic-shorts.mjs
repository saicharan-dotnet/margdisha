// Telugu lively Shorts for each long video (user's choice, Dec 2026): the same 3 parts the English clips cut from
// the long video (who can apply, how to apply, mistakes...), each as its own Telugu Short made from the long video's
// facts, ending with "full guide on our channel". The English side is the 3 clips (clips.mjs).
// Long videos: explainer-out/made.json (new ones), or FROM=<explainer release tags> (already published).
// Output: topic-out/made.json [{ dir, out, outDir, topic, name }] for scripts/shorts/lively/render-jobs.cjs.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { prepare, uploadText } from '../shorts/lively/build.mjs';
import { pickParts, jobFromRelease } from './clips.mjs';

const LANGS = (process.env.TOPIC_LANGS || 'te').split(',').map((x) => x.trim()).filter(Boolean);
mkdirSync('topic-out', { recursive: true });
const jobs = [];
if (process.env.FROM) {
  for (const tag of process.env.FROM.split(',').map((x) => x.trim()).filter(Boolean)) {
    try { jobs.push(await jobFromRelease(tag)); } catch (e) { console.log(`- ${tag}: ${e.message}`); }
  }
} else if (existsSync('explainer-out/made.json')) {
  for (const id of JSON.parse(readFileSync('explainer-out/made.json', 'utf8'))) {
    const f = `explainer-out/${id}/job.json`;
    if (existsSync(f) && existsSync(`explainer-out/explainer-${id}.mp4`)) jobs.push(JSON.parse(readFileSync(f, 'utf8')));
  }
}
const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
const made = [];
for (const job of jobs) {
  const parts = pickParts(job.scenes, Number(process.env.COUNT || 3));
  console.log(`- ${job.id}: ${parts.map((p) => p.h).join(' / ')}`);
  // The facts the long video was written from, or (for an older release) its own narration, which was checked.
  const facts = job.facts || job.scenes.filter((s) => s.type !== 'end').map((s) => `${s.h ? s.h + ': ' : ''}${s.say}`).join('\n');
  const bg = `scripts/shorts/bg/${job.bg || 'bg-exam'}.jpg`;
  // the topic badge on the thumbnails, as people say it: APPSC Group 2 -> AP GROUP 2
  const topic = String(job.name || '').replace(/^APPSC\b/i, 'AP').replace(/^TGPSC\b/i, 'TG').replace(/^TSPSC\b/i, 'TS').toUpperCase();
  for (const [k, p] of parts.entries()) {
    const id = `guide-${job.id}-${k + 1}`;
    try {
      const res = await prepare({ id, dir: `topic-work/${id}`, kind: 'guide', today, facts, focus: `${p.h}: ${p.say}`, langs: LANGS, topic: topic.length <= 16 ? topic : undefined,
        fallbackBg: existsSync(bg) ? bg : 'scripts/shorts/bg/bg-exam.jpg',
        txt: (lang, g) => uploadText({ lang, g, related: `Set it to the long ${job.name} video.`,
          lines: [`Full ${job.name} guide video: on our channel (see Related video above).`, ...(job.url ? [`Official website: ${job.url}`] : []), 'More free updates: https://margdisha.com'] }) });
      if (res) made.push({ dir: `topic-work/${id}`, out: id, outDir: 'topic-final', topic: job.id, name: job.name });
    } catch (e) { console.log(`  ${id} failed: ${e.message}`); }
  }
}
writeFileSync('topic-out/made.json', JSON.stringify(made, null, 1));
console.log(`${made.length} topic Shorts prepared.`);
