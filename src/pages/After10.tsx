import { useState, type CSSProperties } from 'react';
import { useApp } from '../app-context';
import { hrefFor } from '../store';
import { AI_FACTS, AI_SOURCE, ALL_PATHS, LANES, OUTLOOK, type Outlook } from '../data/after10-ai';

const KINDS = Object.keys(OUTLOOK) as Outlook[];

/** margdisha.com/after-10th: one map of every path after 10th and how AI changes the jobs at the end of it. */
export function After10() {
  const { lang } = useApp();
  const te = lang === 'te';
  const [open, setOpen] = useState<string>('mpc');
  const [only, setOnly] = useState<Outlook | null>(null);
  return (
    <section className="page a10">
      <p className="eyebrow">{te ? '10వ తరగతి తర్వాత · AI యుగం' : 'After 10th · AI era'}</p>
      <h1>{te ? '10వ తరగతి తర్వాత ఏ దారి ఎక్కడికి వెళ్తుంది?' : 'After 10th: where each path leads in the AI era'}</h1>
      <p className="lede">
        Every road after Class 10 on one map: how many years it takes, the next course, and the jobs at the end,
        each marked with what AI is doing to it. Tap a path to see the skills to add so AI works for you, not against you.
      </p>

      <div className="a10-legend" role="group" aria-label="Filter jobs by AI outlook">
        {KINDS.map((k) => (
          <button key={k} className={'a10-tag t-' + k + (only === k ? ' on' : '')} onClick={() => setOnly(only === k ? null : k)} title={OUTLOOK[k].hint}>
            <span aria-hidden="true">{OUTLOOK[k].icon}</span> {te ? OUTLOOK[k].te : OUTLOOK[k].label}
          </button>
        ))}
        {only && <button className="link" onClick={() => setOnly(null)}>Show all</button>}
      </div>
      {only && <p className="muted small">{OUTLOOK[only].hint}</p>}

      <div className="a10-map">
        <div className="a10-start" aria-hidden="true"><span>10th</span><small>{te ? 'పాస్' : 'pass'}</small></div>
        <ol className="a10-lanes">
          {LANES.map((l) => (
            <li key={l.id} className={'a10-lane' + (open === l.id ? ' on' : '')} style={{ '--lane': l.color } as CSSProperties}>
              <button className="a10-head" onClick={() => setOpen(open === l.id ? '' : l.id)} aria-expanded={open === l.id}>
                <strong>{l.name}</strong>
                {te && <span className="a10-te">{l.te}</span>}
                <small>{l.years}</small>
              </button>
              <div className="a10-steps">
                {l.steps.map((s) => <span key={s} className="a10-stop">{s}</span>)}
              </div>
              <ul className="a10-jobs">
                {l.jobs.map((j) => (
                  <li key={j.name} className={'t-' + j.ai + (only && only !== j.ai ? ' dim' : '')} title={OUTLOOK[j.ai].label}>
                    <span aria-hidden="true">{OUTLOOK[j.ai].icon}</span> {te ? j.te : j.name}
                    <span className="sr-only"> ({OUTLOOK[j.ai].label})</span>
                  </li>
                ))}
              </ul>
              {open === l.id && (
                <article className="card a10-detail" aria-live="polite">
                  <h2>{l.name}{te && <span className="a10-te"> · {l.te}</span>}</h2>
                  <dl>
                    <dt>How to join</dt><dd>{l.joinRoute ? <a href={hrefFor(l.joinRoute)}>{l.join}</a> : l.join}</dd>
                    <dt>Course length</dt><dd>{l.years}</dd>
                    <dt>First job possible in</dt><dd>{l.firstJob}</dd>
                  </dl>
                  <h3>What AI means for this path</h3>
                  <p>{l.aiNote}</p>
                  <h3>Skills to add from now</h3>
                  <ul className="a10-skills">{l.skills.map((s) => <li key={s}>{s}</li>)}</ul>
                  <p className="a10-links">
                    {l.links.map(([r, label]) => <a key={r} className="chip" href={hrefFor(r)}>{label}</a>)}
                  </p>
                </article>
              )}
            </li>
          ))}
        </ol>
      </div>

      <h2>What AI is doing to jobs (2025 to 2030)</h2>
      <div className="a10-facts">
        {AI_FACTS.map(([big, text]) => (
          <div key={big} className="card"><strong>{big}</strong><p>{text}</p></div>
        ))}
      </div>
      <p className="muted small">Source: <a href={AI_SOURCE} target="_blank" rel="noopener">World Economic Forum, Future of Jobs Report 2025</a>. ITI new-age trades: Directorate General of Training (DGT).</p>

      <h2>On every path, these four help most</h2>
      <div className="a10-facts">
        {ALL_PATHS.map(([h, p]) => (
          <div key={h} className="card"><strong>{h}</strong><p>{p}</p></div>
        ))}
      </div>

      <h2>How to choose</h2>
      <ol className="a10-choose">
        <li><strong>Want to earn soon?</strong> ITI (1 to 2 years) or Polytechnic (3 years). Both let you study further later through lateral entry or ECET.</li>
        <li><strong>Like maths and computers?</strong> Inter MPC or RGUKT IIIT, then B.Tech in CSE, AI &amp; ML or ECE. Build projects, not only marks.</li>
        <li><strong>Like biology and helping people?</strong> Inter BiPC. Doctor, nurse and agri-tech jobs need people even with AI.</li>
        <li><strong>Like money, business or banks?</strong> MEC or CEC with Excel and data skills. Avoid planning on clerk or data entry work.</li>
        <li><strong>Want to serve in government or law?</strong> HEC, then a degree or LLB, and Group 1, Group 2 or UPSC.</li>
      </ol>
      <p><a className="btn" href={hrefFor('explore')}>See every course after 10th →</a> <a className="btn ghost" href={hrefFor('exams')}>Entrance exams after 10th</a></p>
    </section>
  );
}
