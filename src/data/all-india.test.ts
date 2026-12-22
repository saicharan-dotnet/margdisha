import { describe, expect, it } from 'vitest';
import { HOT_ALERTS } from './hot-alerts';
import { isAllIndiaAlert, LESS_COMPETITION } from './all-india';

describe('all-India jobs tab', () => {
  const ids = HOT_ALERTS.filter(isAllIndiaAlert).map((a) => a.id);
  it('keeps all-India job alerts', () => { expect(ids).toContain('rbi-grade-a-csg-2026'); expect(ids).toContain('asrb-t3-t4-2026'); });
  it('leaves out exams and TG/AP posts', () => {
    expect(ids).not.toContain('jee-main-2027');
    expect(ids).not.toContain('ap-police-si-constable-2026');
    expect(ids).not.toContain('tg-police-constable-hall-ticket-2026');
  });
  it('has the same number of tips in English and Telugu', () => expect(LESS_COMPETITION.te.length).toBe(LESS_COMPETITION.en.length));
});
