// Weekly "Jobs Telugu students are missing" Short (user asked 2026-12-17). Writes the plan file
// scripts/shorts/guide-shorts/missing-jobs.json (not committed) from the open all-India job alerts that TG/AP
// candidates can apply for (src/data/all-india.ts, the same list as margdisha.com/jobs-india), nearest last date first.
// guide-shorts.yml runs it on Sundays (and when dispatched with plan=missing-jobs) before make.mjs.
import { writeFileSync, rmSync } from 'node:fs';
import { HOT_ALERTS } from '../../../src/data/hot-alerts.ts';
import { isAllIndiaAlert } from '../../../src/data/all-india.ts';

const file = new URL('./missing-jobs.json', import.meta.url);
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
// at least 2 days left to apply, so nobody gets a Short for a form that closes before they can act
const soon = new Date(Date.now() + 5.5 * 3600e3 + 2 * 864e5).toISOString().slice(0, 10);
const jobs = HOT_ALERTS.filter((a) => isAllIndiaAlert(a) && a.expires >= soon).sort((a, b) => a.expires.localeCompare(b.expires)).slice(0, 3);
const nice = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
// MIN=2 on the Sunday run: one job alone is too thin for a "jobs you are missing" Short
const min = Number(process.env.MIN || 1);
if (jobs.length < min) { rmSync(file, { force: true }); console.log(`${jobs.length} open all-India job alert(s) with 2+ days left (need ${min}): no missing-jobs Short this week.`); process.exit(0); }
const facts = [
  `These are all-India jobs. Candidates from Telangana and Andhra Pradesh can apply; no state domicile is needed. Fewer Telugu students apply for them.`,
  `Full list, tips to face less competition and when forms open: https://margdisha.com/jobs-india`,
  ...jobs.map((a, i) => [`JOB ${i + 1}: ${a.company} (${a.location}). Last date to apply: ${nice(a.expires)}.`,
    ...a.roles.flatMap((r) => [`${r.title}:`, ...r.points.map((p) => `- ${p}`)]),
    a.applyUrl ? `Apply: ${a.applyUrl.url}` : ''].filter(Boolean).join('\n')),
];
const plan = {
  id: 'missing-jobs', name: 'Jobs Telugu students are missing', topic: 'ALL INDIA JOBS', guide: 'jobs-india', official: jobs.map((a) => a.applyUrl?.url ?? a.source?.url).filter(Boolean).join(' · '),
  until: jobs[0].expires, kind: 'howto',
  links: ['All-India jobs TG/AP students can apply for, with tips (free): https://margdisha.com/jobs-india', ...jobs.map((a) => `${a.company.split(' · ')[0]}: https://margdisha.com/alert/${a.id}`)],
  facts,
  parts: [{ focus: `Hook: Telugu students are missing these central jobs (surprise). One numbered step per job (${jobs.length} steps, no other steps): the job name, posts and pay if given, who can apply, and the last date. Last line: all-India jobs, AP and TG candidates can apply, full list on margdisha.com.`, from: today }],
};
writeFileSync(file, JSON.stringify(plan, null, 1));
console.log(`missing-jobs plan: ${jobs.map((a) => a.id).join(', ')}`);
