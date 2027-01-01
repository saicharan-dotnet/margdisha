import type React from 'react';
import { HOWTOS, howtoRoute } from '../data/howto';
import { useMemo, useState } from 'react';
import { useApp } from '../app-context';
import { hrefFor } from '../store';
import type { Key } from '../i18n/strings';
import { daysLeft, LEVEL_LABEL } from '../engine/match';
import { Icon, type IconName } from '../components/Icon';
import { NoticeFeed } from '../components/NoticeFeed';
import { DeadlineTag } from '../components/OppCard';
import { HotAlerts } from '../components/HotAlerts';
import type { Level } from '../data/types';
import hero from '../assets/hero.jpg';
import heroSmall from '../assets/hero-800.jpg';

const PICK: Level[] = ['class10', 'inter', 'diploma', 'ug', 'pg'];
const PICK_HINT: Partial<Record<Level, string>> = {
  class10: 'SSC / 10th', inter: 'MPC · BiPC · MEC · CEC', diploma: 'Polytechnic / ITI', ug: 'B.Tech · B.Sc · B.Com · B.A.', pg: 'M.Tech · M.Sc · MBA · M.A.',
};

const QUESTIONS: [Key, string, string][] = [
  ['q1', 'explore', 'Courses'], ['q2', 'explore', 'Careers'], ['q3', 'matches-scholarship', 'Scholarships'],
  ['q4', 'jobs-govt', 'Government jobs'], ['q5', 'jobs-private', 'Private jobs'], ['q6', 'exams', 'Entrance exams'],
  ['q7', 'matches-skill', 'Skills'], ['q8', 'matches-abroad', 'Abroad'], ['q9', 'dashboard', 'Next step'],
];

export function Home() {
  const { t, go, profile, setProfile, opps } = useApp();
  const [q, setQ] = useState('');
  const n = (f: (k: string) => boolean) => opps.filter((o) => f(o.kind)).length;
  const closing = useMemo(() => opps
    .filter((o) => o.deadline && daysLeft(o.deadline) >= 0)
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!)).slice(0, 6), [opps]);

  const tiles: [string, string, number, Key | string, string, string][] = [
    ['govt', 'jobs-govt', n((k) => k === 'govt-job'), t('govt-job'), 'SSC · Railways · UPSC · Banking · Police · Defence', 'briefcase'],
    ['school', 'schools', n((k) => k === 'school-admission'), t('school-admission'), t('schoolTile'), 'school'],
    ['exam', 'exams', 0, t('examsTitle'), t('examsTile'), 'exam'],
    ['pvt', 'jobs-private', n((k) => k === 'private-job' || k === 'internship'), `${t('private-job')} & ${t('internship')}`, 'Freshers · Work from home · Near you', 'briefcase'],
    ['sch', 'matches-scholarship', n((k) => k === 'scholarship'), t('scholarship'), 'Central · Telangana · Andhra Pradesh · Private · Abroad', 'shield'],
  ];

  return (
    <>
      <section className="hero">
        <div className="hero-banner" style={{ '--hero': `url(${hero})`, '--hero-sm': `url(${heroSmall})` } as React.CSSProperties}>
          <p className="eyebrow">{t('startHere')}</p>
          <h1>{t('tagline')}</h1>
          <p className="lede">{t('heroSub')}</p>
          <form className="hero-search" role="search" onSubmit={(e) => { e.preventDefault(); go('search?q=' + encodeURIComponent(q.trim())); }}>
            <Icon name="search" size={20} />
            <input id="home-search" type="search" aria-label={t('searchAll')} placeholder={t('searchAll')} value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn">{t('searchBtn')}</button>
          </form>
        </div>

        <HotAlerts />

        <h2 className="pick-h">{t('pickLevel')}</h2>
        <div className="level-grid">
          <button className="level is-school" onClick={() => go('schools')}>
            <span className="level-tag">{t('forSchool')}</span>
            <span className="level-name">{t('school-admission')}</span>
            <span className="level-hint">Class 1 to 11 · Navodaya · KV · Sainik · Gurukul</span>
            <Icon name="arrow" size={18} />
          </button>
          {PICK.map((l) => {
            return (
              <button key={l} className="level" onClick={() => {
                setProfile({ ...profile, level: l, levelStatus: profile.levelStatus ?? 'completed' });
                go('explore');
              }}>
                <span className="level-name">{LEVEL_LABEL[l]}</span>
                <span className="level-hint">{PICK_HINT[l]}</span>
                <Icon name="arrow" size={18} />
              </button>
            );
          })}
        </div>
        <a className="card explore-ai" href={hrefFor('after-10th')} onClick={(e) => { e.preventDefault(); go('after-10th'); }}>
          <div><strong>After 10th in the AI era: which path leads where?</strong><p className="muted small">Inter, IIIT, Polytechnic and ITI on one map, with the jobs AI is growing and shrinking.</p></div>
          <span className="btn secondary">See the map →</span>
        </a>
      </section>

      <section className="split">
        {tiles.map(([cls, route, count, label, sub, icon]) => (
          <button key={cls} className={'feature ' + cls} onClick={() => go(route)}>
            <span className="feature-icon"><Icon name={icon as IconName} size={22} /></span>
            {count > 0 && <span className="feature-n">{count}</span>}
            <span className="feature-t">{label}</span>
            <span className="feature-s">{sub}</span>
          </button>
        ))}
      </section>

      <section className="panel home-guides">
        <h2 className="section-h"><Icon name="exam" size={20} /> Guides from the MargDisha team</h2>
        <ul className="related-list">
          {HOWTOS.map((h) => <li key={h.slug}><a href={hrefFor(howtoRoute(h))}>{h.short}</a></li>)}
        </ul>
        <p className="small"><a href={hrefFor('guides')}>All guides for exams, jobs and scholarships ›</a></p>
      </section>

      <section className={'home-two' + (closing.length ? '' : ' single')}>
        {closing.length > 0 && <div className="panel">
          <h2 className="section-h"><Icon name="clock" size={20} /> {t('closingSoon')}</h2>
          <ul className="closing">
            {closing.map((o) => (
              <li key={o.id}>
                <button className="closing-item" onClick={() => go(o.kind === 'govt-job' ? 'jobs-govt' : o.kind === 'private-job' || o.kind === 'internship' ? 'jobs-private' : o.kind === 'school-admission' ? 'schools' : 'matches-' + o.kind)}>
                  <span className="closing-title">{o.title}</span>
                  <span className="closing-meta">{o.sector ?? t(o.kind as Key)} · <DeadlineTag deadline={o.deadline} /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>}
        <div className="panel">
          <NoticeFeed limit={8} pinMain more={() => go('updates')} />
        </div>
      </section>

      <section>
        <h2 className="section-h">{t('exploreAll')}</h2>
        <div className="qgrid">
          {QUESTIONS.map(([k, route, label]) => (
            <button key={k} className="qcard" onClick={() => go(route)}>
              <span className="qcard-label">{label}</span>
              <span className="qcard-q">{t(k)}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
