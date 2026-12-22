import { useState } from 'react';
import { useApp } from '../app-context';
import { daysLeft } from '../engine/match';
import { liveAlerts, type HotAlert } from '../data/hot-alerts';
import { alertRoute } from '../data/alert-pages';
import { hrefFor } from '../store';
import { SITE } from '../site-config';

/** "Hot job alert" cards for short-lived openings; each disappears after its expiry date. */
export function HotAlerts({ only, filter }: { only?: 'official' | 'company'; filter?: (a: HotAlert) => boolean } = {}) {
  const { t } = useApp();
  const alerts = liveAlerts().filter((a) => (!only || (only === 'official') === !!a.official) && (!filter || filter(a)));
  // Each card starts folded to one line (badge, days left, title); tap it, or "Open all", to see the details.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  if (!alerts.length) return null;
  const allOpen = alerts.every((a) => open[a.id]);
  const setAll = (v: boolean) => setOpen(Object.fromEntries(alerts.map((a) => [a.id, v])));
  return (
    <section className="hot-box" aria-label={t('hotAlert')}>
      <div className="hot-bar">
        <span className="hot-badge">🔥 {t('hotAlert')} · {alerts.length}</span>
        {alerts.length > 1 && (
          <button type="button" className="hot-all" onClick={() => setAll(!allOpen)} aria-expanded={allOpen}>
            {allOpen ? t('closeAll') : t('openAll')} {allOpen ? '▴' : '▾'}
          </button>
        )}
      </div>
      {[...alerts].sort((x, y) => x.expires.localeCompare(y.expires)).map((a) => {
        const d = daysLeft(a.expires);
        const nice = new Date(a.expires + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        return (
          <details key={a.id} className="hot-item" open={!!open[a.id]}
            onToggle={(e) => { const v = (e.currentTarget as HTMLDetailsElement).open; if (v !== !!open[a.id]) setOpen((o) => ({ ...o, [a.id]: v })); }}>
            <summary className="hot-sum">
              <span className="hot-title">
                <b>{a.company}</b>
                <span className="hot-loc">{a.location}</span>
              </span>
              <span className={`hot-days${d <= 3 ? ' soon' : ''}`} title={`${t('alertUntil')} ${nice}`}>
                {d} {t('daysLeft')}
              </span>
              <span className="hot-chev" aria-hidden="true">▾</span>
            </summary>
            <p className="hot-until small">{t('alertUntil')} {nice}</p>
            <div className="hot-roles">
              {a.roles.map((r) => (
                <div key={r.title} className="hot-role">
                  <b>{r.title}</b>
                  {r.points.length > 0 && <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                </div>
              ))}
            </div>
            {a.applyUrl && <p className="hot-apply"><b>{t('applyOnline')}:</b> <a href={a.applyUrl.url} target="_blank" rel="noreferrer">{a.applyUrl.label} ↗</a></p>}
            {a.email && <p className="hot-apply">
              <b>{t('applyByEmail')}:</b> <a href={`mailto:${a.email}?subject=${encodeURIComponent('Application' + (a.referral ? ' – Referral ID ' + a.referral : ''))}`}>{a.email}</a>
              {a.referral && <><br /><b>{t('referralId')}:</b> <code>{a.referral}</code> <span className="muted">({t('mentionRole')})</span></>}
            </p>}
            {a.source && <p className="small"><b>{t('sourceLbl')}:</b> <a href={a.source.url} target="_blank" rel="noreferrer nofollow">{a.source.label} ↗</a></p>}
            <p className="small"><a href={hrefFor(alertRoute(a))}>Full details: {a.update ? 'dates and what to do' : 'eligibility, dates and how to apply'} →</a></p>
            <p className="small muted">{t(a.official ? 'officialNote' : 'notRecruiter')}</p>
          </details>
        );
      })}
      <a className="tg-join" href={SITE.telegram} target="_blank" rel="noreferrer">📢 {t('tgJoin')} ↗</a>
    </section>
  );
}
