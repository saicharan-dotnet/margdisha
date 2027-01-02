import { useEffect, useState } from 'react';
import { hrefFor } from '../store';
import { SITE } from '../site-config';
import { OfficialKey, ScoreCalc } from '../components/ExamTools';
import { guideFor } from '../data/guides';
import type { ExamTool } from '../data/exam-tools';

const fmtDate = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** A page of its own for an exam's marks calculator (e.g. margdisha.com/tg-police-constable-marks-calculator). */
export function MarksCalcPage({ t }: { t: ExamTool }) {
  const c = t.calc!;
  const guide = guideFor(t.route);
  // Prerendered page: the clock is read only in the browser.
  const [objOpen, setObjOpen] = useState<boolean | null>(null);
  useEffect(() => setObjOpen(!!c.objectBy && Date.now() < new Date(c.objectBy + ':00+05:30').getTime()), [c.objectBy]);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <section className="page guide-page">
      <nav className="crumbs small"><a href={hrefFor('home')}>Home</a> › <a href={hrefFor('jobs-govt')}>Government jobs</a>{guide && <> › <a href={hrefFor(guide.route)}>{guide.name}</a></>}</nav>
      <div className="page-head">
        <h1>{c.h1}</h1>
        <p className="lede">{c.lede}</p>
        <p className="small muted">Made by the {SITE.name} team · facts last checked {fmtDate(c.updated)}</p>
      </div>

      <div className="exam-tools">
        {objOpen && c.objectBy && (
          <div className="exam-count">
            <b>Objections close {new Date(c.objectBy + ':00+05:30').toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', timeZone: 'Asia/Kolkata' })}</b>
            <span>Found a wrong answer in the key? Object on tgprb.in before then.</span>
          </div>
        )}
        <ScoreCalc t={t} title="Marks calculator" />
        {t.key && <OfficialKey k={t.key} />}
      </div>

      <div className="prose">
        <h2>How to count your marks</h2>
        <ol>{c.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>

        <h2>Marking, qualifying marks and the key</h2>
        {c.facts.map((f, i) => <p key={i}>{f}</p>)}

        <h2>Questions people ask</h2>
        {c.faq.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}

        {guide && <p>Full guide: <a href={hrefFor(guide.route)}>{guide.name}</a> (eligibility, height, physical tests and the next stages).</p>}
        <p className="small muted">Numbers from the <a href={t.source.url} target="_blank" rel="noreferrer">{t.source.label}</a> and TGPRB's press note of 1 Jan 2027. This is an estimate: your official marks come only from TGPRB.</p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </section>
  );
}
