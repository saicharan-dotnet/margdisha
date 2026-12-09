import { useApp } from '../app-context';
import { hrefFor } from '../store';
import { daysLeft } from '../engine/match';
import { alertName, isLive, jobPosting } from '../data/alert-pages';
import { guideFor } from '../data/guides';
import { SITE } from '../site-config';
import type { HotAlert } from '../data/hot-alerts';

const fmt = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Full page for one job alert (margdisha.com/alert/<id>), so Google can list it for searches like "APPSC Group 2 last date". */
export function AlertPage({ a }: { a: HotAlert }) {
  const { t } = useApp();
  const live = isLive(a);
  const guide = a.guide ? guideFor(a.guide) : undefined;
  const ld = live ? jobPosting(a) : null;
  return (
    <section className="page guide-page">
      <nav className="crumbs small"><a href={hrefFor('home')}>Home</a> › <a href={hrefFor(a.official ? 'jobs-govt' : 'jobs-private')}>{a.official ? 'Government jobs' : 'Private jobs'}</a></nav>
      <div className="page-head">
        <div className="cal-joins">{a.location}</div>
        <h1>{a.company}</h1>
        <p className="small muted">Posted on MargDisha {fmt(a.posted)} · {a.update ? 'update for candidates who applied' : 'job alert'}</p>
      </div>
      <div className={'hot-alert' + (live ? '' : ' closed')}>
        <div className="hot-top">
          {live
            ? <span className="hot-days">{a.update ? 'Matters until' : t('alertUntil')} {fmt(a.expires)} · {daysLeft(a.expires)} {t('daysLeft')}</span>
            : <span className="hot-days"><b>Closed:</b> {a.update ? 'this update ended on' : 'the last date was'} {fmt(a.expires)}</span>}
        </div>
        <div className="prose">
          {a.roles.map((r) => (
            <div key={r.title}>
              <h2>{r.title}</h2>
              {r.points.length > 0 && <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>}
            </div>
          ))}
          {a.applyUrl && <p className="hot-apply"><b>{t('applyOnline')}:</b> <a href={a.applyUrl.url} target="_blank" rel="noreferrer">{a.applyUrl.label} ↗</a></p>}
          {a.email && live && <p className="hot-apply"><b>{t('applyByEmail')}:</b> <a href={`mailto:${a.email}`}>{a.email}</a>{a.referral && <> · {t('referralId')}: <code>{a.referral}</code></>}</p>}
          {a.source && <p className="small"><b>{t('sourceLbl')}:</b> <a href={a.source.url} target="_blank" rel="noreferrer nofollow">{a.source.label} ↗</a></p>}
          {guide && <p><a className="btn ghost sm" href={hrefFor(guide.route)}>Full guide: {guide.name} →</a></p>}
          <p><a className="tg-join" href={SITE.telegram} target="_blank" rel="noreferrer">📢 {t('tgJoin')} ↗</a></p>
          <p className="small muted">{t(a.official ? 'officialNote' : 'notRecruiter')}</p>
        </div>
      </div>
      <p className="small muted">MargDisha is a free guide and is not linked to any government body or recruiter. Always read the official notification before you apply for {alertName(a)}. Applying is only on the official website, and we never ask for money.</p>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />}
    </section>
  );
}
