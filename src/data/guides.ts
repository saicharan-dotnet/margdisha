import { EXAM_GUIDE, STAGES } from './exam-guide';
import { JOB_CALENDAR } from './job-calendar';
import { SCHOLARSHIPS, type ScholarshipGuide } from './scholarships';
import type { CalendarEntry } from './school-calendar';
import { ARTICLES } from './articles';
import type { Article } from './articles/types';

/**
 * One page per exam, government job and scholarship: margdisha.com/exam/jee-main, /job/tg-police,
 * /scholarship/ts-epass. Pages with a written guide (ARTICLES) are listed in the sitemap and indexed;
 * the rest are useful to visitors but kept out of Google until they have a guide of their own.
 */
export type GuideKind = 'exam' | 'job' | 'scholarship';
export interface Guide {
  kind: GuideKind;
  id: string;
  route: string;
  name: string;
  cal?: CalendarEntry & { stage?: string };
  sch?: ScholarshipGuide;
  article?: Article;
}

const make = (kind: GuideKind, id: string, name: string, extra: Partial<Guide>): Guide =>
  ({ kind, id, route: `${kind}/${id}`, name, article: ARTICLES[`${kind}/${id}`], ...extra });

export const GUIDES: Guide[] = [
  ...EXAM_GUIDE.map((e) => make('exam', e.id, e.school, { cal: e })),
  ...JOB_CALENDAR.map((e) => make('job', e.id, e.school, { cal: e })),
  ...SCHOLARSHIPS.map((s) => make('scholarship', s.id, s.title, { sch: s })),
];
const BY_ROUTE = new Map(GUIDES.map((g) => [g.route, g]));
export const guideFor = (route: string) => BY_ROUTE.get(route.split('?')[0]);
/** Page address for an exam or job calendar entry, if it has a page. */
export const guideRouteForEntry = (id: string) => (BY_ROUTE.has('exam/' + id) ? 'exam/' + id : BY_ROUTE.has('job/' + id) ? 'job/' + id : undefined);
export const INDEXED_GUIDES = GUIDES.filter((g) => g.article);

export const KIND_LIST: Record<GuideKind, [string, string]> = { exam: ['exams', 'Entrance exams'], job: ['jobs-govt', 'Government jobs'], scholarship: ['matches-scholarship', 'Scholarships'] };
export const stageLabel = (s?: string) => STAGES.find(([k]) => k === s)?.[1];

/** Google title and description for a guide page. */
export function guideMeta(g: Guide): [string, string] {
  const short = g.name.replace(/\s*\(.*\)\s*$/, '');
  const title = g.kind === 'scholarship'
    ? `${short}: eligibility, amount and how to apply | MargDisha`
    : g.kind === 'exam' ? `${short}: eligibility, exam pattern and how to apply | MargDisha`
      : `${short}: eligibility, selection process and how to apply | MargDisha`;
  const who = g.cal?.who ?? g.sch?.who ?? '';
  const desc = g.article?.summary ?? `${g.name}. Who can apply: ${who}.`;
  return [title, desc.length > 160 ? desc.slice(0, 157).replace(/\s+\S*$/, '') + '…' : desc];
}

/** Other guides in the same group (same stage, sector or scholarship scope), guides with articles first. */
export function relatedGuides(g: Guide, n = 6): Guide[] {
  const same = (o: Guide) => o.kind === g.kind && o.route !== g.route && (
    g.kind === 'scholarship' ? o.sch?.scope === g.sch?.scope
      : g.kind === 'exam' ? o.cal?.stage === g.cal?.stage
        : o.cal?.sector === g.cal?.sector || (!!g.cal?.state && o.cal?.state === g.cal?.state));
  return GUIDES.filter(same).sort((a, b) => Number(!!b.article) - Number(!!a.article)).slice(0, n);
}
