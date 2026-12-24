import { describe, expect, it } from 'vitest';
import { HOT_ALERTS } from './hot-alerts';

// User rule (24 Dec 2026): every job Short says who can apply, from the official notice. Alert Shorts are written only
// from the alert's facts, so an open recruitment alert must carry the qualification (and the Short then says it).
const QUALIFICATION = /pass|degree|diploma|\bITI\b|graduat|B\.?Tech|B\.?E\b|10th|12th|inter(mediate)?\b|qualif|B\.?Sc|MBBS|B\.?Ed|M\.?Sc|LLB|law|\bCA\b|matric|SSC\b|class\s?\d|nursing|D\.?El\.?Ed|eligib/i;

describe('hot alerts say who can apply', () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const a of HOT_ALERTS.filter((x) => !x.update && x.expires >= today)) {
    it(`${a.id} names the qualification`, () => { expect(JSON.stringify(a.roles)).toMatch(QUALIFICATION); });
  }
});
