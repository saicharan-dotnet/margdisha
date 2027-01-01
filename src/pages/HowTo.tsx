import { hrefFor } from '../store';
import { SITE } from '../site-config';
import { HOWTOS, howtoRoute, type HowTo } from '../data/howto';
import { INDEXED_GUIDES, KIND_LIST, type GuideKind } from '../data/guides';

const fmtDate = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** One how-to article (margdisha.com/guide/<slug>): original long-form help for every exam and job. */
export function HowToPage({ h }: { h: HowTo }) {
  const others = HOWTOS.filter((o) => o.slug !== h.slug);
  return (
    <section className="page guide-page">
      <nav className="crumbs small"><a href={hrefFor('home')}>Home</a> › <a href={hrefFor('guides')}>Guides</a></nav>
      <article>
        <div className="page-head">
          <div className="cal-joins">How-to guide</div>
          <h1>{h.title}</h1>
          <p className="lede">{h.summary}</p>
          <p className="small muted">Written by the {SITE.name} team · last checked {fmtDate(h.updated)}</p>
        </div>
        <div className="prose">
          {h.sections.map((s) => (
            <div key={s.h}>
              <h2>{s.h}</h2>
              {s.p?.map((p, i) => <p key={i}>{p}</p>)}
              {s.list && <ul>{s.list.map((x, i) => <li key={i}>{x}</li>)}</ul>}
            </div>
          ))}
          {h.faq && <>
            <h2>Common questions</h2>
            {h.faq.map(([q, a]) => <div key={q} className="faq"><h3>{q}</h3><p>{a}</p></div>)}
          </>}
          <p className="small muted">{SITE.name} is a free guide and is not linked to any government body or recruiter. Rules change between notifications, so always read the latest official notification before you apply.</p>
        </div>
      </article>
      <div className="related">
        <h2 className="section-h">More how-to guides</h2>
        <ul className="related-list">{others.map((o) => <li key={o.slug}><a href={hrefFor(howtoRoute(o))}>{o.short}</a></li>)}</ul>
        <p><a href={hrefFor('guides')}>All guides for exams, jobs and scholarships ›</a></p>
      </div>
    </section>
  );
}

/** margdisha.com/guides: every written guide in one place, so readers (and Google) can find them all. */
export function GuidesHub() {
  const groups: GuideKind[] = ['job', 'exam', 'scholarship'];
  return (
    <section className="page guide-page">
      <div className="page-head">
        <h1>Guides for exams, jobs and scholarships</h1>
        <p className="lede">Plain-language guides written by the {SITE.name} team for students and job seekers in Telangana, Andhra Pradesh and across India. Each guide explains who can apply, how selection works, how to prepare and the mistakes to avoid, and links to the official website.</p>
      </div>
      <div className="prose">
        <h2>How-to guides for every applicant</h2>
        <ul>{HOWTOS.map((h) => <li key={h.slug}><a href={hrefFor(howtoRoute(h))}><b>{h.short}</b></a>: {h.summary.split('. ')[0].replace(/\.$/, '')}.</li>)}</ul>
        {groups.map((k) => {
          const list = INDEXED_GUIDES.filter((g) => g.kind === k);
          return list.length ? (
            <div key={k}>
              <h2>{KIND_LIST[k][1]}</h2>
              <ul>{list.map((g) => <li key={g.route}><a href={hrefFor(g.route)}>{g.name}</a></li>)}</ul>
            </div>
          ) : null;
        })}
      </div>
    </section>
  );
}
