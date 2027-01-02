import { useEffect, useState } from 'react';
import { hrefFor, usePersisted } from '../store';
import { daysTo, examScore, type ExamTool } from '../data/exam-tools';

/** Countdown, score calculator and exam-day checklist for an exam that is coming up (see data/exam-tools.ts). */
export function ExamTools({ t }: { t: ExamTool }) {
  // The page is prerendered, so the clock is read only in the browser.
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => setDays(daysTo(t.start, new Date())), [t.start]);
  const before = days !== null && days >= 0;

  return (
    <div className="exam-tools">
      {before && (
        <div className="exam-count">
          <b>{days === 0 ? 'Exam is today' : days === 1 ? 'Exam is tomorrow' : `${days} days to go`}</b>
          <span>{t.exam} · {t.when}</span>
        </div>
      )}
      {t.key && !before && <OfficialKey k={t.key} />}
      {t.calc ? (
        <a className="exam-card exam-calc-link" href={hrefFor(t.calc.route)}>
          <b>{t.calc.h1} →</b>
          <span className="small muted">Check your marks with the official key: {t.questions} questions, −{t.wrong} for each wrong answer, qualifying marks for your category.</span>
        </a>
      ) : <ScoreCalc t={t} />}
      {(days === null || before) && <Checklist t={t} />}
      <p className="small muted">Numbers from the <a href={t.source.url} target="_blank" rel="noreferrer">{t.source.label}</a>. Your official score comes only from the board.</p>
    </div>
  );
}

export function OfficialKey({ k }: { k: NonNullable<ExamTool['key']> }) {
  return (
    <div className="exam-card">
      <h2>Official question paper and key</h2>
      {k.files.length > 0 ? (
        <ul>{k.files.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{f.label}</a></li>)}</ul>
      ) : (
        <p><b>Not released yet.</b></p>
      )}
      <p className="small muted">{k.note} Use only the board's own key: keys on coaching websites are unofficial and can be wrong.</p>
    </div>
  );
}

const num = (v: string, max: number) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));

export function ScoreCalc({ t, title = 'Score calculator' }: { t: ExamTool; title?: string }) {
  const [right, setRight] = useState('');
  const [wrong, setWrong] = useState('');
  const [group, setGroup] = useState(0);
  const r = num(right, t.questions);
  const w = num(wrong, t.questions - r);
  const blank = t.questions - r - w;
  const score = examScore(t, r, w);
  const need = t.pass[group].marks;
  const filled = right !== '' || wrong !== '';
  return (
    <div className="exam-card">
      <h2>{title}</h2>
      <p className="small muted">{t.questions} questions · +{t.right} for right · −{t.wrong} for wrong · blank = 0. Count your answers with the answer key.</p>
      <div className="exam-inputs">
        <label>Right answers<input type="number" inputMode="numeric" min={0} max={t.questions} value={right} onChange={(e) => setRight(e.target.value)} /></label>
        <label>Wrong answers<input type="number" inputMode="numeric" min={0} max={t.questions} value={wrong} onChange={(e) => setWrong(e.target.value)} /></label>
        <label>Category<select value={group} onChange={(e) => setGroup(Number(e.target.value))}>
          {t.pass.map((p, i) => <option key={p.group} value={i}>{p.group}</option>)}
        </select></label>
      </div>
      {filled && (
        <div className={'exam-result ' + (score >= need ? 'ok' : 'no')}>
          <div className="exam-score">{score}<small> / {t.questions * t.right}</small></div>
          <div>
            <div>{r} right − {w} × {t.wrong} = <b>{score}</b> · {blank} left blank</div>
            <div><b>{score >= need ? `Qualifies: ${t.pass[group].group} needs ${need}` : `Needs ${Math.round((need - score) * 100) / 100} more: ${t.pass[group].group} needs ${need}`}</b></div>
          </div>
        </div>
      )}
      <table className="exam-pass small">
        <thead><tr><th>Category</th><th>Qualifying marks</th></tr></thead>
        <tbody>{t.pass.map((p) => <tr key={p.group}><td>{p.group}</td><td>{p.marks} of {t.questions * t.right}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function Checklist({ t }: { t: ExamTool }) {
  const [done, setDone] = usePersisted<number[]>('exam-check:' + t.route + ':' + t.start, []);
  const toggle = (i: number) => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]));
  return (
    <div className="exam-card">
      <h2>Exam day checklist <span className="small muted">{done.length} of {t.checklist.length} ready</span></h2>
      <ul className="exam-check">
        {t.checklist.map((c, i) => (
          <li key={c}><label><input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} /> <span>{c}</span></label></li>
        ))}
      </ul>
    </div>
  );
}
