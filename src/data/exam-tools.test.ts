import { describe, expect, it } from 'vitest';
import { EXAM_TOOLS, calcFor, daysTo, examScore, examToolFor } from './exam-tools';
import { guideFor } from './guides';

describe('exam tools', () => {
  it('scores with negative marking', () => {
    const t = examToolFor('job/tg-police')!;
    expect(examScore(t, 110, 40)).toBe(102);
    expect(examScore(t, 0, 5)).toBe(-1);
  });
  it('counts India days to the exam', () => {
    expect(daysTo('2026-12-20T10:00', new Date('2026-12-14T05:00:00Z'))).toBe(6);
    expect(daysTo('2026-12-20T10:00', new Date('2026-12-19T19:00:00Z'))).toBe(0); // 00:30 IST on the 20th
    expect(daysTo('2026-12-20T10:00', new Date('2026-12-20T19:00:00Z'))).toBe(-1);
  });
  it('keys link only to the board\'s own site', () => {
    for (const t of EXAM_TOOLS) for (const f of t.key?.files ?? []) expect(new URL(f.url).host).toBe(new URL(t.source.url).host);
  });
  it('every tool belongs to a real guide page', () => {
    for (const t of EXAM_TOOLS) expect(guideFor(t.route)).toBeTruthy();
  });
  it('calculator pages have their own route and a worked example that adds up', () => {
    const t = calcFor('tg-police-constable-marks-calculator')!;
    expect(t.route).toBe('job/tg-police');
    expect(guideFor(t.calc!.route)).toBeFalsy();
    expect(examScore(t, 120, 40)).toBe(112);
    expect(t.calc!.facts.join(' ')).toContain('120 − 8 = 112');
  });
});
