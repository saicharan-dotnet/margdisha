import { useApp } from '../app-context';
import { daysUntil, headRow, rangeText, upcomingDates, type DateGroup } from '../data/exam-dates';
import { hrefFor } from '../store';

/** "Exam dates 2027": board and entrance exam dates from official notices, soonest first; past rows hide themselves. */
export function ExamDates({ region = 'all', group }: { region?: string; group?: DateGroup }) {
  const { t } = useApp();
  const list = upcomingDates().filter((e) => (!group || e.group === group) && (region === 'all' || e.region === region || e.region === 'All India'));
  if (!list.length) return null;
  return (
    <div className="xd-list" id="exam-dates">
      {list.map((e) => {
        const next = headRow(e);
        const d = next ? daysUntil(next.from) : undefined;
        return (
          <article key={e.id} className={'xd-card xd-' + e.status}>
            <div className="xd-top">
              <span className={'xd-pill ' + e.status}>{e.status === 'official' ? t('dOfficial') : e.status === 'tentative' ? t('dTentative') : t('dExpected')}</span>
              <span className="small muted">{e.group === 'board' ? t('boardExams') : t('entranceExams')} · {e.region}</span>
            </div>
            <h3>{e.name}</h3>
            {next && <p className="xd-next"><b>{next.what}</b>: {rangeText(next)}{d !== undefined && <span className="xd-days">{d <= 0 ? t('today') : t('inDays').replace('{n}', String(d))}</span>}</p>}
            {e.left.length > 1 && (
              <details className="cal-steps">
                <summary>All dates ({e.left.length})</summary>
                <table className="xd-table"><tbody>
                  {e.left.map((r, i) => <tr key={i}><td>{rangeText(r)}</td><td>{r.what}</td></tr>)}
                </tbody></table>
              </details>
            )}
            {e.expect && <p className="small">{e.expect}</p>}
            <p className="small muted">{t('checkedOn')} {e.checked} · <a href={e.source.url} target="_blank" rel="noreferrer">{e.source.label} ↗</a></p>
            {e.guide && <a className="cal-guide" href={hrefFor(e.guide)}>Full guide and how to apply →</a>}
          </article>
        );
      })}
    </div>
  );
}
