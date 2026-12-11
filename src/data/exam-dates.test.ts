import { describe, expect, it } from 'vitest';
import { EXAM_DATES, rangeText, upcomingDates } from './exam-dates';
import { guideFor } from './guides';

describe('exam dates', () => {
  it('hides rows and entries that are over, keeps expected ones', () => {
    const later = upcomingDates(EXAM_DATES, '2027-03-17');
    expect(later.find((e) => e.id === 'jee-main-1')).toBeUndefined();
    expect(later.find((e) => e.id === 'ap-ssc')!.left.map((r) => r.what)).not.toContain('First Language');
    expect(later.find((e) => e.id === 'neet')).toBeDefined();
  });
  it('sorts by the next date', () => {
    const list = upcomingDates(EXAM_DATES, '2026-12-11');
    expect(list[0].id).toBe('jee-main-1');
    expect(list[list.length - 1].status).toBe('expected');
  });
  it('formats ranges', () => {
    expect(rangeText({ what: '', from: '2027-01-20', to: '2027-01-28' })).toBe('20 – 28 Jan 2027');
    expect(rangeText({ what: '', from: '2027-02-24', to: '2027-03-15' })).toBe('24 Feb – 15 Mar 2027');
    expect(rangeText({ what: '', from: '2026-12-30' })).toBe('30 Dec 2026');
  });
  it('every guide link has a page', () => {
    for (const e of EXAM_DATES) if (e.guide) expect(guideFor(e.guide), e.guide).toBeDefined();
  });
});
