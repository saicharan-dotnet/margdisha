// Daily source health check. Reads the logs of the notice collector's full runs from the last HOURS (default 24)
// and lists every source that never worked in that time: each run either failed ("✗") or found 0 notices
// (a bot-check page or a changed layout looks like that). Such a source is silently missing notices, so the
// job fails and GitHub emails the owner. Sources in known-broken.json are listed but don't fail the job.
// Env: GITHUB_TOKEN, GITHUB_REPOSITORY, HOURS, GITHUB_STEP_SUMMARY.
import { readFileSync, appendFileSync } from 'node:fs';

const repo = process.env.GITHUB_REPOSITORY || 'saicharan-dotnet/margdisha';
const hours = Number(process.env.HOURS || 24);
const known = JSON.parse(readFileSync(new URL('./known-broken.json', import.meta.url), 'utf8'));
const gh = async (path, raw) => {
  const r = await fetch(`https://api.github.com/${path}`, { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return raw ? r.text() : r.json();
};

const since = Date.now() - hours * 3600e3;
const runs = (await gh(`repos/${repo}/actions/workflows/notices.yml/runs?per_page=100`)).workflow_runs
  .filter((r) => r.status === 'completed' && Date.parse(r.created_at) >= since);
const seen = new Map(); // id -> { ok: number, bad: string[] }
let full = 0;
for (const run of runs) {
  const jobs = (await gh(`repos/${repo}/actions/runs/${run.id}/jobs`)).jobs;
  const job = jobs.find((j) => j.name === 'collect') ?? jobs[0];
  if (!job) continue;
  const log = await gh(`repos/${repo}/actions/jobs/${job.id}/logs`, true).catch(() => '');
  const lines = [...log.matchAll(/([✓✗]) ([a-z0-9-]+) \[(\w+)\]: (.*)/g)];
  if (lines.length < 20) continue; // a run for one or two sources (debug/seed), not a full run
  full++;
  for (const [, mark, id, , rest] of lines) {
    const s = seen.get(id) ?? { ok: 0, bad: [] };
    if (mark === '✓' && !/^0 notices/.test(rest)) s.ok++;
    else s.bad.push(rest.trim().slice(0, 140));
    seen.set(id, s);
  }
}
if (full < 3) { console.log(`Only ${full} full collector runs in the last ${hours} h: not enough to judge.`); process.exit(0); }

const down = [...seen].filter(([, s]) => s.ok === 0);
const fresh = down.filter(([id]) => !known[id]);
const out = [`### Notice source health (last ${hours} h, ${full} full runs)`, '',
  down.length ? '| Source | Problem | Known? |\n|---|---|---|' : 'All sources read at least once. ✓',
  ...down.map(([id, s]) => `| ${id} | ${s.bad.at(-1)} | ${known[id] ? 'known: ' + known[id] : '**NEW**'} |`)].join('\n');
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
if (fresh.length) {
  console.log(`::error::${fresh.length} source(s) read nothing in ${hours} h: ${fresh.map(([id]) => id).join(', ')}`);
  process.exit(1);
}
