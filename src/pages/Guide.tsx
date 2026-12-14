import { useApp } from '../app-context';
import { hrefFor } from '../store';
import { latestNoticeFor } from '../components/CalendarCard';
import { calendarStatus, monthName } from '../data/school-calendar';
import { KIND_LIST, relatedGuides, stageLabel, type Guide } from '../data/guides';
import { SITE } from '../site-config';
import { ExamTools } from '../components/ExamTools';
import { examToolFor } from '../data/exam-tools';

const fmtDate = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Full page for one exam, government job or scholarship: the written guide plus the calendar facts and steps. */
export function GuidePage({ g }: { g: Guide }) {
  const { t, notices } = useApp();
  const { cal, sch, article: a } = g;
  const [listRoute, listName] = KIND_LIST[g.kind];
  const tool = examToolFor(g.route);
  const latest = cal ? latestNoticeFor(notices, cal, (x) => (g.kind === 'exam' ? x === 'exam' || x === 'school' : x !== 'school'), g.kind === 'exam') : undefined;
  const span = cal && (cal.irregular ? t('noFixedMonth') : cal.formsFrom === cal.formsTo ? monthName(cal.formsFrom) : `${monthName(cal.formsFrom)} – ${monthName(cal.formsTo)}`);
  const st = cal && calendarStatus(cal);
  const steps = cal?.steps ?? sch?.steps;
  const links = sch ? sch.links : cal ? [{ label: t('officialSite'), url: cal.url }] : [];
  const tag = g.kind === 'exam' ? stageLabel(cal?.stage) : g.kind === 'job' ? [cal?.state ?? 'All India', cal?.joins].filter(Boolean).join(' · ') : [sch?.scope, sch?.levels.join(', ')].join(' · ');

  return (
    <section className="page guide-page">
      <nav className="crumbs small"><a href={hrefFor('home')}>Home</a> › <a href={hrefFor(listRoute)}>{listName}</a></nav>
      <div className="page-head">
        {tag && <div className="cal-joins">{tag}</div>}
        <h1>{g.name}</h1>
        {a && <p className="lede">{a.summary}</p>}
        {a && <p className="small muted">Written by the {SITE.name} team · facts last checked {fmtDate(a.updated)}</p>}
      </div>

      {tool && <ExamTools t={tool} />}

      <div className="prose">
        <h2>At a glance</h2>
        <dl className="facts">
          {cal && <div><dt>{t('formsUsually')}</dt><dd>{span}</dd></div>}
          {sch && <div><dt>{t('formsUsually')}</dt><dd>{sch.when}</dd></div>}
          {cal && <div><dt>{t('selectionLbl')}</dt><dd>{cal.selection}</dd></div>}
          {st && st !== 'irregular' && <div><dt>Right now</dt><dd>{st === 'open' ? t('openNow') : st === 'soon' ? t('opensSoon') : `${t('usuallyOpens')} ${monthName(cal!.formsFrom)}`}</dd></div>}
        </dl>
        {(cal?.gives || sch?.gives) && <p><b>{t('givesYou')}:</b> {cal?.gives ?? sch?.gives}</p>}
        <p><b>{g.kind === 'exam' ? t('whoCanApply') : t('eligibilityLbl')}:</b> {cal?.who ?? sch?.who}</p>
        {(cal?.note || sch?.note) && <p className="muted">{cal?.note ?? sch?.note}</p>}

        {a?.sections.map((s) => (
          <div key={s.h}>
            <h2>{s.h}</h2>
            {s.p?.map((p, i) => <p key={i}>{p}</p>)}
            {s.list && <ul>{s.list.map((x, i) => <li key={i}>{x}</li>)}</ul>}
          </div>
        ))}

        {steps && <>
          <h2>{t('howToApply')}, step by step</h2>
          <ol>{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </>}

        {latest && <>
          <h2>{t('latestNotice')}</h2>
          <p><a href={latest.url} target="_blank" rel="noreferrer">{latest.title}</a></p>
        </>}

        {a?.faq && <>
          <h2>Common questions</h2>
          {a.faq.map(([q, ans]) => <div key={q} className="faq"><h3>{q}</h3><p>{ans}</p></div>)}
        </>}

        <h2>Official links</h2>
        <p className="guide-links">{links.map((l) => <a key={l.url} className="btn ghost sm" href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>)}</p>
        <p className="small muted">MargDisha is a free guide and is not linked to any government body or recruiter. Dates, fees, posts and rules change with every notification, so always read the latest official notification before you apply. Applying is only on the official website.</p>
      </div>

      <Related g={g} />
    </section>
  );
}

function Related({ g }: { g: Guide }) {
  const list = relatedGuides(g);
  if (!list.length) return null;
  return (
    <div className="related">
      <h2 className="section-h">Related guides</h2>
      <ul className="related-list">{list.map((o) => <li key={o.route}><a href={hrefFor(o.route)}>{o.name}</a></li>)}</ul>
    </div>
  );
}
