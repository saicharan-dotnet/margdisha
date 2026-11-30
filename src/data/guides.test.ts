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

import rules from '../../scripts/shorts/guide-links.json';
const linkFor = (n: { source_id: string; title: string }) =>
  (rules as { route: string; sources?: string[]; title?: string }[]).find((x) => (!x.sources || x.sources.includes(n.source_id)) && (!x.title || new RegExp(x.title, 'i').test(n.title)))?.route;

describe('guide links in Short descriptions', () => {
  it('every rule points at a page with a written guide', () => {
    for (const r of rules) expect(guideFor(r.route)?.article, r.route).toBeDefined();
  });
  it('matches notices to the right guide', () => {
    expect(linkFor({ source_id: 'apslprb', title: 'AP Police SI Communications and PTO Notification 2026' })).toBe('job/ap-police');
    expect(linkFor({ source_id: 'tgpsc', title: 'Group-IV Services Final Results' })).toBe('job/tg-group4');
    expect(linkFor({ source_id: 'tgpsc', title: 'Group-II Services hall tickets' })).toBe('job/tg-group2');
    expect(linkFor({ source_id: 'tgpsc', title: 'Group-I Mains results' })).toBe('job/tg-group1');
    expect(linkFor({ source_id: 'ssc', title: 'Constable (GD) in CAPFs Examination, 2026' })).toBe('job/ssc-gd');
    expect(linkFor({ source_id: 'ssc', title: 'Notice for re-exam SI in Delhi Police and CAPFs' })).toBeUndefined();
    expect(linkFor({ source_id: 'nta', title: 'NEET (UG) 2027 Information Bulletin' })).toBe('exam/neet');
    expect(linkFor({ source_id: 'rrb', title: 'CEN 08/2025 Level 1 posts' })).toBe('job/rrb-d');
  });
});
