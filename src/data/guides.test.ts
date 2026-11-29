import { describe, expect, it } from 'vitest';
import { ARTICLES } from './articles';
import { GUIDES, guideFor, guideMeta, INDEXED_GUIDES } from './guides';

describe('guide pages', () => {
  it('every written guide belongs to a real exam, job or scholarship', () => {
    for (const key of Object.keys(ARTICLES)) expect(guideFor(key), key).toBeDefined();
  });
  it('page addresses are unique', () => {
    expect(new Set(GUIDES.map((g) => g.route)).size).toBe(GUIDES.length);
  });
  it('indexed guides have a summary that fits a Google description and a valid date', () => {
    for (const g of INDEXED_GUIDES) {
      expect(g.article!.summary.length, g.route).toBeLessThan(260);
      expect(g.article!.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(guideMeta(g)[1].length).toBeLessThanOrEqual(160);
    }
  });
});
