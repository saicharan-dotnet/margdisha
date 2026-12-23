import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module
import { due } from './alert-shorts.mjs';

const a = (id: string, posted: string, expires: string, official = true) => ({ id, company: id, location: 'AP', roles: [], posted, expires, official });

describe('which alert Shorts are due', () => {
  const list = [a('fresh', '2026-12-01', '2026-12-20'), a('ending', '2026-11-10', '2026-12-02'), a('endstoday', '2026-11-10', '2026-12-01'), a('company', '2026-12-01', '2026-12-20', false), a('over', '2026-11-01', '2026-11-30')];
  const got = due(list, '2026-12-01').map((j: { a: { id: string }; kind: string; when?: string }) => `${j.a.id}:${j.kind}${j.when ? ':' + j.when : ''}`);
  it('makes a new-alert Short for fresh official alerts only', () => {
    expect(got).toContain('fresh:new');
    expect(got.some((x: string) => x.startsWith('company'))).toBe(false);
    expect(got.some((x: string) => x.startsWith('over'))).toBe(false);
  });
  it('makes last-date Shorts the day before and on the day', () => {
    expect(got).toContain('ending:last:tomorrow');
    expect(got).toContain('endstoday:last:today');
    expect(got).not.toContain('ending:new');
  });
  it('makes no "last date today" Short from 7 AM India time', () => {
    expect(due(list, '2026-12-01', 5).some((j: { a: { id: string } }) => j.a.id === 'endstoday')).toBe(true);
    expect(due(list, '2026-12-01', 7).some((j: { a: { id: string } }) => j.a.id === 'endstoday')).toBe(false);
    expect(due(list, '2026-12-01', 19).map((j: { a: { id: string } }) => j.a.id)).toContain('ending');
  });
  it('makes one news Short for an exam update and never a last-date Short', () => {
    const u = { ...a('exam', '2026-12-04', '2027-01-13'), update: true };
    expect(due([u], '2026-12-04').map((j: { kind: string }) => j.kind)).toEqual(['notice']);
    expect(due([u], '2027-01-12')).toEqual([]);
  });
  it('makes no Short for a job outside AP/TG that AP/TG candidates cannot apply for', () => {
    const other = { ...a('karnataka', '2026-12-01', '2026-12-20'), location: 'Karnataka' };
    const open = { ...other, id: 'open', apTgCanApply: true };
    const india = { ...a('india', '2026-12-01', '2026-12-20'), location: 'All India' };
    const localOnly = { ...india, id: 'local', apTgCanApply: false };
    const ids = due([other, open, india, localOnly], '2026-12-01').map((j: { a: { id: string } }) => j.a.id);
    expect(ids).toEqual(['open', 'india']);
  });
});
