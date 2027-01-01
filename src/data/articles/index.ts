import type { Article } from './types';
import { JOB_ARTICLES } from './jobs';
import { JOB_ARTICLES_2 } from './jobs2';
import { EXAM_ARTICLES } from './exams';
import { EXAM_ARTICLES_2 } from './exams2';
import { SCHOLARSHIP_ARTICLES } from './scholarships';
import { EXTRA } from './extra';

const BASE: Record<string, Article> = { ...JOB_ARTICLES, ...JOB_ARTICLES_2, ...EXAM_ARTICLES, ...EXAM_ARTICLES_2, ...SCHOLARSHIP_ARTICLES };

/** Written guides, keyed by page address (job/tg-police, exam/neet, scholarship/ts-epass), with any longer second half from extra.ts. */
export const ARTICLES: Record<string, Article> = Object.fromEntries(Object.entries(BASE).map(([k, a]) => {
  const x = EXTRA[k];
  return [k, x ? { ...a, updated: x.updated, sections: [...a.sections, ...x.sections], faq: [...(a.faq ?? []), ...(x.faq ?? [])] } : a];
}));
